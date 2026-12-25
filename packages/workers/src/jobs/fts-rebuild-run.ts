// The parts every step of the search language job shares (fts-rebuild.ts): the run's options and hooks, its clients,
// one transaction with the hooks around its COMMIT, the locks of an ending and of the write rule, and the stored stop.
//
// Connections: the client of the run lock only holds the lock and answers `alive`; all other control work of a run
// goes through one further control client, one transaction at a time (the first announcement holds one open around
// its records transaction); one client per records database, taken when first needed.
import type pg from "pg";
import {
  FTS_ADMISSION_LOCK_SQL, FTS_ADMISSION_LOCK_TIMEOUT_MS, FTS_CLOCK_SQL, FTS_DB_READING_SQL, FTS_HELPER_STATEMENT_MS,
  FTS_LOCK_HIT_RUNS, FTS_PAGE_SIZE, FTS_PAGE_STATEMENT_MS, FTS_REBUILD_CACHE_WAIT_MS, FTS_REBUILD_REQUEST_KEY,
  FTS_RECONCILE_LOCK, FTS_RECONCILE_LOCK_SQL, FTS_REQUEST_SQL, FTS_RUN_MS, FTS_TITLE_BUILD_PAUSE_MS,
  REBUILD_STOP as RS, commitOrThrow, ftsDbReadingOf, ftsListValid, ftsListsSame, ftsLockTimeoutSql, ftsProgressWrite,
  ftsReadRequestAndProgress, ftsRequestUpdate, parseFtsRebuildRequest, rebuildStop,
  type DataClass, type FtsControlReading, type FtsDbReading, type FtsDbReadingRow, type FtsOpenRebuildRequest,
  type FtsReadings, type FtsRebuildProgress, type FtsRebuildRequest, type FtsSeen, type RebuildStop,
} from "@memory/shared";
import type { Message } from "@memory/i18n";
import { trInstance } from "@memory/i18n/context";
import { recordsDb, type DbCtx } from "../ctx.ts";

export const CLASSES: readonly DataClass[] = ["open", "closed"];

/** What a run may be given instead of the constants; tests shorten them. */
export interface FtsRunOptions {
  /** The wait for the caches past a stored announcement time, and past the recorded switch. */
  cacheWaitMs: number;
  /** About how long a run works; checked between pages, not between the tries of one page. */
  runMs: number;
  /** The pause between two title builds in one database. */
  titleBuildPauseMs: number;
  /** The statement limit of a title build. */
  helperStatementMs: number;
  /** The rows of a full page. */
  pageSize: number;
  /** The statement limit of a page's rewrite. */
  pageStatementMs: number;
  /** The order in which a run takes the databases where several need the same step. */
  order: readonly DataClass[];
}
export const FTS_RUN_DEFAULTS: Readonly<FtsRunOptions> = {
  cacheWaitMs: FTS_REBUILD_CACHE_WAIT_MS, runMs: FTS_RUN_MS, titleBuildPauseMs: FTS_TITLE_BUILD_PAUSE_MS,
  helperStatementMs: FTS_HELPER_STATEMENT_MS, pageSize: FTS_PAGE_SIZE, pageStatementMs: FTS_PAGE_STATEMENT_MS,
  order: ["open", "closed"],
};

/** `dbs` in the run's order. */
export const inOrder = (run: Run, dbs: readonly DataClass[]): DataClass[] =>
  [...run.opt.order.filter((c) => dbs.includes(c)), ...dbs.filter((c) => !run.opt.order.includes(c))];

/**
 * The cuts of a run, by the name of the transaction: before its COMMIT, after it, and "the commit was made and its
 * answer lost" (true — the run ends as on a lost connection). A title build commits by itself: its name is
 * `title:<database>:<configuration>`, and `beforeCommit` comes before its call. No-ops in production; tests cut a run
 * with them.
 */
export interface FtsRunHooks {
  beforeCommit?(name: string): Promise<void> | void;
  afterCommit?(name: string): Promise<void> | void;
  answerLost?(name: string): Promise<boolean> | boolean;
  /**
   * Each try of a page before it examines: its database, size, cursor as read (null — a second pass set back by hand)
   * and bound. The page waits for the answer.
   */
  page?(o: { cls: DataClass; size: number; cursor: string | null; op: ">=" | ">" }): Promise<void> | void;
}

/** A run's end: whether work is left (the run sends itself again), and the steps it took. */
export interface FtsRunResult { more: boolean; steps: string[] }

