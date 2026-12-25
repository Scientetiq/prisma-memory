// The next step of a change of the search language: one row of the recovery table from readings that belong together
// (ftsConsistentReading), a defect of the stored facts, or nothing to do. A pure function; the job acts on what it
// answers and then reads again.
//
//   1  request `finishing`                                       clears what is not yet cleared; the ending
//   2  a list pending, no open request                           writes a recovery request
//   3  an open request, no list pending, a stored count of three ends unchanged; no build, no disk reading
//   4  an open request, no list pending                          free space, preparation, announcement
//   5  the list pending in one database and not in the other     announces the other
//   6  a database announced, no cursor                           the rest of its first wait; the barrier
//   7  a database in its first pass, cursor before END           goes on from that cursor
//   8  every first pass at END, a database not yet switched      the switch, in each that is not
//   9  both databases switched                                   records the switch if it is not; the second passes;
//                                                                the second wait; the step to `finishing`
//
// A database that already applied the target is in its second pass from the announcement and waits beside rows 6
// to 8 for the other.
import {
  FTS_TITLE_CANCEL_LIMIT, FtsReadingIncomplete, ftsCancelledCount, ftsDefect, ftsRequestOpen, ftsStepOf,
  type DataClass, type FtsDefect, type FtsReadings, type FtsStep,
} from "@memory/shared";

export type FtsRecoveryRow = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/**
 * The answer: `idle` — nothing to do; `incomplete` — the reading lacks the visibility of names a decision needs, no
 * action; `defect` — the first defect of the stored facts; `row` — the row that fits, with the databases it names
 * (rows 5 to 9; empty for the others) and, for row 3, the build whose count reached the limit.
 */
export type FtsPlan =
  | { kind: "idle" }
  | { kind: "incomplete"; cls: DataClass; missing: string[] }
  | { kind: "defect"; defect: FtsDefect }
  | { kind: "row"; row: FtsRecoveryRow; dbs: DataClass[]; title_limit?: { cls: DataClass; config: string; n: number } };

const CLASSES: readonly DataClass[] = ["open", "closed"];

/** The next step from readings that belong together. */
export function ftsNextStep(r: FtsReadings): FtsPlan {
  let defect: FtsDefect | null;
  try {
    defect = ftsDefect(r);
  } catch (e) {
    if (e instanceof FtsReadingIncomplete) return { kind: "incomplete", cls: e.cls, missing: [...e.missing] };
    throw e;
  }
  if (defect) return { kind: "defect", defect };

  const open = ftsRequestOpen(r.request) ? r.request : null;
  const pending = (cls: DataClass) => (r.dbs[cls].row?.fts_pending ?? null) !== null;
  const row = (n: FtsRecoveryRow, dbs: DataClass[] = []): FtsPlan => ({ kind: "row", row: n, dbs });

  if (open?.state === "finishing") return row(1);
  if (!open) return CLASSES.some(pending) ? row(2) : { kind: "idle" };
  if (!CLASSES.some(pending)) {
    for (const cls of CLASSES)
      for (const config of open.target) {
        const n = ftsCancelledCount(open, cls, config);
        if (n !== null && n >= FTS_TITLE_CANCEL_LIMIT)
          return { kind: "row", row: 3, dbs: [], title_limit: { cls, config, n } };
      }
    return row(4);
  }
  const idle = CLASSES.filter((cls) => !pending(cls));
  if (idle.length) return row(5, idle);
  const at = (s: FtsStep) => CLASSES.filter((cls) => ftsStepOf(r.dbs[cls].row!) === s);
  if (at("announced").length) return row(6, at("announced"));
  if (at("first").length) return row(7, at("first"));
  if (at("first_end").length) return row(8, at("first_end"));
  return row(9, [...CLASSES]);
}

/** A defect read under the locks of a decision: its transaction writes nothing, and the run ends with the defect. */
export class FtsDefectRead extends Error {
  constructor(readonly defect: FtsDefect) { super(`search language: a defect of the stored facts (${defect.id})`); }
}

/**
 * The next step from the readings a decision made under the admission lock and both reconcile locks. A competing step
 * alone is no defect. A defect identified by the planner aborts the transaction: it is thrown (FtsDefectRead), and the
 * run names it in its log line and its answer, as for a defect of its first reading.
 */
export function ftsStepUnderLocks(r: FtsReadings): Exclude<FtsPlan, { kind: "defect" }> {
  const plan = ftsNextStep(r);
  if (plan.kind === "defect") throw new FtsDefectRead(plan.defect);
  return plan;
}
