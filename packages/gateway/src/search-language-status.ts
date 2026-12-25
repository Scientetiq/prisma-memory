// The keyword search language of an installation as the gateway reads it: what a wanted list of text search
// configurations means beside the stored facts of a change (ftsClassify), the state those facts show (ftsStatusState),
// and the one status reading (ftsRebuildStatus). It writes nothing and imports nothing of the administration: the health
// check reads it. The preview, the start and the routes of a change are in search-language.ts.
import type pg from "pg";
import type { Message } from "@memory/i18n";
import { tr } from "@memory/i18n/context";
import {
  FTS_CONFIGS_SETTING, FTS_DB_READING_SQL, FtsReadingIncomplete, LOCALES, REBUILD_STOP, SCOPE_SYSTEM,
  ftsConfigsSettingProblem, ftsConsistentReading, ftsDbReadingOf, ftsDefect, ftsListValid, ftsListsSame,
  ftsRequestOpen, ftsStepOf, instanceLocaleOf, wantedFtsConfigs, type DataClass, type FtsControlReading,
  type FtsDbReading, type FtsDbReadingRow, type FtsDefect, type FtsOpenRebuildRequest, type FtsQueryable,
  type FtsReadings, type FtsRebuildProgress, type FtsRebuildRequest, type FtsRebuildState, type FtsRebuildVia,
  type FtsStep, type Locale, type WantedFts,
} from "@memory/shared";
import type { App } from "./context.ts";
import { SEARCH_LANGUAGE as SL } from "./messages/search-language.ts";

export const CLASSES: readonly DataClass[] = ["open", "closed"];

const pendingAnywhere = (r: FtsReadings): boolean =>
  CLASSES.some((cls) => (r.dbs[cls].row?.fts_pending ?? null) !== null);

// ---------------------------------------------------------------- what a wanted list means

/**
 * What a wanted list means now: `list` — it is no list of 1 to 3 distinct names; `defect` — the stored facts do not
 * agree; `row_missing` — a records database without passages has no configuration row, which is no defect; `running` —
 * a request is open, or (`recovering`, no request named) a list is pending without one; `unknown_config` — the names
 * of the list that are not visible configurations in both databases; `nothing_to_rebuild` — both apply the list and
 * nothing is pending; `rebuild_needed` — anything else.
 */
export type FtsClassified =
  | { kind: "list" }
  | { kind: "defect"; defect: FtsDefect }
  | { kind: "row_missing"; cls: DataClass }
  | { kind: "running"; recovering: boolean; request: FtsOpenRebuildRequest | null }
  | { kind: "unknown_config"; configs: string[] }
  | { kind: "nothing_to_rebuild" }
  | { kind: "rebuild_needed" };

/**
 * The first finding that fits, in the order of FtsClassified. The readings must have been made with the names of the
 * list: a name that a database's reading did not check is unknown, never "not visible", and throws
 * FtsReadingIncomplete, as a reading without the names of the stored lists does (ftsDefect).
 */
export function ftsClassify(target: unknown, r: FtsReadings): FtsClassified {
  if (!ftsListValid(target)) return { kind: "list" };
  const defect = ftsDefect(r);
  if (defect) return { kind: "defect", defect };
  for (const cls of CLASSES) if (!r.dbs[cls].row) return { kind: "row_missing", cls };

  if (ftsRequestOpen(r.request)) return { kind: "running", recovering: false, request: r.request };
  if (pendingAnywhere(r)) return { kind: "running", recovering: true, request: null };

  for (const cls of CLASSES) {
    const missing = target.filter((n) => !r.dbs[cls].checked.includes(n));
    if (missing.length) throw new FtsReadingIncomplete(cls, missing);
  }
  const unknown = target.filter((n) => CLASSES.some((cls) => !r.dbs[cls].visible.includes(n)));
  if (unknown.length) return { kind: "unknown_config", configs: unknown };

  return CLASSES.every((cls) => ftsListsSame(r.dbs[cls].row?.fts_configs, target))
    ? { kind: "nothing_to_rebuild" } : { kind: "rebuild_needed" };
}

// ---------------------------------------------------------------- the state of a change

export type FtsStateName = "idle" | "accepted" | "running" | "stopped" | "defect";
/** The state; `phase` only with `running`, `defect` only with `defect`. */
export interface FtsStatusState {
  state: FtsStateName;
  phase: "closing" | "recovering" | null;
  defect: FtsDefect | null;
}

