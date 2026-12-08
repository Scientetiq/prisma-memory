"use server";
import { SETUP_MODE_TEXT } from "../../../../messages/panel-setup-mode";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { failState, okState, type ActionState } from "@/lib/action-state";
import { denyAuditor } from "@/lib/admin-guard";
import { localRuleRefusal } from "@/lib/external-api";
import { call } from "@/lib/gateway";
import { formatDateTime, zoneLabel } from "@/i18n/format";
import { instanceTz } from "@/i18n/runtime";
import { clearSessionCookie, requireSession } from "@/lib/session";
import { setupModeHours } from "./setup-mode-view";

async function post(path: string, body: unknown): Promise<{ status: number; data: Record<string, unknown> }> {
  const session = await requireSession();
  const { status, data } = await call(path, { method: "POST", body, token: session.token, timeoutMs: 30_000 });
  if (status === 401) { await clearSessionCookie(); redirect("/admin/login?expired=1"); }
  refresh();
  return { status, data: (data ?? {}) as Record<string, unknown> };
}

async function refused(status: number, d: Record<string, unknown>): Promise<ActionState> {
  const code = String(d.code ?? "");
  // under the rule "local" the core's own words (they name that rule); otherwise the page's sentence
  if (code === "human_session_required") return failState((await localRuleRefusal(d.message)) ?? SETUP_MODE_TEXT.humanOnly);
  if (code === "stepup_required") return failState(SETUP_MODE_TEXT.stepUp);
  if (code === "setup_mode_advanced") return failState(SETUP_MODE_TEXT.notAvailable);
  return failState(typeof d.message === "string" ? d.message : SETUP_MODE_TEXT.notDone(status));
}

/** "Finish setup": close setup mode (a tightening; any memory administrator). */
export async function closeSetupModeAction(_prev: ActionState, _formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  const { status, data } = await post("/api/v1/admin/setup-mode/close", {});
  if (status === 200) return okState(data.closed === true ? SETUP_MODE_TEXT.closed : SETUP_MODE_TEXT.nothingToClose);
  return refused(status, data);
}

/** "Allow configuration through the API for N hours": the gateway accepts it only from a personal session. */
export async function openSetupModeAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  const hours = setupModeHours(formData.get("hours"));
  if (hours === null) return failState(SETUP_MODE_TEXT.hoursInvalid);
  const { status, data } = await post("/api/v1/admin/setup-mode/open", { hours });
  if (status === 201) {
    const tz = instanceTz();
    return okState(SETUP_MODE_TEXT.opened, { lines: [SETUP_MODE_TEXT.openedUntil(typeof data.until === "string" ? formatDateTime(data.until, tz) : "—", zoneLabel(tz))] });
  }
  return refused(status, data);
}