/** The answer of a commit that was made was treated as lost (a hook). */
export class FtsCommitAnswerLost extends Error {
  constructor(readonly at: string) { super(`search language: the answer of the commit ${at} was lost`); }
}

/**
 * The conditional write of the progress row changed no row: its request is no longer open, or the row that stands
 * carries another request. Nothing was stored, and the run ends with no further write.
 */
export class FtsProgressRefused extends Error {
  constructor() { super("search language: the progress row was not written"); }
}

export interface Run {
  ctx: DbCtx;
  opt: FtsRunOptions;
  hooks: FtsRunHooks;
  alive: () => Promise<void>;
  /** When the run stops taking new work. */
  deadline: number;
  /** The rows of a page now: the full size until a cancelled page reduces it, for the rest of the run. */
  pageSize: number;
  control: pg.PoolClient;
  records: Partial<Record<DataClass, pg.PoolClient>>;
  /** Clients whose connection failed or whose state is unknown: released as broken. */
  broken: Map<pg.PoolClient, Error>;
  /** The error listener of each client the run took. */
  listeners: Map<pg.PoolClient, (e: Error) => void>;
  steps: string[];
}

/** A check failed: the transaction is rolled back and nothing is written. */
export const SKIP = Symbol("no write");
export type Skip = typeof SKIP;

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, Math.max(0, ms)));
export const sqlState = (e: unknown): string | undefined => (e as { code?: string } | null)?.code;

/**
 * The bounded wait for a lock of the write rule ran out: the admission lock, the reconcile lock or the configuration
 * row. Nothing of its transaction is written, and the run ends as `lock_wait`. A lock wait of any other statement is
 * not this.
 */
export class FtsLockWait extends Error {
  constructor(cause: unknown) { super("search language: the wait for a lock of the write rule ran out", { cause }); }
}
/** Asks for a lock of the write rule under the lock limit set before it. */
async function ruleLock<T>(asked: Promise<T>): Promise<T> {
  try { return await asked; } catch (e) { throw sqlState(e) === "55P03" ? new FtsLockWait(e) : e; }
}

export function watch(run: Run, c: pg.PoolClient): pg.PoolClient {
  const on = (e: Error) => { run.broken.set(c, e); };
  c.on("error", on);
  run.listeners.set(c, on);
  return c;
}

export async function rec(run: Run, cls: DataClass): Promise<pg.PoolClient> {
  return run.records[cls] ??= watch(run, await recordsDb(run.ctx, cls).connect());
}

export const brokenBy = (run: Run, c: pg.PoolClient) => (e: unknown): void => {
  run.broken.set(c, e instanceof Error ? e : new Error("search language: a client failed"));
};

/**
 * One transaction on `c`: `fn` inside it, then the hooks around its COMMIT. `fn` answers SKIP when a check failed:
 * the transaction is rolled back and nothing is written. An error rolls it back; a client whose COMMIT or ROLLBACK
 * failed is released as broken.
 */
export async function tx<T>(run: Run, c: pg.PoolClient, name: string, fn: () => Promise<T | Skip>,
  committed?: () => Promise<void>): Promise<T | Skip> {
  await run.alive();
  await c.query("BEGIN");
  let out: T | Skip;
  try {
    out = await fn();
    if (out !== SKIP) await run.hooks.beforeCommit?.(name);
  } catch (e) {
    await c.query("ROLLBACK").catch(brokenBy(run, c));
    throw e;
  }
  if (out === SKIP) {
    await c.query("ROLLBACK").catch(brokenBy(run, c));
    return SKIP;
  }
  try { await commitOrThrow(c); } catch (e) { brokenBy(run, c)(e); throw e; }
  await committed?.();
  await made(run, name);
  return out;
}

/**
 * The product's path: the value the fill trigger and the title index helpers fix, so that a configuration name means
 * the same configuration in every statement of a run, whatever the session sets. Inside a transaction under it the
 * unqualified tables and functions resolve the same way, as in the trigger and the helpers: `chunks` and
 * `retrieval_config` are those of `public`, the built-in functions those of `pg_catalog`, and a temporary table of the
 * same name is not found first. Every statement of a run that names one of the two tables stands in such a
 * transaction. What keeps the session's path names no table and no configuration (the two clocks, the helper call by
 * its bare name) or stands outside a run (the sweep's reading).
 */
export const FTS_PATH_SQL = "SET LOCAL search_path = pg_catalog, public, pg_temp";

/**
 * Runs `fn` on the records client of `cls` under the product's path (and the further `SET LOCAL` of `also`), in a
 * transaction that writes nothing. Never called inside an open transaction of that client.
 */