/**
 * The state readings show, the first that fits: a defect of the stored facts; `running` and closing — the request is
 * `finishing`; `running` and recovering — a list is pending and no request is open; `stopped` — an open request whose
 * progress row holds a stop; `accepted` — nothing is announced and no run has claimed the request; `running` — any
 * other open request; `idle`. `progressRow` is the progress row of the same reading of the control rows. Throws
 * FtsReadingIncomplete as ftsDefect does: no state is told from such a reading.
 */
export function ftsStatusState(r: FtsReadings, progressRow: FtsRebuildProgress | null): FtsStatusState {
  const at = (state: FtsStateName, phase: FtsStatusState["phase"] = null): FtsStatusState =>
    ({ state, phase, defect: null });
  const defect = ftsDefect(r);
  if (defect) return { state: "defect", phase: null, defect };
  const pending = pendingAnywhere(r);
  if (!ftsRequestOpen(r.request)) return pending ? at("running", "recovering") : at("idle");
  if (r.request.state === "finishing") return at("running", "closing");
  if (progressRow?.request_id === r.request.id && progressRow.stop) return at("stopped");
  return r.request.state === "accepted" && !pending ? at("accepted") : at("running");
}

// ---------------------------------------------------------------- the status reading

/**
 * The product's path, the one the worker reads and writes under: a configuration name means the same configuration in
 * the gateway and in the job, whatever the session sets.
 */
export const FTS_PRODUCT_PATH_SQL = "SET LOCAL search_path = pg_catalog, public, pg_temp";

/** Ends a transaction that wrote nothing; a client whose transaction cannot be ended does not go back to the pool. */
export async function endReading(client: pg.PoolClient): Promise<void> {
  let broken: Error | undefined;
  await client.query("ROLLBACK").catch((e: unknown) => {
    broken = e instanceof Error ? e : new Error("search language: a records client failed");
  });
  client.release(broken);
}

/** The way to one records database: every statement in a transaction of its own under the product's path. */
const recordsReader = (app: Pick<App, "db">, cls: DataClass): FtsQueryable => ({
  async query(text, values) {
    const client = await app.db.records(cls, SCOPE_SYSTEM).connect();
    try {
      await client.query("BEGIN");
      await client.query(FTS_PRODUCT_PATH_SQL);
      return await client.query(text, values);
    } finally { await endReading(client); }
  },
});

export const recordsReaders = (app: Pick<App, "db">): Record<DataClass, FtsQueryable> =>
  ({ open: recordsReader(app, "open"), closed: recordsReader(app, "closed") });

export type StatusApp = Pick<App, "db" | "instanceId" | "settings">;

/**
 * What `judge` says of a reading of the request and both databases, taken one after another. A reading it finds
 * incomplete, or behind which open shows other lists than before, counts as one whose request changed.
 * `changing` — no try gave a reading to judge, there is only the last request row.
 */
export async function readTogether<T>(app: StatusApp,
  o: { records: Record<DataClass, FtsQueryable>; names?: readonly string[];
    hooks?: { betweenReadings?: (attempt: number) => Promise<void> } },
  judge: (r: FtsReadings, control: FtsControlReading) => T,
): Promise<{ kind: "judged"; value: T } | { kind: "changing"; control: FtsControlReading }> {
  let value!: T;
  const lists = (d: FtsDbReading) => JSON.stringify([d.row?.fts_configs ?? null, d.row?.fts_pending ?? null]);
  const seen = await ftsConsistentReading({
    control: app.db.control, instanceId: app.instanceId, ...o,
    async accept(r, control) {
      const { rows } = await o.records.open.query(FTS_DB_READING_SQL, [null]);
      if (lists(ftsDbReadingOf(rows[0] as unknown as FtsDbReadingRow)) !== lists(r.dbs.open)) return false;
      try { value = judge(r, control); return true; } catch (e) {
        if (e instanceof FtsReadingIncomplete) return false;
        throw e;
      }
    },
  });
  return seen.kind === "readings" ? { kind: "judged", value } : seen;
}

/** One records database of the status. `step` null — no row, or lists that show none. */
export interface FtsStatusDb {
  applied: string[] | null;
  pending: string[] | null;
  step: FtsStep | null;
  has_passages: boolean;
  /** Passages examined in the pass the database is in; null — not known. */
  done: number | null;
  /** The passages counted when the request was made; null — not known. */
  total: number | null;
}
/** The stored outcome of the reconciliation for one database. */
export interface FtsStatusReconcile { state: string; detail: string | null; desired: string[] | null }

