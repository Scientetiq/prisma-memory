"use server";
// Actions of the "Calls from outside" tab (contracts/edge/calls.md 12–13): lifting a pause, the master switch, the
// actions and the thresholds of writing from outside, and the switch of search by meaning from outside. The gateway decides every rule (readiness, a personal session, a
// second signature); these actions only send what changed and say what happened.
import { refresh } from "next/cache";
import { failState, okState, type ActionState } from "@/lib/action-state";
import { approvalPendingOf, approvalPendingState } from "@/lib/admin-form";
import { denyAuditor } from "@/lib/admin-guard";
import { gw } from "@/lib/api";
import { GatewayError } from "@/lib/gateway";
import type { SettingsResponse, SettingsUpdateResponse } from "@/lib/types";
import { C2_ACTIONS, C2_PAUSE_FIELDS, c2Current, meetingStatusesOn, sameActions, searchSemanticOn } from "@/lib/external-calls";
import { gatewaySentences, readinessLink, saveAdvice, saveAnswerLines } from "@/lib/settings-save";
import { settingLabel } from "@/lib/setting-labels";
import { PANEL_EXTERNAL_CALLS as T } from "@/messages/panel-external-calls";
import { PAGE_TEXT as READINESS_TEXT } from "@/messages/panel-readiness";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PATH_RE = /^([a-z0-9_]{1,40})\.([a-z0-9_]{1,80})$/;
/** At most this many reasons of a refusal are listed; the rest are counted. */
const REASONS_SHOWN = 6;

/**
 * Each distinct reason, one per line; more than REASONS_SHOWN — the first of them and "and {n} more". A reason whose
 * title is not shown (too long, a control character) is counted in "and {n} more" too, never silently left out.
 */
function reasonLines(list: unknown): string[] {
  const { sentences, dropped } = gatewaySentences(list);
  const rest = Math.max(0, sentences.length - REASONS_SHOWN) + dropped;
  return [...sentences.slice(0, REASONS_SHOWN), ...(rest > 0 ? [T.andMore(rest)] : [])];
}

/**
 * The refusals this form words itself (the gateway's own English sentence of these two codes is not shown): the gate
 * is not green — the form's sentence and every reason; the profile is unconfirmed (advanced) — the labels of the keys
 * and the way out that is true for each of them. Anything else — null, and the form shows the gateway's message.
 */
function refusalState(e: GatewayError, sent: ReadonlySet<string>): ActionState {
  const details = (e.details && typeof e.details === "object" ? e.details : {}) as { failed?: unknown; keys?: unknown };
  if (e.code === "external_gate_closed") return failState(T.notSavedNotYet, { lines: reasonLines(details.failed) });
  if (e.code !== "external_profile_unconfirmed") return null;
  const keys = (Array.isArray(details.keys) ? details.keys : []).filter((k, i, all): k is string => typeof k === "string" && PATH_RE.test(k) && all.indexOf(k) === i);
  // the labels of the settings page; a key without one (settingLabel then gives the bare key) as its path
  const labels = keys.map((k) => { const m = PATH_RE.exec(k)!; const l = settingLabel(m[1]!, m[2]!); return l && l !== m[2] ? l : k; });
  const page = READINESS_TEXT.readiness;
  // a value already stored is confirmed on the page; a value this save would store cannot be confirmed before it is stored
  const way = [...(keys.some((k) => !sent.has(k)) || !keys.length ? [T.profileConfirmStored(page)] : []),
               ...(keys.some((k) => sent.has(k)) ? [T.profileStrictThisSave(page)] : [])];
  return failState(T.notSavedProfile, { lines: [...labels, ...way], link: readinessLink() });
}

export async function resumeAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  const id = String(formData.get("person_id") ?? "");
  if (!UUID_RE.test(id)) return failState(T.notLifted);
  let data: unknown;
  try {
    data = await gw<unknown>(`/api/v1/admin/external/people/${id}/resume`, { method: "POST", body: {} });
  } catch (e) {
    if (e instanceof GatewayError) return failState(`${T.notLifted}: ${e.message}`);
    throw e;
  }
  const pending = approvalPendingOf(data);
  if (pending) return approvalPendingState(pending);
  refresh();
  return (data as { resumed?: boolean } | null)?.resumed ? okState(T.lifted, { lines: [T.liftedLine] }) : okState(T.notPaused);
}

