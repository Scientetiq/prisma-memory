// A change of the search language of a filled installation: the keyword index of every stored passage is rebuilt in
// a new list of text search configurations while search keeps working. This module is the shared description that
// the worker, the admission and the status reading use: the request row and the progress row, the marks of the
// cursor, the step of a configuration row, the validation of a list, the page bound, one reading of a records
// database, the defects of the stored facts, the locks, the conditional writes of the control rows and the consistent
// reading. Pure functions and SQL texts; no input-output but through the clients a caller passes.
import { FTS_CONFIGS_MAX, ftsConfigName } from "@memory/mcp-core";
import type { DataClass } from "./db.ts";
import { FTS_CONFIG_CACHE_MS } from "./fts-config.ts";
import { rebuildStateKey, type RebuildStop, type RebuildStopMsg } from "./rebuild.ts";

export { FTS_QUERY_CONFIGS_MAX, ftsVectorSql } from "@memory/mcp-core";

// ---------------------------------------------------------------- keys and marks

/** maintenance_state key of the one request of a change (control database). */
export const FTS_REBUILD_REQUEST_KEY = "fts_rebuild_request";
/** maintenance_state key of the estimate and the stored stop of a change: `rebuild:fts`. */
export const FTS_REBUILD_PROGRESS_KEY = rebuildStateKey("fts");
/** The queue of the worker's job. */
export const FTS_REBUILD_QUEUE = "fts_rebuild";
/** The cursor of a pass that has examined nothing yet (the zero UUID). */
export const FTS_CURSOR_START = "00000000-0000-0000-0000-000000000000";
/** The cursor of a pass at its end (the all-ones UUID): only written and compared. */
export const FTS_CURSOR_END = "ffffffff-ffff-ffff-ffff-ffffffffffff";

// ---------------------------------------------------------------- constants

/**
 * The wait after an announcement and after the switch: a gateway's cache of the lists read before the change has
 * expired. A lookup already in flight may outlive it; nothing waits for that one.
 */
export const FTS_REBUILD_CACHE_WAIT_MS = FTS_CONFIG_CACHE_MS + 5_000;
/** Recorded cancellations of one title build before the announcement that end the operation unchanged. */
export const FTS_TITLE_CANCEL_LIMIT = 3;
/** statement_timeout of one call of a title index helper. */
export const FTS_HELPER_STATEMENT_MS = 3_000;
/** The tries of the barrier's lock on the passages: NOWAIT first, then these lock_timeout values in milliseconds. */
export const FTS_BARRIER_LOCK_TRIES: readonly ("nowait" | number)[] = ["nowait", 250, 500, 750];
/** statement_timeout of a page's rewriting statement. */
export const FTS_PAGE_STATEMENT_MS = 2_000;
/** idle_in_transaction_session_timeout of the barrier and of a page. */
export const FTS_IDLE_IN_TRANSACTION_MS = 1_000;
/**
 * Passages a page examines at most. A page is one short transaction: a larger one means fewer transactions for the same
 * passages, and each of them holds its row locks longer.
 */
export const FTS_PAGE_SIZE = 500;
/** Tries of a page that meets a locked row. */
export const FTS_PAGE_LOCK_TRIES = 3;
/** The pause before the next try of a page that met a locked row. */
export const FTS_PAGE_LOCK_PAUSE_MS = 250;
/**
 * Cancellations of a page of one passage that stop the run (`stalled`). The five stored texts of `fts_passage_limit`
 * name this number in words: a change of the number changes them too.
 */
export const FTS_PAGE_ONE_CANCEL_LIMIT = 5;
/** Lock hits, with no run between them that got through or stored another stop, before the stop `lock` is stored. */
export const FTS_LOCK_HIT_RUNS = 5;
/** The pause between two title builds in one records database. */
export const FTS_TITLE_BUILD_PAUSE_MS = 5_000;
/** About how long one run of the job works; the time is checked between pages. */
export const FTS_RUN_MS = 45_000;
/**
 * lock_timeout of the transactions that take the admission lock, the reconcile lock of a records database or its
 * configuration row, the job's among them: a run that waits for one of these locks past the limit ends as `lock_wait`.
 */
export const FTS_ADMISSION_LOCK_TIMEOUT_MS = 5_000;

// ---------------------------------------------------------------- message ids

/**
 * The ids of the texts of a change: its stops, its unchanged end and its defects. Each but `fts_title_limit` is the key
 * of its text in the catalogue of rebuild stops; `fts_title_limit`, the reason of an unchanged end, is stored with its
 * arguments and has no text there. `fts_preference_damaged` is the stop of an unchanged end that cannot read the saved
 * preference it would put back, `fts_cancel_count_damaged` the stop of a change whose recorded count of cancelled title
 * builds cannot be read before the first announcement.
 */
export const FTS_REBUILD_MESSAGE_IDS = [
  "fts_title_limit", "fts_passage_limit", "fts_lock_waits", "fts_lists_conflict", "fts_lists_invalid",
  "fts_row_missing", "fts_vector_unstable", "fts_progress_mismatch", "fts_step_mismatch", "fts_unknown_config",
  "fts_preference_damaged", "fts_cancel_count_damaged",
] as const;
export type FtsRebuildMessageId = (typeof FTS_REBUILD_MESSAGE_IDS)[number];

// ---------------------------------------------------------------- lists

