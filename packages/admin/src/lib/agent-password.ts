// The person's password for agents (installations whose sign-in from outside is checked by the memory itself): the routes,
// the answers the page accepts and the way back to a fresh sign-in. The clear value is the answer of the person's own
// click and goes no further than the component that shows it.

export const AGENT_PASSWORD_REVEAL_PATH = "/api/v1/me/external/agent-password/reveal";
export const AGENT_PASSWORD_RENEW_PATH = "/api/v1/me/external/agent-password/renew";

/** Where a person signs in again when the password may be shown only shortly after a sign-in: back to this page. */
export const AGENT_PASSWORD_LOGIN_HREF = "/login?fresh=1&next=%2Fconnect";
const SITE = "http://memory.invalid";
const PATH_BAD = /[\\\s\u0000-\u001f\u007f]/;

/** The sign-in again path of a refusal: the core's `login_path` only when it is a path of this site to the sign-in page;
 *  the page then always returns to `/connect` with a fresh sign-in. Anything else gives the fixed path. */
export function agentPasswordLoginHref(loginPath: unknown): string {
  if (typeof loginPath !== "string" || loginPath.length > 512 || !loginPath.startsWith("/login?") || PATH_BAD.test(loginPath)) return AGENT_PASSWORD_LOGIN_HREF;
  let u: URL;
  try { u = new URL(loginPath, SITE); } catch { return AGENT_PASSWORD_LOGIN_HREF; }
  if (u.origin !== SITE || u.pathname !== "/login") return AGENT_PASSWORD_LOGIN_HREF;
  u.searchParams.set("fresh", "1");
  u.searchParams.set("next", "/connect");
  return `/login?${u.searchParams.toString()}`;
}

/** A password the page shows: one printable line of at most 200 characters (the core's display form is
 *  `XXXXX-XXXXX-XXXXX-XXXXX`). It is shown as text, never as markup. */
const VALUE_RE = /^[^\u0000-\u001f\u007f\u2028\u2029]{1,200}$/;
export const shownPassword = (v: unknown): string | null => (typeof v === "string" && VALUE_RE.test(v) ? v : null);

/** What the block receives from a click: the value with its date (and, after a renewal, how many connections ended), or
 *  a refusal in words. */
export interface AgentPasswordAnswer {
  ok: boolean;
  message: string;
  lines?: string[];
  link?: { href: string; label: string };
  password?: string;
  createdAt?: string | null;
  disconnected?: number;
}
