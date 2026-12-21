// The return of a provider's sign-in started on "My sources" (GET /auth/sources/callback). Every answer is a 303 to
// /sources with no-store and one parameter, oauth_error=<reason> or oauth_done=<status>; nothing of the request's query
// is copied into it. A query parameter that is absent, repeated or longer than SOURCE_PARAM_MAX characters (code points)
// counts as absent. The first row that applies:
//   no state, or no attempt cookie named after it      → oauth_session_lost; no cookie is touched
//   the cookie holds no id or another state            → oauth_state_mismatch; the cookie stays
//   no workplace session (a preview is none)           → oauth_session_lost; the cookie is cleared
//   the provider's error; no code                      → oauth_denied; oauth_failed; the cookie is cleared
//   otherwise oauth/complete of the gateway, 30 seconds, as the caller's session: success → oauth_done=<status>; a
//   refusal with a reason of the page's closed list → that reason; a 401 → oauth_session_lost; anything else, no answer
//   included → oauth_failed; the cookie is cleared.
// oauth/complete is called in the last row alone; reading the session in the third row can ask the gateway too (a
// preview key is checked there). "The cookie" is the one named after the state of this answer: no other attempt's
// cookie is read or cleared. The route sends no one to the sign-in: after a lost session the person signs in
// on /sources and starts again.
import { NextResponse, type NextRequest } from "next/server";
import { call } from "@/lib/gateway";
import { isOAuthDone, isOAuthReason, MEETING_SOURCES_API, overChars, SOURCE_PARAM_MAX } from "@/lib/my-sources";
import { sourceOAuthCookie, sourceOAuthCookieOptions, sourceOAuthId } from "@/lib/source-oauth";
import { readUserSession } from "@/lib/user-session";
import { cookieSecure } from "@/lib/workplace-login";

export const dynamic = "force-dynamic";

const COMPLETE_TIMEOUT_MS = 30_000;

/** A query parameter's only value; null when it is absent, repeated or longer than the limit. */
function one(params: URLSearchParams, name: string): string | null {
  const all = params.getAll(name);
  if (all.length !== 1) return null;
  const v = all[0]!;
  return overChars(v, SOURCE_PARAM_MAX) ? null : v;
}

/** The 303 to the page with one parameter of a closed set of values, and the attempt's cookie cleared when one is named. */
function answer(param: "oauth_error" | "oauth_done", value: string, clear: { name: string; secure: boolean } | null): NextResponse {
  const out = new NextResponse(null, { status: 303, headers: { Location: `/sources?${param}=${value}`, "Cache-Control": "no-store" } });
  if (clear) out.cookies.set(clear.name, "", sourceOAuthCookieOptions(clear.secure, 0));
  return out;
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const params = req.nextUrl.searchParams;
  const state = one(params, "state");
  const name = state === null ? null : sourceOAuthCookie(state);
  const held = name === null ? undefined : req.cookies.get(name)?.value;
  if (state === null || name === null || held === undefined) return answer("oauth_error", "oauth_session_lost", null);
  const id = sourceOAuthId(held, state);
  if (id === null) return answer("oauth_error", "oauth_state_mismatch", null);
  const clear = { name, secure: cookieSecure(req) };
  const session = await readUserSession();
  if (!session || session.preview) return answer("oauth_error", "oauth_session_lost", clear);
  if (one(params, "error") !== null) return answer("oauth_error", "oauth_denied", clear);
  const code = one(params, "code");
  if (code === null) return answer("oauth_error", "oauth_failed", clear);
  let res;
  try {
    res = await call(`${MEETING_SOURCES_API}/${id}/oauth/complete`, { method: "POST", body: { state, code }, token: session.key, timeoutMs: COMPLETE_TIMEOUT_MS });
  } catch {
    // no answer within the time, or none that could be read
    return answer("oauth_error", "oauth_failed", clear);
  }
  const d = (res.data ?? {}) as { status?: unknown; details?: unknown };
  if (res.status === 200) return isOAuthDone(d.status) ? answer("oauth_done", d.status, clear) : answer("oauth_error", "oauth_failed", clear);
  if (res.status === 401) return answer("oauth_error", "oauth_session_lost", clear);
  const reason = typeof d.details === "object" && d.details !== null ? (d.details as { reason?: unknown }).reason : undefined;
  return answer("oauth_error", res.status >= 400 && res.status < 500 && isOAuthReason(reason) ? reason : "oauth_failed", clear);
}
