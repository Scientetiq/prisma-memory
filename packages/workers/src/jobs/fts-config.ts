// Full-text language of the records databases: a run compares the wanted list (search.fts_configs in force, or the list
// of the installation language when that is empty or no valid list) with the row retrieval_config of each database. It
// can apply the list where it finds no passages and call the title index helpers; it returns an outcome of each, or {}.
//
// Order of locks: the admission lock, in the control transaction of the run; then reconcile locks of records databases.
// To apply a list: that of open before that of closed, each with its row and SHARE on chunks where the list is written.
// To drop a title index: that of one database alone, in a transaction that ends with the drop call and its COMMIT.
//
// Left open:
// - the two commits of an apply are separate: when one fails, the databases can apply different lists, and a passage
//   that comes before the next run can make that last until an administrator's change;
// - a preference that comes after the last reading ahead of a drop took its snapshot is not seen by that drop, nor is a
//   request, which can come then only once the admission lock is lost. The index of its list can be the one dropped;
//   the answers of a search stay the same.
import type pg from "pg";
import {
  FTS_ADMISSION_LOCK_SQL, FTS_ADMISSION_LOCK_TIMEOUT_MS, FTS_DB_READING_SQL, FTS_HELPER_STATEMENT_MS,
  FTS_REBUILD_REQUEST_KEY, FTS_RECONCILE_LOCK, REBUILD_STOP as RS, TransactionRolledBack, canonicalProfileJson,
  commitOrThrow, forgetFtsConfigCache, ftsDbReadingOf, ftsLockTimeoutSql, ftsRequestOpen, log, logText,
  parseFtsRebuildRequest, wantedFtsConfigs, type DataClass, type FtsDbReadingRow, type WantedFts,
} from "@memory/shared";
import { recordsDb, type DbCtx } from "../ctx.ts";
import { trInstance } from "@memory/i18n/context";

export const FTS_RECONCILE_STATE_KEY = "fts_config_reconcile";
/** The advisory lock of a records database under which this file applies a list and drops a title index. */
export { FTS_RECONCILE_LOCK };

/**
 * needs_rebuild, held — beside an explicit list; language_differs — the list of the installation language is not what
 * this database applies, and one of the two holds passages or a pending list.
 */
export type FtsDbState = "kept" | "applied" | "needs_rebuild" | "held" | "language_differs" | "unknown_config" | "failed";
export interface FtsDbOutcome { state: FtsDbState; applied: string[]; desired: string[]; detail?: string }
export type FtsReconcileOutcome = Partial<Record<DataClass, FtsDbOutcome>>;

const CLASSES: readonly DataClass[] = ["open", "closed"];
const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

interface ConfigRow { fts_configs: string[]; fts_pending: string[] | null }
const hasPassages = async (q: Pick<pg.PoolClient, "query">): Promise<boolean> => (await q.query("SELECT EXISTS (SELECT 1 FROM chunks) AS x")).rows[0]?.x === true;

/** What a run decides from, in one statement: the two settings rows of the wanted list and the request row. */
const GROUND_SQL = `SELECT
  (SELECT coalesce(jsonb_agg(to_jsonb(p) ORDER BY p.category, p.key), '[]'::jsonb)::text FROM (
     SELECT s.category, s.key, s.value, s.default_value, s.secret, s.enc_kid FROM settings s
      WHERE s.instance_id = $1 AND s.category = 'search' AND s.key = 'fts_configs'
     UNION ALL SELECT s.category, s.key, s.value, s.default_value, s.secret, s.enc_kid FROM settings s
      WHERE s.instance_id = $1 AND s.category = 'locale' AND s.key = 'language') p) AS prefs,
  (SELECT m.value FROM maintenance_state m WHERE m.instance_id = $1 AND m.key = $2) AS request`;
/** One answer of GROUND_SQL: the two settings rows as PostgreSQL prints them, and whether a request is open. */
interface Ground { prefs: string; open: boolean }

/** The ground read on the control client `q`. A request row that holds no request counts as none. */
async function ground(q: pg.PoolClient, instanceId: string): Promise<Ground> {
  const { prefs, request } = (await q.query(GROUND_SQL, [instanceId, FTS_REBUILD_REQUEST_KEY])).rows[0] as
    { prefs: string; request: unknown };
  return { prefs, open: ftsRequestOpen(parseFtsRebuildRequest(request)) };
}

