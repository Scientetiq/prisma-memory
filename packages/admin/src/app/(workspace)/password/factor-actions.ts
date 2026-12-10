"use server";
// "Code at sign-in" on the page "Sign-in and password": the person's own code from an authenticator app (routes
// /api/v1/me/local-factor…, own workplace session only; the gateway checks the password, the codes, the setting and
// decides everything). Set up (password → QR code and key → first code → recovery codes), move to a new phone (password and
// a current code → the same), new recovery codes, switch off. The QR code, the key and the recovery codes go back to the
// form once and are kept nowhere. A confirmed setup or move ends every e-mail-and-password session of the person; when
// the caller's was one, the gateway returns a new session and this action puts it into the cookie. A switch-off signs the
// person out. A 401 about the typed code keeps the session; any other 401 means the session is over.
import { failState, okState, type ActionResult } from "@/lib/action-state";
import { endedState } from "@/lib/action-ended";
import { call, GatewayError } from "@/lib/gateway";
import { flowFail, flowOk, LOCAL_FACTOR_PATH, OTP_INPUT_MAX, PASSWORD_INPUT_MAX, pendingOf, recoveryCodesOf, serverTimeOf, waitMinutes,
         type FactorFlowState } from "@/lib/local-factor";
import { PREVIEW_TEXT } from "@/lib/preview";
import { actionSession, clearUserSessionCookie, setUserSessionCookie } from "@/lib/user-session";
import { LOCAL_FACTOR } from "@/messages/local-factor";

type Sent = { status: number; data: Record<string, unknown> };

/** A refusal of the gateway in words. */
function factorRefusal(status: number, d: Record<string, unknown>, retryAfter?: number): FactorFlowState {
  const reason = typeof d.reason === "string" ? d.reason : "";
  if (status === 400) return flowFail(d.code === "current_password_wrong" ? LOCAL_FACTOR.wrongPassword : LOCAL_FACTOR.enterBoth);
  if (status === 401 && reason === "bad_code") {
    const at = serverTimeOf(d.server_time);
    return flowFail(LOCAL_FACTOR.badCode, at ? { serverTime: at } : {});
  }
  if (status === 401 && reason === "otp_required") return flowFail(LOCAL_FACTOR.codeEmpty);
  if (status === 401 && reason === "setup_ended") return flowFail(LOCAL_FACTOR.setupEnded);
  if (status === 404) return flowFail(LOCAL_FACTOR.noAccount);
  if (status === 409) {
    if (reason === "factor_active") return flowFail(LOCAL_FACTOR.alreadyActive);
    if (reason === "factor_not_active") return flowFail(LOCAL_FACTOR.notActive);
    if (reason === "nothing_pending") return flowFail(LOCAL_FACTOR.nothingPending);
    if (reason === "factor_required") return flowFail(LOCAL_FACTOR.offRequired);
  }
  if (status === 429) {
    if (reason === "factor_locked") return flowFail(LOCAL_FACTOR.locked(waitMinutes(d.retry_after, retryAfter)));
    if (reason === "in_flight" || reason === "busy") return flowFail(LOCAL_FACTOR.busy);
    return flowFail(LOCAL_FACTOR.limited(waitMinutes(d.retry_after, retryAfter)));
  }
  return flowFail(LOCAL_FACTOR.failed, { lines: [typeof d.code === "string" && d.code ? d.code : `HTTP ${status}`] });
}

/** A typed code or password was refused (the session stays); any other 401 — the session is over. */
const typed401 = (d: Record<string, unknown>): boolean => d.reason === "bad_code" || d.reason === "otp_required" || d.reason === "setup_ended";

async function send(path: string, body: Record<string, unknown>): Promise<Sent | ActionResult> {
  const session = await actionSession();
  if ("ok" in session) return session;
  if (session.preview) return failState(PREVIEW_TEXT.previewDenied, { lines: [PREVIEW_TEXT.previewDeniedHint] });
  let r;
  try {
    r = await call(`${LOCAL_FACTOR_PATH}${path}`, { method: "POST", body, token: session.key, timeoutMs: 30_000 });
  } catch (e) {
    if (!(e instanceof GatewayError)) throw e;
    return (await endedState({ code: e.code })) ?? failState(LOCAL_FACTOR.failed, { lines: [e.code] });
  }
  const data = (r.data ?? {}) as Record<string, unknown>;
  if (r.status === 401 && !typed401(data)) return (await endedState({ code: "unauthorized" })) ?? failState(LOCAL_FACTOR.failed);
  if (r.status >= 400) return factorRefusal(r.status, data, r.retryAfter);
  return { status: r.status, data };
}
const isSent = (r: Sent | ActionResult): r is Sent => "status" in r && "data" in r;

function fields(fd: FormData, withCode: boolean): { password: string; otp: string } | FactorFlowState {
  const password = String(fd.get("password") ?? "");
  const otp = String(fd.get("otp") ?? "").trim();
  if (!password) return flowFail(LOCAL_FACTOR.noPassword);
  if (withCode && !otp) return flowFail(LOCAL_FACTOR.enterBoth);
  if (password.length > PASSWORD_INPUT_MAX || otp.length > OTP_INPUT_MAX) return flowFail(LOCAL_FACTOR.enterBoth);
  return { password, otp };
}
const isFields = (f: ReturnType<typeof fields>): f is { password: string; otp: string } => "password" in f;