const CLASSES: readonly DataClass[] = ["open", "closed"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * A valid list: 1 to 3 distinct names that pass ftsConfigName and, when `visible` is given, are each visible
 * configurations there. `null` and `[]` are not lists.
 */
export function ftsListValid(list: unknown, visible?: Iterable<string>): list is string[] {
  if (!Array.isArray(list) || list.length < 1 || list.length > FTS_CONFIGS_MAX) return false;
  if (list.some((x) => ftsConfigName(x) === null) || new Set(list).size !== list.length) return false;
  if (visible === undefined) return true;
  const seen = new Set(visible);
  return list.every((x) => seen.has(x as string));
}

/** Two lists are the same only with the same names in the same order: the stored vector follows the order. */
export function ftsListsSame(
  a: readonly string[] | null | undefined, b: readonly string[] | null | undefined,
): boolean {
  if (!a || !b || a.length !== b.length) return false;
  return a.every((x, i) => x === b[i]);
}

// ---------------------------------------------------------------- the request

export type FtsRebuildState = "accepted" | "active" | "finishing" | "done";
export const FTS_REBUILD_STATES: readonly FtsRebuildState[] = ["accepted", "active", "finishing", "done"];
export type FtsRebuildVia = "panel" | "cli" | "recovery";

/**
 * What the admission saved of the preference, readable: its version as the database wrote it, and the value it
 * replaced. A stored preference that cannot be read is FtsPreferenceDamaged, never this and never "none saved".
 */
export interface FtsPreferenceBefore {
  /** UTC with six digits and `Z` (ftsWrittenAtSql); kept as text, never a Date. */
  written_at: string;
  /** false — the setting was SQL NULL before. */
  was_set: boolean;
  /** The earlier JSON value, `[]` included; null when `was_set` is false and no value is stored. */
  value: unknown;
}

/**
 * A stored preference that cannot be read: not an object, a version not of the six-digit form or naming no real
 * instant, `was_set` not a boolean, or `was_set: true` without a value. `stored` is the value as stored, so that it
 * can be put back unchanged.
 */
export interface FtsPreferenceDamaged { damaged: true; stored: unknown }

/** Numbers sampled for one database; a missing number is unknown, never 0. */
export interface FtsSizes { passages: number | null; bytes: number | null }
/** Facts a run stored for one database; a missing one is unknown. Upper ids are passage ids. */
export interface FtsSeen { announced_at: string | null; upper_first: string | null; upper_second: string | null }

/** The one request of a change (maintenance_state `fts_rebuild_request`), as read. A fact that is absent is null. */
export interface FtsRebuildRequest {
  id: string;
  state: FtsRebuildState;
  /** The list both databases are to apply; frozen when the request commits. */
  target: string[];
  /**
   * The lists the databases applied at the admission; null — unknown: a recovery request, or either list absent or
   * failing the form rule of a stored list.
   */
  before: Record<DataClass, string[]> | null;
  /** null — unknown. */
  accepted_at: string | null;
  via: FtsRebuildVia | null;
  actor: { person_id: string | null; login: string | null; auth_method: string | null; ssh_from: string | null } | null;
  /**
   * null — no preference is stored (the key is absent or JSON null); a readable one; or the damaged form of one
   * that cannot be read (ftsPreferenceAtEnd tells an ending which).
   */
  preference: FtsPreferenceBefore | FtsPreferenceDamaged | null;
  event_ids: { start: string | null; switch: string | null; done: string | null };
  sizes: Record<DataClass, FtsSizes>;
  seen: Record<DataClass, FtsSeen>;
  /**
   * Recorded cancellations of title builds, per database and configuration (ftsCancelledCount reads them): an
   * absent count is 0, a damaged one null; a database whose counts are not an object is null as a whole. Each
   * database's counts have no prototype, so every name is a key of its own.
   */
  cancelled: Record<DataClass, Record<string, number | null> | null>;
  switched_at: string | null;
  done_at: string | null;
  outcome: "switched" | "not_changed" | null;
  /** `args` null — absent or not an object (unknown). */
  reason: { id: string; args: Record<string, unknown> | null } | null;
  /** Only with `not_changed`; null — not stated. */
  preference_put_back: boolean | null;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown): string | null => (typeof v === "string" ? v : null);
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
/** The text form of the version of the preference: UTC, six digits, `Z`. */
const WRITTEN_AT = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})\.\d{6}Z$/;

/**
 * A version of the text form that names a real instant: a year from 1, month 01-12, the day within its month (leap
 * years included), hour 00-23, minute and second 00-59. Any other is refused here and read as the damaged form, also
 * one that the database would take (an hour of 24, a second of 60) and give back as another text.
 */
function realInstant(s: string): boolean {
  const m = WRITTEN_AT.exec(s);
  if (!m) return false;
  const [y, mo, d, h, mi, se] = m.slice(1, 7).map(Number) as [number, number, number, number, number, number];
  if (y < 1 || mo < 1 || mo > 12 || h > 23 || mi > 59 || se > 59) return false;
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1]!;
  return d >= 1 && d <= days;
}

function preferenceOf(v: unknown): FtsPreferenceBefore | FtsPreferenceDamaged | null {
  if (v === undefined || v === null) return null;
  if (!isObj(v) || typeof v.written_at !== "string" || !realInstant(v.written_at) || typeof v.was_set !== "boolean"
    || (v.was_set && !Object.hasOwn(v, "value"))) return { damaged: true, stored: v };
  return { written_at: v.written_at, was_set: v.was_set, value: v.value === undefined ? null : v.value };
}

/** A member of the verdict on the stored counts (FTS_COUNTS_READABLE_SQL); null — it names none. */
const verdictOn = (verdict: unknown, key: string): unknown =>
  (isObj(verdict) && Object.hasOwn(verdict, key) ? verdict[key] : null);

/**
 * One database's counts: absent — none recorded; not an object — damaged (null); a count that is not a
 * non-negative integer, or that the `verdict` (undefined — none given) does not name true — null.
 */
function cancelledOf(c: unknown, verdict: unknown): Record<string, number | null> | null {
  const out: Record<string, number | null> = Object.create(null);
  if (c === undefined) return out;
  if (!isObj(c)) return null;
  for (const [k, n] of Object.entries(c)) {
    const readable = verdict === undefined || verdictOn(verdict, k) === true;
    out[k] = readable && typeof n === "number" && Number.isInteger(n) && n >= 0 ? n : null;
  }
  return out;
}

function perClass<T>(v: unknown, one: (x: unknown, cls: DataClass) => T): Record<DataClass, T> {
  const o = isObj(v) ? v : {};
  return { open: one(o.open, "open"), closed: one(o.closed, "closed") };
}

/**
 * The request from its stored JSON, or null when the value is not a request: no string `id`, no known `state`, or a
 * `target` that is not a valid list. Otherwise every other fact that is absent or not of its type is null; the
 * preference is null when none is stored and its damaged form when what is stored cannot be read; the earlier lists
 * are null unless both pass the form rule; the arguments of a reason are null when absent or not an object; a
 * recorded cancellation count that is absent is 0 and one that is damaged is null. With `counts`, the verdict of the
 * statement that read the row, a count is a number only where the stored value is a whole number from 0 to
 * 9007199254740991; without it the count is judged from the JSON number alone, which does not tell a fraction next to
 * a whole number.
 */