/** The one status answer; a fact that is not stored is null, never a guess. */
export interface FtsRebuildStatus {
  state: FtsStateName;
  phase: FtsStatusState["phase"];
  /** false — no try gave a reading to judge: the state is that of the request row alone. */
  steps_known: boolean;
  databases: Record<DataClass, FtsStatusDb> | null;
  /** The open request; null — none. */
  request: {
    id: string; state: FtsRebuildState; target: string[]; via: FtsRebuildVia | null; accepted_at: string | null;
    before: Record<DataClass, string[]> | null; switched_at: string | null;
  } | null;
  progress_at: string | null;
  /** `text` is the bare reason, without a final full stop, in the language of the caller; so is that of `defect`. */
  stop: {
    reason: string; since: string; id: string | null; args: Record<string, string | number> | null; text: string;
  } | null;
  defect: { id: FtsDefect["id"]; args: Record<string, string>; text: string } | null;
  /** Only in `idle`; null — no outcome is stored. */
  reconcile: Partial<Record<DataClass, FtsStatusReconcile>> | null;
  /** The result of the last request, only in `idle`. */
  last: {
    outcome: "switched" | "not_changed"; done_at: string | null; target: string[];
    before: Record<DataClass, string[]> | null; reason: FtsRebuildRequest["reason"];
    preference_put_back: boolean | null;
  } | null;
  preference: {
    /** The list of search.fts_configs; null — none is saved, or the saved list is not valid. */
    stored: string[] | null;
    wanted: string[];
    source: WantedFts["source"];
    /** Both databases apply the wanted list; null — not known. */
    applied: boolean | null;
    /** A request is open and the wanted list is not its target; null — not known. */
    differs_from_target: boolean | null;
  };
  language: Locale;
  export_on: boolean;
  /** The list that goes with each language of an installation. */
  presets: { locale: Locale; configs: string[] }[];
}

