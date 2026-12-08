// Daily per-person quotas on the edge (security modes: observe and enforce):
//   - kinds — mcp-tools-edge.json#/quota/kinds (QUOTA_KINDS below; edge_quota_day.kind in schema file e01); which kind a
//     tool spends — EDGE_TOOL_QUOTA in tools.gen.ts of edge-mcp; the originals route spends originals and originals_mib;
//   - counting is in the edge database: edge_quota_take adds and returns the total in one statement (parallel calls from any
//     of the person's connections and programs do not lose an increment: one counter row per person, kind and day). The
//     process does not see the counter table — only the function;
//   - the day follows the zone edge.quota_daily.tz (default UTC);
//   - mode edge.quota_mode: observe (default) never refuses and counts everything; enforce refuses with
//     quota_exceeded and the reset time (retry_after — seconds to the start of the next day) when the call with its increment
//     would exceed the limit. In enforce only what passed is counted: a refusal does not touch the counter (a big file over the
//     quota does not eat the rest left for small ones, a text_tokens refusal does not spend read). Check and increment are one
//     database statement (QUOTA_SQL): the counter row stays locked to its end, a parallel call of the same person sees the total after the first;
//   - events — one per person, kind and day. observe — quota_would_refuse {kind, count}: written by the call on which the total
//     first crossed the limit (total before increment ≤ limit < total after) — exactly one such call, across restarts too.
//     enforce — quota_refused: written by the first refusal to a person by kind per day in this process, also when the limit
//     was crossed still in observe or the limit was lowered mid-day; after a process restart — one more, which is acceptable;
//   - text_tokens is counted after the answer: ceil(answer characters / 4). The answer on which the limit is exceeded is still
//     given; the refusal starts with the next call: before a call the text_tokens total is checked without an increment. In
//     observe the event is written by the answer that crossed the limit; in enforce the given answer writes none — the refusal of the next call does;
//   - *_mib kinds are compared in bytes: limit × 1 MiB; the event count is in MiB (rounded up);
//   - a database failure while counting: observe — the call goes on (observation does not hinder work), enforce — the error
//     goes up (closed when unknown): the call gets the same error as when the tool itself fails;
//   - counters older than QUOTA_KEEP_DAYS days are removed by edge_quota_gc on a timer of edge-mcp (start/stop: at once on
//     start and then hourly; EXECUTE is granted to edge_mcp only). A failed cleanup waits for the next hour.
// Defaults as in contracts/schema/04-seed.sql (edge.quota_daily); packages/edge-core/test/quota.test.ts keeps them equal.
import type { EdgeEvents } from "./log.ts";
import type { EdgeQueryable } from "./pools.ts";

export const QUOTA_KINDS = ["search", "read", "list", "text_tokens", "originals", "originals_mib", "c2_items", "c2_mib"] as const;
export type QuotaKind = (typeof QUOTA_KINDS)[number];
/** Kinds whose limit is in MiB and whose count is in bytes. */
export const QUOTA_BYTE_KINDS: ReadonlySet<QuotaKind> = new Set<QuotaKind>(["originals_mib", "c2_mib"]);
/** Default limits (seed edge.quota_daily; c2 — 500 items and 200 MiB). */
export const QUOTA_DAILY_DEFAULTS: Readonly<Record<QuotaKind, number>> = {
  search: 1500, read: 3000, list: 1500, text_tokens: 5_000_000, originals: 200, originals_mib: 500, c2_items: 500, c2_mib: 200,
};
export const QUOTA_TZ_DEFAULT = "UTC";
/** How many days counters are kept (cleanup of rows older than 8 days). */
export const QUOTA_KEEP_DAYS = 8;
/** How often cleanup is called, ms. */
export const QUOTA_GC_EVERY_MS = 3_600_000;
export const MIB = 1024 * 1024;
/** Answer characters per text_tokens token. */
export const CHARS_PER_TOKEN = 4;
/** How many "refusal already recorded" marks (person, kind, day) the process keeps; beyond that the oldest are pushed out. */
export const QUOTA_REFUSED_KEYS = 100_000;