export function parseFtsRebuildRequest(value: unknown, counts?: unknown): FtsRebuildRequest | null {
  if (!isObj(value)) return null;
  const id = str(value.id);
  const state = FTS_REBUILD_STATES.find((s) => s === value.state);
  if (!id || !state || !ftsListValid(value.target)) return null;
  const b = value.before;
  const before = isObj(b) && ftsListValid(b.open) && ftsListValid(b.closed)
    ? { open: [...b.open], closed: [...b.closed] }
    : null;
  const actor = value.actor;
  const ev = isObj(value.event_ids) ? value.event_ids : {};
  const reason = value.reason;
  return {
    id, state, target: [...value.target],
    before,
    accepted_at: str(value.accepted_at),
    via: value.via === "panel" || value.via === "cli" || value.via === "recovery" ? value.via : null,
    actor: isObj(actor)
      ? {
        person_id: str(actor.person_id), login: str(actor.login), auth_method: str(actor.auth_method),
        ssh_from: str(actor.ssh_from),
      }
      : null,
    preference: preferenceOf(value.preference),
    event_ids: { start: str(ev.start), switch: str(ev.switch), done: str(ev.done) },
    sizes: perClass(value.sizes, (s) => (isObj(s)
      ? { passages: num(s.passages), bytes: num(s.bytes) }
      : { passages: null, bytes: null })),
    seen: perClass(value.seen, (s) => (isObj(s)
      ? { announced_at: str(s.announced_at), upper_first: str(s.upper_first), upper_second: str(s.upper_second) }
      : { announced_at: null, upper_first: null, upper_second: null })),
    cancelled: value.cancelled === undefined || isObj(value.cancelled)
      ? perClass(value.cancelled, (c, cls) => cancelledOf(c, counts === undefined ? undefined : verdictOn(counts, cls)))
      : { open: null, closed: null },
    switched_at: str(value.switched_at),
    done_at: str(value.done_at),
    outcome: value.outcome === "switched" || value.outcome === "not_changed" ? value.outcome : null,
    reason: isObj(reason) && typeof reason.id === "string"
      ? { id: reason.id, args: isObj(reason.args) ? reason.args : null }
      : null,
    preference_put_back: typeof value.preference_put_back === "boolean" ? value.preference_put_back : null,
  };
}

/** A request in one of the open states. */
export type FtsOpenRebuildRequest = FtsRebuildRequest & { state: Exclude<FtsRebuildState, "done"> };

/**
 * An open request has authority: every state but `done`. In the false branch a request in state `done` stays a
 * request (`FtsRebuildRequest | null`), so its outcome can still be shown.
 */
export const ftsRequestOpen = (r: FtsRebuildRequest | null): r is FtsOpenRebuildRequest =>
  r !== null && r.state !== "done";

/** What an ending finds of the saved preference. */
export type FtsPreferenceAtEnd =
  | { kind: "none" }
  | { kind: "put_back"; written_at: string; was_set: boolean; value: unknown }
  | { kind: "damaged" };

/**
 * The saved preference as an ending must take it: `none` — nothing was saved; `put_back` — the readable version and
 * earlier value; `damaged` — a preference was saved and cannot be read. An ending must not close the request on
 * `damaged`: it neither puts back nor drops what it cannot read.
 */
export function ftsPreferenceAtEnd(r: FtsRebuildRequest): FtsPreferenceAtEnd {
  const p = r.preference;
  if (p === null) return { kind: "none" };
  if ("damaged" in p) return { kind: "damaged" };
  return { kind: "put_back", written_at: p.written_at, was_set: p.was_set, value: p.value };
}

/**
 * The recorded cancellations of the title build of `config` in database `cls`: 0 when none is recorded, null when
 * what is recorded is damaged (unknown).
 */
export function ftsCancelledCount(r: FtsRebuildRequest, cls: DataClass, config: string): number | null {
  const counts = r.cancelled[cls];
  if (counts === null) return null;
  return Object.hasOwn(counts, config) ? (counts[config] ?? null) : 0;
}

/** Whether a title build of `config` in `cls` may begin: only on a known count below FTS_TITLE_CANCEL_LIMIT. */
export function ftsTitleBuildMayBegin(r: FtsRebuildRequest, cls: DataClass, config: string): boolean {
  const n = ftsCancelledCount(r, cls, config);
  return n !== null && n < FTS_TITLE_CANCEL_LIMIT;
}

// ---------------------------------------------------------------- the version of the preference

const SQL_COLUMN = /^(?:[a-z_]{1,30}\.)?[a-z_]{1,30}$/;
const SQL_PARAM = /^\$[1-9][0-9]?$/;
const column = (col: string): string => {
  if (!SQL_COLUMN.test(col)) throw new Error("search language: invalid column name");
  return col;
};

/**
 * SQL that makes the version of the preference from a timestamptz column (`updated_at` of the setting): UTC with all
 * six digits PostgreSQL keeps and `Z`, whatever the session's time zone. The text never becomes a JavaScript Date,
 * which would cut it to milliseconds.
 */
export const ftsWrittenAtSql = (col: string): string =>
  `to_char(${column(col)} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`;

/** SQL that compares a timestamptz column with a stored version passed as a text parameter (`$n`). */
export function ftsWrittenAtMatchSql(col: string, param: string): string {
  if (!SQL_PARAM.test(param)) throw new Error("search language: invalid parameter");
  return `${column(col)} = ${param}::timestamptz`;
}

// ---------------------------------------------------------------- the progress row

/** One database of the estimate: the pass it was made in and the passages examined so far. */
export interface FtsProgressDb { pass: "first" | "second"; count: number }
/** maintenance_state `rebuild:fts`: the estimate and the stored stop of one request. It has no `phase`. */
export interface FtsRebuildProgress {
  kind: "fts";
  request_id: string;
  databases: Partial<Record<DataClass, FtsProgressDb>>;
  stop: RebuildStop | null;
  /** When it was written; null — unknown. */
  at: string | null;
  /**
   * Runs that did not get their lock since the last run that got through or stored another stop; a run that ended
   * without a write of this row keeps the count. Absent or damaged — 0; the next progress write stores it again.
   */
  lock_hits: number;
}

const STOP_REASONS: readonly RebuildStop["reason"][] = ["provider", "config", "disk", "lock", "stalled"];

/** The catalogue entry of a stored stop, or undefined when it is absent or not of its form (the stop is kept). */
function stopMsgOf(m: unknown): RebuildStopMsg | undefined {
  if (!isObj(m) || typeof m.id !== "string" || !m.id || !isObj(m.args)) return undefined;
  const args: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(m.args)) {
    if (typeof v !== "string" && !(typeof v === "number" && Number.isFinite(v))) return undefined;
    args[k] = v;
  }
  return { id: m.id, args };
}

