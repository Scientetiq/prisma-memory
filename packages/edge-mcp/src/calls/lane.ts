// The calls lane of edge-mcp (contracts/edge/calls.md 9): a write call that passed the gate of a C2 call and its quota is
// sealed here, put into the queue and waited for; memory_status asks the inner record; a body tool without its body gets a
// one-time upload link, and the PUT of that link (upload.ts) is carried the same way.
//   - back-pressure (9.5): 64 waiters in the process; 2 bodies in flight per person (an inline body or a claimed upload
//     link being written, a body queued or taken — store.ts admitInline and claim); 256 MiB of sealed bodies (the whole
//     bodies in calls.chunks and the reservations of the bodies being written now) — busy, before anything is inserted
//     (event calls_busy {reason}). Upload links waiting for their body: 16 per connection and 32 per person (store.ts
//     admitLink) — at a cap upload_links_limit with the cap and the seconds until the first pending link expires. No
//     request ever withdraws another link;
//   - health (9.5): 3 calls in a row nobody took within 10 s — unhealthy for 30 s; an answer that did not open — 2 minutes:
//     write calls answer unreachable at once, except one probing call every 10 s. A taken call clears the first, only a good
//     answer clears the second. An answer that opened but is off its schema is a defect of one tool inside, not of the lane:
//     call_answer_bad, "the answer was lost" with the id, the lane stays healthy;
//   - the wait (9.4): not taken within 10 s — withdrawn, unreachable (certain: the envelope never left the edge); an answer
//     within edge.calls_wait_sec — opened and returned; taken and not answered by then — "taken, still working" with the id;
//     an answer that does not open, or breaks the answer schema or the edge output schema of the tool — call_answer_bad, "the
//     answer was lost" with the id, never a success, never an exception. Any failure after the row was written that does not
//     prove the row was withdrawn is "the answer was lost" with the id too: "nothing was written" only when it is certain. A
//     call still queued when the wait ends is waited for up to its 10 s withdrawal, so its outcome is certain either way. The
//     answer key is wiped on every outcome (forgetCall);
//   - memory_status (9.7): the own row first; a row a poll ever took is never answered not_run by the edge alone — a status
//     call goes inside (with expire: true once the call has been queued for 150 s by the edge clock). When that status call
//     cannot be made or answered (the lane unhealthy or busy, the status call withdrawn, lost or refused for a reason that is
//     not about the connection) the answer is status_unavailable: the state is unknown now, ask again, do not repeat the call —
//     never a text that says nothing was written. A result is shown only when it validates against the edge output schema
//     of a C2 tool; at most 30 status calls per person a minute (rate_limited).
//   - memory_search in mode hybrid or semantic (calls.md 21, rank): sealed as an ordinary call with the tool memory_search and no
//     body, waited for by its own constants and judged by its own breaker (search-rank.ts) — never by LaneHealth, so a burst
//     of searches neither makes write calls unreachable nor counts as their health, and the reverse; the answer is ids,
//     chunk ids and scores, checked strictly; any failure is a search by words with a note, never an error of the tool. The
//     row of a search is deleted when it ends (the role edge_mcp deletes rows of calls.queue, as the sweep does); a row the
//     inner side still holds when the search gives up is deleted by a later pass once it has ended (an answer that comes late
//     is closed unread first); one still live after 15 minutes is left to the 24-hour sweep.
// The process timer (once a second) runs the deadlines of the store (store.ts sweep) and forgets the keys of expired links.
import { createHash, randomBytes } from "node:crypto";
import { callsSettings, MIB, type EdgeEvents, type EdgeLimiter, type EdgeMetaSnapshot, type EdgeQueryable, type EdgeQuota } from "@memory/edge-core";
import { invalid, notFound, type ToolErrorBody } from "@memory/mcp-core";
import {
  CallWireError, forgetCall, openCallAnswer, sealCall, startCallBody, type CallAnswer, type PendingCall, type SealedCallBodyHead,
} from "@memory/wire/calls-edge";
import {
  CALL_CHUNK_BYTES, CALL_WITHDRAW_SEC, CALLS_MAX_BODY_CALLS_PER_PERSON, CALLS_MAX_PENDING_LINKS_PER_CONNECTION, CALLS_MAX_PENDING_LINKS_PER_PERSON,
  CALLS_MAX_QUEUED_BODY_BYTES,
} from "@memory/wire/common";
import type { EdgeClient, RequestLink } from "@memory/edge-core";
import type { Caller, CallsLane, LaneToolResult } from "../context.ts";
import { quotaRefusal } from "../quota.ts";
import { refusal, toolError, type EdgeRefusalCode } from "../text.ts";
import { EDGE_C2_TOOLS, EDGE_ERROR_TEXTS, type EdgeC2ToolSpec } from "../tools.gen.ts";
import { validateInput } from "../validate.ts";
import type { CallKeyPick, CallKeys } from "./keys.ts";
import { CallStore, type LinkAdmitted } from "./store.ts";
import { serveUpload, type UploadGate } from "./upload.ts";
import {
  fallback, readSearchAnswer, SEARCH_IN_FLIGHT, SEARCH_IN_FLIGHT_PER_CONNECTION, SEARCH_SEND_FLOOR_MS, SEARCH_TAKE_MS, SEARCH_TOTAL_MS,
  SearchBreaker, SearchCache,
  SearchSlots, type InnerSearchArgs, type RankOutcome,
} from "./search-rank.ts";
import { realTimer, type CallWaiter, type CallWaiters, type Timer } from "./waiters.ts";

