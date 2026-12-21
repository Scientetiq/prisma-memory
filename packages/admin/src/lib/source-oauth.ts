// The attempt cookie of a provider's sign-in started on "My sources": one per attempt, named after a hash of its state
// (the name does not reveal the state), holding the connection id and the state. The start action sets it; the return
// route reads and clears only the cookie named after the state of its own answer, so one attempt's answer leaves
// another attempt's cookie in place.
import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { SOURCE_OAUTH_COOKIE_PATH, SOURCE_OAUTH_COOKIE_SEC } from "./my-sources";

export const SOURCE_OAUTH_COOKIE_PREFIX = "pm_source_oauth_";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const sha256 = (s: string): Buffer => createHash("sha256").update(s, "utf8").digest();

/** The name of an attempt's cookie: the prefix and the first 32 hexadecimal characters of the SHA-256 of its state. */
export const sourceOAuthCookie = (state: string): string => `${SOURCE_OAUTH_COOKIE_PREFIX}${sha256(state).toString("hex").slice(0, 32)}`;

/** The value of an attempt's cookie: the connection id, a dot, the state. */
export const sourceOAuthValue = (id: string, state: string): string => `${id}.${state}`;

/**
 * The connection id a cookie's value holds together with exactly this state; null when it holds no id or another state.
 * The states are compared in constant time, as digests (so their lengths may differ).
 */
export function sourceOAuthId(value: string | undefined, state: string): string | null {
  const dot = value ? value.indexOf(".") : -1;
  const id = dot > 0 ? value!.slice(0, dot) : "";
  const held = dot > 0 ? value!.slice(dot + 1) : "";
  const same = timingSafeEqual(sha256(held), sha256(state));
  return same && held.length > 0 && UUID.test(id) ? id : null;
}

/** The attributes of an attempt's cookie (httpOnly, SameSite=Lax, path /auth/sources); `maxAge: 0` clears it on the same path. */
export const sourceOAuthCookieOptions = (secure: boolean, maxAge: number = SOURCE_OAUTH_COOKIE_SEC) =>
  ({ httpOnly: true, sameSite: "lax" as const, secure, path: SOURCE_OAUTH_COOKIE_PATH, maxAge });