/**
 * Quota queries to the edge database. The order of edge_quota_take calls in one statement is held by the «0 * x.count» references to the previous one
 * (before: text_tokens, the call's kind and only then the increment; original: originals, originals_mib, then the increments): the planner does not
 * fold a column reference, and without it in observe ($6 = true — fits folds into a constant) the increment could
 * run before the read. The order of counter rows is always the same — parallel calls of a person do not wait for each other in a cycle.
 * The very first touch of a row (increment 0) locks it until the end of the statement — the limit check and the increment see one and the
 * same total. fits — whether to add: $6 (observe) — always; otherwise only when the call with its increment fits the limit.
 *   take     — $3 kind, $4 units, $5 bytes: add and return the total (after the answer, C2, reading the total by adding 0);
 *   before   — $3 the call's kind, $4 its limit, $5 the text_tokens limit (null — do not check): +1 to the kind if fits;
 *   original — $3 file bytes, $4 item limit, $5 byte limit: +1 item and +bytes if fits;
 *   bytes    — $3 a byte kind, $4 bytes, $5 its limit in bytes: +bytes if fits (the count of the kind is not used);
 *   bytesFit — the same question without adding anything (a body announced before it is read).
 */
export const QUOTA_SQL = {
  take: "SELECT count, bytes FROM edge_quota_take($1::uuid, $2::date, $3::text, $4::bigint, $5::bigint)",
  before: `SELECT x.count AS tokens, p.count AS prev, a.count AS n, d.fits
  FROM edge_quota_take($1::uuid, $2::date, 'text_tokens', 0, 0) x
  CROSS JOIN LATERAL edge_quota_take($1::uuid, $2::date, $3::text, 0 * x.count, 0) p
  CROSS JOIN LATERAL (SELECT $6::boolean OR (($5::bigint IS NULL OR x.count <= $5::bigint) AND p.count + 1 <= $4::bigint) AS fits) d
  CROSS JOIN LATERAL edge_quota_take($1::uuid, $2::date, $3::text, CASE WHEN d.fits THEN 1 ELSE 0 END + 0 * p.count, 0) a`,
  original: `SELECT f.count AS prev_files, m.bytes AS prev_bytes, a.count AS files, b.bytes AS bytes, d.fits
  FROM edge_quota_take($1::uuid, $2::date, 'originals', 0, 0) f
  CROSS JOIN LATERAL edge_quota_take($1::uuid, $2::date, 'originals_mib', 0 * f.count, 0) m
  CROSS JOIN LATERAL (SELECT $6::boolean OR (f.count + 1 <= $4::bigint AND m.bytes + $3::bigint <= $5::bigint) AS fits) d
  CROSS JOIN LATERAL edge_quota_take($1::uuid, $2::date, 'originals', CASE WHEN d.fits THEN 1 ELSE 0 END + 0 * m.count, 0) a
  CROSS JOIN LATERAL edge_quota_take($1::uuid, $2::date, 'originals_mib', CASE WHEN d.fits THEN 1 ELSE 0 END + 0 * a.count,
                                     CASE WHEN d.fits THEN $3::bigint ELSE 0 END) b`,
  bytesFit: "SELECT p.bytes AS prev, p.bytes + $4::bigint <= $5::bigint AS fits FROM edge_quota_take($1::uuid, $2::date, $3::text, 0, 0) p",
  bytes: `SELECT p.bytes AS prev, d.fits
  FROM edge_quota_take($1::uuid, $2::date, $3::text, 0, 0) p
  CROSS JOIN LATERAL (SELECT p.bytes + $4::bigint <= $5::bigint AS fits) d
  CROSS JOIN LATERAL edge_quota_take($1::uuid, $2::date, $3::text, 0 * p.count, CASE WHEN d.fits THEN $4::bigint ELSE 0 END) a`,
} as const;

export type QuotaMode = "observe" | "enforce";
export interface QuotaSettings { mode: QuotaMode; limits: Readonly<Record<QuotaKind, number>>; tz: string }

/** What a call spends: a kind before the call (one each), text_tokens after the answer. null — nothing. */
export interface QuotaSpend { take: string | null; textTokens: boolean }

/** Over the limit: kind, limit, total with this call (in MiB for *_mib), seconds to the reset and the reset moment itself. */
export interface QuotaOver { kind: QuotaKind; limit: number; count: number; retryAfter: number; resetsAt: string }
export type QuotaVerdict = { ok: true } | ({ ok: false } & QuotaOver);

