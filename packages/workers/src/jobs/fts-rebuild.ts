// The change of the search language of a filled installation: the worker's job on the queue `fts_rebuild`. An
// administrator requests a new change (maintenance_state `fts_rebuild_request`). A pending list without an open request
// starts recovery. A run makes one consistent reading of the control row and both records databases, takes the next
// step of the recovery table (fts-rebuild-plan.ts), and reads again, for about FTS_RUN_MS, until the request is `done`.
// The shared parts of a run are in fts-rebuild-run.ts; preparation, announcement and the waits for the caches in
// fts-rebuild-prepare.ts; the barrier, the passes, the switch, the step to `finishing` and the clearings in
// fts-rebuild-pass.ts; the ending is here.
//
// The write rule: every transaction that writes a configuration row or a passage takes the reconcile lock and locks
// the row, checks the row and the request again, and writes only what it then still expects. The transition to
// `finishing` and both transitions to `done` require the admission lock and both reconcile locks. An unchanged
// operation goes directly from `active` to `done`. The claim from `accepted` to `active` takes none of these locks.
//
// A run that reads a defect of the stored facts ends there and writes nothing more; a transaction that had passed its
// checks before the defect appeared may still commit. The log line of a defect carries the message id and, when the
// defect names one, the database, nothing else. No log line or event carries a passage's text or id. The stored cursor
// of a pass and the stored upper bounds are passage ids; no stored value carries a passage's text.
import type pg from "pg";
import {
  FTS_READING_TRIES, FTS_REBUILD_REQUEST_KEY, REBUILD_STOP as RS, ftsCancelledCount, ftsConsistentReading,
  ftsListsSame, ftsMeasureSizes, ftsPreferenceAtEnd, ftsProgressStart, ftsRequestOpen, ftsRequestUpdate, ftsStepOf,
  log, newId, parseFtsRebuildRequest, rebuildStop, spoolAuditInTx,
  type DataClass, type FtsControlReading, type FtsDefect, type FtsOpenRebuildRequest, type FtsQueryable,
  type FtsReadings, type FtsSizes, type FtsStatement,
} from "@memory/shared";
import { trInstance } from "@memory/i18n/context";
import { recordsDb, type DbCtx } from "../ctx.ts";
import { FTS_RECONCILE_STATE_KEY } from "./fts-config.ts";
import { FtsDefectRead, ftsNextStep, ftsStepUnderLocks } from "./fts-rebuild-plan.ts";
import { barrier, beginClose, clearDb, passOver, recordSwitch, switchDb } from "./fts-rebuild-pass.ts";
import { announce, cacheWait, prepareTitles, switchWait } from "./fts-rebuild-prepare.ts";
import {
  CLASSES, FTS_RUN_DEFAULTS, FtsLockWait, FtsProgressRefused, SKIP, gotThrough, inOrder, onProductPath, ownProgress,
  say, storeProgress, tx, underAllLocks, watch, type FtsRunHooks, type FtsRunOptions, type FtsRunResult, type Run,
} from "./fts-rebuild-run.ts";
import { diskGate, withRunLock } from "./rebuild.ts";

export {
  FTS_RUN_DEFAULTS, FtsCommitAnswerLost, type FtsRunHooks, type FtsRunOptions, type FtsRunResult,
} from "./fts-rebuild-run.ts";

/** The claim: `accepted` becomes `active`, once. */
export const ftsClaimStatement = (instanceId: string, id: string): FtsStatement =>
  ftsRequestUpdate({ instanceId, id, state: "accepted", change: { set: { state: "active" } } });

type ProgressRow = FtsControlReading["progressRow"];

/** The records client of `cls` for a reading: each statement in its own transaction under the product's path. */
const eachOnProductPath = (run: Run, cls: DataClass): FtsQueryable =>
  ({ query: (text, values) => onProductPath(run, cls, (c) => c.query(text, values)) });

/** The claim, made in a transaction. False — another worker changed the request first; the run ends. */
async function claim(run: Run, r: FtsOpenRebuildRequest): Promise<boolean> {
  const st = ftsClaimStatement(run.ctx.instanceId, r.id);
  const out = await tx(run, run.control, "claim", async () =>
    ((await run.control.query(st.text, st.values)).rowCount === 1 ? true : SKIP));
  return out !== SKIP;
}

/** What the ending transaction records. */
interface Ending {
  request: FtsOpenRebuildRequest;
  outcome: "switched" | "not_changed";
  reason: { id: string; args: Record<string, string | number> } | null;
  /** Put the saved preference back (only an unchanged end). */
  putBack: boolean;
  /** Whether the readings under the locks still allow this ending; a defect they show is thrown (FtsDefectRead). */
  check(r: FtsReadings): boolean;
}

