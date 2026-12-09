// Settings of the calls lane on the edge (contracts/edge/calls.md 12.1, edge-meta.schema.json): the master switch of writing,
// the switch of search by meaning from outside (search_semantic), the allowed actions and three operational numbers. They are clamped like the other edge keys: an out-of-bound number becomes the
// bound, a missing key its default; each switch is on only for the literal true (an
// inner server that does not export search_semantic leaves search by meaning off); the action list keeps only the names of the
// registry (mcp-tools-edge.json#/actions/names) — an unknown name is dropped, never widened into another, and is reported
// as meta_out_of_bounds (key c2_actions); a value that is not a list is the empty list. project_members without
// project_create offers no tool and is dropped the same way (the inner settings refuse such a list; calls.md 2.2). An anchor bound (edge_bounds) of
// a number key wins over the own range, as for the other keys.
import { clampValue, type EdgeBound, type EdgeBounds, type OutOfBounds } from "@memory/wire/common";

/** The action names of edge.c2_actions (mcp-tools-edge.json#/actions/names; test/calls-settings.test.ts keeps them equal). */
export const C2_ACTIONS = ["note", "text_file", "document", "correct_own", "suggest_correction", "delete_own", "close_own", "project_create", "project_members", "bulk", "meeting"] as const;
export type C2Action = (typeof C2_ACTIONS)[number];

/** Defaults of the number keys (calls.md 12.1). */
export const CALLS_DEFAULTS = { calls_wait_sec: 20, calls_body_max_mib: 20, calls_upload_link_sec: 900 } as const;
/** Own ranges of the number keys (calls.md 12.1). */
export const CALLS_BOUNDS: Readonly<Record<keyof typeof CALLS_DEFAULTS, readonly [number, number]>> = {
  calls_wait_sec: [5, 50], calls_body_max_mib: [1, 50], calls_upload_link_sec: [60, 900],
};
/** The list bound as it is reported (the allowed names). */
const ACTIONS_BOUND: EdgeBound = C2_ACTIONS;

export interface CallsSettings {
  /** writing from outside: the offer of write tools, the write gate, the upload links */
  c2Enabled: boolean;
  /** search by meaning from outside: memory_search in modes hybrid and semantic is carried to the inner server */
  searchSemantic: boolean;
  c2Actions: readonly C2Action[];
  waitSec: number;
  bodyMaxMib: number;
  uploadLinkSec: number;
}

/**
 * The calls keys of edge_meta.settings, clamped; written back into settings (so every reader sees the same values) and the
 * replacements appended to outOfBounds.
 */
export function clampCallsSettings(settings: Record<string, unknown>, anchorBounds: EdgeBounds, outOfBounds: OutOfBounds[]): void {
  const num = (value: unknown, key: keyof typeof CALLS_DEFAULTS): number => {
    const bound = anchorBounds[key] ?? CALLS_BOUNDS[key];
    if (value === undefined || value === null) return clampValue(CALLS_DEFAULTS[key], bound)[0] as number;
    const [v, reason] = clampValue(value, bound);
    if (reason) outOfBounds.push({ key, bound, reason });
    return v as number;
  };
  settings.calls_wait_sec = num(settings.calls_wait_sec, "calls_wait_sec");
  settings.calls_body_max_mib = num(settings.calls_body_max_mib, "calls_body_max_mib");
  settings.calls_upload_link_sec = num(settings.calls_upload_link_sec, "calls_upload_link_sec");
  settings.c2_enabled = settings.c2_enabled === true;
  settings.search_semantic = settings.search_semantic === true;
  const raw = settings.c2_actions;
  if (raw === undefined || raw === null) {
    settings.c2_actions = [];
    return;
  }
  const list = Array.isArray(raw) ? raw : [];
  const kept: C2Action[] = [];
  for (const a of list) if ((C2_ACTIONS as readonly unknown[]).includes(a) && !kept.includes(a as C2Action)) kept.push(a as C2Action);
  const lone = withoutLoneMembers(kept);
  if (lone.length !== kept.length) kept.splice(0, kept.length, ...lone);
  if (!Array.isArray(raw) || kept.length !== list.length) outOfBounds.push({ key: "c2_actions", bound: ACTIONS_BOUND, reason: "not_allowed" });
  settings.c2_actions = kept;
}

/** The actions without project_members when project_create is not among them (alone it widens nothing it could serve). */
function withoutLoneMembers(actions: readonly C2Action[]): C2Action[] {
  return actions.includes("project_members") && !actions.includes("project_create") ? actions.filter((a) => a !== "project_members") : [...actions];
}

/** The calls settings of a clamped snapshot (metaSnapshot already ran clampCallsSettings). */
export function callsSettings(settings: Readonly<Record<string, unknown>>): CallsSettings {
  const int = (v: unknown, fallback: number): number => (typeof v === "number" && Number.isInteger(v) ? v : fallback);
  const actions = withoutLoneMembers(Array.isArray(settings.c2_actions)
    ? (settings.c2_actions as unknown[]).filter((a): a is C2Action => (C2_ACTIONS as readonly unknown[]).includes(a)) : []);
  return {
    c2Enabled: settings.c2_enabled === true, searchSemantic: settings.search_semantic === true, c2Actions: actions,
    waitSec: int(settings.calls_wait_sec, CALLS_DEFAULTS.calls_wait_sec),
    bodyMaxMib: int(settings.calls_body_max_mib, CALLS_DEFAULTS.calls_body_max_mib),
    uploadLinkSec: int(settings.calls_upload_link_sec, CALLS_DEFAULTS.calls_upload_link_sec),
  };
}

/**
 * The calls lane runs (LISTEN, the deadline timer) while writing is on OR search by meaning is on. Only the lane: the offer of
 * write tools and the write gate read c2Enabled alone.
 */
export const callsLaneOn = (s: Pick<CallsSettings, "c2Enabled" | "searchSemantic">): boolean => s.c2Enabled || s.searchSemantic;
