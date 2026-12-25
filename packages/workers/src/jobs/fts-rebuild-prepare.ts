// Before a change of the search language is announced, and the announcement itself: the title indexes of the target,
// `fts_pending` written under the write rule, and the waits for the gateways' caches, after the announcement and after
// the recorded switch.
import type pg from "pg";
import {
  FTS_CURSOR_START, FTS_TITLE_CANCEL_LIMIT, ftsCancelledCount, ftsListsSame,
  ftsRequestUpdate, ftsTitleBuildMayBegin, type DataClass, type FtsOpenRebuildRequest,
} from "@memory/shared";
import {
  CLASSES, SKIP, brokenBy, dbClock, made, onProductPath, readRequest, rec, sleep, sqlState, storeSeen, tx,
  underWriteRule, type Run,
} from "./fts-rebuild-run.ts";

/**
 * The test by which `memory_fts_title_index_ensure($1)` finds an index: the configuration inside the expected
 * expression is printed by its own type. A name that is no visible configuration finds none and raises nothing.
 */
const TITLE_INDEX_FOUND_SQL = `SELECT EXISTS (
  SELECT 1 FROM pg_catalog.pg_index x
    JOIN pg_catalog.pg_class c ON c.oid = x.indexrelid JOIN pg_catalog.pg_am a ON a.oid = c.relam
   WHERE x.indrelid = 'public.records'::regclass AND a.amname = 'gin' AND x.indisvalid
     AND pg_catalog.pg_get_expr(x.indexprs, x.indrelid) = (
           SELECT format('to_tsvector(%L::regconfig, title)', t.oid::regconfig) FROM pg_catalog.pg_ts_config t
            WHERE t.cfgname = $1::text AND pg_catalog.pg_ts_config_is_visible(t.oid))
     AND pg_catalog.pg_get_expr(x.indpred, x.indrelid) = '(title IS NOT NULL)') AS found`;

/**
 * Whether the helper would find the title index of `config` in `cls`: the helper's test under the two settings the
 * helper fixes that change how PostgreSQL prints an expression, whatever the session sets. They end with the
 * transaction, which writes nothing.
 */
const titleIndexFound = (run: Run, cls: DataClass, config: string): Promise<boolean> =>
  onProductPath(run, cls, async (c) => (await c.query(TITLE_INDEX_FOUND_SQL, [config])).rows[0]?.found === true,
    ["SET LOCAL quote_all_identifiers = off"]);

/**
 * One helper call: a statement by itself on a session whose statement limit is set for it and reset before
 * anything else runs on the client. A client whose reset fails is released as broken and the run ends.
 */
async function helperCall(run: Run, cls: DataClass, config: string): Promise<"built" | "cancelled"> {
  const c = await rec(run, cls);
  await c.query(`SET statement_timeout = ${run.opt.helperStatementMs}`);
  let out: "built" | "cancelled" | Error = "built";
  try {
    await c.query("SELECT memory_fts_title_index_ensure($1)", [config]);
  } catch (e) {
    const code = sqlState(e);
    out = code === "57014" || code === "55P03" ? "cancelled" : e as Error;
  }
  const reset = await c.query("RESET statement_timeout").then(() => null, (e: unknown) => e);
  if (reset) {
    brokenBy(run, c)(reset);
    throw reset;
  }
  if (out instanceof Error) throw out;
  return out;
}

/**
 * The preparation: for each database of `dbs` and each name of the target whose title index the helper would not find,
 * one call, made only after the request was read `active` with its id and its count of that build below the limit; a
 * pause between two builds in one database. A call that a limit ended adds one to the recorded cancellations
 * (conditional, inside the statement) and ends the run; "no_write" — that count was not stored, or the request
 * changed. A count at the limit, or one that cannot be read, forbids the build: "refused" before the first
 * announcement; with `otherPending` (the target announced in the other database) that build is left out and the
 * announcement follows, for a missing title index costs speed and not results.
 *
 * A build drops an index of another expression that bears its name, so a scan that made a call is followed by another
 * one: "ready" comes only from a scan that made none. A call builds an index under its own name, or builds nothing when
 * it finds the expression under any name, also after its wait for another session's build; "missing" — the scan after
 * as many as the target has names still misses one (the next run tries again).
 */