/**
 * The ending transaction: the admission lock, the reconcile lock of both databases with both rows read under
 * them, the conditional update to `done` with `done_at` from the clock, the outcome and the reason, the event
 * `fts_rebuild_done` only when that update changed the row, and the stored outcome of the reconciliation emptied. An
 * unchanged end puts back the saved preference only while it is still the admission's own write; with a preference
 * that cannot be read it writes nothing ("damaged").
 */
export async function ftsEnd(run: Run, e: Ending): Promise<"ended" | "no_write" | "damaged"> {
  let damaged = false;
  const out = await underAllLocks(run, e.outcome === "switched" ? "end" : "end_unchanged", e.request.target,
    async (r) => {
      const req = r.request;
      if (!ftsRequestOpen(req) || req.id !== e.request.id || req.state !== e.request.state || !e.check(r)) return SKIP;
      let putBack: boolean | undefined;
      if (e.putBack) {
        const p = ftsPreferenceAtEnd(req);
        if (p.kind === "damaged") { damaged = true; return SKIP; }
        // the version compared as ftsWrittenAtMatchSql does, written out so the statement is one text
        putBack = p.kind === "put_back" && ((await run.control.query(
          `UPDATE settings SET value = $3::jsonb, updated_by = NULL, updated_at = now()
            WHERE instance_id = $1 AND category = 'search' AND key = 'fts_configs'
              AND updated_at = $2::timestamptz`,
          [run.ctx.instanceId, p.written_at, p.was_set ? JSON.stringify(p.value) : null])).rowCount ?? 0) === 1;
      }
      const set = {
        state: "done", outcome: e.outcome, reason: e.reason,
        ...(putBack === undefined ? {} : { preference_put_back: putBack }),
      };
      const st = ftsRequestUpdate({
        instanceId: run.ctx.instanceId, id: req.id, state: req.state, change: { set, clock: ["done_at"] },
      });
      if ((await run.control.query(st.text, st.values)).rowCount !== 1) return SKIP;
      await spoolAuditInTx(run.control, {
        id: req.event_ids.done ?? newId(), instanceId: run.ctx.instanceId, source: "workers",
        payload: {
          event_type: "admin", principal_type: "system", class: null, record_ids: [], space_id: null,
          details: { op: "fts_rebuild_done", request_id: req.id, outcome: e.outcome, reason: e.reason?.id ?? null },
        },
      });
      await run.control.query(
        `INSERT INTO maintenance_state (instance_id, key, value, updated_at) VALUES ($1, $2, '{}'::jsonb, now())
         ON CONFLICT (instance_id, key) DO UPDATE SET value = '{}'::jsonb, updated_at = now()`,
        [run.ctx.instanceId, FTS_RECONCILE_STATE_KEY]);
      return true;
    });
  if (damaged) return "damaged";
  return out === SKIP ? "no_write" : "ended";
}

/** Row 3: the stored count reached the limit before any announcement; the operation ends unchanged. */
async function endUnchanged(run: Run, r: FtsOpenRebuildRequest, limit: { cls: DataClass; config: string; n: number },
  progressRow: ProgressRow): Promise<boolean> {
  const out = await ftsEnd(run, {
    request: r, outcome: "not_changed", reason: { id: "fts_title_limit", args: { ...limit } }, putBack: true,
    check: (x) => { const p = ftsStepUnderLocks(x); return p.kind === "row" && p.row === 3; },
  });
  if (out === "damaged") {
    await storeProgress(run, r, progressRow, {
      stop: rebuildStop("config", trInstance(RS.fts_preference_damaged), new Date(),
        { id: "fts_preference_damaged", args: {} }),
    });
    return false;
  }
  return out === "ended";
}

/**
 * Row 1: the ending of a switched change, made while the facts read under the locks show no defect and both databases
 * are idle; a request `finishing` allows an idle database only at its target. The preference stays as it is. A defect
 * read under the locks for this request ends the run with that defect (FtsDefectRead), nothing written.
 */
async function endSwitched(run: Run, r: FtsOpenRebuildRequest): Promise<boolean> {
  return await ftsEnd(run, {
    request: r, outcome: "switched", reason: null, putBack: false,
    check: (x) => {
      const p = ftsStepUnderLocks(x);
      return p.kind === "row" && p.row === 1 && CLASSES.every((cls) => ftsStepOf(x.dbs[cls].row!) === "idle"
        && ftsListsSame(x.dbs[cls].row!.fts_configs, r.target));
    },
  }) === "ended";
}