/** The progress row from its stored JSON, or null when it carries no request id or is not of the kind `fts`. */
export function parseFtsRebuildProgress(value: unknown): FtsRebuildProgress | null {
  if (!isObj(value) || value.kind !== "fts" || !str(value.request_id)) return null;
  const databases: Partial<Record<DataClass, FtsProgressDb>> = {};
  const dbs = isObj(value.databases) ? value.databases : {};
  for (const cls of CLASSES) {
    const d = dbs[cls];
    if (isObj(d) && (d.pass === "first" || d.pass === "second")
      && typeof d.count === "number" && Number.isInteger(d.count) && d.count >= 0)
      databases[cls] = { pass: d.pass, count: d.count };
  }
  const s = value.stop;
  let stop: RebuildStop | null = null;
  if (isObj(s) && STOP_REASONS.includes(s.reason as RebuildStop["reason"])
    && typeof s.detail === "string" && typeof s.since === "string") {
    const msg = stopMsgOf(s.msg);
    stop = { reason: s.reason as RebuildStop["reason"], detail: s.detail, since: s.since, ...(msg ? { msg } : {}) };
  }
  const hits = value.lock_hits;
  const lock_hits = typeof hits === "number" && Number.isInteger(hits) && hits >= 0 ? hits : 0;
  return { kind: "fts", request_id: value.request_id as string, databases, stop, at: str(value.at), lock_hits };
}

/**
 * What the defects need of the progress row: whether it exists and the request id it carries. A row that exists
 * but carries no readable id counts as carrying another id than any request (`request_id: null`).
 */
export interface FtsProgressReading { exists: boolean; request_id: string | null }

/**
 * The progress reading from the stored row (`undefined` or `null` — no row). The row belongs to the request its
 * string `request_id` names, whatever `kind`, `databases`, `stop` or `at` hold, as the conditional progress write
 * compares only that id.
 */
export function ftsProgressReading(row: { value: unknown } | null | undefined): FtsProgressReading {
  if (!row) return { exists: false, request_id: null };
  return { exists: true, request_id: isObj(row.value) ? str(row.value.request_id) : null };
}

// ---------------------------------------------------------------- the step of a configuration row

/** A configuration row as stored: `fts_cursor` as text. */
export interface FtsConfigRow { fts_configs: unknown; fts_pending: unknown; fts_cursor: string | null }

/**
 * The step a records database is in:
 * - `idle` — nothing pending (any cursor: a leftover one is cleared by the next transaction that locks the row);
 * - `announced` — a pending list that differs from the applied one, no cursor;
 * - `first` — that, past the barrier: cursor START or an id; `first_end` — cursor END;
 * - `second` — the pending list equals the applied one: cursor START, an id, or NULL (read as START);
 *   `second_end` — cursor END.
 */
export type FtsStep = "idle" | "announced" | "first" | "first_end" | "second" | "second_end";

/** The step of a row, or null when a list fails the form rule (or the cursor is not a UUID). */
export function ftsStepOf(row: FtsConfigRow): FtsStep | null {
  if (!ftsListValid(row.fts_configs)) return null;
  if (row.fts_pending === null || row.fts_pending === undefined) return "idle";
  if (!ftsListValid(row.fts_pending)) return null;
  const cursor = row.fts_cursor;
  if (cursor !== null && !UUID.test(cursor)) return null;
  if (ftsListsSame(row.fts_pending, row.fts_configs)) return cursor === FTS_CURSOR_END ? "second_end" : "second";
  if (cursor === null) return "announced";
  return cursor === FTS_CURSOR_END ? "first_end" : "first";
}

// ---------------------------------------------------------------- pages

/**
 * Where a page begins. The first page a run makes from START — or from a NULL cursor of the second pass, read as
 * START — includes the row at the cursor (`>=`); every other page begins after it (`>`), also when the cursor it starts
 * from equals START because the page before held only the zero id. A pass at END makes no page.
 */
export function ftsPageBound(o: { cursor: string | null; firstPageOfRun: boolean }): { from: string; op: ">=" | ">" } {
  const from = o.cursor ?? FTS_CURSOR_START;
  if (from === FTS_CURSOR_END) throw new Error("search language: the pass is at its end");
  if (!UUID.test(from)) throw new Error("search language: invalid cursor");
  return { from, op: o.firstPageOfRun && from === FTS_CURSOR_START ? ">=" : ">" };
}

/**
 * The cursor a page commits: the last id it examined, or END when it held fewer rows than its limit (none included).
 * The limit is a positive integer.
 */
export function ftsNextCursor(o: { ids: readonly string[]; limit: number }): string {
  if (!Number.isInteger(o.limit) || o.limit < 1)
    throw new Error("search language: a page needs a positive whole limit");
  if (o.ids.length < o.limit) return FTS_CURSOR_END;
  return o.ids[o.ids.length - 1]!;
}

// ---------------------------------------------------------------- one reading of a records database

/**
 * One statement in one records database: its configuration row (or none), whether it holds passages, and which of the
 * names asked about are visible text search configurations there. The row and the passages come from one statement, so
 * a row restored between two statements cannot meet passages counted before it. A missing row still answers the
 * passages (a left join to a one-row source). `$1` (text[], may be NULL) — names whose visibility is needed beyond the
 * two lists of the row: the target of the open request, or without one the pending list of the other database.
 */
export const FTS_DB_READING_SQL = `SELECT rc.fts_configs, rc.fts_pending, rc.fts_cursor,
       rc.present IS NOT NULL AS has_row,
       EXISTS (SELECT 1 FROM chunks) AS has_passages,
       ARRAY(SELECT DISTINCT u.n
               FROM unnest(coalesce(rc.fts_configs, '{}') || coalesce(rc.fts_pending, '{}')
                           || coalesce($1::text[], '{}')) AS u(n)
              WHERE u.n IS NOT NULL ORDER BY u.n) AS checked,
       ARRAY(SELECT DISTINCT u.n
               FROM unnest(coalesce(rc.fts_configs, '{}') || coalesce(rc.fts_pending, '{}')
                           || coalesce($1::text[], '{}')) AS u(n)
              WHERE EXISTS (SELECT 1 FROM pg_catalog.pg_ts_config t
                             WHERE t.cfgname = u.n AND pg_catalog.pg_ts_config_is_visible(t.oid))
              ORDER BY u.n) AS visible
  FROM (SELECT 1) AS one
  LEFT JOIN (SELECT true AS present, fts_configs, fts_pending, fts_cursor::text AS fts_cursor
               FROM retrieval_config LIMIT 1) AS rc ON true`;

