import "server-only";
// The confirmation handle of a setup of the code at sign-in, between the two requests of the sign-in page. The ticket the
// sign-in answers with is spent inside the same server action (POST /api/v1/auth/local/factor/start) and is kept nowhere;
// the handle that start returns lives here: an httpOnly, SameSite=Strict cookie limited to the sign-in page and to the
// ten minutes of the setup (never longer than the gateway's own `expires_at`). No script on the page can read it, it never
// travels in a URL and the page never renders it; the confirmation deletes it whatever the answer.
import { cookies } from "next/headers";
import { requestIsHttps } from "./user-session";

export const SETUP_COOKIE = "memory_local_factor_setup";
export const SETUP_COOKIE_PATH = "/login";
export const SETUP_MAX_AGE_SEC = 600;
const HANDLE_MAX = 200;

/** Seconds the cookie lives: until `expires_at` of the setup, at most ten minutes, at least one second. */
export function setupMaxAge(expiresAt: string | null | undefined, nowMs: number = Date.now()): number {
  const at = expiresAt ? Date.parse(expiresAt) : NaN;
  const left = Number.isFinite(at) ? Math.floor((at - nowMs) / 1000) : SETUP_MAX_AGE_SEC;
  return Math.max(1, Math.min(SETUP_MAX_AGE_SEC, left));
}

export async function keepSetupHandle(handle: string, expiresAt: string | null | undefined): Promise<void> {
  (await cookies()).set(SETUP_COOKIE, handle, {
    httpOnly: true, sameSite: "strict", secure: await requestIsHttps(), path: SETUP_COOKIE_PATH, maxAge: setupMaxAge(expiresAt),
  });
}

export async function readSetupHandle(): Promise<string | null> {
  const v = (await cookies()).get(SETUP_COOKIE)?.value ?? "";
  return v && v.length <= HANDLE_MAX ? v : null;
}

export async function dropSetupHandle(): Promise<void> {
  try { (await cookies()).delete({ name: SETUP_COOKIE, path: SETUP_COOKIE_PATH }); } catch { }
}