export async function onProductPath<T>(run: Run, cls: DataClass, fn: (c: pg.PoolClient) => Promise<T>,
  also: readonly string[] = []): Promise<T> {
  const c = await rec(run, cls);
  await c.query("BEGIN");
  let out: T;
  try {
    await c.query(FTS_PATH_SQL);
    for (const sql of also) await c.query(sql);
    out = await fn(c);
  } catch (e) {
    await c.query("ROLLBACK").catch(brokenBy(run, c));
    throw e;
  }
  try { await c.query("ROLLBACK"); } catch (e) { brokenBy(run, c)(e); throw e; }
  return out;
}

/** A commit was made: the step is named, then the hooks behind it. */
export async function made(run: Run, name: string): Promise<void> {
  run.steps.push(name);
  if (await run.hooks.answerLost?.(name)) throw new FtsCommitAnswerLost(name);
  await run.hooks.afterCommit?.(name);
}

/**
 * Takes the reconcile lock of a records database in a transaction of its own, with a bounded wait, and reads its row
 * under it (FTS_DB_READING_SQL with `asked`), names resolved under the product's path. The transaction writes
 * nothing; until `letGo` ends it, it holds that lock and the read locks of its reading (those on `chunks` and
 * `retrieval_config` among them).
 */
async function holdReconcile(run: Run, cls: DataClass, asked: readonly string[] | null): Promise<FtsDbReading> {
  const c = await rec(run, cls);
  await c.query("BEGIN");
  try {
    await c.query(FTS_PATH_SQL);
    await c.query(ftsLockTimeoutSql(FTS_ADMISSION_LOCK_TIMEOUT_MS));
    await ruleLock(c.query(FTS_RECONCILE_LOCK_SQL, [FTS_RECONCILE_LOCK]));
    const { rows } = await c.query(FTS_DB_READING_SQL, [asked ? [...asked] : null]);
    return ftsDbReadingOf(rows[0] as FtsDbReadingRow);
  } catch (e) {
    await c.query("ROLLBACK").catch(brokenBy(run, c));
    throw e;
  }
}

async function letGo(run: Run, held: readonly DataClass[]): Promise<void> {
  for (const cls of held) {
    const c = run.records[cls];
    if (c) await c.query("ROLLBACK").catch(brokenBy(run, c));
  }
}

/**
 * The control transaction under the admission lock with the reconcile lock of both databases, open first; `fn` gets
 * the request and progress rows and both databases as read under them. The records transactions end after the control
 * transaction; they write nothing, and until then each holds its reconcile lock and the read locks of its reading
 * (those on `chunks` and `retrieval_config` among them). A wait for one of these three locks past the limit ends the
 * run as `lock_wait`; a lock wait of a later statement, also of `fn`, ends it with that statement's error.
 */
export async function underAllLocks<T>(
  run: Run, name: string, asked: readonly string[] | null,
  fn: (r: FtsReadings, control: FtsControlReading) => Promise<T | Skip>,
): Promise<T | Skip> {
  const held: DataClass[] = [];
  try {
    return await tx(run, run.control, name, async () => {
      await run.control.query(ftsLockTimeoutSql(FTS_ADMISSION_LOCK_TIMEOUT_MS));
      await ruleLock(run.control.query(FTS_ADMISSION_LOCK_SQL, [run.ctx.instanceId]));
      const dbs = {} as Record<DataClass, FtsDbReading>;
      for (const cls of CLASSES) {
        dbs[cls] = await holdReconcile(run, cls, asked);
        held.push(cls);
      }
      const control = await ftsReadRequestAndProgress(run.control, run.ctx.instanceId);
      return fn({ request: control.request, progress: control.progress, dbs }, control);
    });
  } finally {
    await letGo(run, held);
  }
}

/** The configuration row as the write rule locks it. */
export interface LockedRow { fts_configs: string[]; fts_pending: string[] | null; fts_cursor: string | null }
/**
 * What a step expects of that row: the list applied when the plan was read, the pending list (null — none) and the
 * cursor (absent — any).
 */
export interface ExpectedRow {
  applied: readonly string[]; pending: readonly string[] | null; cursor?: string | null;
}
const asExpected = (row: LockedRow, e: ExpectedRow): boolean =>
  ftsListValid(row.fts_configs) && ftsListsSame(row.fts_configs, e.applied)
  && (e.pending === null ? row.fts_pending === null : ftsListsSame(row.fts_pending, e.pending))
  && (e.cursor === undefined || row.fts_cursor === e.cursor);
