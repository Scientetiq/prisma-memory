// Writing from outside in the panel (contracts/edge/calls.md 12–13): the action names of edge.c2_actions
// (contracts/edge/mcp-tools-edge.json#/actions/names, held equal by test/external-calls.test.ts), the four thresholds of
// edge.c2_pause, and the current values read from the settings answer; and the switch of search by meaning for agents
// connected from outside (edge.search_semantic), and the switch of participant statuses of meetings (edge.meeting_statuses).
import type { SettingsResponse } from "./types";

export const C2_ACTIONS = ["note", "text_file", "document", "correct_own", "suggest_correction", "delete_own", "close_own",
  "project_create", "project_members", "bulk", "meeting"] as const;
export type C2Action = (typeof C2_ACTIONS)[number];

export const C2_PAUSE_FIELDS = ["deletes_per_hour", "deletes_per_day", "changes_per_hour", "changes_per_day"] as const;
export type C2PauseField = (typeof C2_PAUSE_FIELDS)[number];

export interface C2Current { enabled: boolean; actions: C2Action[]; pause: Partial<Record<C2PauseField, number>> }

export function c2Current(settings: Pick<SettingsResponse, "items"> | null | undefined): C2Current {
  const value = (key: string): unknown => settings?.items?.find((i) => i.category === "edge" && i.key === key)?.value;
  const rawActions = value("c2_actions");
  const actions = Array.isArray(rawActions) ? C2_ACTIONS.filter((a) => rawActions.includes(a)) : [];
  const rawPause = value("c2_pause");
  const pause: Partial<Record<C2PauseField, number>> = {};
  if (rawPause && typeof rawPause === "object" && !Array.isArray(rawPause)) {
    for (const k of C2_PAUSE_FIELDS) {
      const n = (rawPause as Record<string, unknown>)[k];
      if (typeof n === "number" && Number.isInteger(n)) pause[k] = n;
    }
  }
  return { enabled: value("c2_enabled") === true, actions, pause };
}

export function sameActions(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((x) => b.includes(x));
}

/** Participant statuses of meetings for agents connected from outside (edge.meeting_statuses): on only for the literal true. */
export function meetingStatusesOn(settings: Pick<SettingsResponse, "items"> | null | undefined): boolean {
  return settings?.items?.find((i) => i.category === "edge" && i.key === "meeting_statuses")?.value === true;
}

/** Search by meaning for agents connected from outside (edge.search_semantic): on only for the literal true. */
export function searchSemanticOn(settings: Pick<SettingsResponse, "items"> | null | undefined): boolean {
  return settings?.items?.find((i) => i.category === "edge" && i.key === "search_semantic")?.value === true;
}