export async function prepareTitles(run: Run, r: FtsOpenRebuildRequest, dbs: readonly DataClass[],
  otherPending: boolean): Promise<"ready" | "cancelled" | "missing" | "no_write" | "refused"> {
  const built = new Set<DataClass>();
  for (let scan = 0, calls = 1; calls > 0; scan++) {
    calls = 0;
    for (const cls of dbs)
      for (const config of r.target) {
        if (await titleIndexFound(run, cls, config)) continue;
        await run.alive();
        const now = await readRequest(run);
        if (!now || now.id !== r.id || now.state !== "active" || !ftsListsSame(now.target, r.target))
          return "no_write";
        if (!ftsTitleBuildMayBegin(now, cls, config)) {
          if (otherPending) continue;
          return "refused";
        }
        if (scan >= r.target.length) return "missing";
        if (built.has(cls)) await sleep(run.opt.titleBuildPauseMs);
        built.add(cls);
        calls++;
        const name = `title:${cls}:${config}`;
        await run.hooks.beforeCommit?.(name);
        if (await helperCall(run, cls, config) === "cancelled") {
          const st = ftsRequestUpdate({
            instanceId: run.ctx.instanceId, id: r.id, state: "active", change: { increment: { cls, config } },
          });
          const out = await tx(run, run.control, "cancelled", async () =>
            ((await run.control.query(st.text, st.values)).rowCount === 1 ? true : SKIP));
          return out === SKIP ? "no_write" : "cancelled";
        }
        await made(run, name);
      }
  }
  return "ready";
}

/**
 * The announcement in `cls`, under the write rule: the row idle with `applied`, the list the plan read, and any
 * cursor left in it; then `fts_pending = <target>` with the cursor START when the database already applies the target
 * (it goes straight to its second pass) and NULL otherwise. While no list is pending in the other database the request
 * is read FOR UPDATE and held until the records commit has returned, and the announcement is made only when every
 * stored count is known and below the limit ("limit" — nothing is written). After the commit, the database's clock in
 * a new statement is stored as `seen.<cls>.announced_at`; "no_write" also when that time was not stored.
 */
export async function announce(run: Run, r: FtsOpenRebuildRequest, cls: DataClass, applied: readonly string[],
  otherPending: boolean): Promise<"announced" | "limit" | "no_write"> {
  let limit = false;
  const out = await underWriteRule(run, cls, `announce:${cls}`, {
    request: r,
    holdRequest: !otherPending,
    row: { applied, pending: null },
    check: (now) => {
      if (otherPending) return true;
      for (const c of CLASSES)
        for (const config of now.target) {
          const n = ftsCancelledCount(now, c, config);
          if (n === null || n >= FTS_TITLE_CANCEL_LIMIT) { limit = true; return false; }
        }
      return true;
    },
    write: async (c) => {
      const cursor = ftsListsSame(applied, r.target) ? FTS_CURSOR_START : null;
      const done = await c.query("UPDATE retrieval_config SET fts_pending = $1::text[], fts_cursor = $2::uuid",
        [r.target, cursor]);
      return done.rowCount === 1 ? true : SKIP;
    },
  });
  if (out === SKIP) return limit ? "limit" : "no_write";
  return await storeSeen(run, r, cls, "announced_at", await dbClock(run, cls)) ? "announced" : "no_write";
}

/** What is left of the wait for the caches past the stored time `at`, by the clock of `c`, in milliseconds. */
async function waitLeft(run: Run, c: pg.PoolClient, at: string): Promise<number> {
  const ms = Number((await c.query(
    "SELECT EXTRACT(EPOCH FROM ($1::timestamptz - clock_timestamp())) * 1000 + $2::float8 AS ms",
    [at, run.opt.cacheWaitMs])).rows[0]?.ms);
  if (!Number.isFinite(ms)) throw new Error("search language: the wait for the caches cannot be read");
  return ms;
}

/** Waits `left` milliseconds when they fit in this run: "over"; else "later", with no wait (the next run waits). */
async function waitOut(run: Run, left: number): Promise<"over" | "later"> {
  if (left <= 0) return "over";
  if (Date.now() + left > run.deadline) return "later";
  await sleep(Math.ceil(left));
  return "over";
}

/**
 * The wait for the caches in each announced database of `dbs`, until its clock is the wait past the stored time; a
 * run that finds no stored time stores the time of that moment. "over" — every wait is over; "later" — the rest does
 * not fit in this run (the next run waits it); "changed" — the request changed.
 */
export async function cacheWait(run: Run, r: FtsOpenRebuildRequest, dbs: readonly DataClass[],
): Promise<"over" | "later" | "changed"> {
  let left = 0;
  for (const cls of dbs) {
    let at = r.seen[cls].announced_at;
    if (at === null) {
      at = await dbClock(run, cls);
      if (!(await storeSeen(run, r, cls, "announced_at", at))) return "changed";
    }
    left = Math.max(left, await waitLeft(run, await rec(run, cls), at));
  }
  return waitOut(run, left);
}

/**
 * The second wait for the caches, until the clock of the control database is the wait past `switchedAt`, the stored
 * time of the recorded switch: it lies after both switches. "later" — the rest does not fit in this run.
 */
export const switchWait = async (run: Run, switchedAt: string): Promise<"over" | "later"> =>
  waitOut(run, await waitLeft(run, run.control, switchedAt));