/** The wanted list of these settings rows, by the rules of Settings: it is given the rows and asks no database. */
async function wantedOf(ctx: DbCtx, prefs: string): Promise<WantedFts> {
  const rows = JSON.parse(prefs) as unknown[];
  const settings = ctx.settings.withDatabase({ query: async () => ({ rows }) } as unknown as pg.Pool);
  await settings.load(true);
  return wantedFtsConfigs(settings);
}

/** The control client, whose transaction holds the admission lock, failed a statement: the whole run ends with this. */
class ControlFailed extends Error {
  constructor(cause: unknown) { super((cause as Error).message, { cause }); this.name = "ControlFailed"; }
}
const ofControl = <T>(asked: Promise<T>): Promise<T> =>
  asked.catch((e: unknown) => { throw new ControlFailed(e); });

/** One run: what it decided from and what it has read. */
interface Run {
  wanted: WantedFts;
  /** The settings rows `wanted` was made from. */
  prefs: string;
  /** The ground read again, by a new statement on the control client. An error is ControlFailed. */
  again: () => Promise<Ground>;
  /** One statement on the control client: that it succeeds shows the admission lock held. An error is ControlFailed. */
  admitted: () => Promise<unknown>;
  /**
   * The configuration row as last read or written; null — the database has none; no key — it is not known: it was not
   * read, or the commit of its new list gave no certain answer.
   */
  rows: Partial<Record<DataClass, ConfigRow | null>>;
  /** Whether any row the run read had a pending list. */
  pending: boolean;
  /** Whether the run may still drop a title index. */
  mayDrop: boolean;
}

/** Whether `now` is another ground than the one the run decided from: the stored values are compared. */
const moved = (run: Run, now: Ground): boolean => now.open || now.prefs !== run.prefs;

/** What the run knows of the row of `cls` from now on. */
function remember(run: Run, cls: DataClass, row: ConfigRow | null): void {
  run.rows[cls] = row;
  if (row?.fts_pending) run.pending = true;
}

/** The configuration row of `cls`, remembered in the run. */
async function readRow(run: Run, cls: DataClass, q: Pick<pg.PoolClient, "query">, lock = false,
): Promise<ConfigRow | undefined> {
  const { rows: [row] } = await q.query<ConfigRow>(
    `SELECT fts_configs, fts_pending FROM retrieval_config LIMIT 1${lock ? " FOR UPDATE" : ""}`);
  remember(run, cls, row ?? null);
  return row;
}

/** A database as one plain statement answered it; `filled` — passages or a pending list, `unknown` — names it lacks. */
interface Seen { cls: DataClass; db: pg.Pool; row: ConfigRow | null; filled: boolean; unknown: string[] }
async function readDb(ctx: DbCtx, run: Run, cls: DataClass): Promise<Seen> {
  const db = recordsDb(ctx, cls), { configs } = run.wanted;
  const { row, has_passages, visible } =
    ftsDbReadingOf((await db.query(FTS_DB_READING_SQL, [configs])).rows[0] as FtsDbReadingRow);
  remember(run, cls, row);
  const unknown = configs.filter((c) => !visible.includes(c));
  return { cls, db, row, filled: !!row?.fts_pending || has_passages, unknown };
}

/** This row applies exactly this list and has no pending one. */
const applies = (row: ConfigRow | null | undefined, desired: readonly string[]): boolean =>
  !!row && !row.fts_pending && same(row.fts_configs, desired);

/** The wanted names this database does not know, as an outcome; null — it knows them all. */
const unknownNames = ({ row, unknown }: Seen, desired: readonly string[]): FtsDbOutcome | null => (unknown.length ? {
  state: "unknown_config", applied: row?.fts_configs ?? [], desired: [...desired],
  detail: trInstance(RS.fts_unknown_config, { configs: unknown.join(", ") }),
} : null);

const failed = (desired: readonly string[], e: unknown): FtsDbOutcome => ({ state: "failed", applied: [], desired: [...desired], detail: (e as Error).message.slice(0, 200) });

/** A database that keeps its list beside that of the installation language: kept when the two are the same. */
const besideLanguage = (applied: string[], desired: readonly string[]): FtsDbOutcome =>
  ({ state: same(applied, desired) ? "kept" : "language_differs", applied, desired: [...desired] });

