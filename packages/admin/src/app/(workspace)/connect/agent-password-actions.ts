"use server";
// Show and renew the person's password for agents. Each is called by its own button with no argument at all: the gateway
// knows the person from the workplace session, so no id travels and nobody else's password can be asked for. The clear
// value goes back once, as this answer, and nowhere else: no cookie, no address, no log line, no error text, no refresh
// of the page that would carry it.
import { refresh } from "next/cache";
import { endedState } from "@/lib/action-ended";
import { AGENT_PASSWORD_RENEW_PATH, AGENT_PASSWORD_REVEAL_PATH, agentPasswordLoginHref, shownPassword, type AgentPasswordAnswer } from "@/lib/agent-password";
import { notAllowedLines } from "@/lib/external-access";
import { meGw, type MeResult } from "@/lib/me-api";
import { PREVIEW_TEXT } from "@/lib/preview";
import { actionSession } from "@/lib/user-session";
import { outsideText as T } from "@/messages/ws-connect";
import { WS_EXTERNAL_MESSAGES } from "@/messages/ws-external";

interface Shown { password?: unknown; created_at?: unknown; created?: unknown; disconnected?: unknown }

const fail = (message: string, extra: Omit<AgentPasswordAnswer, "ok" | "message"> = {}): AgentPasswordAnswer => ({ ok: false, message, ...extra });

async function refused(res: Extract<MeResult<unknown>, { ok: false }>): Promise<AgentPasswordAnswer> {
  const ended = await endedState(res);
  if (ended) return { ok: false, message: ended.message, ...(ended.link ? { link: ended.link } : {}) };
  const d = (res.details ?? {}) as { login_path?: unknown; reasons?: unknown; reason?: unknown };
  // the page's own sentences: the core's texts of these refusals speak of the second factor or of the server
  if (res.code === "factor_fresh_login_required") {
    return fail(WS_EXTERNAL_MESSAGES.signInAgainFirst, { lines: [T.apFresh], link: { href: agentPasswordLoginHref(d.login_path), label: WS_EXTERNAL_MESSAGES.signInAgain } });
  }
  if (res.code === "external_not_allowed") {
    // access was switched off since the page was drawn: the page draws again and shows its access gate
    refresh();
    return fail(res.message || T.apNotShown, { lines: notAllowedLines(d.reasons) });
  }
  if (res.status === 429) return fail(T.apTooMany);
  if (res.code === "external_unavailable" && d.reason === "keyring_missing") return fail(T.apNoKeyring);
  if (res.code === "external_unavailable" && d.reason === "agent_password_unreadable") return fail(T.apUnreadable);
  return fail(T.apNotShown);
}

async function ask(path: string): Promise<AgentPasswordAnswer> {
  const session = await actionSession();
  if ("ok" in session) return { ok: false, message: session.message, ...(session.link ? { link: session.link } : {}) };
  if (session.preview) return fail(PREVIEW_TEXT.previewDenied, { lines: [PREVIEW_TEXT.previewDeniedHint] });
  const res = await meGw<Shown>(session.key, path, { method: "POST", body: {} });
  if (!res.ok) return refused(res);
  const password = shownPassword(res.data?.password);
  if (!password) return fail(T.apNotShown);
  const createdAt = typeof res.data?.created_at === "string" && Number.isFinite(Date.parse(res.data.created_at)) ? res.data.created_at : null;
  const n = res.data?.disconnected;
  return { ok: true, message: "", password, createdAt, ...(typeof n === "number" && Number.isInteger(n) && n >= 0 ? { disconnected: n } : {}) };
}

/** "Show": the password (the first call makes it). */
export async function revealAgentPasswordCall(): Promise<AgentPasswordAnswer> {
  return ask(AGENT_PASSWORD_REVEAL_PATH);
}

/** "Make a new password", after its confirmation: the new password and how many outside connections were ended. */
export async function renewAgentPasswordCall(): Promise<AgentPasswordAnswer> {
  return ask(AGENT_PASSWORD_RENEW_PATH);
}