type Num = string | number;
type BeforeRow = { tokens: Num; prev: Num; n: Num; fits: boolean };
type OriginalRow = { prev_files: Num; prev_bytes: Num; files: Num; bytes: Num; fits: boolean };

const isKind = (k: unknown): k is QuotaKind => typeof k === "string" && (QUOTA_KINDS as readonly string[]).includes(k);
const TZ_FORM = /^[A-Za-z][A-Za-z0-9_+-]*(\/[A-Za-z0-9_+-]+){0,2}$/;
const formats = new Map<string, Intl.DateTimeFormat>();

/** Date and time format of a zone; an unknown zone — null. */
function formatOf(tz: string): Intl.DateTimeFormat | null {
  if (typeof tz !== "string" || tz.length > 64 || !TZ_FORM.test(tz)) return null;
  let f = formats.get(tz);
  if (!f) {
    try {
      f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    } catch {
      return null;
    }
    if (formats.size > 64) formats.clear();
    formats.set(tz, f);
  }
  return f;
}

/** Quota settings from the edge_meta.settings snapshot: a malformed value — the default (a kind without a number — its seed limit). */
export function quotaSettings(settings: Readonly<Record<string, unknown>>): QuotaSettings {
  const raw = settings.quota_daily;
  const daily = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const limits = {} as Record<QuotaKind, number>;
  for (const k of QUOTA_KINDS) {
    const v = daily[k];
    limits[k] = typeof v === "number" && Number.isSafeInteger(v) && v >= 0 ? v : QUOTA_DAILY_DEFAULTS[k];
  }
  const tz = typeof daily.tz === "string" && formatOf(daily.tz) ? daily.tz : QUOTA_TZ_DEFAULT;
  return { mode: settings.quota_mode === "enforce" ? "enforce" : "observe", limits, tz };
}

function parts(nowMs: number, tz: string): Record<string, number> {
  const f = formatOf(tz) ?? formatOf(QUOTA_TZ_DEFAULT)!;
  const out: Record<string, number> = {};
  for (const p of f.formatToParts(new Date(nowMs))) if (p.type !== "literal") out[p.type] = Number(p.value);
  return out;
}