/** What an explicit list means for a database as read; "apply" — it can take the list, else its state in this run. */
function lookAt(x: Seen, desired: readonly string[]): FtsDbOutcome | "apply" {
  const applied = x.row?.fts_configs ?? [];
  if (applies(x.row, desired)) return { state: "kept", applied, desired: [...desired] };
  const unknown = unknownNames(x, desired);
  if (unknown) return unknown;
  return x.filled
    ? { state: "needs_rebuild", applied, desired: [...desired], detail: trInstance(RS.fts_needs_rebuild) } : "apply";
}

const asError = (e: unknown): Error => (e instanceof Error ? e : new Error("search language: a client failed"));

/** A database of an apply; `peer` — it applied the wanted list at the first look and is never written. */
interface Part { cls: DataClass; db: pg.Pool; peer: boolean }

/**
 * Applies the wanted list to each part that is no peer, under its reconcile lock, its row and SHARE on chunks; a
 * passage or a pending list there ends the look, and `out` gets the states. A peer keeps its state of the first look;
 * if this look reaches it, it is read under its reconcile lock, held through the commits while its session lives. False
 * — the ground, read again before the writes, moved or that peer does not apply the list: nothing written. A failed
 * ending breaks its client.
 */
async function applyTogether(run: Run, parts: readonly Part[], out: FtsReconcileOutcome): Promise<boolean> {
  const { configs: desired, source } = run.wanted;
  const open: Array<Part & { c: pg.PoolClient; row: ConfigRow | undefined; done: boolean; broken?: Error }> = [];
  const undo = async (): Promise<void> => {
    for (const o of open) {
      if (o.done) continue;
      o.done = true;
      await o.c.query("ROLLBACK").catch((e: unknown) => { o.broken = asError(e); });
    }
  };
  try {
    for (const part of parts) {
      const { cls, db } = part, c = await db.connect();
      const o: (typeof open)[number] = { ...part, c, row: undefined, done: false };
      open.push(o);
      await c.query("BEGIN");
      await c.query("SET LOCAL lock_timeout = '5s'");
      await c.query("SELECT pg_advisory_xact_lock(hashtext($1))", [FTS_RECONCILE_LOCK]);
      const row = o.row = await readRow(run, cls, c, !part.peer);
      if (part.peer) {
        if (applies(row, desired)) continue;
        await undo();
        return false;
      }
      await c.query("LOCK TABLE chunks IN SHARE MODE");
      if (row?.fts_pending || await hasPassages(c)) {
        out[cls] = { state: "needs_rebuild", applied: row?.fts_configs ?? [], desired: [...desired], detail: trInstance(RS.fts_needs_rebuild) };
        break;
      }
    }
    const blocked = open.find((o) => out[o.cls]?.state === "needs_rebuild");
    if (blocked) {
      await undo();
      const appliedNow = async (cls: DataClass, db: pg.Pool): Promise<ConfigRow | undefined> => {
        const o = open.find((x) => x.cls === cls);
        return o ? o.row : readRow(run, cls, db);
      };
      if (source === "language") {
        delete out[blocked.cls];
        for (const { cls, db } of parts)
          out[cls] = besideLanguage((await appliedNow(cls, db))?.fts_configs ?? [], desired);
        return true;
      }
      // a peer keeps the state it was read with
      for (const { cls, db, peer } of parts)
        if (!peer && cls !== blocked.cls) out[cls] = held(await appliedNow(cls, db), desired, [blocked.cls]);
      return true;
    }
    if (moved(run, await run.again())) {
      await undo();
      return false;
    }
    const written = open.filter((o) => !o.peer);
    for (const o of written)
      if (o.row) await o.c.query("UPDATE retrieval_config SET fts_configs = $1, fts_pending = NULL, fts_cursor = NULL, updated_at = now()", [desired]);
      else await o.c.query("INSERT INTO retrieval_config (fts_configs) VALUES ($1)", [desired]);
    for (const o of written) {
      o.done = true;
      try { await commitOrThrow(o.c); }
      catch (e) {
        o.broken = asError(e);
        // the answer ROLLBACK is certain: the row stays as read. Behind any other failure its list is not known
        if (!(e instanceof TransactionRolledBack)) delete run.rows[o.cls];
        throw e;
      } finally { forgetFtsConfigCache(); }   // whatever the answer, and before the next commit, which can wait
      out[o.cls] = { state: "applied", applied: [...desired], desired: [...desired] };
      run.rows[o.cls] = { fts_configs: [...desired], fts_pending: null };
    }
    await undo();   // while the peer's session lives, its lock is held until here
    return true;
  } catch (e) {
    await undo();
    throw e;
  } finally {
    for (const o of open) o.c.release(o.broken);
  }
}

