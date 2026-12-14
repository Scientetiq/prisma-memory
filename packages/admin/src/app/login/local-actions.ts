"use server";
// The workspace sign-in by e-mail and password. With a code from an authenticator app: the gateway asks for it only after
// the right password (401 `otp_required`); the form then shows the code field and sends the same request again with `otp`.
// The field `otp` goes to the gateway only when the form carries it, so an account without a code sends the body
// {login, password} and nothing else. The password never enters the state the action returns.

import { headers } from "next/headers";
import { failState, okState } from "@/lib/action-state";
import { call, GatewayError } from "@/lib/gateway";
import { flowFail, flowOk, LOGIN_INPUT_MAX, OTP_INPUT_MAX, PASSWORD_INPUT_MAX, pendingOf, recoveryCodesOf, serverTimeOf, waitMinutes, type FactorFlowState } from "@/lib/local-factor";
import { dropSetupHandle, keepSetupHandle, readSetupHandle } from "@/lib/local-factor-setup";
import { safeNext } from "@/lib/login-return";
import { clearPreviewCookies, setUserSessionCookie } from "@/lib/user-session";
import { clientHeaders, TEXT, loginFailureDetail, loginFailureText } from "@/lib/workplace-login";
import { LOCAL_FACTOR } from "../../messages/local-factor";
import { LOCAL_SIGNIN } from "../../messages/local-signin";

interface LoginOk { token?: unknown; session?: { expires_at?: string | null } }
interface LoginFailure { code?: unknown; reason?: unknown; retry_after?: unknown; server_time?: unknown; setup_ticket?: unknown }

const SETUP_START = "/api/v1/auth/local/factor/start";
const SETUP_CONFIRM = "/api/v1/auth/local/factor/confirm";

/** The setup cannot go on (a dead ticket or handle, five wrong first codes): back to the password. */
const restart = (): FactorFlowState => flowFail(LOCAL_FACTOR.restart, { restart: true });

/** A limit of the setup routes (per address) in words. */
function setupLimited(body: LoginFailure | null, retryAfter: number | undefined): FactorFlowState {
  if (body?.reason === "in_flight") return flowFail(LOCAL_SIGNIN.inFlight);
  return flowFail(LOCAL_SIGNIN.limited(waitMinutes(body?.retry_after, retryAfter)));
}

/**
 * The first setup at sign-in, step one: the workspace server spends the ticket at once (POST …/factor/start, with the
 * person's client headers as for the sign-in) and keeps the confirmation handle in its httpOnly cookie. The page gets the
 * QR code and the key — never the ticket, never the handle.
 */
async function startSetup(ticket: string, extra: Record<string, string>): Promise<FactorFlowState> {
  let r;
  try {
    r = await call(SETUP_START, { method: "POST", body: { setup_ticket: ticket }, headers: extra, timeoutMs: 30_000 });
  } catch (e) {
    if (e instanceof GatewayError) return loginFailure(e.status, e.code);
    throw e;
  }
  const d = (r.data ?? null) as (LoginFailure & { confirm_handle?: unknown; expires_at?: unknown }) | null;
  if (r.status === 200) {
    const pending = pendingOf(d);
    const handle = typeof d?.confirm_handle === "string" ? d.confirm_handle : "";
    // the handle cookie lives until the gateway's `expires_at`: without a real time there is no cookie to set
    const until = pending ? Date.parse(pending.expiresAt) : NaN;
    if (!pending || !handle || handle.length > 200 || !Number.isFinite(until)) return failState(TEXT.loginContractError, { lines: [TEXT.loginContractDetail] });
    // a setup that has already run out cannot be confirmed: back to the password
    if (until <= Date.now()) { await dropSetupHandle(); return restart(); }
    await keepSetupHandle(handle, pending.expiresAt);
    return flowOk(LOCAL_FACTOR.setupWhy, { pending });
  }
  // refused for good: a handle cookie left by an earlier setup goes too
  if (r.status === 401) { await dropSetupHandle(); return restart(); }
  if (r.status === 429) return setupLimited(d, r.retryAfter);
  return loginFailure(r.status, d?.code, r.retryAfter);
}

/**
 * The first setup at sign-in, step two: the first code of the app with the handle from the cookie. A right code signs the
 * person in (the session cookie, as a sign-in) and returns the ten recovery codes once; the form shows them on their own
 * and opens the workspace only on "I saved them". The handle cookie goes with a success and with a setup that ended; a
 * wrong code, a limit or an outage leave the setup waiting.
 */
