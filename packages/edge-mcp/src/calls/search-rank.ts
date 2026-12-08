// Search by meaning from outside, the edge's half (contracts/edge/calls.md 21): the pieces the lane's rank() is built from.
// The edge holds no vectors and no model key and opens no connection inward: memory_search in mode hybrid or semantic is
// sealed as an ordinary call (kind 1, tool memory_search, no body), the inner server runs its own search as the person
// (open records only) and answers ids, chunk ids and scores — never a title, a text or a count. Here:
//   - the fixed constants of the wait: 3 searches in flight per process and 2 per connection (one over waits for a place
//     inside its budget), 8 s to be taken, 20 s in all; a search left with less than 2 s after its wait is not sent;
//   - SearchBreaker, an object of its own: it never touches LaneHealth (the health of write calls) and write calls never touch
//     it. 3 failures in a row (not taken in the full 8 s, no answer in time, an answer that does not open or breaks the
//     shape) — 30 s of search by words at once, with one probe every 10 s; a success closes it. busy, rate_limited and
//     semantic: false are answers of a working lane, not failures; a search not sent for lack of budget, or sent with a
//     take time cut short by its budget and not taken in it, is a matter of load, not a failure;
//   - SearchSlots, the places in flight with their queue;
//   - the caches, in memory, ids only: an answer per person and normalized arguments for 30 s (at most 500), and
//     semantic: false with no_model or policy for 60 s per process;
//   - the strict check of the answer's shape: exactly v, semantic, reranked, reason, hits[].{id, chunk_id, score}.
import type { EdgeEvents } from "@memory/edge-core";
import { realTimer, type Timer } from "./waiters.ts";

/** Searches in flight in one edge-mcp process and per connection. */
export const SEARCH_IN_FLIGHT = 3;
export const SEARCH_IN_FLIGHT_PER_CONNECTION = 2;
/** The search call must be taken by the inner side within this many ms, else it is withdrawn. */
export const SEARCH_TAKE_MS = 8_000;
/** The whole budget of one search inward, waiting for a place included, ms. */
export const SEARCH_TOTAL_MS = 20_000;
/**
 * A search that waited for a place and has less than this many ms of its budget left is answered late without being sent:
 * it could not be taken and answered in time, and such a search says nothing about the lane, so the breaker is not told.
 */
export const SEARCH_SEND_FLOOR_MS = 2_000;
/** Candidates asked from inside (the caller's own limit is applied by the edge at the end). */
export const SEARCH_INNER_LIMIT = 50;
/** The breaker. */
export const SEARCH_BREAKER_FAILURES = 3;
export const SEARCH_BREAKER_OPEN_MS = 30_000;
export const SEARCH_BREAKER_PROBE_MS = 10_000;
/** The caches. */
export const SEARCH_CACHE_MS = 30_000;
export const SEARCH_CACHE_MAX = 500;
export const SEARCH_NO_MODEL_MS = 60_000;

/** The filters that mean the same inside and outside (the edge applies every filter of the caller again, itself). */
export interface InnerSearchFilters { space?: string; types?: string[]; event_kinds?: string[]; domains?: string[]; entity?: string }
/** The arguments of the search call: exactly these keys. */
export interface InnerSearchArgs { query: string; mode: "hybrid" | "semantic"; limit: number; filters: InnerSearchFilters }

export interface InnerHit { id: string; chunk_id: string | null; score: number }

/**
 * Why a search ran by words, one note each (tools/search.ts):
 *   late — not taken in time, no answer in time, the breaker open, a bad answer, busy (inside or here);
 *   no_model — the inner server has no embeddings model, or its policy keeps open texts from the model;
 *   unavailable — the model failed twice, rate_limited, any other refusal;
 *   off — the setting is off or absent, or the lane has no usable keys.
 */
export type SearchFallback = "late" | "no_model" | "unavailable" | "off";

export type RankOutcome =
  | { kind: "ranked"; reranked: boolean; hits: InnerHit[] }
  | { kind: "fallback"; reason: SearchFallback };

export const fallback = (reason: SearchFallback): RankOutcome => ({ kind: "fallback", reason });