/** Not taken within this many ms — withdrawn (9.4). */
export const WITHDRAW_MS = CALL_WITHDRAW_SEC * 1000;
/** Bodies in flight per person, upload links waiting for their body per connection and per person, sealed body bytes in calls.chunks (9.5). */
export const MAX_BODY_CALLS_PER_PERSON = CALLS_MAX_BODY_CALLS_PER_PERSON;
export const MAX_PENDING_LINKS_PER_CONNECTION = CALLS_MAX_PENDING_LINKS_PER_CONNECTION;
export const MAX_PENDING_LINKS_PER_PERSON = CALLS_MAX_PENDING_LINKS_PER_PERSON;
export const MAX_QUEUED_BODY_BYTES = CALLS_MAX_QUEUED_BODY_BYTES;
/** The largest body by the format: 200 chunks of 256 KiB (calls.md 5). */
export const MAX_BODY_BYTES = 50 * MIB;
/** Health (9.5). */
export const UNHEALTHY_AFTER_UNTAKEN = 3;
export const UNHEALTHY_MS = 30_000;
export const UNHEALTHY_BAD_MS = 120_000;
export const PROBE_EVERY_MS = 10_000;
/** memory_status: after this age (s, edge clock, since the call was queued) the status request carries expire: true (9.7). */
export const STATUS_EXPIRE_SEC = 150;
/** memory_status calls of one person in 60 s. */
export const STATUS_PER_MINUTE = 30;
/** Bodies read for one upload link (each a claim of its ticket); after the last one the link is given up. */
export const MAX_UPLOAD_ATTEMPTS = 3;
/** Inner refusal codes of a status call that are about the connection, shown as they are; any other — status_unavailable. */
const STATUS_OWN_CODES: ReadonlySet<string> = new Set(["connection_invalid", "access_off", "account_paused", "c2_off"]);
/** Keys error.details of a tool refusal may keep from outside (contracts/edge/calls.md 10.4). */
export const DETAIL_KEYS: readonly string[] = ["field", "reason", "limit", "retry_after", "already_known", "root_id", "positions"];
/** A call id as the edge writes it (lower case; memory_status accepts the urn:uuid: form and upper case). */
const CALL_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/** Sealed size of the records of a body of n plaintext bytes (16 bytes of tag per record, the trailer at most 1 024). */
const CHUNK = CALL_CHUNK_BYTES;
export const sealedSizeOf = (n: number): number => Math.max(1, Math.ceil(n / CHUNK)) * 16 + n + 1024;
/**
 * Links whose keys the process keeps: room for 32 people at their cap of pending links. Each holds the answer key of its
 * envelope and a few ids (about a kilobyte); its sealed envelope is in calls.queue, not here.
 */
export const MAX_LINKS = 1024;

/** The upload ticket: "edge_upl_" and 32 random bytes in base64url. */
export const TICKET_RE = /^edge_upl_[A-Za-z0-9_-]{43}$/;
export const ticketHash = (ticket: string): Buffer => createHash("sha256").update(ticket, "utf8").digest();