/** The names of `$1` that are not visible text search configurations here. */
const INVISIBLE_SQL = `SELECT count(*)::int AS n FROM unnest($1::text[]) AS u(n)
  WHERE NOT EXISTS (SELECT 1 FROM pg_catalog.pg_ts_config t
                     WHERE t.cfgname = u.n AND pg_catalog.pg_ts_config_is_visible(t.oid))`;
const LOCK_ROW_SQL = "SELECT fts_configs, fts_pending, fts_cursor::text AS fts_cursor FROM retrieval_config LIMIT 1 "
  + "FOR UPDATE";
const REQUEST_FOR_UPDATE_SQL = `${FTS_REQUEST_SQL} FOR UPDATE`;

/** The request row as it is now (one statement on the run's control client). */
export async function readRequest(run: Run): Promise<FtsRebuildRequest | null> {
  const row = (await run.control.query(FTS_REQUEST_SQL, [run.ctx.instanceId, FTS_REBUILD_REQUEST_KEY])).rows[0];
  return parseFtsRebuildRequest(row?.value, row?.counts);
}

/**
 * A records transaction under the write rule: (1) the reconcile lock and the configuration row locked; (2) the
 * row holds what the step expects, and every name of its applied list and of the target is visible there; (3) the
 * request read again: its id, target and state (`state`, or `active` where none is given), and `check` when given; (4)
 * `write`, which answers SKIP unless its update changed what it means to. With `holdRequest` step 3 reads the request
 * FOR UPDATE in a control transaction kept open until the records commit has returned. A wait past the limit for one of
 * the two locks of step 1 ends the run as `lock_wait`. The limit also bounds the lock waits of the later statements of
 * this transaction: one that the step does not answer itself ends the run with its error.
 */
export async function underWriteRule<T>(run: Run, cls: DataClass, name: string, o: {
  request: FtsOpenRebuildRequest;
  /** The state the step expects of the request: `finishing` for a clearing, `active` for every other step. */
  state?: "active" | "finishing";
  row: ExpectedRow;
  check?(r: FtsRebuildRequest): boolean;
  holdRequest?: boolean;
  /** Statements before the reconcile lock (the limits a page or the barrier sets first). */
  first?: readonly string[];
  write(c: pg.PoolClient, row: LockedRow): Promise<T | Skip>;
}): Promise<T | Skip> {
  const c = await rec(run, cls);
  let holding = false;
  const release = async () => {
    if (!holding) return;
    holding = false;
    await run.control.query("ROLLBACK").catch(brokenBy(run, run.control));
  };
  try {
    return await tx(run, c, name, async () => {
      await c.query(FTS_PATH_SQL);
      for (const sql of o.first ?? []) await c.query(sql);
      await c.query(ftsLockTimeoutSql(FTS_ADMISSION_LOCK_TIMEOUT_MS));
      await ruleLock(c.query(FTS_RECONCILE_LOCK_SQL, [FTS_RECONCILE_LOCK]));
      const row = (await ruleLock(c.query(LOCK_ROW_SQL))).rows[0] as LockedRow | undefined;
      if (!row || !asExpected(row, o.row)) return SKIP;
      if ((await c.query(INVISIBLE_SQL, [[...o.row.applied, ...o.request.target]])).rows[0]?.n !== 0) return SKIP;
      if (o.holdRequest) {
        await run.control.query("BEGIN");
        holding = true;
      }
      const stored = (await run.control.query(o.holdRequest ? REQUEST_FOR_UPDATE_SQL : FTS_REQUEST_SQL,
        [run.ctx.instanceId, FTS_REBUILD_REQUEST_KEY])).rows[0];
      const now = parseFtsRebuildRequest(stored?.value, stored?.counts);
      if (!now || now.id !== o.request.id || now.state !== (o.state ?? "active")
        || !ftsListsSame(now.target, o.request.target) || (o.check && !o.check(now))) return SKIP;
      return o.write(c, row);
    }, release);
  } finally {
    await release();
  }
}

/** The clock of a records database in the text form of a version, in a statement of its own. */
export async function dbClock(run: Run, cls: DataClass): Promise<string> {
  return (await (await rec(run, cls)).query(`SELECT ${FTS_CLOCK_SQL} AS t`)).rows[0].t as string;
}

/**
 * Stores one fact of a database in `seen` by the conditional update; false — it changed no row (the request changed, or
 * the stored facts cannot be read), and the run must end with no further write.
 */
