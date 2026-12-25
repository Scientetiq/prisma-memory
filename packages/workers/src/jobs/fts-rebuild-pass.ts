// The barrier, the two passes, the switch and the clearing of a change of the search language. The barrier waits for
// every transaction that has written passages and then bounds the first pass; a page examines passages in key order
// and rewrites only those whose vector differs from the target's, as the last statement before its COMMIT; the switch
// applies the target in each database and is recorded once in the request. The second pass goes over the passages
// again after the switch, with a bound of its own and no barrier. The close makes the request `finishing` and then
// clears the pending list and the cursor of each database.
import {
  FTS_BARRIER_LOCK_TRIES, FTS_CURSOR_END, FTS_CURSOR_START, FTS_IDLE_IN_TRANSACTION_MS, FTS_PAGE_LOCK_PAUSE_MS,
  FTS_PAGE_LOCK_TRIES, FTS_PAGE_ONE_CANCEL_LIMIT, REBUILD_STOP as RS, ftsListsSame, ftsLockTimeoutSql, ftsNextCursor,
  ftsPageBound, ftsRequestOpen, ftsRequestUpdate, ftsStepOf, ftsVectorSql, newId, rebuildStop, spoolAuditInTx,
  type DataClass, type FtsOpenRebuildRequest,
} from "@memory/shared";
import { ftsStepUnderLocks } from "./fts-rebuild-plan.ts";
import {
  FTS_PATH_SQL, SKIP, gotThrough, lockHit, onProductPath, ownProgress, rec, say, sleep, sqlState, storeProgress,
  storeSeen, tx, underAllLocks, underWriteRule, type ExpectedRow, type ProgressRow, type Run,
} from "./fts-rebuild-run.ts";

const IDLE_SQL = `SET LOCAL idle_in_transaction_session_timeout = ${FTS_IDLE_IN_TRANSACTION_MS}`;
/**
 * The highest passage id in uuid order, the order of a page (PostgreSQL 16 has no max of a uuid). The column is named
 * with its table: a bare `id` in ORDER BY would be the text of the output column, sorted by the database's collation.
 */
export const HIGHEST_SQL = "SELECT chunks.id::text AS id FROM chunks ORDER BY chunks.id DESC LIMIT 1";

/** The row before its switch: the list the plan read still applied, the target pending, the cursor of the step. */
const beforeSwitch = (r: FtsOpenRebuildRequest, applied: readonly string[], cursor: string | null): ExpectedRow =>
  ({ applied, pending: r.target, cursor });

/** A rewritten value still differs from a fresh computation: the page is rolled back. */
class FtsVectorUnstable extends Error {
  constructor() { super("search language: a rewritten vector still differs"); }
}

/**
 * The rewriting statement of a page was cancelled by its limit, or found a passage another session holds. The same
 * codes from any other statement of the page are not this: they say nothing about its passages. `ids` — the passages
 * that statement named; the message never carries them.
 */
class FtsRewriteEnded extends Error {
  constructor(readonly why: "cancelled" | "locked", readonly ids: readonly string[]) {
    super(`search language: the rewrite of a page was ${why}`);
  }
}
const REWRITE_ENDED: Readonly<Record<string, FtsRewriteEnded["why"]>> = { "57014": "cancelled", "55P03": "locked" };

const highest = (run: Run, cls: DataClass): Promise<string | null> => onProductPath(run, cls, async (c) =>
  ((await c.query(HIGHEST_SQL)).rows[0]?.id as string | undefined) ?? null);

/**
 * The barrier of `cls`. A transaction with nothing but `LOCK TABLE chunks IN SHARE MODE`, by the tries of
 * FTS_BARRIER_LOCK_TRIES (NOWAIT, then lock waits), then COMMIT; then, under the write rule, the row still announced
 * with no cursor: the highest passage id read and `fts_cursor = START`. After that commit the id is stored as
 * `seen.<cls>.upper_first` ("no_write" when it was not stored). A run that did not get the lock is a lock hit; one that
 * got through clears the hits.
 */