/** A UUIDv7: 48 bits of milliseconds, version, 74 random bits. */
export function uuidv7(now: number, random: (n: number) => Uint8Array = randomBytes): string {
  const b = Buffer.from(random(16));
  b.writeUIntBE(Math.floor(now), 0, 6);
  b[6] = (b[6]! & 0x0f) | 0x70;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const h = b.toString("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** What became of a carried call. */
export type Carried =
  | { kind: "answer"; answer: CallAnswer }
  | { kind: "withdrawn" }
  | { kind: "accepted" }
  | { kind: "lost" };

/** A link issued and not yet used: the answer key of its envelope, the keys its body is sealed with, its ticket hash. */
export interface Link {
  id: string; pending: PendingCall; keys: CallKeyPick; spec: EdgeC2ToolSpec; connectionId: string; personId: string;
  /** the sign-in link the tool call came through: the PUT is served only under the same link */
  signinLinkId: string;
  hash: Buffer; maxBytes: number; expiresAt: number;
  /** PUTs that reached the database, bodies read */
  tries: number; attempts: number;
}

export interface LaneDeps {
  db: EdgeQueryable;
  events: EdgeEvents;
  meta: { current(): EdgeMetaSnapshot };
  quota: Pick<EdgeQuota, "bytes">;
  keys: CallKeys;
  waiters: CallWaiters;
  /** the LISTEN connection: while it is down a waiter looks at its row every second */
  listener: { readonly up: boolean };
  /** the base address of the request the agent made: origin and sign-in link prefix (the caller's base, base.ts requestBase) */
  base(c: Pick<Caller, "base">): string;
  /** the gate of a PUT (gate.ts uploadGate); absent — every PUT is refused c2_off */
  uploadGate?: UploadGate;
  /** the per-address limiter of unauthenticated requests (a ticket that is not known counts as a failure) */
  limiter?: Pick<EdgeLimiter, "authAdmit">;
  now(): number;
  timer?: Timer;
  random?: (n: number) => Uint8Array;
  /**
   * optional overrides: the withdrawal deadline, the wait (instead of edge.calls_wait_sec), the sealed body bytes queued; for searches
   * the take deadline, the whole budget, the floor of the budget left to send and the places in flight (search-rank.ts)
   */
  limits?: Partial<{ withdrawMs: number; waitMs: number; maxQueuedBodyBytes: number; searchTakeMs: number; searchTotalMs: number;
                     searchFloorMs: number; searchInFlight: number; searchInFlightPerConnection: number }>;
}

/** What a wait reports about the lane: LaneHealth for write and status calls; nothing for a search (its breaker judges it). */
export interface HealthMarks {
  taken(): void;
  good(): void;
  notTaken(now: number): void;
  bad(now: number): void;
}
const NO_HEALTH: HealthMarks = { taken: () => undefined, good: () => undefined, notTaken: () => undefined, bad: () => undefined };

/** Health of the lane (9.5): calls nobody takes (cleared by a taken call), answers that do not open (cleared by a good answer). */
export class LaneHealth implements HealthMarks {
  private untaken = 0;
  private untilTaken = 0;
  private untilBad = 0;
  private probeAt = 0;
  constructor(private readonly events: Pick<EdgeEvents, "emit">) {}

  /** May a call go now: healthy, or the one probing call of the period. */
  admit(now: number): boolean {
    if (now >= Math.max(this.untilTaken, this.untilBad)) return true;
    if (now < this.probeAt) return false;
    this.probeAt = now + PROBE_EVERY_MS;
    return true;
  }
  get unhealthy(): boolean { return this.untilTaken > 0 || this.untilBad > 0; }
  /** A poll took a call: the lane carries calls again (an answer that did not open still needs a good answer). */
  taken(): void {
    this.untaken = 0;
    this.untilTaken = 0;
    if (!this.untilBad) this.probeAt = 0;
  }
  /** An answer opened and was sound. */
  good(): void {
    this.taken();
    this.untilBad = 0;
    this.probeAt = 0;
  }
  notTaken(now: number): void {
    if (++this.untaken < UNHEALTHY_AFTER_UNTAKEN) return;
    this.untaken = 0;
    this.untilTaken = Math.max(this.untilTaken, now + UNHEALTHY_MS);
    this.mark(now, UNHEALTHY_MS, "not_taken");
  }
  bad(now: number): void {
    this.untilBad = Math.max(this.untilBad, now + UNHEALTHY_BAD_MS);
    this.mark(now, UNHEALTHY_BAD_MS, "answer_bad");
  }
  private mark(now: number, ms: number, reason: string): void {
    this.probeAt = now + PROBE_EVERY_MS;
    this.events.emit("warn", "calls_lane_unhealthy", { reason, seconds: ms / 1000 });
  }
}

const text = (s: string): Array<{ type: "text"; text: string }> => [{ type: "text", text: s }];
const fill = (s: string, id: string): string => s.replace("{id}", id);
/** A memory_status id in the form the edge writes, or null. */
export const normalCallId = (raw: string): string | null => {
  const id = raw.trim().toLowerCase().replace(/^urn:uuid:/, "");
  return CALL_ID.test(id) ? id : null;
};
/** error.details of a refusal from inside, with the allowed keys only. */
export const allowedDetails = (d: Record<string, unknown> | undefined): Record<string, unknown> | null => {
  if (!d || typeof d !== "object") return null;
  const out: Record<string, unknown> = {};
  for (const k of DETAIL_KEYS) if (Object.hasOwn(d, k)) out[k] = d[k];
  return Object.keys(out).length ? out : null;
};
/** Does a structured answer validate against a schema — never an exception (an unknown keyword is a failed check). */
export const fitsSchema = (schema: Readonly<Record<string, unknown>>, data: unknown): boolean => {
  try {
    return validateInput(schema, structuredClone(data)).ok;
  } catch {
    return false;
  }
};

/** The result of the lane: an answer of the tool, or a refusal as text. */
const refused = (body: ToolErrorBody): LaneToolResult => toolError(body) as unknown as LaneToolResult;

/**
 * The text of a lane code (error-codes.json section 4, and quota_exceeded); an unknown code — the text of unreachable. vars
 * fill the placeholders ({limit} of too_large).
 */
export function laneRefusal(code: string, retryAfterSec?: number, vars: Readonly<Record<string, string | number>> = {}): ToolErrorBody {
  if (Object.hasOwn(EDGE_ERROR_TEXTS, code) && !["call_accepted", "call_answer_lost", "status_unavailable", "upload_busy"].includes(code)) {
    return refusal(code as EdgeRefusalCode, retryAfterSec, vars);
  }
  return { ...refusal("unreachable", retryAfterSec), code };
}

export class EdgeCallsLane implements CallsLane {
  readonly keys: CallKeys;
  readonly health: LaneHealth;
  readonly store: CallStore;
  /** search by meaning from outside: its breaker, places and caches — none of them shared with write calls */
  readonly searchBreaker: SearchBreaker;
  readonly searchSlots: SearchSlots;
  readonly searchCache = new SearchCache();
  /** rows of searches that had not ended when the search gave up: deleted by a later pass (id → when given up) */
  private readonly searchLeft = new Map<string, number>();
  private readonly links = new Map<string, Link>();
  /** the links by the hex of their ticket hash: a PUT finds its link in memory before any database trip */
  private readonly byTicket = new Map<string, string>();
  /** ids of rows a PUT is writing the body of now, and the people with a PUT in progress (one each) */
  private readonly uploading = new Set<string>();
  private readonly uploaders = new Set<string>();
  /** sealed bytes reserved by the bodies being written now (inline and PUT), by row id */
  private readonly reservations = new Map<string, number>();
  /** the admission of a body call of a person, one at a time in this process (the database lock holds across processes) */
  private readonly personTurns = new Map<string, Promise<unknown>>();
  /** times of the memory_status calls of each person in the last minute */
  private readonly statusTimes = new Map<string, number[]>();
  private sweeper: (() => void) | null = null;
  private stopped = false;
  /** each start begins a new run of the timer: a pass of an earlier run never schedules another */
  private run = 0;

  constructor(private readonly d: LaneDeps) {
    this.keys = d.keys;
    this.health = new LaneHealth(d.events);
    this.store = new CallStore(d.db);
    this.searchBreaker = new SearchBreaker(d.events);
    this.searchSlots = new SearchSlots(d.limits?.searchInFlight ?? SEARCH_IN_FLIGHT, d.limits?.searchInFlightPerConnection ?? SEARCH_IN_FLIGHT_PER_CONNECTION,
                                       d.timer ?? realTimer);
  }

  private settings() { return callsSettings(this.d.meta.current().settings); }
  get maxQueuedBodyBytes(): number { return this.d.limits?.maxQueuedBodyBytes ?? MAX_QUEUED_BODY_BYTES; }
  get deps(): LaneDeps { return this.d; }
  private random(n: number): Uint8Array { return (this.d.random ?? randomBytes)(n); }

  /**
   * At start (and again when writing is switched on after a stop, switch.ts): withdraw what an earlier run left queued or
   * waiting for a body; then the timer of the deadlines.
   */
  async start(): Promise<void> {
    if (this.sweeper) return;
    this.stopped = false;
    const run = ++this.run;
    try {
      // the calls this process still waits or uploads for are spared: the gate admits calls as soon as the snapshot says
      // on, which may be before this start
      await this.store.withdrawAtStart([...this.d.waiters.ids(), ...this.uploading, ...this.links.keys()]);
    } catch {
      // the database may not answer at start: the sweep withdraws orphans after 120 s
    }
    if (this.stopped || run !== this.run) return;
    const live = (): boolean => !this.stopped && run === this.run;
    const tick = (): void => {
      if (!live()) return;
      void this.sweep().finally(() => {
        if (live()) this.sweeper = (this.d.timer ?? realTimer)(tick, 1_000);
      });
    };
    this.sweeper = (this.d.timer ?? realTimer)(tick, 1_000);
  }

  stop(): void {
    this.stopped = true;
    this.run++;
    this.sweeper?.();
    this.sweeper = null;
    for (const l of this.links.values()) forgetCall(l.pending);
    this.links.clear();
    this.byTicket.clear();
  }

  /** Nothing in flight: no waiter, no upload link, no body being written, no search — the lane may stop without cutting a call. */
  idle(): boolean {
    return this.d.waiters.ids().length === 0 && this.links.size === 0 && this.uploading.size === 0 && this.reservations.size === 0
      && this.searchSlots.busy === 0;
  }

  /** The deadline timer runs now. */
  get sweeping(): boolean { return this.sweeper !== null; }

  /** One pass of the deadlines; the keys of links that expired are forgotten. */
  async sweep(): Promise<void> {
    const now = this.d.now();
    for (const [id, l] of this.links) if (l.expiresAt <= now && !this.uploading.has(id)) this.forgetLink(id);
    try {
      await this.store.sweep([...this.d.waiters.ids(), ...this.uploading, ...this.links.keys()]);
    } catch {
      // the next pass
    }
    for (const [id, at] of this.searchLeft) {
      // a row the inner side still holds after 15 minutes is left to the 24-hour sweep of the store
      if (now - at > 15 * 60_000) { this.searchLeft.delete(id); continue; }
      try {
        await this.store.takeAnswer(id);
        if (await this.store.dropEnded(id) || (await this.store.state(id)) === null) this.searchLeft.delete(id);
      } catch {
        break;
      }
    }
  }

  private busy(reason: string): LaneToolResult {
    this.d.events.emit("info", "calls_busy", { reason });
    return refused(refusal("busy", 1));
  }

  /** Keys and health before anything is sealed: null — go on. */
  private ready(): ({ keys: CallKeyPick } & { refusal?: undefined }) | { refusal: LaneToolResult; code: "c2_off" | "unreachable" } {
    const k = this.keys.pick(this.d.now(), true);
    if (!k.ok) return { refusal: refused(refusal("c2_off")), code: "c2_off" };
    if (!this.health.admit(this.d.now())) return { refusal: refused(refusal("unreachable", 30)), code: "unreachable" };
    return { keys: k };
  }

  /**
   * Room for a body of sealedBytes in the 256 MiB (9.5): the bytes are reserved for id at once, then compared with the whole
   * bodies in the database and every other reservation. Two that start together may both be refused, never both admitted
   * over the limit. false — no room (nothing stays reserved).
   */
  async reserveBytes(id: string, sealedBytes: number): Promise<boolean> {
    this.reservations.set(id, sealedBytes);
    let whole: number;
    try {
      whole = await this.store.chunkBytes();
    } catch (e) {
      this.reservations.delete(id);
      throw e;
    }
    let reserved = 0;
    for (const n of this.reservations.values()) reserved += n;
    if (whole + reserved > this.maxQueuedBodyBytes) {
      this.reservations.delete(id);
      return false;
    }
    return true;
  }
  releaseBytes(id: string): void { this.reservations.delete(id); }

  /** One admission of a body call of this person at a time in this process. */
  private async personTurn<T>(personId: string, fn: () => Promise<T>): Promise<T> {
    const prev = this.personTurns.get(personId) ?? Promise.resolve();
    const run = prev.then(fn, fn);
    const tail = run.catch(() => undefined);
    this.personTurns.set(personId, tail);
    try {
      return await run;
    } finally {
      if (this.personTurns.get(personId) === tail) this.personTurns.delete(personId);
    }
  }

  /** An inline body admitted for the person (its row), or false — the person's bodies in flight are at the cap. */
  private admitInline(c: Caller, id: string, blob: Parameters<CallStore["admitInline"]>[0]["blob"]): Promise<boolean> {
    return this.personTurn(c.personId, () => this.store.admitInline({ id, connectionId: c.connectionId, personId: c.personId, blob, max: MAX_BODY_CALLS_PER_PERSON }));
  }

  /** An upload link admitted (its row and ticket), or the cap of pending links of the connection or of the person. */
  private admitLink(c: Caller, id: string, blob: Parameters<CallStore["admitLink"]>[0]["blob"],
                    ticket: { hash: Buffer; maxBytes: number; ttlSec: number }): Promise<LinkAdmitted> {
    return this.personTurn(c.personId, () => this.store.admitLink({
      id, connectionId: c.connectionId, personId: c.personId, blob, ticket,
      perConnection: MAX_PENDING_LINKS_PER_CONNECTION, perPerson: MAX_PENDING_LINKS_PER_PERSON,
    }));
  }

  /**
   * upload_links_limit: the cap of pending links (details.limit) and the seconds until the first pending link of that scope
   * expires (retry_after, also in details). Nothing was written; no link was withdrawn.
   */
  private linksLimit(a: Extract<LinkAdmitted, { ok: false }>): LaneToolResult {
    this.d.events.emit("info", "calls_busy", { reason: `upload_links_${a.scope}` });
    const body = laneRefusal("upload_links_limit", a.retryAfterSec, { limit: a.limit, seconds: a.retryAfterSec });
    return refused({ ...body, details: { limit: a.limit, retry_after: a.retryAfterSec } });
  }

  /**
   * Wait for the answer of a row (9.4). The waiter is the one reserved before the row was written. The answer key is wiped
   * on every outcome. A database failure while waiting is "lost": the row may have been taken.
   */
  async carry(id: string, pending: PendingCall, waiter: CallWaiter, connectionId: string, sentAt = this.d.now(),
              o: { takeMs?: number; waitMs?: number; health?: HealthMarks } = {}): Promise<Carried> {
    try {
      return await this.carryOnce(id, pending, waiter, connectionId, sentAt, o);
    } catch {
      return { kind: "lost" };
    }
  }

  private async carryOnce(id: string, pending: PendingCall, waiter: CallWaiter, connectionId: string, sentAt: number,
                          o: { takeMs?: number; waitMs?: number; health?: HealthMarks }): Promise<Carried> {
    const health = o.health ?? this.health;
    const takeBy = sentAt + (o.takeMs ?? this.d.limits?.withdrawMs ?? WITHDRAW_MS);
    const waitUntil = sentAt + (o.waitMs ?? this.d.limits?.waitMs ?? this.settings().waitSec * 1000);
    let taken = false;
    try {
      for (let first = true; ; first = false) {
        const st = first ? "queued" : await this.store.state(id);
        if (st === "answered") {
          const blob = await this.store.takeAnswer(id);
          if (blob) {
            health.taken();
            try {
              const answer = openCallAnswer(pending, blob);
              health.good();
              return { kind: "answer", answer };
            } catch (e) {
              // an answer that does not open: a fault of the lane (keys, transport), not of one tool
              this.answerBad(connectionId, e instanceof CallWireError ? `open_${e.code}` : "open", health);
              return { kind: "lost" };
            }
          }
        }
        if (st === "taken" || st === "running" || st === "answered" || st === "closed") {
          if (!taken) health.taken();
          taken = true;
        }
        const now = this.d.now();
        if (st === "queued" && now >= takeBy) {
          if (await this.store.withdraw(id)) {
            health.notTaken(now);
            return { kind: "withdrawn" };
          }
          taken = true;
          continue;
        }
        if (st === null || st === "withdrawn") return { kind: taken ? "accepted" : "withdrawn" };
        if (st === "expired" || st === "closed") return { kind: "accepted" };
        if (taken && now >= waitUntil) return { kind: "accepted" };
        const end = taken ? waitUntil : takeBy;
        const ms = this.d.listener.up ? end - now : Math.min(1_000, end - now);
        const r = await waiter.wait(Math.max(0, ms));
        if (r === "closed") return { kind: taken ? "accepted" : (await this.store.withdraw(id).catch(() => false)) ? "withdrawn" : "accepted" };
      }
    } finally {
      forgetCall(pending);
      waiter.done();
    }
  }

  /** call_answer_bad {reason: a code}; health — the answer did not open: marked there (LaneHealth: unhealthy for 2 minutes). */
  private answerBad(connectionId: string, reason: string, health?: HealthMarks): void {
    this.d.events.emit("error", "call_answer_bad", { connection_id: connectionId, reason: reason.replace(/[^a-z0-9_]/gi, "_").slice(0, 64) });
    health?.bad(this.d.now());
  }

  /**
   * An answer of a tool call that opened (a tool call and a PUT alike): the structured answer, a refusal of the tool or of
   * the lane, or "lost" — never an exception, whatever the answer holds.
   */
  judge(connectionId: string, spec: EdgeC2ToolSpec, id: string, a: CallAnswer):
    { kind: "done"; text: string; structured: Record<string, unknown> } | { kind: "refused"; body: ToolErrorBody } | { kind: "lost" } {
    if (a.verdict === "done" && a.result) {
      if (!a.result.ok) {
        const e = a.result.error;
        if (!e || typeof e.code !== "string" || typeof e.message !== "string") return this.judgedLost(connectionId, "done_without_error");
        const details = allowedDetails(e.details);
        return { kind: "refused", body: { code: e.code, message: e.message, ...(e.retry_after ? { retry_after: e.retry_after } : {}), ...(details ? { details } : {}) } };
      }
      const structured = a.result.structured ?? {};
      if (!fitsSchema(spec.outputSchema, structured)) return this.judgedLost(connectionId, "output_schema");
      return { kind: "done", text: a.result.text ?? "", structured };
    }
    if ((a.verdict === "refused" || a.verdict === "retry") && a.code) {
      const retry = a.verdict === "retry" ? Math.ceil((a.retry_after_ms ?? 1000) / 1000) : undefined;
      return { kind: "refused", body: laneRefusal(a.code, retry, { limit: this.bodyLimitMib() }) };
    }
    return this.judgedLost(connectionId, `verdict_${String(a.verdict)}`);
  }

  private judgedLost(connectionId: string, reason: string): { kind: "lost" } {
    this.answerBad(connectionId, reason);
    return { kind: "lost" };
  }

  private bodyLimitMib(): number { return Math.floor(Math.min(this.settings().bodyMaxMib * MIB, MAX_BODY_BYTES) / MIB); }

  /** A carried tool call as a tool result: the tool answer, or the text of the lane. */
  private toolResult(c: Caller, spec: EdgeC2ToolSpec, id: string, out: Carried): LaneToolResult {
    if (out.kind === "withdrawn") return refused(refusal("unreachable", 30));
    if (out.kind === "accepted") return { content: text(fill(EDGE_ERROR_TEXTS.call_accepted!.text, id)), structuredContent: { call: { id, state: "accepted" } } };
    if (out.kind === "lost") return this.lost(id);
    const j = this.judge(c.connectionId, spec, id, out.answer);
    if (j.kind === "lost") return this.lost(id);
    if (j.kind === "refused") return refused(j.body);
    return { content: text(j.text), structuredContent: j.structured };
  }

  private lost(id: string): LaneToolResult {
    return refused({ code: "call_answer_lost", message: fill(EDGE_ERROR_TEXTS.call_answer_lost!.text, id), details: { call_id: id } });
  }

  /**
   * A row was (or may have been) written and the call failed before its wait: withdrawn or abandoned now — certain, nothing
   * was written; the row absent — nothing was written; anything else (the database did not answer, the row was taken) —
   * "the answer was lost" with the id.
   */
  private async failedAfterInsert(id: string): Promise<LaneToolResult> {
    try {
      if (await this.store.withdraw(id) || await this.store.abandon(id)) return refused(refusal("unreachable", 30));
      const st = await this.store.state(id);
      if (st === null || st === "withdrawn") return refused(refusal("unreachable", 30));
    } catch {
      // unknown: the row may be queued and taken
    }
    return this.lost(id);
  }

  /** A tool call (9.1, 9.4): sealed, queued, waited for. */
  async call(c: Caller, spec: EdgeC2ToolSpec, input: Record<string, unknown>): Promise<LaneToolResult> {
    const s = this.settings();
    const args = { ...input };
    let body: Buffer | null = null;
    if (spec.body) {
      const raw = args[spec.body.argument];
      delete args[spec.body.argument];
      // a meeting's check of its participants (check_only) carries no transcript: no link, a call with no body
      const bodyless = spec.name === "memory_meeting_upload" && args.check_only === true;
      if (raw === undefined && !bodyless) return this.link(c, spec, args);
      if (raw !== undefined && spec.body.encoding === "base64") {
        const b64 = String(raw);
        if (b64.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(b64)) throw invalid(`${spec.body.argument}: must be base64`);
        body = Buffer.from(b64, "base64");
      } else if (raw !== undefined) body = Buffer.from(String(raw), "utf8");
    }
    const id = uuidv7(this.d.now(), (n) => this.random(n));
    try {
      const limit = Math.min(s.bodyMaxMib * MIB, MAX_BODY_BYTES);
      if (body && body.byteLength > limit) return refused(refusal("too_large", undefined, { limit: Math.floor(limit / MIB) }));
      const r = this.ready();
      if (r.refusal) return r.refusal;
      if (this.d.waiters.full) return this.busy("waiting");
      try {
        if (body) {
          if (!(await this.reserveBytes(id, sealedSizeOf(body.byteLength)))) return this.busy("bodies");
          const q = await this.d.quota.bytes(c.personId, "c2_mib", body.byteLength, this.d.meta.current().settings);
          if (!q.ok) return refused(quotaRefusal(q));
        }
      } catch {
        return refused(refusal("unreachable", 30));
      }
      let sealed;
      try {
        sealed = sealCall({
          key: r.keys.callKey, signer: r.keys.signer, id, kind: "call",
          fields: { connection_id: c.connectionId, tool: spec.name, arguments: args, ...(spec.body && body ? { body: { field: spec.body.field, by: "inline" as const } } : {}),
                    host: c.host, ...(c.ipPrefix ? { ip_prefix: c.ipPrefix } : {}) },
        });
      } catch (e) {
        if (e instanceof CallWireError && e.code === "call_too_large") throw invalid("arguments: the call is too large to send from outside");
        throw e;
      }
      const waiter = this.d.waiters.reserve(id);
      if (!waiter) {
        forgetCall(sealed.pending);
        return this.busy("waiting");
      }
      let written = false;
      try {
        if (body) {
          if (!(await this.admitInline(c, id, sealed.blob))) {
            forgetCall(sealed.pending);
            waiter.done();
            return this.busy("person");
          }
          written = true;
          const b = body;
          const done = await this.writeBody(id, r.keys, (async function* () { yield b; })(), b.byteLength);
          if (done.kind !== "ok" || !(await this.store.bodyDone(id, done.head, done.records, done.sealedBytes))) throw new Error("body");
        } else {
          written = true;
          await this.store.insert({ id, kind: 1, connectionId: c.connectionId, personId: c.personId, state: "queued", blob: sealed.blob });
        }
      } catch {
        forgetCall(sealed.pending);
        waiter.done();
        return written ? await this.failedAfterInsert(id) : refused(refusal("unreachable", 30));
      } finally {
        this.releaseBytes(id);
      }
      return this.toolResult(c, spec, id, await this.carry(id, sealed.pending, waiter, c.connectionId));
    } finally {
      this.releaseBytes(id);
      body?.fill(0);
    }
  }

  /**
   * The body of a row, sealed chunk by chunk as it is read (calls.md 5): one plaintext chunk in memory at a time, zeroed by
   * the sealer; each sealed record is written before the next piece is read. Over max — "too_large" (nothing kept); a source
   * that breaks — "broken". The records written are dropped on any outcome but "ok".
   */
  async writeBody(id: string, keys: CallKeyPick, source: AsyncIterable<Uint8Array>, max: number):
    Promise<{ kind: "ok"; head: SealedCallBodyHead; records: number; sealedBytes: number; bytes: number } | { kind: "too_large" | "broken"; bytes: number }> {
    const sealer = startCallBody({ key: keys.callKey, signer: keys.signer, id });
    const buf = Buffer.alloc(CHUNK);
    let used = 0;
    let seq = 0;
    let bytes = 0;
    let finished = false;
    try {
      for await (const piece of source) {
        try {
          bytes += piece.byteLength;
          if (bytes > max) return { kind: "too_large", bytes };
          let off = 0;
          while (off < piece.byteLength) {
            const n = Math.min(CHUNK - used, piece.byteLength - off);
            buf.set(piece.subarray(off, off + n), used);
            used += n;
            off += n;
            if (used === CHUNK) {
              const rec = sealer.chunk(buf);
              used = 0;
              await this.store.record(id, seq++, rec);
            }
          }
        } finally {
          if (piece instanceof Uint8Array) piece.fill(0);
        }
      }
      if (used > 0 || seq === 0) await this.store.record(id, seq++, sealer.chunk(buf.subarray(0, used)));
      const sum = sealer.finish();
      finished = true;
      await this.store.record(id, seq, sum.trailer);
      return { kind: "ok", head: sealer.head, records: sum.records, sealedBytes: sum.sealedBytes, bytes };
    } catch (e) {
      if (e instanceof CallWireError && e.code === "call_too_large") return { kind: "too_large", bytes };
      return { kind: "broken", bytes };
    } finally {
      buf.fill(0);
      if (!finished) {
        sealer.abort();
        await this.store.dropRecords(id).catch(() => undefined);
      }
    }
  }

  /** A body tool without its body (9.6): the envelope sealed, the row awaiting_body and its ticket in one step, a one-time link. */
  private async link(c: Caller, spec: EdgeC2ToolSpec, args: Record<string, unknown>): Promise<LaneToolResult> {
    const s = this.settings();
    const r = this.ready();
    if (r.refusal) return r.refusal;
    if (this.links.size >= MAX_LINKS) return this.busy("links");
    const id = uuidv7(this.d.now(), (n) => this.random(n));
    let sealed;
    try {
      sealed = sealCall({
        key: r.keys.callKey, signer: r.keys.signer, id, kind: "call",
        fields: { connection_id: c.connectionId, tool: spec.name, arguments: args, body: { field: spec.body!.field, by: "link" },
                  host: c.host, ...(c.ipPrefix ? { ip_prefix: c.ipPrefix } : {}) },
      });
    } catch (e) {
      if (e instanceof CallWireError && e.code === "call_too_large") throw invalid("arguments: the call is too large to send from outside");
      throw e;
    }
    const ticket = `edge_upl_${Buffer.from(this.random(32)).toString("base64url")}`;
    const hash = ticketHash(ticket);
    const maxBytes = Math.min(s.bodyMaxMib * MIB, MAX_BODY_BYTES);
    let expiresAt: Date | null;
    try {
      const a = await this.admitLink(c, id, sealed.blob, { hash, maxBytes, ttlSec: s.uploadLinkSec });
      if (!a.ok) {
        forgetCall(sealed.pending);
        return this.linksLimit(a);
      }
      expiresAt = a.expiresAt;
    } catch {
      forgetCall(sealed.pending);
      // one transaction: on failure neither the row nor the ticket exists (without a transaction the row is withdrawn)
      await this.store.abandon(id).catch(() => undefined);
      return refused(refusal("unreachable", 30));
    }
    this.links.set(id, { id, pending: sealed.pending, keys: r.keys, spec, connectionId: c.connectionId, personId: c.personId, signinLinkId: c.linkId, hash, maxBytes,
                         expiresAt: this.d.now() + s.uploadLinkSec * 1000, tries: 0, attempts: 0 });
    this.byTicket.set(hash.toString("hex"), id);
    const url = `${this.d.base(c)}/api/v1/uploads/${ticket}`;
    const command = `curl --fail-with-body -T <file> '${url}'`;
    const expires = (expiresAt ?? new Date(this.d.now() + s.uploadLinkSec * 1000)).toISOString();
    return {
      content: text(`Upload the file with one PUT to the link (it works once, until ${expires}, at most ${maxBytes} bytes): ${command}. The answer of the PUT is the answer of the call; memory_status with call_id ${id} tells the state. Up to ${MAX_PENDING_LINKS_PER_CONNECTION} links of this connection may wait for their files at a time; upload the files one after another.`),
      structuredContent: { mode: "upload", upload: { url, method: "PUT", expires_at: expires, max_bytes: maxBytes }, command, call: { id, state: "awaiting_body" } },
    };
  }

  /** PUT /api/v1/uploads/<ticket> (upload.ts). */
  upload(req: Request, client: EdgeClient, via: RequestLink): Promise<Response> {
    return serveUpload(this, req, client, via);
  }

  /** The link of a ticket, from memory (no database trip): null — unknown here, used up or expired. */
  linkOf(hash: Buffer): Link | null {
    const id = this.byTicket.get(hash.toString("hex"));
    const l = id ? this.links.get(id) : undefined;
    return l && l.expiresAt > this.d.now() ? l : null;
  }
  /** The PUT queued the row: the answer key goes to its waiter (carry wipes it). */
  dropLink(callId: string): void {
    const l = this.links.get(callId);
    if (l) this.byTicket.delete(l.hash.toString("hex"));
    this.links.delete(callId);
  }
  /** A link given up: its keys forgotten here (its row is withdrawn by the caller or by the sweep). */
  forgetLink(callId: string): void {
    const l = this.links.get(callId);
    if (l) forgetCall(l.pending);
    this.dropLink(callId);
  }
  get waitersFull(): boolean { return this.d.waiters.full; }
  reserveWaiter(id: string): CallWaiter | null { return this.d.waiters.reserve(id); }
  /** One PUT in progress per person: false — this person has one. */
  startUpload(callId: string, personId: string): boolean {
    if (this.uploaders.has(personId)) return false;
    this.uploaders.add(personId);
    this.uploading.add(callId);
    return true;
  }
  endUpload(callId: string, personId: string): void {
    this.uploaders.delete(personId);
    this.uploading.delete(callId);
  }

  /**
   * memory_search in mode hybrid or semantic, carried inside (calls.md 21): the ids, chunk ids and scores of the inner search as this
   * person (open records only), or why the search runs by words. Never an exception and never a write; LaneHealth is neither
   * read nor marked — the search breaker judges this path alone. The arguments are exactly query, mode, limit and filters.
   */
  async rank(c: Caller, args: InnerSearchArgs): Promise<RankOutcome> {
    const started = this.d.now();
    if (!this.settings().searchSemantic) return fallback("off");
    const key = SearchCache.key(c.personId, args);
    const cached = this.searchCache.get(key, started);
    if (cached) return cached;
    if (this.searchCache.noModelNow(started)) return fallback("no_model");
    const keys = this.keys.pick(started, true);
    if (!keys.ok) return fallback("off");
    if (!this.searchBreaker.admit(started)) return fallback("late");
    const total = this.d.limits?.searchTotalMs ?? SEARCH_TOTAL_MS;
    // over the cap: wait for a place inside the budget rather than fall back at once
    const release = await this.searchSlots.acquire(c.connectionId, total);
    if (!release) {
      this.d.events.emit("info", "calls_busy", { reason: "search" });
      return fallback("late");
    }
    try {
      return await this.rankNow(c, args, key, keys, started + total);
    } catch {
      return fallback("late");
    } finally {
      release();
    }
  }

  private async rankNow(c: Caller, args: InnerSearchArgs, key: string, keys: CallKeyPick, deadline: number): Promise<RankOutcome> {
    // the wait for a place used up the budget: not sent, and the breaker is not told (load, not a fault of the lane)
    if (deadline - this.d.now() < (this.d.limits?.searchFloorMs ?? SEARCH_SEND_FLOOR_MS)) return fallback("late");
    if (this.d.waiters.full) {
      this.d.events.emit("info", "calls_busy", { reason: "waiting" });
      return fallback("late");
    }
    const id = uuidv7(this.d.now(), (n) => this.random(n));
    let sealed;
    try {
      sealed = sealCall({
        key: keys.callKey, signer: keys.signer, id, kind: "call",
        fields: { connection_id: c.connectionId, tool: "memory_search",
                  arguments: { query: args.query, mode: args.mode, limit: args.limit, filters: { ...args.filters } },
                  host: c.host, ...(c.ipPrefix ? { ip_prefix: c.ipPrefix } : {}) },
      });
    } catch {
      return fallback("unavailable");
    }
    const waiter = this.d.waiters.reserve(id);
    if (!waiter) {
      forgetCall(sealed.pending);
      this.d.events.emit("info", "calls_busy", { reason: "waiting" });
      return fallback("late");
    }
    try {
      await this.store.insert({ id, kind: 1, connectionId: c.connectionId, personId: c.personId, state: "queued", blob: sealed.blob });
    } catch {
      forgetCall(sealed.pending);
      waiter.done();
      await this.dropSearchRow(id);
      return fallback("unavailable");
    }
    const sentAt = this.d.now();
    const left = Math.max(0, deadline - sentAt);
    const fullTake = this.d.limits?.searchTakeMs ?? SEARCH_TAKE_MS;
    const takeMs = Math.min(fullTake, left);
    const out = await this.carry(id, sealed.pending, waiter, c.connectionId, sentAt, { takeMs, waitMs: left, health: NO_HEALTH });
    await this.dropSearchRow(id);
    return this.judgeSearch(c, key, out, takeMs < fullTake);
  }

  /**
   * The outcome of a search call: ranked ids, or the reason of the search by words; the breaker and the caches follow it.
   * shortTake — the take time was cut short by the budget: not being taken in it is load, not a failure of the lane.
   */
  private judgeSearch(c: Caller, key: string, out: Carried, shortTake: boolean): RankOutcome {
    const now = this.d.now();
    if (out.kind === "withdrawn" && shortTake) return fallback("late");
    // not taken in the full take time, taken and not answered in time, an answer that did not open: the path does not work now
    if (out.kind !== "answer") {
      this.searchBreaker.fail(now);
      return fallback("late");
    }
    const a = out.answer;
    if (a.verdict === "done" && a.result?.ok === true) {
      const r = readSearchAnswer(a.result.structured);
      if (!r) return this.searchBad(c, now, "search_shape");
      this.searchBreaker.ok();
      if (r.semantic) {
        this.searchCache.put(key, now, r.reranked, r.hits);
        return { kind: "ranked", reranked: r.reranked, hits: r.hits };
      }
      if (r.reason === "unavailable") return fallback("unavailable");
      this.searchCache.noModel(now);
      return fallback("no_model");
    }
    // a refusal is an answer of a working lane: not a failure of the path
    if ((a.verdict === "refused" || a.verdict === "retry") && typeof a.code === "string") {
      this.searchBreaker.ok();
      if (a.code === "busy") return fallback("late");
      if (a.code === "search_off") return fallback("off");
      return fallback("unavailable");
    }
    if (a.verdict === "done" && a.result?.ok === false) {
      this.searchBreaker.ok();
      return fallback("unavailable");
    }
    return this.searchBad(c, now, `search_verdict_${String(a.verdict)}`);
  }

  private searchBad(c: Caller, now: number, reason: string): RankOutcome {
    this.answerBad(c.connectionId, reason);
    this.searchBreaker.fail(now);
    return fallback("late");
  }

  /**
   * The row of a search is deleted when the search ends: a queued row is withdrawn first, an answer nobody will read is closed
   * (wiped) — then the ended row goes. A row the inner side still holds (taken, running) is deleted by a later pass of the
   * timer once it has ended.
   */
  private async dropSearchRow(id: string): Promise<void> {
    try {
      await this.store.withdraw(id);
      await this.store.takeAnswer(id);
      if (await this.store.dropEnded(id)) return;
      if ((await this.store.state(id)) === null) return;
    } catch {
      // a later pass
    }
    if (this.searchLeft.size < 10_000) this.searchLeft.set(id, this.d.now());
  }

  /** memory_status (9.7). */
  async status(c: Caller, rawId: string): Promise<LaneToolResult> {
    const callId = normalCallId(rawId);
    if (!callId) return refused(notFound().body());
    const ok = (state: string, extra: Record<string, unknown> = {}, words = `The call ${callId}: ${state}.`): LaneToolResult =>
      ({ content: text(words), structuredContent: { call: { id: callId, state }, ...extra } });
    // the state of a call that may have been carried out cannot be read now: never "nothing was written"
    const unknown = (retryAfter = 60): LaneToolResult =>
      refused({ code: "status_unavailable", message: fill(EDGE_ERROR_TEXTS.status_unavailable!.text, callId), retry_after: retryAfter, details: { call_id: callId } });
    const now = this.d.now();
    const times = (this.statusTimes.get(c.personId) ?? []).filter((t) => t > now - 60_000);
    if (times.length >= STATUS_PER_MINUTE) {
      this.statusTimes.set(c.personId, times);
      return refused(refusal("rate_limited", Math.max(1, Math.ceil((times[0]! + 60_000 - now) / 1000))));
    }
    times.push(now);
    this.statusTimes.set(c.personId, times);
    if (this.statusTimes.size > 10_000) for (const [k, v] of this.statusTimes) if (!v.some((t) => t > now - 60_000)) this.statusTimes.delete(k);
    let row;
    try {
      row = await this.store.callOf(callId, c.connectionId, STATUS_EXPIRE_SEC);
    } catch {
      return unknown();
    }
    if (!row) return refused(notFound().body());
    if (row.takes === 0) {
      if (row.state === "awaiting_body") return ok("awaiting_body");
      if (row.state === "withdrawn") return ok("not_run");
      if (row.state === "queued") return ok("in_transit");
    }
    // a row a poll has taken at any time: only the inner record says what became of it
    const r = this.ready();
    if (r.refusal) return r.code === "c2_off" ? r.refusal : unknown(30);
    if (this.d.waiters.full) {
      this.d.events.emit("info", "calls_busy", { reason: "waiting" });
      return unknown(5);
    }
    const id = uuidv7(this.d.now(), (n) => this.random(n));
    let sealed;
    try {
      sealed = sealCall({
        key: r.keys.callKey, signer: r.keys.signer, id, kind: "status",
        fields: { connection_id: c.connectionId, call_id: callId, ...(row.old ? { expire: true as const } : {}), host: c.host },
      });
    } catch {
      return unknown();
    }
    const waiter = this.d.waiters.reserve(id);
    if (!waiter) {
      forgetCall(sealed.pending);
      return unknown(5);
    }
    try {
      await this.store.insert({ id, kind: 2, connectionId: c.connectionId, personId: c.personId, state: "queued", blob: sealed.blob });
    } catch {
      forgetCall(sealed.pending);
      waiter.done();
      return unknown();
    }
    const out = await this.carry(id, sealed.pending, waiter, c.connectionId);
    if (out.kind === "accepted") return ok("in_transit");
    if (out.kind !== "answer") return unknown();
    const a = out.answer;
    if (a.verdict === "status" && a.state) {
      if (a.state === "absent") return ok("in_transit");
      if (a.state !== "done") return ok(a.state);
      const res = a.result;
      if (!res) return this.statusBad(c, "status_without_result", unknown);
      if (res.ok) {
        const result = res.structured ?? {};
        // the second line of defence (10): the result must be an answer some C2 tool may give from outside
        if (!EDGE_C2_TOOLS.some((t) => fitsSchema(t.outputSchema, result))) return this.statusBad(c, "status_result_schema", unknown);
        return ok("done", { result }, res.text ?? `The call ${callId}: done.`);
      }
      if (!res.error || typeof res.error.code !== "string" || typeof res.error.message !== "string") return this.statusBad(c, "status_without_error", unknown);
      return ok("done", { error: { code: res.error.code, message: res.error.message } }, `The call ${callId} is done; the tool refused: ${res.error.code}: ${res.error.message}`);
    }
    if ((a.verdict === "refused" || a.verdict === "retry") && a.code && STATUS_OWN_CODES.has(a.code)) return refused(laneRefusal(a.code));
    if (a.verdict === "refused" || a.verdict === "retry") return unknown(a.verdict === "retry" ? Math.ceil((a.retry_after_ms ?? 1000) / 1000) : 60);
    return this.statusBad(c, `verdict_${String(a.verdict)}`, unknown);
  }

  private statusBad(c: Caller, reason: string, unknown: () => LaneToolResult): LaneToolResult {
    this.answerBad(c.connectionId, reason);
    return unknown();
  }
}