/** Quota day (YYYY-MM-DD) in zone tz. */
export function quotaDay(nowMs: number, tz: string): string {
  const p = parts(nowMs, tz);
  return `${String(p.year).padStart(4, "0")}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

/** Seconds to the start of the next day in zone tz (at least 1). A clock change day counts as a normal one: the error is an hour. */
export function secondsToNextDay(nowMs: number, tz: string): number {
  const p = parts(nowMs, tz);
  return Math.max(1, 86_400 - ((p.hour! % 24) * 3600 + p.minute! * 60 + p.second!));
}

/** A kind's limit in counting units: bytes for *_mib, items for the others. */
const capOf = (s: QuotaSettings, kind: QuotaKind): number => (QUOTA_BYTE_KINDS.has(kind) ? s.limits[kind] * MIB : s.limits[kind]);
/** A kind's total for an event and a refusal: MiB rounded up for *_mib. */
const unitsOf = (kind: QuotaKind, total: number): number => (QUOTA_BYTE_KINDS.has(kind) ? Math.ceil(total / MIB) : total);

export class EdgeQuota {
  private timer: ReturnType<typeof setInterval> | null = null;
  /** «person|kind|day» for which an enforce refusal was already recorded with a quota_refused event (insertion order — for eviction). */
  private readonly refusedNoted = new Set<string>();

  constructor(private readonly db: EdgeQueryable, private readonly events: EdgeEvents, private readonly now: () => number = Date.now,
              private readonly maxNoted = QUOTA_REFUSED_KEYS) {}

  /** observe: the total crossed the limit with this call (before ≤ limit < after) — a quota_would_refuse event. */
  private crossed(s: QuotaSettings, personId: string, kind: QuotaKind, prev: number, cur: number): void {
    const cap = capOf(s, kind);
    if (prev <= cap && cur > cap) this.events.emit("warn", "quota_would_refuse", { person_id: personId, kind, count: unitsOf(kind, cur) });
  }

  /** enforce: a refusal by kind with total (including this call); the first refusal to a person by kind per day — a quota_refused event. */
  private refuse(s: QuotaSettings, personId: string, kind: QuotaKind, total: number, t: number, day: string): QuotaOver {
    const count = unitsOf(kind, total);
    const key = `${personId}|${kind}|${day}`;
    if (!this.refusedNoted.has(key)) {
      this.refusedNoted.add(key);
      for (const old of this.refusedNoted) {
        if (this.refusedNoted.size <= this.maxNoted) break;
        this.refusedNoted.delete(old);
      }
      this.events.emit("warn", "quota_refused", { person_id: personId, kind, count });
    }
    const retryAfter = secondsToNextDay(t, s.tz);
    return { kind, limit: s.limits[kind], count, retryAfter, resetsAt: new Date(Math.floor(t / 1000) * 1000 + retryAfter * 1000).toISOString() };
  }

  /** Cleanup of counters older than QUOTA_KEEP_DAYS days (edge_quota_gc): the number of rows removed. A database error goes up. */
  async gc(): Promise<number> {
    const { rows } = await this.db.query<{ n: number | string | null }>("SELECT edge_quota_gc($1::int) AS n", [QUOTA_KEEP_DAYS]);
    return Number(rows[0]?.n ?? 0);
  }

  /** Cleanup timer of edge-mcp: the first run at once, then every everyMs; a failure waits for the next run. A repeat call adds no second timer. */
  start(everyMs = QUOTA_GC_EVERY_MS): void {
    if (this.timer) return;
    const run = (): void => void this.gc().catch(() => undefined);
    run();
    this.timer = setInterval(run, everyMs);
    this.timer.unref?.();
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  /** Add n units and bytes bytes to the person's kind for the day; the day total. No events and no refusals (tests, C2). */
  async take(personId: string, kind: QuotaKind, n: number, bytes: number, settings: Readonly<Record<string, unknown>> = {}): Promise<{ count: number; bytes: number }> {
    const t = this.now();
    const day = quotaDay(t, quotaSettings(settings).tz);
    const { rows } = await this.db.query<{ count: Num; bytes: Num }>(QUOTA_SQL.take, [personId, day, kind, n, bytes]);
    return { count: Number(rows[0]?.count ?? 0), bytes: Number(rows[0]?.bytes ?? 0) };
  }

  /**
 * Before a tool call, in one query: the text_tokens total (no increment) and +1 to the call's kind. observe — always adds and
 * always ok (an event on crossing); enforce — refused if text_tokens is already over the limit or the kind with this call would
 * exceed its own (then the kind is not incremented); a database failure — an exception. The call's kind is a count kind only (not *_mib).
   */
  async before(personId: string, spend: QuotaSpend | null, settings: Readonly<Record<string, unknown>>, alwaysEnforce = false): Promise<QuotaVerdict> {
    const take = spend && isKind(spend.take) && !QUOTA_BYTE_KINDS.has(spend.take) ? spend.take : null;
    if (!spend || (!take && !spend.textTokens)) return { ok: true };
    const s = quotaSettings(settings);
    // alwaysEnforce: the write kinds of calls from outside refuse whatever the mode says (contracts/edge/calls.md 13.1)
    const enforce = alwaysEnforce || s.mode === "enforce";
    const t = this.now();
    const day = quotaDay(t, s.tz);
    let row: BeforeRow | undefined;
    try {
      if (take) {
        row = (await this.db.query<BeforeRow>(QUOTA_SQL.before,
          [personId, day, take, s.limits[take], spend.textTokens ? s.limits.text_tokens : null, !enforce])).rows[0];
      } else {
        const r = (await this.db.query<{ count: Num }>(QUOTA_SQL.take, [personId, day, "text_tokens", 0, 0])).rows[0];
        row = r ? { tokens: r.count, prev: 0, n: 0, fits: true } : undefined;
      }
    } catch (e) {
      if (enforce) throw e;
      return { ok: true };
    }
    if (!row) return { ok: true };
    if (!enforce) {
      if (take) this.crossed(s, personId, take, Number(row.prev), Number(row.n));
      return { ok: true };
    }
    const overs: QuotaOver[] = [];
    if (take && Number(row.prev) + 1 > s.limits[take]) overs.push(this.refuse(s, personId, take, Number(row.prev) + 1, t, day));
    if (spend.textTokens && Number(row.tokens) > s.limits.text_tokens) overs.push(this.refuse(s, personId, "text_tokens", Number(row.tokens), t, day));
    return overs.length ? { ok: false, ...overs[0]! } : { ok: true };
  }

  /**
 * After the answer: text_tokens += ceil(characters / 4). The answer is already given: a database failure and an overrun are only noted here (observe —
 * an event on crossing; enforce — no event, the refusal of the next call writes it). Does not delay the answer: the caller calls
 * without await, errors do not leak out.
   */
  async after(personId: string, chars: number, settings: Readonly<Record<string, unknown>>): Promise<void> {
    const tokens = Math.ceil(Math.max(0, chars) / CHARS_PER_TOKEN);
    if (!tokens) return;
    const s = quotaSettings(settings);
    const t = this.now();
    try {
      const { rows } = await this.db.query<{ count: Num }>(QUOTA_SQL.take, [personId, quotaDay(t, s.tz), "text_tokens", tokens, 0]);
      const n = Number(rows[0]?.count ?? 0);
      if (s.mode !== "enforce") this.crossed(s, personId, "text_tokens", n - tokens, n);
    } catch {
      // the answer is already with the caller; this answer's count is lost — the quota is softer, but the call does not break
    }
  }

  /**
   * The bytes of a body of a call from outside (c2_mib): ENFORCED whatever edge.quota_mode says (contracts/edge/calls.md
   * 13.1) — refused if the day's bytes with this body would exceed the limit (then nothing is added); a database failure —
   * an exception (the caller refuses: closed when unknown). spend false — only asked (the length a PUT announces, before a
   * byte of it is read): nothing is added either way.
   */
  async bytes(personId: string, kind: "c2_mib", bytes: number, settings: Readonly<Record<string, unknown>>, spend = true): Promise<QuotaVerdict> {
    const s = quotaSettings(settings);
    const t = this.now();
    const day = quotaDay(t, s.tz);
    const size = Math.max(0, Math.floor(bytes));
    const cap = String(BigInt(s.limits[kind]) * BigInt(MIB));
    const row = (await this.db.query<{ prev: Num; fits: boolean }>(spend ? QUOTA_SQL.bytes : QUOTA_SQL.bytesFit, [personId, day, kind, size, cap])).rows[0];
    if (!row) throw new Error("edge_quota_take");
    if (row.fits) return { ok: true };
    return { ok: false, ...this.refuse(s, personId, kind, Number(row.prev) + size, t, day) };
  }

  /**
 * A download of an original by person personId (the originals route finds them by the link's connection): originals += 1,
 * originals_mib += bytes — in one query, on the same counter as all their connections. observe — always ok; enforce —
 * refused if the items or bytes with this file would exceed the limit (then nothing is added), a database failure — an exception.
   */
  async original(personId: string, bytes: number, settings: Readonly<Record<string, unknown>>): Promise<QuotaVerdict> {
    const s = quotaSettings(settings);
    const enforce = s.mode === "enforce";
    const t = this.now();
    const day = quotaDay(t, s.tz);
    const size = Math.max(0, Math.floor(bytes));
    let row: OriginalRow | undefined;
    try {
      // the byte limit as a string: limit × MiB may not fit an exact JS integer
      row = (await this.db.query<OriginalRow>(QUOTA_SQL.original,
        [personId, day, size, s.limits.originals, String(BigInt(s.limits.originals_mib) * BigInt(MIB)), !enforce])).rows[0];
    } catch (e) {
      if (enforce) throw e;
      return { ok: true };
    }
    if (!row) return { ok: true };
    const prevFiles = Number(row.prev_files), prevBytes = Number(row.prev_bytes);
    if (!enforce) {
      this.crossed(s, personId, "originals", prevFiles, Number(row.files));
      this.crossed(s, personId, "originals_mib", prevBytes, Number(row.bytes));
      return { ok: true };
    }
    const overs: QuotaOver[] = [];
    if (prevFiles + 1 > s.limits.originals) overs.push(this.refuse(s, personId, "originals", prevFiles + 1, t, day));
    if (prevBytes + size > capOf(s, "originals_mib")) overs.push(this.refuse(s, personId, "originals_mib", prevBytes + size, t, day));
    return overs.length ? { ok: false, ...overs[0]! } : { ok: true };
  }
}
