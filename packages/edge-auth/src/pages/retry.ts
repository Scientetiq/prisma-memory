// "Sign-in is not possible right now": the generic refusal that does not depend on the account — the check
// is unhealthy, a pause, the per-address request limit, a database failure. Without a form — when there is nothing to continue (no
// transaction); with a step form — the sign-in and consent screens show this text above the form themselves (login.ts, consent.ts).
import { textPage } from "./error.ts";

/** "Try later" without a form. status 503 and Retry-After — for programs and proxies; the person sees the text. */
export function retryPage(retryAfterSec = 60, status = 503, setCookie: readonly string[] = []): Response {
  return textPage("login_retry", { status, headers: { "retry-after": String(retryAfterSec) }, setCookie });
}

/** Sign-in from outside is off (edge.login_enabled = false or the edge is switched off from inside). */
export function loginDisabledPage(setCookie: readonly string[] = []): Response {
  return textPage("login_disabled", { status: 503, headers: { "retry-after": "300" }, setCookie });
}