/** A database that waits for `by`, from its row as read now: one that applies the list by now is kept. */
const held = (row: ConfigRow | null | undefined, desired: readonly string[], by: readonly DataClass[]): FtsDbOutcome =>
  (applies(row, desired) ? { state: "kept", applied: [...desired], desired: [...desired] } : {
    state: "held", applied: row?.fts_configs ?? [], desired: [...desired],
    detail: trInstance(RS.fts_held, { cls: by.join(", ") }) });

/** An explicit list: a database that can take it goes to applyTogether unless the other cannot. False — see there. */
async function followSetting(ctx: DbCtx, run: Run, out: FtsReconcileOutcome): Promise<boolean> {
  const desired = run.wanted.configs;
  const toApply: Part[] = [];
  for (const cls of CLASSES) {
    try {
      const x = await readDb(ctx, run, cls), r = lookAt(x, desired);
      if (r === "apply") toApply.push({ cls, db: x.db, peer: false }); else out[cls] = r;
    } catch (e) { out[cls] = failed(desired, e); }
  }
  if (!toApply.length) return true;
  // a database that cannot take the list keeps this run from applying it to the other one, which may apply it by now
  const blockers = CLASSES.filter((cls) => out[cls] && out[cls]!.state !== "kept");
  if (blockers.length) {
    for (const { cls, db } of toApply) {
      try { out[cls] = held(await readRow(run, cls, db), desired, blockers); }
      catch (e) { out[cls] = failed(desired, e); }
    }
    return true;
  }
  // with one database to apply the other one is a peer, read under its lock if the look reaches it: open comes first
  const parts = CLASSES.map((cls) =>
    toApply.find((p) => p.cls === cls) ?? { cls, db: recordsDb(ctx, cls), peer: true });
  try { return await applyTogether(run, parts, out); }
  catch (e) {
    if (e instanceof ControlFailed) throw e;
    for (const { cls } of toApply) if (!out[cls]) out[cls] = failed(desired, e);
    return true;
  }
}

/**
 * The list of the installation language: both databases go to applyTogether when both were read, one does not
 * apply it, neither holds passages or a pending list and none that does not apply it lacks a name. False — see there.
 */
async function followLanguage(ctx: DbCtx, run: Run, out: FtsReconcileOutcome): Promise<boolean> {
  const desired = run.wanted.configs;
  const seen: Seen[] = [];
  for (const cls of CLASSES) {
    try { seen.push(await readDb(ctx, run, cls)); } catch (e) { out[cls] = failed(desired, e); }
  }
  const keep = (x: Seen): FtsDbOutcome => ({ state: "kept", applied: x.row?.fts_configs ?? [], desired: [...desired] });
  const beside = (x: Seen): FtsDbOutcome => besideLanguage(x.row?.fts_configs ?? [], desired);
  const each = (of: (x: Seen) => FtsDbOutcome): true => { for (const x of seen) out[x.cls] = of(x); return true; };
  if (seen.every((x) => applies(x.row, desired))) return each(keep);
  if (seen.length < CLASSES.length) return each((x) => (x.filled ? beside(x) : keep(x)));
  if (seen.some((x) => x.filled)) return each(beside);
  const lacks = seen.find((x) => !applies(x.row, desired) && x.unknown.length)?.unknown;
  if (lacks) return each((x) => (applies(x.row, desired) ? keep(x) : unknownNames({ ...x, unknown: lacks }, desired)!));
  try {
    return await applyTogether(run, seen.map(({ cls, db }) => ({ cls, db, peer: false })), out);
  } catch (e) {
    if (e instanceof ControlFailed) throw e;
    for (const cls of CLASSES) if (!out[cls]) out[cls] = failed(desired, e);
    return true;
  }
}

/**
 * One title index of the drop helper's naming and expression whose configuration is not in the list `$1`, by
 * name. Read under the search path and the setting the helper fixes, which change how PostgreSQL prints an expression.
 */