/**
 * Before the first announcement: whether a count of cancelled title builds that the announcement reads (every name of
 * the target in both databases) cannot be read. The stop `config` is stored, and nothing else is written: no known
 * limit allows an end, and no known count a build.
 */
async function countDamaged(run: Run, r: FtsOpenRebuildRequest, progressRow: ProgressRow): Promise<boolean> {
  for (const cls of CLASSES)
    for (const config of r.target) {
      if (ftsCancelledCount(r, cls, config) !== null) continue;
      const args = { cls, config };
      await storeProgress(run, r, progressRow, {
        stop: rebuildStop("config", say(RS.fts_cancel_count_damaged, args), new Date(),
          { id: "fts_cancel_count_damaged", args }),
      });
      return true;
    }
  return false;
}

/**
 * Free space. The need is, over the databases not yet applying the target, the stored size times the share
 * not yet examined: from the estimate when it carries this request and the first pass, else all of it. A missing size
 * is measured first, never taken as 0. A refusal is stored as the stop `disk`; enough space clears a stored `disk`
 * stop. The answer carries the progress row as it stands then, from which the run goes on.
 */
async function freeSpace(run: Run, r: FtsOpenRebuildRequest, readings: FtsReadings, progressRow: ProgressRow,
): Promise<{ enough: boolean; progressRow: ProgressRow }> {
  const own = ownProgress(r, progressRow);
  let need = 0;
  for (const cls of CLASSES) {
    if (ftsListsSame(readings.dbs[cls].row!.fts_configs, r.target)) continue;
    let size: FtsSizes = r.sizes[cls];
    if (size.bytes === null) size = await ftsMeasureSizes(eachOnProductPath(run, cls));
    if (size.bytes === null) throw new Error("search language: the size of a records database cannot be measured");
    const est = own?.databases[cls];
    const share = est?.pass === "first" && size.passages !== null && size.passages > 0
      ? Math.max(0, 1 - est.count / size.passages) : 1;
    need += Math.ceil(size.bytes * share);
  }
  const onControl = { ...run.ctx, db: { ...run.ctx.db, control: run.control } } as unknown as DbCtx;
  const gate = await diskGate(onControl, need);
  if (!gate.ok) {
    const stop = rebuildStop("disk", gate.detail, new Date(), gate.msg);
    return { enough: false, progressRow: await storeProgress(run, r, progressRow, { stop }) };
  }
  if (own?.stop?.reason !== "disk") return { enough: true, progressRow };
  return { enough: true, progressRow: await storeProgress(run, r, progressRow, { stop: null }) };
}

/**
 * Row 2: a recovery request for the pending list, written under the admission lock and both reconcile locks after
 * the rows were read and found to need it again; its sizes are measured just before. The progress row starts under
 * its id in the same transaction.
 */
