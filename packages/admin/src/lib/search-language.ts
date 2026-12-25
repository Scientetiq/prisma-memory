// The answers of /api/v1/admin/search-language and of its rebuild route, as the panel reads them. An answer the panel
// cannot read is null; a fact the gateway does not know is null too, never "no".

/** The language of one records database: the list it applies and the step of a change it has reached. */
export interface SearchLanguageDb {
  applied: string[] | null; step: string | null; done: number | null; total: number | null;
}
/** What the workers' last comparison stored for one database, made for the list `desired`. */
export interface SearchLanguageReconcile { state: string; detail: string | null; desired: string[] | null }
export type SearchLanguageState = "idle" | "accepted" | "running" | "stopped" | "defect";

export interface SearchLanguageStatus {
  state: SearchLanguageState;
  phase: "closing" | "recovering" | null;
  /** false: the state is that of the request alone, and nothing else of the answer is certain. */
  steps_known: boolean;
  request: { id: string | null; target: string[] } | null;
  databases: { open: SearchLanguageDb; closed: SearchLanguageDb } | null;
  progress_at: string | null;
  stop: { id: string | null; text: string } | null;
  defect: { text: string } | null;
  /** The change that ended last. */
  last: {
    outcome: "switched" | "not_changed"; done_at: string | null; target: string[];
    reason: { id: string; args: Record<string, unknown> } | null; preference_put_back: boolean | null;
  } | null;
  reconcile: { open?: SearchLanguageReconcile; closed?: SearchLanguageReconcile } | null;
  preference: {
    stored: string[] | null; wanted: string[]; source: "setting" | "language";
    applied: boolean | null; differs_from_target: boolean | null;
  };
  export_on: boolean;
  presets: Array<{ locale: string; configs: string[] }>;
}

/** The answer of a check or of a start. */
export type SearchLanguageAnswer =
  | { result: "running"; recovering: boolean; request: { target: string[] } | null }
  | { result: "nothing_to_rebuild"; preference_saved: boolean }
  | {
    result: "rebuild_needed"; started: boolean; preference_saved: boolean;
    estimate: { passages: number | null; bytes: number; seconds: number | null }; space: { ok: boolean; text: string };
  };

const STATES: readonly unknown[] = ["idle", "accepted", "running", "stopped", "defect"];

/**
 * The stops after which a change goes on by itself when the cause is gone; of any other stop, and of one without a
 * name, that is not known. The health check of the gateway keeps the same list, and a test there compares the two.
 */
export const STOPS_THAT_CLEAR: readonly (string | null)[] = [
  "fts_passage_limit", "fts_lock_waits", "fts_vector_unstable",
  "disk_no_report", "disk_report_old", "disk_require_unguarded", "disk_not_enough",
];

type Obj = Record<string, unknown>;
const objOf = (v: unknown): Obj | null => (typeof v === "object" && v !== null && !Array.isArray(v) ? v as Obj : null);
const textOf = (v: unknown): string | null => (typeof v === "string" ? v : null);
const numberOf = (v: unknown): number | null => (typeof v === "number" ? v : null);
const flagOf = (v: unknown): boolean | null => (typeof v === "boolean" ? v : null);
const oneOf = <T extends string>(v: unknown, known: readonly T[]): T | null => known.find((k) => k === v) ?? null;
const isList = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");

/** An answer that lacks a fact the panel shows, or gives it in another shape. */
class Unreadable extends Error {}
const sure = <T>(v: T | null): T => {
  if (v === null) throw new Unreadable();
  return v;
};
/** A member that must be there, also where it may be null: null says "not known", a missing member says nothing. */
const member = (o: Obj, key: string): unknown => {
  if (o[key] === undefined) throw new Unreadable();
  return o[key];
};
const nullOr = <T>(v: unknown, read: (v: unknown) => T): T | null => (v === null ? null : read(v));
const listOf = (v: unknown): string[] => sure(isList(v) ? v : null);
const timeOf = (v: unknown): string | null =>
  (typeof v === "string" && !Number.isNaN(new Date(v).getTime()) ? v : null);

function dbOf(v: unknown): SearchLanguageDb {
  const d = sure(objOf(v));
  return {
    applied: nullOr(member(d, "applied"), listOf), step: textOf(member(d, "step")),
    done: numberOf(member(d, "done")), total: numberOf(member(d, "total")),
  };
}

function reconcileOf(v: unknown): NonNullable<SearchLanguageStatus["reconcile"]> {
  const both = sure(objOf(v)), out: NonNullable<SearchLanguageStatus["reconcile"]> = {};
  for (const cls of ["open", "closed"] as const) {
    if (both[cls] === undefined) continue;
    const r = sure(objOf(both[cls]));
    out[cls] = {
      state: sure(textOf(r.state)), detail: textOf(member(r, "detail")), desired: nullOr(member(r, "desired"), listOf),
    };
  }
  return out;
}