const OBSOLETE_TITLE_INDEX_SQL = `SELECT t.cfgname AS config
  FROM pg_index x JOIN pg_class c ON c.oid = x.indexrelid
  JOIN pg_ts_config t ON c.relname = 'records_title_fts_' || t.cfgname || '_idx' AND pg_ts_config_is_visible(t.oid)
 WHERE x.indrelid = 'public.records'::regclass AND t.cfgname ~ '^[a-z_]{1,40}$'
   AND pg_get_expr(x.indexprs, x.indrelid) = format('to_tsvector(%L::regconfig, title)', t.oid::regconfig)
   AND NOT (t.cfgname = ANY ($1::text[]))
 ORDER BY t.cfgname LIMIT 1`;

/** A checked-out client; `broken` — the error it is given back with: its BEGIN, ROLLBACK or COMMIT failed. */
interface Client { c: pg.PoolClient; broken?: Error }

/** Marks the client of a statement that failed as broken; the error goes on. */
const breaks = (h: Client) => (e: unknown): never => { h.broken = asError(e); throw e; };

/**
 * Drops at most one title index whose configuration is not in the wanted list, in one transaction of `h`: its limits of
 * lock, statement and pause, the reconcile lock, the row, the look, the ground read again on the control client, the
 * drop call, COMMIT. A row that does not apply the wanted list: no drop. A difference seen in that reading of the
 * ground: this run drops no more.
 */
async function dropObsolete(run: Run, cls: DataClass, h: Client, statementMs: number): Promise<void> {
  const { configs } = run.wanted;
  try {
    await h.c.query("BEGIN").catch(breaks(h));
    await h.c.query("SET LOCAL lock_timeout = '5s'");
    await h.c.query(`SET LOCAL statement_timeout = ${statementMs}`);
    await h.c.query(`SET LOCAL idle_in_transaction_session_timeout = ${statementMs}`);
    await h.c.query("SET LOCAL search_path = pg_catalog, public, pg_temp");
    await h.c.query("SET LOCAL quote_all_identifiers = off");
    await h.c.query("SELECT pg_advisory_xact_lock(hashtext($1))", [FTS_RECONCILE_LOCK]);
    if (applies(await readRow(run, cls, h.c), configs)) {
      const config = (await h.c.query(OBSOLETE_TITLE_INDEX_SQL, [configs])).rows[0]?.config as string | undefined;
      if (config && moved(run, await run.again())) run.mayDrop = false;
      else if (config) await h.c.query("SELECT memory_fts_title_index_drop($1)", [config]);
    }
  } catch (e) {
    await h.c.query("ROLLBACK").catch((x: unknown) => { h.broken = asError(x); });
    throw e;
  }
  await commitOrThrow(h.c).catch(breaks(h));
}

/**
 * The title indexes of one database through the schema's helpers, on one client: before each ensure call of a
 * name of `applied` the control client answers a statement; a failed call is a log line. ControlFailed ends the run.
 */
async function titleIndexes(run: Run, cls: DataClass, db: pg.Pool, applied: readonly string[], statementMs: number,
): Promise<void> {
  const warn = (e: unknown) =>
    log.warn("fts_title_index_failed", { class: cls, error: logText(e, "message").slice(0, 200) });
  let h: Client;
  try { h = { c: await db.connect() }; } catch (e) { warn(e); return; }
  try {
    let all = true;
    for (const config of applied) {
      await run.admitted();
      try { await h.c.query("SELECT memory_fts_title_index_ensure($1)", [config]); }
      catch (e) { all = false; warn(e); }
    }
    if (all && run.mayDrop && same(applied, run.wanted.configs)) await dropObsolete(run, cls, h, statementMs);
  } catch (e) {
    if (e instanceof ControlFailed) throw e;
    warn(e);
  } finally { h.c.release(h.broken); }
}

/**
 * The run under the admission lock, `q` its control client. `differs` — the fields of fts_config_language_differs, when
 * a changed outcome with such a state was stored: the caller writes that line behind its commit.
 */
