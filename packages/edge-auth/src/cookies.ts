// Sign-in page cookies: only our own, with fixed names and the __Host- prefix — Secure,
// HttpOnly, SameSite=Lax, Path=/, no Domain (the browser accepts such a cookie neither from a neighbouring name nor over HTTP):
//   __Host-mlx — the sign-in transaction (login.tx), 10 min; it also holds the <sign-in>/account step;
//   __Host-mls — the sign-in session (a copy of login.sessions, the truth is inside), the session lifetime.
// These two hold only a random base64url secret (43 characters); the edge database holds its SHA-256. Lax, not Strict: the client
// opens the sign-in page by navigation from another site (an address from the client), and Strict would not send the session cookie to
// /oauth/authorize — the person would have to enter the password for every connection.
// __Host-mll — the page language the person chose with the switch at the bottom of the pages (routes/language.ts): the value
// is one of the five language codes and nothing else; it is not a session, opens nothing and says nothing about the person.
// Same attributes (Lax: the choice must reach the sign-in page a program opens from another site); one year, so that the
// next sign-in, weeks later, starts in the chosen language.
import type { PageLang } from "./pages/catalog.ts";

export const TX_COOKIE = "__Host-mlx";
export const SESSION_COOKIE = "__Host-mls";
export const LANG_COOKIE = "__Host-mll";

/** Lifetime of the language choice, s: one year. */
export const LANG_COOKIE_MAX_AGE_SEC = 365 * 24 * 3600;

/** Set-Cookie of the language choice: lang is a constant of PAGE_LANGS, never a value from a request. */
export const langCookie = (lang: PageLang): string => hostCookie(LANG_COOKIE, lang, LANG_COOKIE_MAX_AGE_SEC);

/** Cookie secret: 32 bytes base64url without "=". */
export const COOKIE_SECRET = /^[A-Za-z0-9_-]{43}$/;

/** Set-Cookie of a sign-in cookie: HTTPS only, no script access, path /, Lax (return from the client's redirect). */
export function hostCookie(name: string, value: string, maxAgeSec: number): string {
  return `${name}=${value}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${Math.max(0, Math.floor(maxAgeSec))}`;
}

/** Set-Cookie with which the browser deletes the cookie (the same attributes, lifetime 0). */
export function clearCookie(name: string): string {
  return hostCookie(name, "", 0);
}

/**
 * Cookie value by name from the header (the edge-core hygiene already kept only the sign-in cookies). A repeated name — null: a browser
 * sends two cookies with one name only if one of them was set by another host — neither is trusted.
 */
export function cookieValue(header: string | null, name: string): string | null {
  if (!header) return null;
  let found: string | null = null;
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq > 0 && part.slice(0, eq).trim() === name) {
      if (found !== null) return null;
      found = part.slice(eq + 1).trim();
    }
  }
  return found;
}

/** The secret from the cookie if it has the right shape (43 base64url characters); otherwise null. */
export function cookieSecret(header: string | null, name: string): string | null {
  const v = cookieValue(header, name);
  return v !== null && COOKIE_SECRET.test(v) ? v : null;
}