/** The result row of FTS_DB_READING_SQL as node-pg returns it. */
export interface FtsDbReadingRow {
  fts_configs: string[] | null;
  fts_pending: string[] | null;
  fts_cursor: string | null;
  has_row: boolean;
  has_passages: boolean;
  checked: string[];
  visible: string[];
}

/**
 * One records database as read: the row (null — none), whether it holds passages, and the visibility of the names
 * asked.
 */
export interface FtsDbReading {
  row: { fts_configs: string[]; fts_pending: string[] | null; fts_cursor: string | null } | null;
  has_passages: boolean;
  /**
   * Names whose visibility this reading established. A decision needs every name of the reading's own lists and every
   * wanted name here (ftsReadingMissing); a name outside it is unknown, never invisible.
   */
  checked: string[];
  /** Those of them that are visible configurations in this database. */
  visible: string[];
}

export function ftsDbReadingOf(r: FtsDbReadingRow): FtsDbReading {
  return {
    row: r.has_row ? { fts_configs: r.fts_configs ?? [], fts_pending: r.fts_pending, fts_cursor: r.fts_cursor } : null,
    has_passages: r.has_passages === true,
    checked: [...(r.checked ?? [])],
    visible: [...(r.visible ?? [])],
  };
}

// ---------------------------------------------------------------- defects

/** A defect of the stored facts: the id of its text and the text's arguments. */
export type FtsDefect =
  | {
    id: "fts_row_missing" | "fts_lists_invalid" | "fts_lists_conflict" | "fts_step_mismatch";
    args: { cls: DataClass };
  }
  | { id: "fts_unknown_config"; args: { configs: string } }
  | { id: "fts_progress_mismatch"; args: Record<string, never> };

/** Readings that belong together: the request row as read (any state, or none), the progress row, both databases. */
export interface FtsReadings {
  request: FtsRebuildRequest | null;
  progress: FtsProgressReading;
  dbs: Record<DataClass, FtsDbReading>;
}

const other = (cls: DataClass): DataClass => (cls === "open" ? "closed" : "open");

/**
 * A pair of readings that does not show the visibility of every name a decision needs: no decision is made on it,
 * not even "no defect". Read both databases again.
 */
export class FtsReadingIncomplete extends Error {
  constructor(readonly cls: DataClass, readonly missing: string[]) {
    super(
      `search language: a reading lacks the visibility of ${missing.join(", ")} (${cls}); read the databases again`);
    this.name = "FtsReadingIncomplete";
  }
}

/** The names of both stored lists of a reading's row (none without a row). */
const ownNames = (d: FtsDbReading): string[] => (d.row ? [...d.row.fts_configs, ...(d.row.fts_pending ?? [])] : []);

/** The names whose visibility decides rule 4: the target of the open request, or without one every pending name. */
function wantedNames(r: FtsReadings): string[] {
  if (ftsRequestOpen(r.request)) return [...r.request.target];
  return [...(r.dbs.open.row?.fts_pending ?? []), ...(r.dbs.closed.row?.fts_pending ?? [])];
}

const lacking = (d: FtsDbReading, wanted: readonly string[]): string[] =>
  [...new Set(wanted)].filter((n) => !d.checked.includes(n));

/**
 * The names a reading of database `cls` should have checked and did not; empty when it is complete. A complete
 * reading checked every name of its own two stored lists (when it has a row) and every wanted name: the target of
 * the open request, or without one every name of the pending lists of both databases.
 */
export function ftsReadingMissing(r: FtsReadings, cls: DataClass): string[] {
  return lacking(r.dbs[cls], [...ownNames(r.dbs[cls]), ...wantedNames(r)]);
}

function requireChecked(r: FtsReadings, names: (cls: DataClass) => string[]): void {
  for (const cls of CLASSES) {
    const missing = lacking(r.dbs[cls], names(cls));
    if (missing.length) throw new FtsReadingIncomplete(cls, missing);
  }
}

/**
 * The first defect of the stored facts, or null. In the order of the rules, and inside one rule the open database
 * before the closed one:
 * 1. `fts_row_missing` — no configuration row while a request is open, or while a list is pending in the other
 *    database, or while this database holds passages (a missing row of a database without passages, with nothing
 *    pending and no open request, is no defect);
 * 2. `fts_lists_invalid` — a stored list fails the form rule or names a configuration this database does not see;
 * 3. `fts_lists_conflict` — a pending list differs from the target of the open request, or two pending lists differ
 *    (then the closed database is named); a request in state `done` takes no part;
 * 4. `fts_unknown_config` — the target of the open request, or without one the pending list, names a configuration
 *    that a reading checked and found not visible in its database;
 * 5. `fts_step_mismatch` — the request is `active` with `switched_at` and a database is not in the second pass of the
 *    target or at its end; or it is `finishing` and a database is neither at that end nor idle applying the target;
 * 6. `fts_progress_mismatch` — a request is open and the progress row exists with another request id (or none
 *    readable). An absent progress row is no defect; with no open request a foreign row is none either.
 * Rules 1 and 3 need no visibility. Before rule 2 every reading must have checked the names of its own stored lists,
 * and before rule 4 every wanted name (ftsReadingMissing); otherwise FtsReadingIncomplete is thrown and no decision,
 * `null` included, is made.
 */