async function decide(ctx: DbCtx, q: pg.PoolClient, helperStatementMs: number,
): Promise<{ out: FtsReconcileOutcome; differs?: Record<string, string[]> }> {
  const { prefs, open } = await ground(q, ctx.instanceId);
  if (open) return { out: {} };
  const wanted = await wantedOf(ctx, prefs);
  const { configs: desired, source } = wanted;
  const run: Run = {
    wanted, prefs, again: () => ofControl(ground(q, ctx.instanceId)), admitted: () => ofControl(q.query("SELECT 1")),
    rows: {}, pending: false, mayDrop: false,
  };
  const out: FtsReconcileOutcome = {};
  if (!await (source === "language" ? followLanguage(ctx, run, out) : followSetting(ctx, run, out))) return { out: {} };
  // logged before the title indexes, whose statements on the control client can end the run
  for (const cls of CLASSES) {
    const o = out[cls];
    if (o?.state === "applied") log.info("fts_config_applied", { class: cls, configs: o.applied });
    // language_differs is a lasting state, not an event: its line goes with a changed stored outcome
    else if (o && o.state !== "kept" && o.state !== "language_differs")
      log.warn("fts_config_not_applied", { class: cls, state: o.state, desired, applied: o.applied });
  }
  if (run.pending) return { out };
  run.mayDrop = CLASSES.every((cls) => run.rows[cls] !== undefined);
  for (const cls of CLASSES) {
    const row = run.rows[cls];
    if (row) await titleIndexes(run, cls, recordsDb(ctx, cls), row.fts_configs, helperStatementMs);
  }
  // an outcome that is the stored one is not written again
  const value = { desired, source, databases: out };
  const { rows: [stored] } = await q.query("SELECT value FROM maintenance_state WHERE instance_id = $1 AND key = $2",
    [ctx.instanceId, FTS_RECONCILE_STATE_KEY]);
  const { desired: list = null, source: from = null, databases = null } = stored?.value ?? {};
  if (canonicalProfileJson({ desired: list, source: from, databases }) === canonicalProfileJson(value)) return { out };
  await q.query(
    `INSERT INTO maintenance_state (instance_id, key, value, updated_at) VALUES ($1, $2, $3::jsonb, now())
     ON CONFLICT (instance_id, key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [ctx.instanceId, FTS_RECONCILE_STATE_KEY, JSON.stringify({ at: new Date().toISOString(), ...value })]);
  if (!Object.values(out).some((o) => o?.state === "language_differs")) return { out };
  return { out, differs: { desired, open: out.open?.applied ?? [], closed: out.closed?.applied ?? [] } };
}

/**
 * One run over both records databases. `{}` — a request was open at the first reading, or applyTogether refused:
 * nothing was written or stored, no helper was called. Else the outcome is stored when it differs from the stored one,
 * unless a row read before the title indexes had a pending list. An error, for instance when no control client was had
 * or that client failed a statement, undoes no apply that is committed. `helperStatementMs` — the limits of a statement
 * and of a pause in a drop transaction, from where it sets them on; none for `q` or COMMIT.
 */
export async function reconcileFtsConfig(ctx: DbCtx, o: { helperStatementMs?: number } = {},
): Promise<FtsReconcileOutcome> {
  const q = await ctx.db.control.connect();
  let broken: Error | undefined;
  try {
    await q.query("BEGIN");
    await q.query(ftsLockTimeoutSql(FTS_ADMISSION_LOCK_TIMEOUT_MS));
    await q.query(FTS_ADMISSION_LOCK_SQL, [ctx.instanceId]);
    const { out, differs } = await decide(ctx, q, o.helperStatementMs ?? FTS_HELPER_STATEMENT_MS);
    await commitOrThrow(q);
    if (differs) log.info("fts_config_language_differs", differs);
    return out;
  } catch (e) {
    await q.query("ROLLBACK").catch((x: Error) => { broken = x; });
    throw e;
  } finally { q.release(broken); }
}

let chain: Promise<unknown> = Promise.resolve();
/** The runs of a process scheduled here follow one another; a failure is a log line. */
export function scheduleFtsReconcile(ctx: DbCtx): Promise<unknown> {
  chain = chain.catch(() => undefined).then(() => reconcileFtsConfig(ctx))
    .catch((e) => log.warn("fts_config_reconcile_failed", { error: logText(e, "message").slice(0, 200) }));
  return chain;
}

/** The sets of pools (`ctx.db`) for which a passage was seen. */
const filled = new WeakSet<object>();
/**
 * For a stage that is about to write passages: unless a passage was seen for `ctx.db` or is found now, the
 * settings are loaded and one scheduled run is waited for. An error is a log line, not a failure of the caller.
 */
export async function settleFtsLanguage(ctx: DbCtx): Promise<void> {
  if (filled.has(ctx.db)) return;
  try {
    for (const cls of CLASSES) if (await hasPassages(recordsDb(ctx, cls))) { filled.add(ctx.db); return; }
    await ctx.settings.load(true);
    await scheduleFtsReconcile(ctx);
  } catch (e) { log.warn("fts_language_settle_failed", { error: logText(e, "message").slice(0, 200) }); }
}