/** The answer with a new secret, or a refusal. */
function shown(r: Sent): FactorFlowState {
  const pending = pendingOf(r.data);
  return pending ? flowOk(LOCAL_FACTOR.scan, { pending }) : flowFail(LOCAL_FACTOR.failed, { lines: [`HTTP ${r.status}`] });
}

export async function factorSetupAction(_prev: FactorFlowState | null, fd: FormData): Promise<FactorFlowState> {
  const f = fields(fd, false);
  if (!isFields(f)) return f;
  const r = await send("/setup", { password: f.password });
  return isSent(r) ? shown(r) : r;
}

export async function factorReplaceAction(_prev: FactorFlowState | null, fd: FormData): Promise<FactorFlowState> {
  const f = fields(fd, true);
  if (!isFields(f)) return f;
  const r = await send("/replace", { password: f.password, otp: f.otp });
  return isSent(r) ? shown(r) : r;
}

/** A workspace session token (the form `isSessionToken` of lib/user-session checks). */
const SESSION_TOKEN = /^mem_ses_[a-z2-7]{52}$/;

/**
 * The replacement session of a confirmation into the cookie. The gateway returns `token` and `session` only when the
 * caller's session was an e-mail-and-password one (it has just ended): neither — the cookie stays ("kept"); a usable
 * pair — the cookie holds the new session ("set"); anything else — the cookie names an ended session ("ended").
 */
async function replaceSession(d: Record<string, unknown>): Promise<"kept" | "set" | "ended"> {
  if (!("token" in d) && !("session" in d)) return "kept";
  const session = d.session;
  if (typeof d.token !== "string" || !SESSION_TOKEN.test(d.token) || !session || typeof session !== "object") return "ended";
  const at = (session as { expires_at?: unknown }).expires_at;
  await setUserSessionCookie(d.token, typeof at === "string" ? at : null);
  return "set";
}

/**
 * The first code of a pending setup or move. On success the code is active and the person's e-mail-and-password sessions
 * are over; the new session the gateway returns (when the caller's session was one of them) replaces the cookie first,
 * before the codes are judged, so the person stays signed in on this device whatever the shape of the codes. When that
 * session is missing or unusable the codes are still shown (they are the person's only copy), and "I saved them" leads to
 * the sign-in page.
 */
export async function factorConfirmAction(_prev: FactorFlowState | null, fd: FormData): Promise<FactorFlowState> {
  const code = String(fd.get("code") ?? "").trim();
  if (!code || code.length > OTP_INPUT_MAX) return flowFail(LOCAL_FACTOR.codeEmpty);
  const r = await send("/confirm", { code });
  if (!isSent(r)) return r;
  const session = await replaceSession(r.data);
  const codes = recoveryCodesOf(r.data.recovery_codes);
  if (!codes) return flowFail(LOCAL_FACTOR.failed, { lines: [`HTTP ${r.status}`] });
  if (session === "ended") return flowOk(LOCAL_FACTOR.codesTitle, { codes, link: { href: "/login", label: LOCAL_FACTOR.signInAgain } });
  return flowOk(LOCAL_FACTOR.codesTitle, { codes, lines: [LOCAL_FACTOR.stayed] });
}

export async function factorRenewAction(_prev: FactorFlowState | null, fd: FormData): Promise<FactorFlowState> {
  const f = fields(fd, true);
  if (!isFields(f)) return f;
  const r = await send("/recovery-codes", { password: f.password, otp: f.otp });
  if (!isSent(r)) return r;
  const codes = recoveryCodesOf(r.data.recovery_codes);
  return codes ? flowOk(LOCAL_FACTOR.codesTitle, { codes }) : flowFail(LOCAL_FACTOR.failed, { lines: [`HTTP ${r.status}`] });
}

/**
 * Switch off: every e-mail-and-password session of the person ends, this one included — the cookie goes too. The gateway
 * has switched the code off and ended the session before the cookie is cleared, so a cookie that cannot be cleared does
 * not turn the answer into a failure: it still says the code is off and offers the sign-in.
 */
export async function factorDisableAction(_prev: FactorFlowState | null, fd: FormData): Promise<FactorFlowState> {
  const f = fields(fd, true);
  if (!isFields(f)) return f;
  const r = await send("/disable", { password: f.password, otp: f.otp });
  if (!isSent(r)) return r;
  if (r.data.ok !== true) return flowFail(LOCAL_FACTOR.failed, { lines: [`HTTP ${r.status}`] });
  try {
    await clearUserSessionCookie();
  } catch {
    // the session the cookie names has ended at the gateway anyway; the sign-in page replaces the cookie
  }
  return { ...okState(LOCAL_FACTOR.offDone), link: { href: "/login", label: LOCAL_FACTOR.signInAgain } };
}