function lastOf(v: unknown): NonNullable<SearchLanguageStatus["last"]> {
  const l = sure(objOf(v));
  return {
    outcome: sure(oneOf(l.outcome, ["switched", "not_changed"])), done_at: timeOf(member(l, "done_at")),
    target: listOf(l.target),
    reason: nullOr(member(l, "reason"), (x) => {
      const reason = sure(objOf(x));
      return { id: sure(textOf(reason.id)), args: nullOr(member(reason, "args"), (a) => sure(objOf(a))) ?? {} };
    }),
    preference_put_back: flagOf(member(l, "preference_put_back")),
  };
}

function preferenceOf(v: unknown): SearchLanguageStatus["preference"] {
  const p = sure(objOf(v));
  return {
    stored: nullOr(member(p, "stored"), listOf), wanted: listOf(p.wanted),
    source: sure(oneOf(p.source, ["setting", "language"])),
    applied: flagOf(p.applied), differs_from_target: flagOf(p.differs_from_target),
  };
}

/** With certain steps, whether the status holds what its state speaks of. */
function complete(s: SearchLanguageStatus): boolean {
  if (!s.steps_known) return true;
  const noRequest = s.state === "idle" || s.state === "defect" || (s.state === "running" && s.phase === "recovering");
  return s.databases !== null && (s.request !== null || noRequest)
    && (s.stop !== null || s.state !== "stopped") && (s.defect !== null || s.state !== "defect");
}

/** The status, or null: a fact that the block shows is missing, or has a shape or a value the panel does not know. */
export function searchLanguageStatusOf(data: unknown): SearchLanguageStatus | null {
  const d = objOf(data);
  if (!d || !STATES.includes(d.state) || typeof d.steps_known !== "boolean") return null;
  try {
    const status: SearchLanguageStatus = {
      state: d.state as SearchLanguageState, phase: oneOf(member(d, "phase"), ["closing", "recovering"]),
      steps_known: d.steps_known,
      request: nullOr(member(d, "request"), (v) => {
        const request = sure(objOf(v));
        return { id: textOf(request.id), target: listOf(request.target) };
      }),
      databases: nullOr(member(d, "databases"), (v) => {
        const both = sure(objOf(v));
        return { open: dbOf(both.open), closed: dbOf(both.closed) };
      }),
      progress_at: timeOf(member(d, "progress_at")),
      stop: nullOr(member(d, "stop"), (v) => {
        const stop = sure(objOf(v));
        return { id: textOf(member(stop, "id")), text: sure(textOf(stop.text)) };
      }),
      defect: nullOr(member(d, "defect"), (v) => ({ text: sure(textOf(sure(objOf(v)).text)) })),
      last: nullOr(member(d, "last"), lastOf), reconcile: nullOr(member(d, "reconcile"), reconcileOf),
      preference: preferenceOf(d.preference),
      export_on: sure(flagOf(d.export_on)),
      presets: sure(Array.isArray(d.presets) ? d.presets : null).map((p: unknown) => {
        const preset = sure(objOf(p));
        return { locale: sure(textOf(preset.locale)), configs: listOf(preset.configs) };
      }),
    };
    return complete(status) ? status : null;
  } catch (e) {
    if (e instanceof Unreadable) return null;
    throw e;
  }
}

/**
 * The answer to a check or a start of the list `asked`, or null: the result is unknown, a member of it is missing, or
 * it answers something else than what was asked. An open change repeats neither the list nor the check.
 */
export function searchLanguageAnswerOf(
  data: unknown, asked: { configs: readonly string[]; check: boolean },
): SearchLanguageAnswer | null {
  const d = objOf(data);
  if (d?.result === "running") {
    const target = objOf(d.request)?.target;
    if (d.recovering === true && d.request === null) return { result: "running", recovering: true, request: null };
    if (d.recovering === false && isList(target)) return { result: "running", recovering: false, request: { target } };
    return null;
  }
  if (d?.result !== "nothing_to_rebuild" && d?.result !== "rebuild_needed") return null;
  if (!isList(d.target) || !sameList(d.target, asked.configs) || d.check !== asked.check) return null;
  if (typeof d.preference_saved !== "boolean" || (asked.check && d.preference_saved)) return null;
  if (d.result === "nothing_to_rebuild") return { result: "nothing_to_rebuild", preference_saved: d.preference_saved };
  const estimate = objOf(d.estimate), space = objOf(d.space);
  const figure = (v: unknown): v is number | null => v === null || typeof v === "number";
  if (typeof d.started !== "boolean" || d.started === asked.check || typeof estimate?.bytes !== "number") return null;
  if (!figure(estimate.passages) || !figure(estimate.seconds)) return null;
  if (typeof space?.ok !== "boolean" || typeof space.text !== "string" || (d.started && !space.ok)) return null;
  return {
    result: "rebuild_needed", started: d.started, preference_saved: d.preference_saved,
    estimate: { passages: estimate.passages, bytes: estimate.bytes, seconds: estimate.seconds },
    space: { ok: space.ok, text: space.text },
  };
}

/** The names typed in the field: split on commas and white space, lower-cased. The gateway judges the list. */
export const parseConfigList = (text: string): string[] => text.toLowerCase().split(/[\s,]+/).filter(Boolean);

/** The same names in the same order. */
export const sameList = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((name, n) => name === b[n]);
