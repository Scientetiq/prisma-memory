"use server";
import { actionsText as M, reasonText as R } from "@/messages/my-sources";
import { refresh } from "next/cache";
import { cookies, headers } from "next/headers";
import { failState, okState, type ActionState } from "@/lib/action-state";
import { endedState } from "@/lib/action-ended";
import { text } from "@/lib/form";
import { meGw, type MeResult } from "@/lib/me-api";
import {
  CONSENT_VERSION_FIELD, decodeFormText, isMeetingOp, isSourceOp, MEETING_SOURCES_API, meetingOpPath, MY_SOURCES_API, overChars, SOURCE_NAME_MAX, SOURCE_PARAM_MAX, sourceOpPath,
  type MeetingOp, type MySourceCreated, type MySourceRotated, type OAuthStarted, type SourceOp,
} from "@/lib/my-sources";
import { sourceOAuthCookie, sourceOAuthCookieOptions, sourceOAuthValue } from "@/lib/source-oauth";
import { actionSession } from "@/lib/user-session";
import { cookieSecure, requestOrigin } from "@/lib/workplace-login";
import { oauthReasonText } from "./reasons";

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

// ---------------------------------------------------------------- the sources a person connects with their own account

/** The language a connection takes: `xx` or `xx-YY`, as the kinds' configuration schema has it. */
const LANGUAGE = /^[a-z]{2}(-[A-Z]{2})?$/;

/**
 * The consent version the page showed, exactly as the listing gave it (the gateway compares it as it is): decoded from the
 * field the meeting forms carry it in, whose digits the browser sends unchanged; empty when that field is missing or holds
 * anything the page cannot have written.
 */
const consentVersion = (formData: FormData): string => {
  const v = formData.get(CONSENT_VERSION_FIELD);
  return typeof v === "string" ? decodeFormText(v) ?? "" : "";
};

/** A refusal of the meeting-source routes in the person's words, by the cause the gateway names in details.reason. */
function meetingRefusal(res: Failed, op: MeetingOp | "add"): ActionState | Promise<ActionState> {
  const ended = endedState(res);
  if (ended) return ended;
  if (res.status === 404) return failState(M.gone);
  const reason = (res.details as { reason?: unknown } | undefined)?.reason;
  if (reason === "source_limit") return failState(R.sourceLimit);
  if (reason === "name_invalid") return failState(M.nameRefused);
  if (reason === "language_invalid") return failState(M.languageRefused);
  if (reason === "oauth_refused") return failState(R.refused);
  // a reason of the page's closed list has its text in every operation, status_conflict included
  const known = oauthReasonText(reason);
  if (known) return failState(known);
  if (res.status === 409) return failState(op === "connect" ? R.failed : M.wrongState);
  return failState(M.failed(res.message));
}

export async function addMeetingSourceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await actionSession(); if ("ok" in session) return session;
  if (session.preview) return failState(M.previewDenied);
  const kind = text(formData, "kind"), name = text(formData, "name"), language = text(formData, "language"), version = consentVersion(formData);
  if (!kind) return failState(M.pageOutdated);
  if (!name) return failState(M.nameMissing);
  if (overChars(name, SOURCE_NAME_MAX)) return failState(M.nameTooLong);
  if (language && !LANGUAGE.test(language)) return failState(M.languageRefused);
  if (text(formData, "confirm") !== "on") return failState(M.confirmMissing);
  if (!version) return failState(M.pageOutdated);
  const body = { kind, name, accepted: true, consent_version: version, ...(language ? { language } : {}) };
  const res = await meGw<{ id: string }>(session.key, MEETING_SOURCES_API, { method: "POST", body });
  if (!res.ok) return meetingRefusal(res, "add");
  refresh();
  return okState(M.added(name), { lines: [M.connectNext] });
}

/**
 * The address of a provider's sign-in the start may lead to: an https URL whose `redirect_uri` is on the host this request
 * came to (the attempt's cookie comes back only there); null otherwise.
 */
function signInAddress(raw: unknown, ownOrigin: string | null): string | null {
  if (typeof raw !== "string" || !raw.startsWith("https://") || !ownOrigin) return null;
  try {
    const back = new URL(new URL(raw).searchParams.get("redirect_uri") ?? "");
    return back.host === new URL(ownOrigin).host ? raw : null;
  } catch {
    return null;
  }
}

export async function meetingAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await actionSession(); if ("ok" in session) return session;
  if (session.preview) return failState(M.previewDenied);
  const op = text(formData, "op"), id = text(formData, "id");
  const target = isMeetingOp(op) ? meetingOpPath(id, op) : null;
  if (!isMeetingOp(op) || !target) return failState(M.pageOutdated);
  let body: Record<string, unknown> | undefined;
  if (op === "reconfirm") {
    const version = consentVersion(formData);
    if (text(formData, "confirm") !== "on") return failState(M.confirmMissing);
    if (!version) return failState(M.pageOutdated);
    body = { accepted: true, consent_version: version };
  }
  const res = await meGw<OAuthStarted | { status: string } | null>(session.key, target.path, { method: target.method, ...(body ? { body } : {}) });
  if (!res.ok) return meetingRefusal(res, op);
  if (op === "connect") {
    const started = (res.data ?? {}) as Partial<OAuthStarted>;
    const h = await headers();
    const address = signInAddress(started.authorization_url, requestOrigin({ headers: h }));
    if (!address) return failState(R.otherAddress);
    const state = started.state;
    if (typeof state !== "string" || state.length === 0 || overChars(state, SOURCE_PARAM_MAX)) return failState(R.failed);
    (await cookies()).set(sourceOAuthCookie(state), sourceOAuthValue(id, state), sourceOAuthCookieOptions(cookieSecure({ headers: h })));
    return okState(M.toProvider, { leaveTo: address });
  }
  refresh();
  return okState(op === "pause" ? M.paused : op === "resume" ? M.resumed : op === "reconfirm" ? M.confirmed : M.removed);
}
