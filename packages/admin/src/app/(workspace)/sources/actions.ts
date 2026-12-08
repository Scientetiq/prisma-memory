"use server";
import { actionsText as M } from "@/messages/my-sources";

import { refresh } from "next/cache";
import { failState, okState, type ActionState } from "@/lib/action-state";
import { endedState } from "@/lib/action-ended";
import { text } from "@/lib/form";
import { meGw, type MeResult } from "@/lib/me-api";
import { isSourceOp, MY_SOURCES_API, SOURCE_NAME_MAX, sourceOpPath, type MySourceCreated, type MySourceRotated, type SourceOp } from "@/lib/my-sources";
import { actionSession } from "@/lib/user-session";

type Failed = Extract<MeResult<unknown>, { ok: false }>;

/** A refusal of the gateway in the person's words; the gateway's own text only when nothing here fits. */
function refusal(res: Failed, op: SourceOp | "add"): ActionState | Promise<ActionState> {
  const ended = endedState(res);
  if (ended) return ended;
  const details = res.details as { consent_version?: unknown; receiving?: unknown } | undefined;
  if (res.status === 409 && typeof details?.consent_version === "string") return failState(M.consentChanged);
  if (res.status === 409 && details?.receiving === false) return failState(M.receivingOff);
  if (res.status === 404) return failState(M.gone);
  if (res.status === 409) return failState(op === "add" ? M.limitOrAccount : M.wrongState);
  if (res.status === 400 && op === "add") return failState(M.nameRefused);
  return failState(M.failed(res.message));
}

export async function addSourceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await actionSession(); if ("ok" in session) return session;
  if (session.preview) return failState(M.previewDenied);
  const name = text(formData, "name"), version = text(formData, "consent_version");
  if (!name) return failState(M.nameMissing);
  if (name.length > SOURCE_NAME_MAX) return failState(M.nameTooLong);
  if (text(formData, "confirm") !== "on") return failState(M.confirmMissing);
  if (!version) return failState(M.pageOutdated);
  const res = await meGw<MySourceCreated>(session.key, MY_SOURCES_API, { method: "POST", body: { name, accepted: true, consent_version: version } });
  if (!res.ok) return refusal(res, "add");
  refresh();
  return okState(M.added(name), {
    lines: [M.nextStep],
    secret: { label: M.secretLabel, value: res.data.webhook_secret, warning: M.secretWarning },
  });
}

export async function sourceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await actionSession(); if ("ok" in session) return session;
  if (session.preview) return failState(M.previewDenied);
  const op = text(formData, "op");
  const target = isSourceOp(op) ? sourceOpPath(text(formData, "id"), op) : null;
  if (!isSourceOp(op) || !target) return failState(M.pageOutdated);
  let body: Record<string, unknown> | undefined;
  if (op === "reconfirm") {
    const version = text(formData, "consent_version");
    if (text(formData, "confirm") !== "on") return failState(M.confirmMissing);
    if (!version) return failState(M.pageOutdated);
    body = { accepted: true, consent_version: version };
  }
  const res = await meGw<MySourceRotated | null>(session.key, target.path, { method: target.method, ...(body ? { body } : {}) });
  if (!res.ok) return refusal(res, op);
  refresh();
  if (op === "rotate" && res.data) {
    return okState(M.rotated, { lines: [M.rotatedLine], secret: { label: M.newSecretLabel, value: res.data.webhook_secret, warning: M.secretWarning } });
  }
  return okState(op === "pause" ? M.paused : op === "resume" ? M.resumed : op === "reconfirm" ? M.confirmed : M.removed);
}