/** What the control database holds beside the request, read afresh. */
interface Beside {
  stored: string[] | null;
  wanted: WantedFts;
  language: Locale;
  exportOn: boolean;
  reconcile: FtsRebuildStatus["reconcile"];
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** The outcome the worker's reconciliation stored, by database; null — none (an ending empties it). */
function reconcileOf(value: unknown): Beside["reconcile"] {
  const dbs = isObj(value) && isObj(value.databases) ? value.databases : {};
  const out: Partial<Record<DataClass, FtsStatusReconcile>> = {};
  for (const cls of CLASSES) {
    const o = dbs[cls];
    if (!isObj(o)) continue;
    out[cls] = {
      state: String(o.state), detail: typeof o.detail === "string" ? o.detail : null,
      desired: Array.isArray(o.desired) ? o.desired.filter((c): c is string => typeof c === "string") : null,
    };
  }
  return Object.keys(out).length ? out : null;
}

/** The settings are loaded for this reading: what the process holds may be older than the request. */
async function readBeside(app: Pick<App, "db" | "instanceId" | "settings">): Promise<Beside> {
  const settings = app.settings.withDatabase(app.db.control);
  await settings.load(true);
  const { rows } = await app.db.control.query(
    "SELECT value FROM maintenance_state WHERE instance_id = $1 AND key = 'fts_config_reconcile'", [app.instanceId]);
  const stored = settings.get<unknown>(FTS_CONFIGS_SETTING, null);
  return {
    stored: Array.isArray(stored) && ftsConfigsSettingProblem(stored) === null ? stored as string[] : null,
    wanted: wantedFtsConfigs(settings),
    language: instanceLocaleOf(settings),
    exportOn: settings.get<unknown>("edge.export_enabled", false) === true,
    reconcile: reconcileOf(rows[0]?.value),
  };
}

/** The list of each installation language: what the worker wants where that language is set and no list is saved. */
const presets = (): FtsRebuildStatus["presets"] => LOCALES.map((locale) => {
  const get = <T>(path: string, fallback: T): T => (path === "locale.language" ? locale as T : fallback);
  return { locale, configs: wantedFtsConfigs({ get }).configs };
});

const bare = (text: string): string => text.trim().replace(/\.$/, "");
/** A text of the catalogue of rebuild stops in the language of the caller; null — it has none under this id. */
export function catalogueText(id: string, args: Record<string, string | number>): string | null {
  if (!Object.hasOwn(REBUILD_STOP, id)) return null;
  // the entry is chosen at run time, so its type does not name the placeholders
  const entry = REBUILD_STOP[id as keyof typeof REBUILD_STOP] as unknown as Message<Record<string, string | number>>;
  return bare(tr(entry, args));
}

function stopOf({ stop }: FtsRebuildProgress): FtsRebuildStatus["stop"] {
  if (!stop) return null;
  const { reason, since, detail, msg } = stop;
  const text = (msg ? catalogueText(msg.id, msg.args) : null) ?? bare(detail);
  return { reason, since, id: msg?.id ?? null, args: msg?.args ?? null, text };
}

/** The defects whose own text names the remedy, whatever step the change has reached. */
const OWN_REMEDY: readonly FtsDefect["id"][] = ["fts_row_missing", "fts_progress_mismatch"];

/** The reason of a defect; once the open request has recorded its switch or closes, with the restore it then needs. */
export function defectOf(defect: FtsDefect, open: FtsOpenRebuildRequest | null): FtsRebuildStatus["defect"] {
  const args: Record<string, string> = { ...defect.args };
  const text = catalogueText(defect.id, args) ?? defect.id;
  const restore = open !== null && (open.switched_at !== null || open.state === "finishing")
    && !OWN_REMEDY.includes(defect.id);
  return { id: defect.id, args, text: restore ? tr(SL.defectRestore, { text }) : text };
}

const PASS_OF: Partial<Record<FtsStep, "first" | "second">> =
  { first: "first", first_end: "first", second: "second", second_end: "second" };

/** The answer from the control rows, what stands beside them, and both databases (null — not known). */
function answerOf(st: FtsStatusState, control: FtsControlReading, beside: Beside, dbs: FtsReadings["dbs"] | null,
): FtsRebuildStatus {
  const open = ftsRequestOpen(control.request) ? control.request : null;
  const own = open && control.progressRow?.request_id === open.id ? control.progressRow : null;
  const idle = st.state === "idle";
  const done = idle && control.request?.state === "done" ? control.request : null;
  const { stored, wanted } = beside;

  const database = (cls: DataClass): FtsStatusDb => {
    const { row, has_passages } = dbs![cls];
    const step = row ? ftsStepOf(row) : null;
    const estimate = own?.databases[cls];
    return {
      applied: row?.fts_configs ?? null, pending: row?.fts_pending ?? null, step, has_passages,
      done: estimate && step && PASS_OF[step] === estimate.pass ? estimate.count : null,
      total: open?.sizes[cls].passages ?? null,
    };
  };
  return {
    state: st.state, phase: st.phase, steps_known: dbs !== null,
    databases: dbs && { open: database("open"), closed: database("closed") },
    request: open && {
      id: open.id, state: open.state, target: open.target, via: open.via, accepted_at: open.accepted_at,
      before: open.before, switched_at: open.switched_at,
    },
    progress_at: own?.at ?? null,
    stop: st.state === "stopped" && own ? stopOf(own) : null,
    defect: st.defect && defectOf(st.defect, open),
    reconcile: idle && dbs ? beside.reconcile : null,
    last: done?.outcome
      ? {
        outcome: done.outcome, done_at: done.done_at, target: done.target, before: done.before, reason: done.reason,
        preference_put_back: done.preference_put_back,
      }
      : null,
    preference: {
      stored, wanted: wanted.configs, source: wanted.source,
      applied: dbs && CLASSES.every((cls) => ftsListsSame(dbs[cls].row?.fts_configs, wanted.configs)),
      differs_from_target: dbs && open !== null && !ftsListsSame(wanted.configs, open.target),
    },
    language: beside.language, export_on: beside.exportOn, presets: presets(),
  };
}

/** The state of a request row alone, when no reading of the databases belongs to it. */
function stateOfRow(request: FtsRebuildRequest | null): FtsStatusState {
  const open = ftsRequestOpen(request);
  return {
    state: open ? "running" : "idle", phase: open && request.state === "finishing" ? "closing" : null, defect: null,
  };
}

/**
 * The status of a change of the search language, for display; health, the panel and the command line show it. Its
 * parts are read one after another: a change beside the reading can leave parts of different moments. A start decides
 * from its own reading behind its locks. When no try gives a reading to judge, the answer is the state of the last
 * request row alone (`steps_known: false`) without a defect, and the preference beside it may be older than that
 * request. Any other error is thrown on, an exhausted pool among them. `hooks.betweenReadings` is a test hook after
 * both databases.
 */
export async function ftsRebuildStatus(app: StatusApp,
  o: { hooks?: { betweenReadings?: (attempt: number) => Promise<void> } } = {}): Promise<FtsRebuildStatus> {
  let beside: Beside | undefined;
  const hooks = {
    async betweenReadings(attempt: number) {
      beside = await readBeside(app);
      await o.hooks?.betweenReadings?.(attempt);
    },
  };
  const seen = await readTogether(app, { records: recordsReaders(app), hooks }, (r, control) =>
    answerOf(ftsStatusState(r, control.progressRow), control, beside!, r.dbs));
  if (seen.kind === "judged") return seen.value;
  return answerOf(stateOfRow(seen.control.request), seen.control, beside!, null);
}