/** The breaker of search calls. */
export class SearchBreaker {
  private fails = 0;
  private openUntil = 0;
  private probeAt = 0;
  constructor(private readonly events: Pick<EdgeEvents, "emit">) {}

  /** May a search go inward now: closed, or the one probe of the period. */
  admit(now: number): boolean {
    if (now >= this.openUntil) return true;
    if (now < this.probeAt) return false;
    this.probeAt = now + SEARCH_BREAKER_PROBE_MS;
    return true;
  }
  get open(): boolean { return this.openUntil > 0; }
  /** The lane answered (any answer that opened and kept its shape). */
  ok(): void {
    this.fails = 0;
    this.openUntil = 0;
    this.probeAt = 0;
  }
  /** Not taken in the full take time, no answer in time, an answer that did not open or broke the shape. */
  fail(now: number): void {
    if (now < this.openUntil) {
      // a probe failed: open again for the whole period
      this.openUntil = now + SEARCH_BREAKER_OPEN_MS;
      this.probeAt = now + SEARCH_BREAKER_PROBE_MS;
      return;
    }
    if (++this.fails < SEARCH_BREAKER_FAILURES) return;
    this.fails = 0;
    this.openUntil = now + SEARCH_BREAKER_OPEN_MS;
    this.probeAt = now + SEARCH_BREAKER_PROBE_MS;
    this.events.emit("warn", "calls_lane_unhealthy", { reason: "search", seconds: SEARCH_BREAKER_OPEN_MS / 1000 });
  }
}

interface Queued { connectionId: string; grant: (release: () => void) => void }

/** Places of searches in flight: per process and per connection; one over the cap waits in order for a place. */
export class SearchSlots {
  private active = 0;
  private readonly perConn = new Map<string, number>();
  private readonly queue: Queued[] = [];
  constructor(private readonly max = SEARCH_IN_FLIGHT, private readonly maxPerConnection = SEARCH_IN_FLIGHT_PER_CONNECTION,
              private readonly timer: Timer = realTimer) {}

  /** Searches holding a place or waiting for one. */
  get busy(): number { return this.active + this.queue.length; }

  private fits(connectionId: string): boolean {
    return this.active < this.max && (this.perConn.get(connectionId) ?? 0) < this.maxPerConnection;
  }
  private take(connectionId: string): () => void {
    this.active++;
    this.perConn.set(connectionId, (this.perConn.get(connectionId) ?? 0) + 1);
    let released = false;
    return () => {
      if (released) return;
      released = true;
      this.active--;
      const n = (this.perConn.get(connectionId) ?? 1) - 1;
      if (n > 0) this.perConn.set(connectionId, n); else this.perConn.delete(connectionId);
      this.next();
    };
  }
  private next(): void {
    for (let i = 0; i < this.queue.length; i++) {
      const q = this.queue[i]!;
      if (!this.fits(q.connectionId)) continue;
      this.queue.splice(i, 1);
      q.grant(this.take(q.connectionId));
      return this.next();
    }
  }

  /** A place for a search of this connection within ms: the release function, or null when the time ran out. */
  acquire(connectionId: string, ms: number): Promise<(() => void) | null> {
    // every release grants the queue first, so a queued search never fits while a new one is asked
    if (this.fits(connectionId)) return Promise.resolve(this.take(connectionId));
    if (ms <= 0) return Promise.resolve(null);
    return new Promise((resolve) => {
      let cancel = (): void => undefined;
      const q: Queued = { connectionId, grant: (release) => { cancel(); resolve(release); } };
      this.queue.push(q);
      cancel = this.timer(() => {
        const i = this.queue.indexOf(q);
        if (i < 0) return;
        this.queue.splice(i, 1);
        resolve(null);
      }, ms);
    });
  }
}

/** The caches of search answers, ids only. */
export class SearchCache {
  private readonly answers = new Map<string, { at: number; hits: InnerHit[]; reranked: boolean }>();
  private noModelUntil = 0;