export function ftsDefect(r: FtsReadings): FtsDefect | null {
  const open = ftsRequestOpen(r.request) ? r.request : null;
  const row = (cls: DataClass) => r.dbs[cls].row;
  const pending = (cls: DataClass) => row(cls)?.fts_pending ?? null;

  for (const cls of CLASSES)
    if (!row(cls) && (open !== null || pending(other(cls)) !== null || r.dbs[cls].has_passages))
      return { id: "fts_row_missing", args: { cls } };

  requireChecked(r, (cls) => ownNames(r.dbs[cls]));
  for (const cls of CLASSES) {
    const rw = row(cls);
    if (!rw) continue;
    const seen = r.dbs[cls].visible;
    if (!ftsListValid(rw.fts_configs, seen) || (rw.fts_pending !== null && !ftsListValid(rw.fts_pending, seen)))
      return { id: "fts_lists_invalid", args: { cls } };
  }

  if (open) {
    for (const cls of CLASSES) {
      const p = pending(cls);
      if (p !== null && !ftsListsSame(p, open.target)) return { id: "fts_lists_conflict", args: { cls } };
    }
  } else {
    const po = pending("open"), pc = pending("closed");
    if (po !== null && pc !== null && !ftsListsSame(po, pc))
      return { id: "fts_lists_conflict", args: { cls: "closed" } };
  }

  const wanted = wantedNames(r);
  requireChecked(r, () => wanted);
  const unknown: string[] = [];
  for (const cls of CLASSES) {
    const d = r.dbs[cls];
    for (const n of wanted)
      if (d.checked.includes(n) && !d.visible.includes(n) && !unknown.includes(n)) unknown.push(n);
  }
  if (unknown.length) return { id: "fts_unknown_config", args: { configs: unknown.join(", ") } };

  if (open && ((open.state === "active" && open.switched_at !== null) || open.state === "finishing")) {
    for (const cls of CLASSES) {
      const rw = row(cls)!;
      const step = ftsStepOf(rw);
      const atTarget = ftsListsSame(rw.fts_configs, open.target);
      const ok = open.state === "active"
        ? atTarget && (step === "second" || step === "second_end")
        : atTarget && (step === "second_end" || step === "idle");
      if (!ok) return { id: "fts_step_mismatch", args: { cls } };
    }
  }

  if (open && r.progress.exists && r.progress.request_id !== open.id) return { id: "fts_progress_mismatch", args: {} };
  return null;
}

// ---------------------------------------------------------------- locks

/** The advisory lock of the reconciliation, and of every write of a configuration row, in each records database. */
export const FTS_RECONCILE_LOCK = "memory_fts_config";
/** Takes the reconcile lock (`$1` — FTS_RECONCILE_LOCK) until the end of the transaction. */
export const FTS_RECONCILE_LOCK_SQL = "SELECT pg_advisory_xact_lock(hashtext($1))";
/**
 * Takes the admission lock of the instance (`$1` — its id) in the control database until the end of the transaction.
 * The admission, the reconciliation and every ending of a request hold it.
 */
export const FTS_ADMISSION_LOCK_SQL =
  "SELECT pg_advisory_xact_lock(hashtext('memory_fts_rebuild_admission'), hashtext($1))";

/** `SET LOCAL lock_timeout` of `ms` milliseconds: the wait of the next lock of the transaction is bounded. */
export function ftsLockTimeoutSql(ms: number): string {
  if (!Number.isInteger(ms) || ms < 1)
    throw new Error("search language: a lock wait needs a positive whole number of milliseconds");
  return `SET LOCAL lock_timeout = '${ms}ms'`;
}

/**
 * The database's clock in the text form of a version (UTC, six digits, `Z`). The times that a change of the request row
 * stores and the `at` of the progress row are this clock's; the `since` of a stop is the worker's.
 */
export const FTS_CLOCK_SQL = `to_char(clock_timestamp() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`;

// ---------------------------------------------------------------- conditional writes of the control rows

/** What the statements need of a client or a pool. */
export interface FtsQueryable {
  query(text: string, values?: unknown[]): Promise<{ rows: Array<Record<string, unknown>>; rowCount: number | null }>;
}
/** A statement with its parameters. */
export interface FtsStatement { text: string; values: unknown[] }

/** Top-level fields of the request a worker may set to a value. */
export type FtsRequestField =
  "state" | "outcome" | "reason" | "preference_put_back" | "sizes" | "done_at" | "switched_at";
const SETTABLE: readonly string[] =
  ["state", "outcome", "reason", "preference_put_back", "sizes", "done_at", "switched_at"];
const SEEN_FIELDS: readonly string[] = ["announced_at", "upper_first", "upper_second"];

/** One change of the request row; every part is made inside the statement, from the row it changes. */
export interface FtsRequestChange {
  /** Top-level fields and their new JSON values. */
  set?: Partial<Record<FtsRequestField, unknown>>;
  /** Top-level fields set to the database's clock (FTS_CLOCK_SQL). */
  clock?: readonly ("done_at" | "switched_at")[];
  /** One fact of one database in `seen`, to a value or to the clock; its other facts are kept. */
  seen?: { cls: DataClass; field: keyof FtsSeen } & ({ value: string | null } | { clock: true });
  /** Adds one to the recorded cancellations of a title build; an absent object or count is built, from 0. */
  increment?: { cls: DataClass; config: string };
  /** Only while `switched_at` is not stored. */
  switchedAtAbsent?: boolean;
}

/**
 * Whether the count stored at the jsonb expression `x` is readable: a whole number from 0 to 9007199254740991, judged
 * on the stored decimal value. The increment and the readings of the request use this one rule. False for a value of
 * another type and for none.
 */
export const ftsCountReadableSql = (x: string): string => `CASE WHEN jsonb_typeof(${x}) = 'number'
      THEN ((${x}) #>> '{}')::numeric >= 0 AND ((${x}) #>> '{}')::numeric = trunc(((${x}) #>> '{}')::numeric)
           AND ((${x}) #>> '{}')::numeric <= 9007199254740991
      ELSE false END`;

/** The jsonb expression `x` where it is an object, else an empty object. */
const objOrEmpty = (x: string): string => `CASE WHEN jsonb_typeof(${x}) = 'object' THEN ${x} ELSE '{}'::jsonb END`;

/**
 * The verdict on the counts stored in a request, for its row `m` of maintenance_state: an object shaped as `cancelled`
 * with true or false for every stored count (ftsCountReadableSql). What is not an object gives an empty one.
 */
export const FTS_COUNTS_READABLE_SQL = `(SELECT coalesce(jsonb_object_agg(d.key, (
    SELECT coalesce(jsonb_object_agg(n.key, ${ftsCountReadableSql("n.value")}), '{}'::jsonb)
      FROM jsonb_each(${objOrEmpty("d.value")}) AS n)), '{}'::jsonb)
  FROM jsonb_each(${objOrEmpty("m.value -> 'cancelled'")}) AS d)`;

/** An object stored at `path`, or an empty one when there is none (the WHERE refuses any other value). */
const objAt = (path: string): string =>
  `CASE WHEN jsonb_typeof(value #> ${path}) = 'object' THEN value #> ${path} ELSE '{}'::jsonb END`;
const absentOr = (path: string, ...types: string[]): string =>
  `(value #> ${path} IS NULL OR jsonb_typeof(value #> ${path}) IN (${types.map((t) => `'${t}'`).join(", ")}))`;

/**
 * The conditional update of the request row: it changes the row only when its id is `id` and its state is
 * `state` (and the further condition holds), and only the fields it names, so that a fact another worker recorded
 * survives. A stored object it must enter that is not an object, or a damaged count, makes it change nothing. The
 * caller checks that it changed one row; `RETURNING value` gives the row as written.
 */