export async function barrier(run: Run, r: FtsOpenRebuildRequest, cls: DataClass, applied: readonly string[],
  progressRow: ProgressRow): Promise<"passed" | "lock_hit" | "no_write"> {
  const c = await rec(run, cls);
  let granted = false;
  for (const t of FTS_BARRIER_LOCK_TRIES) {
    try {
      await tx(run, c, `barrier_lock:${cls}`, async () => {
        await c.query(FTS_PATH_SQL);
        await c.query(IDLE_SQL);
        if (t === "nowait") await c.query("LOCK TABLE chunks IN SHARE MODE NOWAIT");
        else {
          await c.query(ftsLockTimeoutSql(t));
          await c.query("LOCK TABLE chunks IN SHARE MODE");
        }
      });
      granted = true;
      break;
    } catch (e) {
      if (sqlState(e) !== "55P03") throw e;
    }
  }
  if (!granted) {
    await lockHit(run, r, progressRow, cls);
    return "lock_hit";
  }
  let upper: string | null = null;
  const out = await underWriteRule(run, cls, `barrier:${cls}`, {
    request: r,
    row: beforeSwitch(r, applied, null),
    write: async (w) => {
      upper = ((await w.query(HIGHEST_SQL)).rows[0]?.id as string | undefined) ?? null;
      return (await w.query("UPDATE retrieval_config SET fts_cursor = $1::uuid", [FTS_CURSOR_START])).rowCount === 1
        ? true : SKIP;
    },
  });
  if (out === SKIP) return "no_write";
  if (upper !== null && !(await storeSeen(run, r, cls, "upper_first", upper))) return "no_write";
  await gotThrough(run, r, progressRow);
  return "passed";
}

interface PageResult { next: string; examined: number; rewritten: number }

/**
 * One page under the write rule: the row as the pass expects it (`row`), at the cursor the run holds; the examining
 * query (no row lock); the cursor update; and only when a row differs, after the statement limit, the rewrite with
 * `FOR NO KEY UPDATE NOWAIT` in key order as the last statement before COMMIT.
 */
async function page(run: Run, r: FtsOpenRebuildRequest, cls: DataClass, p: {
  row: ExpectedRow; cursor: string | null; upper: string | null; size: number; firstPage: boolean;
}): Promise<PageResult | typeof SKIP> {
  const vec = ftsVectorSql(r.target, "c.text");
  return underWriteRule(run, cls, `page:${cls}`, {
    request: r,
    first: [IDLE_SQL],
    row: p.row,
    write: async (c) => {
      let ids: string[] = [];
      let differing: string[] = [];
      let next = FTS_CURSOR_END;
      if (p.upper !== null) {
        const b = ftsPageBound({ cursor: p.cursor, firstPageOfRun: p.firstPage });
        await run.hooks.page?.({ cls, size: p.size, cursor: p.cursor, op: b.op });
        const rows = (await c.query(
          `SELECT c.id::text AS id, (c.tsv IS DISTINCT FROM ${vec}) AS differs
             FROM chunks c WHERE c.id ${b.op} $1::uuid AND c.id <= $2::uuid ORDER BY c.id LIMIT $3`,
          [b.from, p.upper, p.size])).rows as { id: string; differs: boolean }[];
        ids = rows.map((x) => x.id);
        differing = rows.filter((x) => x.differs).map((x) => x.id);
        next = ftsNextCursor({ ids, limit: p.size });
      }
      if ((await c.query("UPDATE retrieval_config SET fts_cursor = $1::uuid", [next])).rowCount !== 1) return SKIP;
      let rewritten = 0;
      if (differing.length) {
        await c.query(`SET LOCAL statement_timeout = ${run.opt.pageStatementMs}`);
        const out = await c.query(
          `WITH l AS (SELECT id FROM chunks WHERE id = ANY($1::uuid[]) ORDER BY id FOR NO KEY UPDATE NOWAIT)
           UPDATE chunks c SET tsv = ${vec} FROM l WHERE c.id = l.id AND c.tsv IS DISTINCT FROM ${vec}
           RETURNING (c.tsv IS DISTINCT FROM ${vec}) AS still_differs`, [differing]).catch((e: unknown) => {
          const why = REWRITE_ENDED[sqlState(e) ?? ""];
          throw why ? new FtsRewriteEnded(why, differing) : e;
        });
        if (out.rows.some((x: { still_differs: boolean }) => x.still_differs)) throw new FtsVectorUnstable();
        rewritten = out.rowCount ?? 0;
      }
      return { next, examined: ids.length, rewritten };
    },
  });
}