export async function storeSeen(run: Run, r: FtsOpenRebuildRequest, cls: DataClass, field: keyof FtsSeen,
  value: string | null): Promise<boolean> {
  const st = ftsRequestUpdate({
    instanceId: run.ctx.instanceId, id: r.id, state: "active", change: { seen: { cls, field, value } },
  });
  const out = await tx(run, run.control, `${field}:${cls}`, async () =>
    ((await run.control.query(st.text, st.values)).rowCount === 1 ? true : SKIP));
  return out !== SKIP;
}

/**
 * The text of a stop in the installation language. One function serves entries with different placeholders, so the type
 * of an entry is not asked for.
 */
export const say = (m: unknown, args: Record<string, string | number>): string =>
  trInstance(m as Message<Record<string, string | number>>, args);

export type ProgressRow = FtsControlReading["progressRow"];

/** The progress row as the run read it, when it carries this request. */
export const ownProgress = (r: FtsRebuildRequest, row: ProgressRow) => (row?.request_id === r.id ? row : null);

/**
 * Writes the progress row of the request: `stop` (null — none), the estimate and the count of lock hits, each kept
 * from the stored row unless given; but a write that stores a stop and names no count sets the count to 0. The time of
 * a stop of the same reason and message is kept. A write that changed no row throws FtsProgressRefused, so no caller
 * goes on from a progress that was not stored.
 */
export async function storeProgress(run: Run, r: FtsRebuildRequest, row: ProgressRow, o: {
  stop?: RebuildStop | null; databases?: FtsRebuildProgress["databases"]; lock_hits?: number; name?: string;
}): Promise<FtsRebuildProgress> {
  const own = ownProgress(r, row);
  const stop = o.stop === undefined ? own?.stop ?? null : o.stop;
  const kept = own?.stop && stop && own.stop.reason === stop.reason && own.stop.msg?.id === stop.msg?.id
    ? own.stop.since : null;
  const next: FtsRebuildProgress = {
    kind: "fts", request_id: r.id, databases: o.databases ?? own?.databases ?? {},
    stop: stop && kept ? { ...stop, since: kept } : stop, at: null,
    lock_hits: o.lock_hits ?? (o.stop ? 0 : own?.lock_hits ?? 0),
  };
  const w = ftsProgressWrite({
    instanceId: run.ctx.instanceId, request_id: r.id, databases: next.databases, stop: next.stop,
    lock_hits: next.lock_hits,
  });
  const out = await tx(run, run.control, o.name ?? "stop", async () =>
    ((await run.control.query(w.text, w.values)).rowCount === 1 ? true : SKIP));
  if (out === SKIP) throw new FtsProgressRefused();
  return next;
}

/**
 * A run that did not get its lock: one more lock hit; the hit that makes FTS_LOCK_HIT_RUNS, with no run between them
 * that got through or stored another stop, stores the stop `lock`. A run that ended without a write of the progress row
 * keeps the count. A cancelled build or page is not a lock hit.
 */
export async function lockHit(run: Run, r: FtsRebuildRequest, row: ProgressRow, cls: DataClass,
): Promise<FtsRebuildProgress> {
  const hits = (ownProgress(r, row)?.lock_hits ?? 0) + 1;
  if (hits < FTS_LOCK_HIT_RUNS) return storeProgress(run, r, row, { lock_hits: hits, name: "lock_hit" });
  return storeProgress(run, r, row, {
    lock_hits: hits, name: "lock_hit",
    stop: rebuildStop("lock", trInstance(RS.fts_lock_waits, { cls }), new Date(),
      { id: "fts_lock_waits", args: { cls } }),
  });
}

/** The stops that the first run that gets through clears: lock waits, a stalled passage, an unstable vector. */
const CLEARED_BY_PROGRESS = new Set(["fts_lock_waits", "fts_passage_limit", "fts_vector_unstable"]);

/** After a run got through: lock hits back to 0 and a stop it outlived cleared, written only when one changes. */
export async function gotThrough(run: Run, r: FtsRebuildRequest, row: ProgressRow,
  databases?: FtsRebuildProgress["databases"]): Promise<FtsRebuildProgress | ProgressRow> {
  const own = ownProgress(r, row);
  const clear = !!own?.stop?.msg && CLEARED_BY_PROGRESS.has(own.stop.msg.id);
  if (!databases && !clear && (own?.lock_hits ?? 0) === 0) return row;
  return storeProgress(run, r, row, {
    lock_hits: 0, name: "progress", ...(clear ? { stop: null } : {}), ...(databases ? { databases } : {}),
  });
}