export function ftsRequestUpdate(o: {
  instanceId: string; id: string; state: FtsRebuildState; change: FtsRequestChange;
}): FtsStatement {
  const values: unknown[] = [o.instanceId, o.id, o.state, FTS_REBUILD_REQUEST_KEY];
  const p = (v: unknown): string => { values.push(v); return `$${values.length}`; };
  const c = o.change;
  const set = c.set ?? {};
  for (const k of Object.keys(set))
    if (!SETTABLE.includes(k)) throw new Error(`search language: the field ${k} of a request cannot be set whole`);
  const clock = c.clock ?? [];
  for (const k of clock)
    if (!["done_at", "switched_at"].includes(k) || Object.hasOwn(set, k))
      throw new Error(`search language: the field ${k} of a request cannot be set to the clock here`);
  if (!Object.keys(set).length && !clock.length && !c.seen && !c.increment)
    throw new Error("search language: nothing to change in the request");

  let expr = "value";
  const guards: string[] = [];
  if (Object.keys(set).length) expr = `${expr} || ${p(JSON.stringify(set))}::jsonb`;
  if (clock.length) expr = `${expr} || jsonb_build_object(${clock.map((k) => `'${k}', ${FTS_CLOCK_SQL}`).join(", ")})`;
  if (c.seen) {
    if (!CLASSES.includes(c.seen.cls) || !SEEN_FIELDS.includes(c.seen.field))
      throw new Error("search language: invalid fact of a database");
    const cls = p(c.seen.cls), field = p(c.seen.field);
    const v = "clock" in c.seen ? FTS_CLOCK_SQL : `${p(c.seen.value)}::text`;
    const at = `ARRAY['seen', ${cls}::text]`;
    guards.push(absentOr("'{seen}'", "object", "null"), absentOr(at, "object", "null"));
    expr = `jsonb_set(${expr}, '{seen}', ${objAt("'{seen}'")} || jsonb_build_object(${cls}::text, `
      + `${objAt(at)} || jsonb_build_object(${field}::text, ${v})))`;
  }
  if (c.increment) {
    if (!CLASSES.includes(c.increment.cls)) throw new Error("search language: invalid database");
    if (ftsConfigName(c.increment.config) === null) throw new Error("search language: invalid configuration name");
    const cls = p(c.increment.cls), cfg = p(c.increment.config);
    const at = `ARRAY['cancelled', ${cls}::text]`, n = `ARRAY['cancelled', ${cls}::text, ${cfg}::text]`;
    guards.push(absentOr("'{cancelled}'", "object"), absentOr(at, "object"),
      `(value #> ${n} IS NULL OR ${ftsCountReadableSql(`value #> ${n}`)})`);
    const next = `to_jsonb(coalesce((value #>> ${n})::numeric, 0) + 1)`;
    expr = `jsonb_set(${expr}, '{cancelled}', ${objAt("'{cancelled}'")} || jsonb_build_object(${cls}::text, `
      + `${objAt(at)} || jsonb_build_object(${cfg}::text, ${next})))`;
  }
  if (c.switchedAtAbsent) guards.push("jsonb_typeof(value -> 'switched_at') IS DISTINCT FROM 'string'");
  const text = `UPDATE maintenance_state SET value = ${expr}, updated_at = now()
 WHERE instance_id = $1 AND key = $4 AND value->>'id' = $2 AND value->>'state' = $3${
  guards.map((g) => `\n   AND ${g}`).join("")}
RETURNING value`;
  return { text, values };
}

/**
 * The progress write of a worker: one statement that inserts the row only while the request with this id is open, and
 * replaces a stored row only when it carries this id. A write of an older request, delayed past a newer one, never
 * replaces the newer row; when that row was lost, it can still insert its own, for a statement that began while its
 * request was open does not see the newer request. The time is the database's.
 */
export function ftsProgressWrite(o: {
  instanceId: string; request_id: string; databases: Partial<Record<DataClass, FtsProgressDb>>;
  stop: RebuildStop | null; lock_hits: number;
}): FtsStatement {
  if (!Number.isInteger(o.lock_hits) || o.lock_hits < 0)
    throw new Error("search language: lock_hits is a whole number from 0");
  const value = { kind: "fts", request_id: o.request_id, databases: o.databases, stop: o.stop, lock_hits: o.lock_hits };
  return {
    text: `INSERT INTO maintenance_state (instance_id, key, value, updated_at)
SELECT $1::text, $2::text, $4::jsonb || jsonb_build_object('at', ${FTS_CLOCK_SQL}), now()
 WHERE EXISTS (SELECT 1 FROM maintenance_state r
                WHERE r.instance_id = $1::text AND r.key = $5::text AND r.value->>'id' = $3::text
                  AND r.value->>'state' IN ('accepted', 'active', 'finishing'))
ON CONFLICT (instance_id, key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
 WHERE maintenance_state.value->>'request_id' = $3::text`,
    values: [o.instanceId, FTS_REBUILD_PROGRESS_KEY, o.request_id, JSON.stringify(value), FTS_REBUILD_REQUEST_KEY],
  };
}

/**
 * The progress row started under a new request id, in the transaction that writes the request: it replaces any row
 * that stands.
 */
export function ftsProgressStart(o: { instanceId: string; request_id: string }): FtsStatement {
  const value = { kind: "fts", request_id: o.request_id, databases: {}, stop: null, lock_hits: 0 };
  return {
    text: `INSERT INTO maintenance_state (instance_id, key, value, updated_at)
VALUES ($1, $2, $3::jsonb || jsonb_build_object('at', ${FTS_CLOCK_SQL}), now())
ON CONFLICT (instance_id, key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    values: [o.instanceId, FTS_REBUILD_PROGRESS_KEY, JSON.stringify(value)],
  };
}

// ---------------------------------------------------------------- readings of the control rows and of sizes

/** The request row of an instance (`$1`, its key `$2`): its value and the verdict on its counts. */
export const FTS_REQUEST_SQL = `SELECT m.value, ${FTS_COUNTS_READABLE_SQL} AS counts
  FROM maintenance_state m WHERE m.instance_id = $1 AND m.key = $2`;

/**
 * The request row, with the verdict on its counts, and the progress row of an instance (`$1`), in one statement; each
 * null when absent.
 */
export const FTS_REQUEST_PROGRESS_SQL = `SELECT
  (SELECT jsonb_build_object('value', m.value, 'counts', ${FTS_COUNTS_READABLE_SQL})
     FROM maintenance_state m WHERE m.instance_id = $1 AND m.key = $2) AS request,
  (SELECT jsonb_build_object('value', value) FROM maintenance_state WHERE instance_id = $1 AND key = $3) AS progress`;

/** The request row and the progress row as read together. */
export interface FtsControlReading {
  /** Whether the request row exists, whatever it holds. */
  present: boolean;
  /** Its stored value; null — no row. */
  value: unknown;
  /** The request it holds; null — none, or not a request. */
  request: FtsRebuildRequest | null;
  progress: FtsProgressReading;
  progressRow: FtsRebuildProgress | null;
}

/** One statement in the control database: the request row and the progress row. */
export async function ftsReadRequestAndProgress(q: FtsQueryable, instanceId: string): Promise<FtsControlReading> {
  const { rows } = await q.query(FTS_REQUEST_PROGRESS_SQL,
    [instanceId, FTS_REBUILD_REQUEST_KEY, FTS_REBUILD_PROGRESS_KEY]);
  const req = (rows[0]?.request ?? null) as { value: unknown; counts: unknown } | null;
  const prog = (rows[0]?.progress ?? null) as { value: unknown } | null;
  return {
    present: req !== null,
    value: req ? req.value : null,
    request: req ? parseFtsRebuildRequest(req.value, req.counts) : null,
    progress: ftsProgressReading(prog),
    progressRow: prog ? parseFtsRebuildProgress(prog.value) : null,
  };
}

/**
 * The sizes of one records database: the total size of `chunks` with its indexes, and the planner's estimate of its
 * rows — NULL while PostgreSQL has made none (never 0 for unknown).
 */
export const FTS_SIZES_SQL = `SELECT pg_total_relation_size(c.oid) AS bytes,
       CASE WHEN c.reltuples < 0 THEN NULL ELSE c.reltuples::bigint END AS passages
  FROM pg_catalog.pg_class c WHERE c.oid = 'chunks'::regclass`;

const whole = (v: unknown): number | null => {
  if (typeof v === "number") return Number.isInteger(v) && v >= 0 ? v : null;
  return typeof v === "string" && /^\d{1,18}$/.test(v) ? Number(v) : null;
};

/** The sizes from a row of FTS_SIZES_SQL (bigint arrives as text); anything else is unknown. */
export const ftsSizesOf = (r: { bytes: unknown; passages: unknown }): FtsSizes =>
  ({ passages: whole(r.passages), bytes: whole(r.bytes) });

/** Measures the sizes of one records database. */
export async function ftsMeasureSizes(q: FtsQueryable): Promise<FtsSizes> {
  const r = (await q.query(FTS_SIZES_SQL)).rows[0];
  return r ? ftsSizesOf({ bytes: r.bytes, passages: r.passages }) : { passages: null, bytes: null };
}

// ---------------------------------------------------------------- the consistent reading

/** Readings of the request row before and after both databases, at most. */
export const FTS_READING_TRIES = 3;

/** Readings that belong together, or the last request row alone when it kept changing. */
export type FtsConsistent =
  | { kind: "readings"; readings: FtsReadings; control: FtsControlReading }
  | { kind: "changing"; control: FtsControlReading };

/** What two readings of the request row must share: its presence, id, state and whether `switched_at` is stored. */
function requestMark(c: FtsControlReading): string {
  const v = isObj(c.value) ? c.value : null;
  return JSON.stringify([c.present, v?.id ?? null, v?.state ?? null, typeof v?.switched_at === "string"]);
}

async function readDb(q: FtsQueryable, asked: readonly string[] | null): Promise<FtsDbReading> {
  const { rows } = await q.query(FTS_DB_READING_SQL, [asked ? [...asked] : null]);
  return ftsDbReadingOf(rows[0] as unknown as FtsDbReadingRow);
}

/**
 * Both databases, each in one statement: with the target of an open request as the names wanted, or without one the
 * pending list of the other database (the open one is read again when the closed one names a pending name it did not
 * check). `extra` — further names whose visibility both readings establish (a wanted list).
 */
export async function ftsReadBoth(records: Record<DataClass, FtsQueryable>, request: FtsRebuildRequest | null,
  extra: readonly string[] = []): Promise<Record<DataClass, FtsDbReading>> {
  const target = ftsRequestOpen(request) ? request.target : null;
  const asked = (names: readonly string[] | null) => (names || extra.length ? [...(names ?? []), ...extra] : null);
  let open = await readDb(records.open, asked(target));
  const closed = await readDb(records.closed, asked(target ?? open.row?.fts_pending ?? null));
  const late = closed.row?.fts_pending ?? null;
  if (!target && late && late.some((n) => !open.checked.includes(n))) open = await readDb(records.open, asked(late));
  return { open, closed };
}

/**
 * The consistent reading: the request and progress rows, then both databases, then both rows again. When the
 * request row's presence, id, state or the presence of `switched_at` differs, all again, FTS_READING_TRIES times at
 * most; then the answer is "changing" with the last request row alone, and nothing may be decided on it. The readings
 * carry the second reading of the control rows. `names` — names whose visibility is needed beside those of the request
 * and of the pending lists (a wanted list). `accept` judges a reading whose request did not change: one it refuses is
 * read again like one that changed, under the same limit. `betweenReadings` is a test hook after the databases.
 */
export async function ftsConsistentReading(o: {
  control: FtsQueryable; records: Record<DataClass, FtsQueryable>; instanceId: string; names?: readonly string[];
  /** Asked for a reading whose request did not change; false — it counts as one that changed. */
  accept?: (readings: FtsReadings, control: FtsControlReading) => boolean | Promise<boolean>;
  hooks?: { betweenReadings?: (attempt: number) => Promise<void> };
}): Promise<FtsConsistent> {
  let before = await ftsReadRequestAndProgress(o.control, o.instanceId);
  for (let attempt = 1; ; attempt++) {
    const dbs = await ftsReadBoth(o.records, before.request, o.names);
    await o.hooks?.betweenReadings?.(attempt);
    const after = await ftsReadRequestAndProgress(o.control, o.instanceId);
    if (requestMark(after) === requestMark(before)) {
      const readings = { request: after.request, progress: after.progress, dbs };
      if (!o.accept || await o.accept(readings, after)) return { kind: "readings", readings, control: after };
    }
    if (attempt >= FTS_READING_TRIES) return { kind: "changing", control: after };
    before = after;
  }
}