/**
 * The switch of `cls` under the write rule: the row at END of its first pass; `fts_configs = fts_pending`,
 * `fts_cursor = START`, `fts_pending` stays. No lock on the passages. False — the row or the request moved.
 */
export async function switchDb(run: Run, r: FtsOpenRebuildRequest, cls: DataClass, applied: readonly string[],
): Promise<boolean> {
  const out = await underWriteRule(run, cls, `switch:${cls}`, {
    request: r,
    row: beforeSwitch(r, applied, FTS_CURSOR_END),
    write: async (c) => {
      const st = "UPDATE retrieval_config SET fts_configs = fts_pending, fts_cursor = $1::uuid";
      return (await c.query(st, [FTS_CURSOR_START])).rowCount === 1 ? true : SKIP;
    },
  });
  return out !== SKIP;
}

/**
 * Row 9: records the switch, from a reading of both databases switched made after the run's own commits — the
 * conditional update that sets `switched_at` from the clock only while it is absent, and the event
 * `fts_rebuild_switch` under `event_ids.switch`, spooled only when that update changed the row. A replay changes
 * nothing and spools nothing. True — this run recorded it.
 */
export async function recordSwitch(run: Run, r: FtsOpenRebuildRequest): Promise<boolean> {
  const st = ftsRequestUpdate({
    instanceId: run.ctx.instanceId, id: r.id, state: "active",
    change: { clock: ["switched_at"], switchedAtAbsent: true },
  });
  const out = await tx(run, run.control, "switched", async () => {
    if ((await run.control.query(st.text, st.values)).rowCount !== 1) return SKIP;
    await spoolAuditInTx(run.control, {
      id: r.event_ids.switch ?? newId(), instanceId: run.ctx.instanceId, source: "workers",
      payload: {
        event_type: "admin", principal_type: "system", class: null, record_ids: [], space_id: null,
        details: { op: "fts_rebuild_switch", request_id: r.id },
      },
    });
    return true;
  });
  return out !== SKIP;
}

/**
 * The step to `finishing`. It holds the admission lock and both reconcile locks. Every write of a configuration row
 * takes the reconcile lock of its database. The step is made only while the request is this one, `active`, with a
 * recorded switch, the facts read under the locks show no defect, and both rows are at END of their second pass.
 * False — nothing was written: the request or a row is no longer as the step needs it. A defect read under the locks
 * for this request ends the run with that defect (FtsDefectRead), nothing written.
 */
export async function beginClose(run: Run, r: FtsOpenRebuildRequest): Promise<boolean> {
  const out = await underAllLocks(run, "finishing", r.target, async (now) => {
    const req = now.request;
    if (!ftsRequestOpen(req) || req.id !== r.id || req.state !== "active" || req.switched_at === null) return SKIP;
    const plan = ftsStepUnderLocks(now);
    if (plan.kind !== "row" || plan.row !== 9) return SKIP;
    for (const { row } of Object.values(now.dbs))
      if (!row || !ftsListsSame(row.fts_configs, req.target) || ftsStepOf(row) !== "second_end") return SKIP;
    const st = ftsRequestUpdate({
      instanceId: run.ctx.instanceId, id: req.id, state: "active", change: { set: { state: "finishing" } },
    });
    return (await run.control.query(st.text, st.values)).rowCount === 1 ? true : SKIP;
  });
  return out !== SKIP;
}

/**
 * Clears `cls` under the write rule while the request is `finishing`: the row at END of its second pass becomes idle
 * at the target. False — the row or the request is another; nothing was written.
 */
export async function clearDb(run: Run, r: FtsOpenRebuildRequest, cls: DataClass): Promise<boolean> {
  const out = await underWriteRule(run, cls, `clear:${cls}`, {
    request: r,
    state: "finishing",
    row: { applied: r.target, pending: r.target, cursor: FTS_CURSOR_END },
    write: async (c) => ((await c.query(
      "UPDATE retrieval_config SET fts_pending = NULL, fts_cursor = NULL")).rowCount === 1 ? true : SKIP),
  });
  return out !== SKIP;
}

/** Which pass over the passages: before the switch, or after it. */
export type FtsPass = "first" | "second";