export async function localFactorConfirmAction(_prev: FactorFlowState | null, formData: FormData): Promise<FactorFlowState> {
  const code = String(formData.get("code") ?? "").trim();
  const handle = await readSetupHandle();
  if (!handle) return restart();
  if (!code || code.length > OTP_INPUT_MAX) return flowFail(LOCAL_FACTOR.codeEmpty);

  let r;
  try {
    r = await call(SETUP_CONFIRM, { method: "POST", body: { confirm_handle: handle, code }, headers: clientHeaders(await headers()), timeoutMs: 60_000 });
  } catch (e) {
    if (e instanceof GatewayError) return loginFailure(e.status, e.code);
    throw e;
  }
  const d = (r.data ?? null) as (LoginFailure & LoginOk & { recovery_codes?: unknown }) | null;
  if (r.status === 401 && d?.reason === "bad_code") {
    const at = serverTimeOf(d.server_time);
    return flowFail(LOCAL_FACTOR.badCode, at ? { serverTime: at } : {});
  }
  if (r.status === 400) return flowFail(LOCAL_FACTOR.codeEmpty);
  if (r.status === 429) return setupLimited(d, r.retryAfter);
  if (r.status === 401) { await dropSetupHandle(); return restart(); }
  // anything else but a success leaves the setup waiting (the gateway wrote nothing): the same code can be sent again
  if (r.status !== 201) return loginFailure(r.status, d?.code, r.retryAfter);
  await dropSetupHandle();
  if (typeof d?.token !== "string" || !d.token.startsWith("mem_ses_")) {
    return flowFail(TEXT.loginContractError, { lines: [TEXT.loginContractDetail], restart: true });
  }
  // the code is active now: the session goes into the cookie before the codes are judged, so a list of an unexpected
  // shape never leaves the person signed out (new recovery codes are on the page "Sign-in and password")
  await clearPreviewCookies();
  await setUserSessionCookie(d.token, d.session?.expires_at);
  const codes = recoveryCodesOf(d.recovery_codes);
  if (!codes) return flowFail(TEXT.loginContractError, { lines: [TEXT.loginContractDetail], restart: true });
  return flowOk(LOCAL_FACTOR.codesTitle, { codes, fullLoadTo: safeNext(String(formData.get("next") ?? "")) ?? "/" });
}

function loginFailure(status: number, code: unknown, retryAfter?: number): FactorFlowState {
  const body = { code };
  const detail = loginFailureDetail(status, body);
  return failState(loginFailureText(status, body, retryAfter), detail ? { lines: [detail] } : {});
}

/** More than the gateway takes: over twice the bound in UTF-16 units (checked first, without counting), or over the bound in characters. */
const tooLong = (value: string, max: number): boolean => value.length > 2 * max || [...value].length > max;

export async function localLoginAction(_prev: FactorFlowState | null, formData: FormData): Promise<FactorFlowState> {
  const login = String(formData.get("login") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  // the form is on the code step when it carries the field `otp`
  const codeStep = formData.has("otp");
  const otp = String(formData.get("otp") ?? "").trim();
  const again = (message: string, extra: Partial<FactorFlowState> = {}): FactorFlowState => flowFail(message, { otp: "retry", login, ...extra });
  if (!login || !password) return codeStep ? again(LOCAL_SIGNIN.enterBoth) : failState(LOCAL_SIGNIN.enterBoth);
  // longer than the gateway takes, counted as it counts (the plain length first, then characters; the name trimmed and in
  // lower case): the answer of a wrong sign-in, without a call
  if (tooLong(login, LOGIN_INPUT_MAX) || tooLong(password, PASSWORD_INPUT_MAX) || tooLong(login.toLowerCase(), LOGIN_INPUT_MAX)) {
    return failState(LOCAL_SIGNIN.invalid);
  }
  if (codeStep && (!otp || otp.length > OTP_INPUT_MAX)) return again(LOCAL_FACTOR.codeEmpty);

  const extra = clientHeaders(await headers());
  let res;
  try {
    res = await call("/api/v1/auth/local", { method: "POST", body: codeStep ? { login, password, otp } : { login, password }, headers: extra, timeoutMs: 60_000 });
  } catch (e) {
    if (e instanceof GatewayError) return loginFailure(e.status, e.code);
    throw e;
  }

  const body = res.data as LoginFailure | null;
  // the code: asked for (a step, not a refusal), wrong or already used, or locked after five wrong ones
  if (res.status === 401 && body?.reason === "otp_required") return flowFail(LOCAL_FACTOR.codeAsk, { otp: "required", login });
  if (res.status === 401 && body?.reason === "bad_code") {
    const at = serverTimeOf(body.server_time);
    return again(LOCAL_FACTOR.badCode, at ? { serverTime: at } : {});
  }
  if (res.status === 429 && body?.reason === "factor_locked") return again(LOCAL_FACTOR.locked(waitMinutes(body.retry_after, res.retryAfter)));
  // the right password, but a code must be set up first: the ticket is spent here and now, it never leaves this action
  if (res.status === 403 && body?.reason === "totp_setup_required" && typeof body.setup_ticket === "string" && body.setup_ticket) {
    return startSetup(body.setup_ticket, extra);
  }
  if (res.status === 401) return failState(LOCAL_SIGNIN.invalid);
  if (res.status === 400) return codeStep ? again(LOCAL_FACTOR.codeEmpty) : failState(LOCAL_SIGNIN.badRequest);
  if (res.status === 404) return failState(LOCAL_SIGNIN.off);
  if (res.status === 429) {
    if (body?.reason === "in_flight") return failState(LOCAL_SIGNIN.inFlight);
    if (body?.reason === "busy") return failState(LOCAL_SIGNIN.busy);
    const seconds = typeof body?.retry_after === "number" ? body.retry_after : res.retryAfter ?? 0;
    return failState(LOCAL_SIGNIN.limited(Math.max(1, Math.ceil(seconds / 60))));
  }
  if (res.status !== 201) return loginFailure(res.status, body?.code, res.retryAfter);

  const ok = res.data as LoginOk | null;
  if (typeof ok?.token !== "string" || !ok.token.startsWith("mem_ses_")) {
    return failState(TEXT.loginContractError, { lines: [TEXT.loginContractDetail] });
  }
  await clearPreviewCookies();
  await setUserSessionCookie(ok.token, ok.session?.expires_at);
  // No redirect() here: after a Server Action it is a client-side navigation, and the next page would be shown inside the
  // document of /login, under its policy. The form opens the already checked path by a full document load (fullLoadTo).
  return okState("", { fullLoadTo: safeNext(String(formData.get("next") ?? "")) ?? "/" });
}