async function recover(run: Run, readings: FtsReadings): Promise<boolean> {
  const target = readings.dbs.open.row?.fts_pending ?? readings.dbs.closed.row?.fts_pending;
  if (!target) return false;
  const sizes = {} as Record<DataClass, FtsSizes>;
  for (const cls of CLASSES) sizes[cls] = await ftsMeasureSizes(eachOnProductPath(run, cls));
  const out = await underAllLocks(run, "recovery", target, async (r) => {
    const plan = ftsStepUnderLocks(r);
    if (plan.kind !== "row" || plan.row !== 2) return SKIP;
    for (const cls of CLASSES) {
      const p = r.dbs[cls].row?.fts_pending ?? null;
      if (p !== null && !ftsListsSame(p, target)) return SKIP;
    }
    const id = newId();
    const value = {
      id, state: "accepted", target: [...target], before: null, accepted_at: null, via: "recovery", actor: null,
      preference: null, event_ids: { start: newId(), switch: newId(), done: newId() }, sizes, seen: {}, cancelled: {},
      switched_at: null, done_at: null, outcome: null, reason: null, preference_put_back: null,
    };
    await run.control.query(
      `INSERT INTO maintenance_state (instance_id, key, value, updated_at) VALUES ($1, $2, $3::jsonb, now())
       ON CONFLICT (instance_id, key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
      [run.ctx.instanceId, FTS_REBUILD_REQUEST_KEY, JSON.stringify(value)]);
    const start = ftsProgressStart({ instanceId: run.ctx.instanceId, request_id: id });
    await run.control.query(start.text, start.values);
    return true;
  });
  return out !== SKIP;
}

// ---------------------------------------------------------------- the run

const reading = async (run: Run) => ftsConsistentReading({
  control: run.control, records: { open: eachOnProductPath(run, "open"), closed: eachOnProductPath(run, "closed") },
  instanceId: run.ctx.instanceId,
});

const logDefect = (d: FtsDefect): void => {
  log.warn("fts_rebuild_defect", { id: d.id, ...("cls" in d.args ? { cls: d.args.cls } : {}) });
};

/**
 * After a write that was refused: one fresh reading, and the defect it names in the log. True — it names one. Nothing
 * is written.
 */
async function defectNow(run: Run): Promise<boolean> {
  const cr = await reading(run);
  const plan = cr.kind === "readings" ? ftsNextStep(cr.readings) : null;
  if (plan?.kind === "defect") logDefect(plan.defect);
  return plan?.kind === "defect";
}

/** The end of a run whose progress write was refused: the defect of a fresh reading, or `progress_refused`. */
async function progressRefused(run: Run): Promise<FtsRunResult> {
  await run.alive();
  return { more: false, steps: [...run.steps, await defectNow(run) ? "defect" : "progress_refused"] };
}

async function steps(run: Run): Promise<FtsRunResult> {
  const end = (more: boolean, step?: string): FtsRunResult => {
    if (step) run.steps.push(step);
    return { more, steps: run.steps };
  };
  let incomplete = 0;
  let refused = 0;
  let limited = 0;
  /** The request whose free space this run has decided. */
  let diskChecked: string | null = null;
  /** The request whose switch this run has recorded, or found recorded. */
  let recorded: string | null = null;
  for (;;) {
    if (Date.now() >= run.deadline) return end(true);
    await run.alive();
    const cr = await reading(run);
    if (cr.kind === "changing") return end(false, "changing");
    const plan = ftsNextStep(cr.readings);
    if (plan.kind === "incomplete") {
      if (++incomplete >= FTS_READING_TRIES) return end(false, "incomplete");
      continue;
    }
    if (plan.kind === "idle") return end(false, "idle");
    if (plan.kind === "defect") {
      logDefect(plan.defect);
      return end(false, "defect");
    }
    if (plan.row === 2) {
      if (!(await recover(run, cr.readings))) return end(false);
      continue;
    }
    const r = cr.readings.request as FtsOpenRebuildRequest;
    let progressRow = cr.control.progressRow;
    // before the claim: a stopped request stays as it was accepted
    if (plan.row === 4 && await countDamaged(run, r, progressRow)) return end(false);
    if (r.state === "accepted") {
      if (!(await claim(run, r))) return end(false);
      continue;
    }
    if (plan.row === 3) {
      if (!(await endUnchanged(run, r, plan.title_limit!, progressRow))) return end(false);
      continue;
    }
    if (plan.row >= 4 && plan.row <= 7 && diskChecked !== r.id) {
      diskChecked = r.id;
      const space = await freeSpace(run, r, cr.readings, progressRow);
      if (!space.enough) return end(false, "disk");
      progressRow = space.progressRow;
    }
    /** The list `cls` applied at this reading: a step writes only while it still does. */
    const applied = (cls: DataClass): readonly string[] => cr.readings.dbs[cls].row!.fts_configs;
    switch (plan.row) {
      case 1:
        // no defect was read: each database is at END of its second pass, or cleared already. A clearing that
        // finds another row or request writes nothing: a fresh reading says whether that is a defect
        for (const cls of inOrder(run, CLASSES))
          if (ftsStepOf(cr.readings.dbs[cls].row!) !== "idle" && !(await clearDb(run, r, cls)))
            return end(false, await defectNow(run) ? "defect" : undefined);
        if (!(await endSwitched(run, r))) return end(false);
        continue;
      case 4: case 5: {
        const dbs = inOrder(run, plan.row === 4 ? CLASSES : plan.dbs);
        const p = await prepareTitles(run, r, dbs, plan.row === 5);
        if (p === "cancelled" || p === "no_write") return end(false);
        if (p === "missing") return end(false, "titles_missing");
        if (p === "refused") {
          if (++refused > 1) return end(false, "refused");
          continue;
        }
        const out = await announce(run, r, dbs[0]!, applied(dbs[0]!), plan.row === 5);
        if (out === "no_write") return end(false);
        // the next reading decides: a known count at the limit is row 3, one that cannot be read the stop above
        if (out === "limit" && ++limited > 1) return end(false, "limit");
        continue;
      }
      case 6: {
        const w = await cacheWait(run, r, plan.dbs);
        if (w === "later") return end(true);
        if (w === "changed") return end(false);
        // one database per reading: the next reading carries what this barrier stored
        const cls = inOrder(run, plan.dbs)[0]!;
        const b = await barrier(run, r, cls, applied(cls), progressRow);
        if (b === "lock_hit") return end(false, "lock_hit");
        if (b === "no_write") return end(false);
        continue;
      }
      case 7: {
        const cls = inOrder(run, plan.dbs)[0]!;
        const at = { applied: applied(cls), cursor: cr.readings.dbs[cls].row!.fts_cursor! };
        const out = await passOver(run, r, cls, "first", at, progressRow);
        if (out === "time") return end(true);
        if (out !== "end") return end(false);
        continue;
      }
      case 8:
        // every first pass is through: a stop it outlived and the lock hits go, here and before the recorded switch
        await gotThrough(run, r, progressRow);
        for (const cls of inOrder(run, plan.dbs))
          if (!(await switchDb(run, r, cls, applied(cls)))) return end(false);
        continue;
      case 9: {
        if (recorded !== r.id) {
          recorded = r.id;
          if (r.switched_at === null) await gotThrough(run, r, progressRow);
          // the conditional update decides; a replay changes nothing
          await recordSwitch(run, r);
          if (r.switched_at === null) continue;
        }
        // one database per reading: the next reading carries the progress row this pass wrote
        const cls = inOrder(run, plan.dbs).find((c) => ftsStepOf(cr.readings.dbs[c].row!) === "second");
        if (cls === undefined) {
          // every second pass is through: what it outlived goes before the wait, also when the wait does not fit
          await gotThrough(run, r, progressRow);
          if (r.switched_at === null) return end(false);
          if (await switchWait(run, r.switched_at) === "later") return end(true);
          if (!(await beginClose(run, r))) return end(false);
          continue;
        }
        const at = { applied: applied(cls), cursor: cr.readings.dbs[cls].row!.fts_cursor };
        const out = await passOver(run, r, cls, "second", at, progressRow);
        if (out === "time") return end(true);
        if (out !== "end") return end(false);
        continue;
      }
      default:
        return end(false, `row ${plan.row}`);
    }
  }
}

/**
 * One run of the job under the run lock `fts`: "busy" when another run holds it. Work left at the end of its time is
 * `more` (the caller sends the job again).
 */
export async function ftsRebuildRun(
  ctx: DbCtx, o: { options?: Partial<FtsRunOptions>; hooks?: FtsRunHooks } = {},
): Promise<FtsRunResult | "busy"> {
  return withRunLock(ctx, "fts", async (alive) => {
    const opt = { ...FTS_RUN_DEFAULTS, ...o.options };
    const run: Run = {
      ctx, opt, hooks: o.hooks ?? {}, alive, deadline: Date.now() + opt.runMs, pageSize: opt.pageSize,
      control: undefined as unknown as pg.PoolClient, records: {}, broken: new Map(), listeners: new Map(), steps: [],
    };
    run.control = watch(run, await ctx.db.control.connect());
    try {
      return await steps(run);
    } catch (e) {
      if (e instanceof FtsProgressRefused) return await progressRefused(run);
      if (e instanceof FtsDefectRead) {
        logDefect(e.defect);
        return { more: false, steps: [...run.steps, "defect"] };
      }
      if (e instanceof FtsLockWait) return { more: false, steps: [...run.steps, "lock_wait"] };
      throw e;
    } finally {
      for (const [c, on] of run.listeners) { c.off("error", on); c.release(run.broken.get(c)); }
    }
  });
}

// ---------------------------------------------------------------- the sweep

/** One cheap reading: an open request (a stopped one included), or a list pending in either records database. */
export async function ftsRebuildWanted(ctx: DbCtx): Promise<boolean> {
  const row = (await ctx.db.control.query("SELECT value FROM maintenance_state WHERE instance_id = $1 AND key = $2",
    [ctx.instanceId, FTS_REBUILD_REQUEST_KEY])).rows[0];
  if (ftsRequestOpen(parseFtsRebuildRequest(row?.value))) return true;
  for (const cls of CLASSES)
    if ((await recordsDb(ctx, cls).query(
      "SELECT fts_pending IS NOT NULL AS p FROM retrieval_config LIMIT 1")).rows[0]?.p === true) return true;
  return false;
}

/** The sweep: sends the job (`send`) only when an operation is open or a list is pending. */
export async function ftsRebuildSweep(ctx: DbCtx, send: () => Promise<unknown>): Promise<boolean> {
  const wanted = await ftsRebuildWanted(ctx);
  if (wanted) await send();
  return wanted;
}