/**
 * A pass of `cls` from the cursor of `at` to END, page by page while the run has time. The first pass expects the list
 * `at.applied` still applied and the target pending, the second the target as both lists; a NULL cursor of the second
 * pass is START. The upper id from `seen` (`upper_first` or `upper_second`, by the pass); missing — the highest id now,
 * stored: the second pass always begins so, with no barrier; no passage — END at once.
 *
 * A passage the rewrite finds locked: the page is tried again after a pause, FTS_PAGE_LOCK_TRIES times, then a lock
 * hit. A cancelled rewrite: tried again at half the size down to one, the smaller size kept for the run, also in the
 * other database; FTS_PAGE_ONE_CANCEL_LIMIT cancellations of the rewrite of one passage, counted for that passage
 * while its page is tried, store the stop `stalled` (a page that commits ends the counts). The bound is that number
 * for each passage the tries of a page name; the run's time is read between pages, not between the tries of one. A wait
 * for the reconcile lock or the configuration row past the limit ends the run as `lock_wait`; a lock wait or a
 * cancellation of any other statement of a page ends it with that error. A rewritten value that still differs stores
 * the stop `config`. The estimate is written after each page, under its pass; the stored count is taken up when it is
 * of this pass and the cursor is past START.
 */
export async function passOver(run: Run, r: FtsOpenRebuildRequest, cls: DataClass, pass: FtsPass,
  at: { applied: readonly string[]; cursor: string | null }, progressRow: ProgressRow,
): Promise<"end" | "time" | "stopped" | "no_write"> {
  let cursor = at.cursor;
  const field = pass === "first" ? "upper_first" : "upper_second";
  let upper = r.seen[cls][field];
  if (upper === null) {
    upper = await highest(run, cls);
    if (upper !== null && !(await storeSeen(run, r, cls, field, upper))) return "no_write";
  }
  const expected = (c: string | null): ExpectedRow =>
    (pass === "first" ? beforeSwitch(r, at.applied, c) : { applied: r.target, pending: r.target, cursor: c });
  let progress = progressRow;
  const est = ownProgress(r, progress)?.databases[cls];
  let count = est?.pass === pass && cursor !== null && cursor !== FTS_CURSOR_START ? est.count : 0;
  let firstPage = true;
  const stop = async (s: Parameters<typeof storeProgress>[3]["stop"]) => {
    await storeProgress(run, r, progress, { stop: s });
    return "stopped" as const;
  };
  for (;;) {
    if (Date.now() >= run.deadline) return "time";
    let res: PageResult | typeof SKIP | null = null;
    /** The cancellations of each single passage named by a try of this page. */
    const cancels = new Map<string, number>();
    for (let tries = 1; res === null; tries++) {
      try {
        res = await page(run, r, cls, { row: expected(cursor), cursor, upper, size: run.pageSize, firstPage });
      } catch (e) {
        if (e instanceof FtsVectorUnstable)
          return stop(rebuildStop("config", say(RS.fts_vector_unstable, { cls }), new Date(),
            { id: "fts_vector_unstable", args: { cls } }));
        if (!(e instanceof FtsRewriteEnded)) throw e;
        if (e.why === "locked") {
          if (tries >= FTS_PAGE_LOCK_TRIES) {
            await lockHit(run, r, progress, cls);
            return "stopped";
          }
          await sleep(FTS_PAGE_LOCK_PAUSE_MS);
        } else {
          if (run.pageSize === 1) {
            const id = e.ids[0]!;
            const n = (cancels.get(id) ?? 0) + 1;
            cancels.set(id, n);
            if (n >= FTS_PAGE_ONE_CANCEL_LIMIT) {
              const sec = run.opt.pageStatementMs / 1000;
              return stop(rebuildStop("stalled", say(RS.fts_passage_limit, { cls, sec }), new Date(),
                { id: "fts_passage_limit", args: { cls, sec } }));
            }
          }
          run.pageSize = Math.max(1, Math.floor(run.pageSize / 2));
          tries = 0;
        }
      }
    }
    if (res === SKIP) return "no_write";
    firstPage = false;
    cursor = res.next;
    count += res.examined;
    const own = ownProgress(r, progress);
    progress = await gotThrough(run, r, progress, { ...own?.databases, [cls]: { pass, count } });
    if (cursor === FTS_CURSOR_END) return "end";
  }
}
