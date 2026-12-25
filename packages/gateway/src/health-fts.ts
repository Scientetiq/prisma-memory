// Health check fts_index. A passage without a full-text vector (tsv NULL — retrieval_config without its row) is not
// found by keyword: degraded, whatever else stands or fails. The lists and the state of a change of the language are
// those of one status reading (ftsRebuildStatus): an accepted or an interrupted change is told, a stop, stored facts
// that do not agree and a preference that differs from the open change are ok with a warning — search goes on in the
// applied language. An outcome the worker stored is told only when it speaks of the list wanted now, and not when both
// databases apply that list.
import { ftsListsSame, log, logText, readAppliedFts, type DataClass } from "@memory/shared";
import type { App } from "./context.ts";
import { poolExhausted } from "./control-lock.ts";
import type { Message } from "@memory/i18n";
import { tr } from "@memory/i18n/context";
import { H } from "./messages/health.ts";
import { SEARCH_LANGUAGE as SL } from "./messages/search-language.ts";
import { classWord } from "./class-word.ts";
import { ftsRebuildStatus, type FtsRebuildStatus } from "./search-language-status.ts";

/** Passages without tsv are counted up to this number (the partial index chunks_tsv_null_idx keeps it cheap). */
const MISSING_CAP = 1000;
const MISSING_SQL =
  `SELECT count(*)::int AS n FROM (SELECT 1 FROM chunks WHERE tsv IS NULL LIMIT ${MISSING_CAP}) x`;
const SYSTEM = { classes: ["open", "closed"] as const, tier: "system" as const };
const CLASSES: readonly DataClass[] = ["open", "closed"];

export interface FtsIndexCheck { ok: boolean; level?: "warn"; detail: string }

// the entry is chosen at run time, so its type does not name the placeholders
const say = (key: keyof typeof SL, slots: Record<string, string> = {}): string =>
  tr(SL[key] as unknown as Message<Record<string, string>>, slots);

/**
 * The stops after which a change goes on by itself when the cause is gone. Of any other stop, and of one without an
 * entry of the catalogue, only the text is told. The panel keeps the same list, and a test compares the two.
 */
export const STOPS_THAT_CLEAR: readonly (string | null)[] = [
  "fts_passage_limit", "fts_lock_waits", "fts_vector_unstable",
  "disk_no_report", "disk_report_old", "disk_require_unguarded", "disk_not_enough",
];

/** What the state of a change adds: `text` — the state in words, `warnings` — what an administrator should look at. */
function stateLines(st: FtsRebuildStatus, appliedOf: Record<string, string>) {
  const text: string[] = [], warnings: string[] = [];
  let warn = false; // of the text; every other warning warns by itself
  const target = st.request?.target.join(" + ") ?? "";
  if (!st.steps_known) text.push(say("changing"));
  else if (st.state === "accepted") text.push(say("accepted", { target }));
  else if (st.phase === "recovering") text.push(say("recovering"));
  else if (st.stop) {
    text.push(say(STOPS_THAT_CLEAR.includes(st.stop.id) ? "stopped" : "stoppedForGood", { text: st.stop.text }));
    warn = true;
  } else if (st.defect) {
    text.push(say("defect", { text: st.defect.text }));
    warn = true;
  }
  if (st.preference.differs_from_target)
    warnings.push(say("preferenceChanged", { wish: st.preference.wanted.join(" + "), target }));
  for (const [cls, o] of Object.entries(st.preference.applied === true ? {} : st.reconcile ?? {})) {
    if (!ftsListsSame(o.desired, st.preference.wanted)) continue;
    if (o.state === "language_differs") {
      const applied = appliedOf[cls], expected = o.desired?.join(" + "), names = o.desired?.join(" ") ?? "";
      if (applied && expected && applied !== expected)
        warnings.push(say("languageDiffers", { cls: classWord(cls), applied, expected, names }));
    } else if (o.state !== "kept" && o.state !== "applied")
      warnings.push(tr(H.searchFtsConfigsNotApplied,
        { cls: classWord(cls), value: o.detail === null ? o.state : o.detail.slice(0, 200) }));
  }
  return { text, warnings, warn: warn || warnings.length > 0 };
}

export async function ftsIndexCheck(app: Pick<App, "db" | "instanceId" | "settings">): Promise<FtsIndexCheck> {
  const parts: string[] = [], problems: string[] = [], warnings: string[] = [];
  const told = (...more: string[]): string => [parts.join("; "), ...problems, ...more].filter(Boolean).join(" | ");
  try {
    for (const cls of CLASSES) {
      const missing = Number((await app.db.records(cls, SYSTEM).query(MISSING_SQL)).rows[0]?.n ?? 0);
      const value = missing >= MISSING_CAP ? tr(H.orMore, { MISSING_CAP }) : missing;
      if (missing) problems.push(tr(H.passagesHaveNoFullTextIndex, { cls: classWord(cls), value }));
    }
    const st = await ftsRebuildStatus(app).catch((e: unknown) => {
      if (poolExhausted(e)) throw e;
      log.warn("fts_status_unreadable", { error: (logText(e, "message") ?? "").slice(0, 160) });
      return null;
    });
    const appliedOf: Record<string, string> = {};
    for (const cls of CLASSES) {
      const read = st?.databases?.[cls];
      const { configs, pending } = read
        ? { configs: read.applied ?? [], pending: read.pending } : await readAppliedFts(app.db.records(cls, SYSTEM));
      const applied = appliedOf[cls] = configs.join(" + ");
      parts.push(`${classWord(cls)}: ${applied || tr(H.noFullTextConfiguration)}`
        + (pending ? tr(H.rebuildTo, { pending: pending.join(" + ") }) : ""));
      // a missing row hurts only through the passages it leaves without tsv: a warning
      if (!applied) warnings.push(tr(H.noFullTextConfigurationIsApplied, { cls: classWord(cls) }));
    }
    const change = st ? stateLines(st, appliedOf) : { text: [], warnings: [], warn: false };
    const detail = told(...change.text, ...warnings, ...change.warnings);
    if (problems.length) return { ok: false, detail };
    return warnings.length || change.warn ? { ok: true, level: "warn", detail } : { ok: true, detail };
  } catch (e) {
    // passages without a vector stay told when the rest cannot be read
    if (poolExhausted(e) || !problems.length) throw e;
    return { ok: false, detail: told(...warnings) };
  }
}