export async function saveWritingAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  const enabled = formData.get("c2_enabled") === "on";
  const actions = C2_ACTIONS.filter((a) => formData.get(`action_${a}`) === "on");
  const pause: Record<string, number> = {};
  const fieldErrors: Record<string, string> = {};
  for (const k of C2_PAUSE_FIELDS) {
    const n = Number(String(formData.get(k) ?? "").trim());
    if (!Number.isInteger(n) || n < 1 || n > 100_000) fieldErrors[k] = T.thresholdError;
    else pause[k] = n;
  }
  if (Object.keys(fieldErrors).length) return failState(T.fixFields, { fieldErrors });
  // naming colleagues of a new project serves nothing without creating projects (the gateway refuses such a list as well)
  if (actions.includes("project_members") && !actions.includes("project_create")) return failState(T.membersNeedCreate);
  let wasOn = false;
  const sent = new Set<string>();
  try {
    const before = c2Current(await gw<SettingsResponse>("/api/v1/admin/settings"));
    wasOn = before.enabled;
    const changes: Array<{ category: "edge"; key: string; value: unknown }> = [];
    // the lists and thresholds first: switching writing on in the same request then sees them
    if (!sameActions(before.actions, actions)) changes.push({ category: "edge", key: "c2_actions", value: actions });
    if (C2_PAUSE_FIELDS.some((k) => before.pause[k] !== pause[k])) changes.push({ category: "edge", key: "c2_pause", value: pause });
    if (before.enabled !== enabled) changes.push({ category: "edge", key: "c2_enabled", value: enabled });
    if (!changes.length) return okState(T.noChanges);
    for (const c of changes) sent.add(`${c.category}.${c.key}`);
    const saved = await gw<SettingsUpdateResponse>("/api/v1/admin/settings", { method: "PUT", body: { items: changes } });
    const pending = approvalPendingOf(saved);
    if (pending) { refresh(); return approvalPendingState(pending); }
    // also saved, writing not opened, and — saved although weaker than the product recommends (basic) — the advice, one
    // line each (the lines of the Settings page, lib/settings-save.ts)
    const more = saveAnswerLines(saved);
    const advice = saveAdvice(saved);
    const after = c2Current(await gw<SettingsResponse>("/api/v1/admin/settings"));
    refresh();
    // emptying the actions turns writing off in the same transaction (contracts/schema/14-c2-intake.sql, settings_c2_close)
    const lines = [...(wasOn && !after.enabled ? [T.writingOffNow] : []), ...more];
    const link = advice.link ? { link: advice.link } : {};
    return lines.length ? okState(T.saved, { lines, ...link }) : okState(T.saved);
  } catch (e) {
    if (e instanceof GatewayError) return refusalState(e, sent) ?? failState(T.notSavedBecause(e.message));
    throw e;
  }
}

/** The switch of search by meaning for agents connected from outside (edge.search_semantic): sent only when it changed. */
export async function saveSearchAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  const on = formData.get("search_semantic") === "on";
  const sent = new Set<string>();
  try {
    const before = searchSemanticOn(await gw<SettingsResponse>("/api/v1/admin/settings"));
    if (before === on) return okState(T.noChanges);
    const changes = [{ category: "edge" as const, key: "search_semantic", value: on }];
    sent.add("edge.search_semantic");
    const saved = await gw<SettingsUpdateResponse>("/api/v1/admin/settings", { method: "PUT", body: { items: changes } });
    const pending = approvalPendingOf(saved);
    if (pending) { refresh(); return approvalPendingState(pending); }
    const more = saveAnswerLines(saved);
    const advice = saveAdvice(saved);
    refresh();
    const link = advice.link ? { link: advice.link } : {};
    return okState(T.saved, { lines: [on ? T.searchOn : T.searchOff, ...more], ...link });
  } catch (e) {
    if (e instanceof GatewayError) return refusalState(e, sent) ?? failState(T.notSavedBecause(e.message));
    throw e;
  }
}

/** The switch of participant statuses of meetings from outside (edge.meeting_statuses): sent alone, only when it changed. */
export async function saveMeetingStatusesAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  const on = formData.get("meeting_statuses") === "on";
  const sent = new Set<string>();
  try {
    const before = meetingStatusesOn(await gw<SettingsResponse>("/api/v1/admin/settings"));
    if (before === on) return okState(T.noChanges);
    const changes = [{ category: "edge" as const, key: "meeting_statuses", value: on }];
    sent.add("edge.meeting_statuses");
    const saved = await gw<SettingsUpdateResponse>("/api/v1/admin/settings", { method: "PUT", body: { items: changes } });
    const pending = approvalPendingOf(saved);
    if (pending) { refresh(); return approvalPendingState(pending); }
    const more = saveAnswerLines(saved);
    const advice = saveAdvice(saved);
    refresh();
    const link = advice.link ? { link: advice.link } : {};
    return okState(T.saved, { lines: [on ? T.statusesOn : T.statusesOff, ...more], ...link });
  } catch (e) {
    if (e instanceof GatewayError) return refusalState(e, sent) ?? failState(T.notSavedBecause(e.message));
    throw e;
  }
}