  static key(personId: string, a: InnerSearchArgs): string {
    const f = a.filters;
    const sorted = (v?: string[]): string[] | undefined => (v?.length ? [...new Set(v)].sort() : undefined);
    return JSON.stringify([personId, a.mode, a.query.trim().replace(/\s+/g, " "), f.space ?? null, sorted(f.types) ?? null,
                           sorted(f.event_kinds) ?? null, sorted(f.domains) ?? null, f.entity ?? null]);
  }
  get(key: string, now: number): RankOutcome | null {
    const e = this.answers.get(key);
    if (!e) return null;
    if (now - e.at >= SEARCH_CACHE_MS) {
      this.answers.delete(key);
      return null;
    }
    return { kind: "ranked", reranked: e.reranked, hits: e.hits.map((h) => ({ ...h })) };
  }
  put(key: string, now: number, reranked: boolean, hits: readonly InnerHit[]): void {
    this.answers.delete(key);
    if (this.answers.size >= SEARCH_CACHE_MAX) {
      for (const [k, v] of this.answers) if (now - v.at >= SEARCH_CACHE_MS) this.answers.delete(k);
      while (this.answers.size >= SEARCH_CACHE_MAX) this.answers.delete(this.answers.keys().next().value!);
    }
    this.answers.set(key, { at: now, reranked, hits: hits.map((h) => ({ ...h })) });
  }
  get size(): number { return this.answers.size; }
  /** The inner server said it has no model (or may not send open texts to it): searches stay on the edge for 60 s. */
  noModel(now: number): void { this.noModelUntil = now + SEARCH_NO_MODEL_MS; }
  noModelNow(now: number): boolean { return now < this.noModelUntil; }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const REASONS = ["no_model", "policy", "unavailable"] as const;
const own = (o: Record<string, unknown>, keys: readonly string[], optional: readonly string[] = []): boolean =>
  keys.every((k) => Object.hasOwn(o, k)) && Object.keys(o).every((k) => keys.includes(k) || optional.includes(k));

/**
 * The structured answer of a search call, checked strictly; null — anything else (a bad answer):
 *   {v: 1, semantic: true, reranked: bool, hits: [{id, chunk_id: uuid | null, score: finite}] (at most 50)};
 *   {v: 1, semantic: false, reason: no_model | policy | unavailable, hits: []} (reranked: false may be there too).
 * A repeated id keeps its first place.
 */
export function readSearchAnswer(s: unknown):
  { semantic: true; reranked: boolean; hits: InnerHit[] } | { semantic: false; reason: (typeof REASONS)[number] } | null {
  if (!s || typeof s !== "object" || Array.isArray(s)) return null;
  const o = s as Record<string, unknown>;
  if (o.v !== 1 || !Array.isArray(o.hits)) return null;
  if (o.semantic === false) {
    if (!own(o, ["v", "semantic", "reason", "hits"], ["reranked"])) return null;
    if (Object.hasOwn(o, "reranked") && o.reranked !== false) return null;
    if (o.hits.length || !(REASONS as readonly unknown[]).includes(o.reason)) return null;
    return { semantic: false, reason: o.reason as (typeof REASONS)[number] };
  }
  if (o.semantic !== true || !own(o, ["v", "semantic", "reranked", "hits"]) || typeof o.reranked !== "boolean") return null;
  if (o.hits.length > SEARCH_INNER_LIMIT) return null;
  const hits: InnerHit[] = [];
  const seen = new Set<string>();
  for (const h of o.hits as unknown[]) {
    if (!h || typeof h !== "object" || Array.isArray(h)) return null;
    const x = h as Record<string, unknown>;
    if (!own(x, ["id", "chunk_id", "score"])) return null;
    if (typeof x.id !== "string" || !UUID.test(x.id)) return null;
    if (x.chunk_id !== null && (typeof x.chunk_id !== "string" || !UUID.test(x.chunk_id))) return null;
    if (typeof x.score !== "number" || !Number.isFinite(x.score)) return null;
    if (seen.has(x.id)) continue;
    seen.add(x.id);
    hits.push({ id: x.id, chunk_id: x.chunk_id as string | null, score: x.score });
  }
  return { semantic: true, reranked: o.reranked, hits };
}
