// Shared by all sign-in pages: one escaping function for every substitution, an inline
// style and its SHA-256 in the CSP (there are no /login/assets/* paths), the same headers on every response:
//   Content-Security-Policy: default-src 'none'; style-src 'sha256-…'; img-src 'self' data:; form-action <…>;
//                            frame-ancestors 'none'; base-uri 'none'
//   Cache-Control: no-store, X-Content-Type-Options: nosniff, X-Frame-Options: DENY (for browsers without frame-ancestors),
//   Referrer-Policy: same-origin (contracts/edge/links.md 10: the page address holds the sign-in link).
// form-action: 'self' on all pages; on the consent screen (it ends with a redirect to the program) also the exact
// origin of the checked redirect address: Chrome applies form-action to the redirect after a form submission.
//
// Referrer-Policy is same-origin: every page lives under a sign-in link, and no Referer may carry it to another origin
// (the program's callback, the [::1] return link, anything else); a Referer goes only to this host, which already has the
// link in the request line. Under same-origin a browser posts the forms with their own Origin, so the strict Origin check
// (routes/common.ts originOk: absent or exactly the own origin, never "null") stays a guard beside the CSRF field of the
// transaction and the SameSite=Lax transaction cookie.
// No JavaScript: scripts are forbidden by the CSP (default-src 'none'), pages hold only POST forms.
// Below <main> every page but the return link carries the language switch (langNav): a POST form under the request's link
// whose buttons name the other four languages (routes/language.ts answers it); the current language is plain text. A page
// without a step shown at the root fallback carries none (nothing at the root could answer it).
import { createHash } from "node:crypto";
import { EDGE_AUTH_SCREEN_TEXTS } from "../messages/screen-texts.gen.ts";
import { EDGE_AUTH_TEXTS } from "../texts.gen.ts";
import { fill, PAGE_LANGS, pageLang, pageText } from "./catalog.ts";
import { COMMON_TEXT } from "../messages/pages/common.ts";
import { linkScope, scopedPath } from "../link-scope.ts";

/** Inline style of the pages. Any change changes the hash in the CSP — it is computed here, from this string. */
export const STYLE = [
  ":root{color-scheme:light dark}",
  "body{margin:0;font:16px/1.5 system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;background:#f3f4f7;color:#1c2230}",
  "main{box-sizing:border-box;max-width:440px;margin:48px auto;padding:24px;background:#fff;border-radius:12px;box-shadow:0 1px 4px rgba(0,0,0,.12)}",
  "h1{font-size:20px;line-height:1.3;margin:0 0 16px}",
  "label{display:block;margin:14px 0 4px;font-weight:600}",
  "input{box-sizing:border-box;width:100%;padding:10px;font:inherit;color:inherit;background:transparent;border:1px solid #9aa3b5;border-radius:8px}",
  "button{margin:16px 8px 0 0;padding:10px 18px;font:inherit;border:0;border-radius:8px;background:#2350c4;color:#fff;cursor:pointer}",
  "button.second{background:#e3e6ed;color:#1c2230}",
  ".msg{margin:0 0 12px;padding:10px 12px;border-radius:8px;background:#fdeceb;color:#7a1d14}",
  ".note{margin:20px 0 0;color:#596173;font-size:14px}",
  "table{width:100%;border-collapse:collapse;font-size:14px}",
  "th,td{text-align:left;vertical-align:top;padding:8px 4px;border-bottom:1px solid #e3e6ed}",
  "td form button{margin:0;padding:6px 12px}",
  "@media (prefers-color-scheme:dark){body{background:#13161c;color:#e5e8ee}main{background:#1c2029;box-shadow:none}"
    + "button.second{background:#323847;color:#e5e8ee}.msg{background:#4a1f1b;color:#ffd9d4}.note{color:#a3abbb}th,td{border-color:#323847}}",
  "@media (max-width:480px){main{margin:0;border-radius:0;min-height:100vh}}",
  "nav.lang{box-sizing:border-box;max-width:440px;margin:-32px auto 32px;padding:0 24px;font-size:14px;color:#596173}",
  "nav.lang form{display:flex;flex-wrap:wrap;gap:4px 16px}",
  "nav.lang button{margin:0;padding:0;font:inherit;background:none;border-radius:0;color:#2350c4;text-decoration:underline;cursor:pointer}",
  "nav.lang [aria-current]{font-weight:600;color:#1c2230}",
  "@media (prefers-color-scheme:dark){nav.lang{color:#a3abbb}nav.lang button{color:#9db7ff}nav.lang [aria-current]{color:#e5e8ee}}",
  "@media (max-width:480px){nav.lang{margin:16px auto}}",
].join("");

/** CSP source of the inline style: 'sha256-<base64 SHA-256 of the <style> content>'. */
export const STYLE_SOURCE = `'sha256-${createHash("sha256").update(STYLE, "utf8").digest("base64")}'`;

/** Form source for the CSP: http(s)://host[:port] or a custom scheme "scheme:" — otherwise not a source (it does not go into the CSP). */
const CSP_SOURCE = /^(?:https?:\/\/[a-z0-9.-]+(?::[0-9]{1,5})?|[a-z][a-z0-9+.-]*:)$/;

/** CSP string of a sign-in page; formSources — redirect sources after the form (consent screen only). */
export function csp(formSources: readonly string[] = []): string {
  const extra = formSources.filter((s) => CSP_SOURCE.test(s));
  return `default-src 'none'; style-src ${STYLE_SOURCE}; img-src 'self' data:; form-action ${["'self'", ...extra].join(" ")}; frame-ancestors 'none'; base-uri 'none'`;
}

/** Headers of a sign-in page (without Set-Cookie and Location). */
export function pageHeaders(formSources: readonly string[] = []): Record<string, string> {
  return {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "no-store",
    pragma: "no-cache",
    "content-security-policy": csp(formSources),
    "x-frame-options": "DENY",
    "x-content-type-options": "nosniff",
    "referrer-policy": "same-origin",
  };
}

/** The only escaping of substitutions into HTML (text and attribute values in double quotes). */
export function escapeHtml(s: string): string {
  return s.replace(/[&<>"'`]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "`": "&#96;" })[c]!);
}

/**
 * What the language switch of a page posts (routes/language.ts):
 *   a step page — the route of its step and the CSRF of this browser's transaction: the same step is shown again;
 *   a page without a step (an error, "try later", "switched off", "all disconnected") — the code of its text, posted to
 *     /oauth/login: the same text is shown again;
 *   null — no switch (the return link page: nothing on it may lead away from the one link back to the program).
 * At the root fallback a page without a step has no switch: the root answers a form only when it continues a root
 * transaction (http.ts), so its switch could only lead to "not found". The page still follows the cookie and the header.
 */
export type LangSwitch = { action: "/oauth/login" | "/account/login"; csrf: string } | { page: string } | null;

/** The language switch: the five languages by their own names, the current one as text, the others as buttons of one form. */
export function langNav(sw: LangSwitch): string {
  if (sw === null || ("page" in sw && linkScope().root)) return "";
  const current = pageLang();
  const items = PAGE_LANGS.map((l) => {
    const name = escapeHtml(pageText(COMMON_TEXT, "language_name", l));
    return l === current ? `<span lang="${l}" aria-current="true">${name}</span>` : `<button type="submit" name="lang" value="${l}" lang="${l}">${name}</button>`;
  }).join("");
  const [action, hidden] = "csrf" in sw ? [sw.action, csrfField(sw.csrf)] : ["/oauth/login", `<input type="hidden" name="page" value="${escapeHtml(sw.page)}">`];
  return `<nav class="lang" aria-label="${escapeHtml(pageText(COMMON_TEXT, "language_label"))}">`
    + `<form method="post" action="${escapeHtml(scopedPath(action))}">${hidden}${items}</form></nav>`;
}

export interface PageSpec {
  status: number;
  title: string;
  /** ready HTML of the body: everything substituted into it has already passed escapeHtml */
  body: string;
  /** the language switch below the page (every page names its own; null only for the return link) */
  lang: LangSwitch;
  formSources?: readonly string[];
  setCookie?: readonly string[];
  headers?: Record<string, string>;
}

/** Page document: language (the one of the request), encoding, viewport width, inline style; nav — the language switch. */
export function documentHtml(title: string, body: string, nav = ""): string {
  return `<!doctype html><html lang="${escapeHtml(pageLang())}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">`
    + `<meta name="robots" content="noindex, nofollow"><title>${escapeHtml(title)}</title><style>${STYLE}</style></head>`
    + `<body><main>${body}</main>${nav}</body></html>\n`;
}

export function pageResponse(p: PageSpec): Response {
  const h = new Headers({ ...pageHeaders(p.formSources), ...p.headers });
  for (const c of p.setCookie ?? []) h.append("set-cookie", c);
  return new Response(documentHtml(p.title, p.body, langNav(p.lang)), { status: p.status, headers: h });
}

/** Redirect (to the program after consent, or 302 to an error): the same page headers, no body. */
export function redirectResponse(location: string, setCookie: readonly string[] = []): Response {
  const h = new Headers({ ...pageHeaders(), location });
  h.delete("content-type");
  for (const c of setCookie) h.append("set-cookie", c);
  return new Response(null, { status: 302, headers: h });
}

/** Support contact when the edge has none (access.support_contact is inside and not published to the edge). */
export const supportFallback = (): string => pageText(COMMON_TEXT, "support_fallback");

/** Support text with the contact published to the edge. */
export const supportText = (contact: string): string => fill(pageText(COMMON_TEXT, "support_contact"), { contact });

/** Text substitutions of contracts/edge/error-codes.json: {program} — the program name from the anchors, {support} — the contact. */
export interface TextVars { program?: string; support?: string; actions?: string }

/** Screen text by the contract code with substitutions, in the language of the request (not escaped — whoever puts it into HTML escapes it). */
export function screenText(code: string, v: TextVars = {}): string {
  // own entries only: a code named like a member of Object.prototype ("constructor") falls back as any unknown code
  const known = Object.hasOwn(EDGE_AUTH_TEXTS, code) ? code : "login_retry";
  const lang = EDGE_AUTH_SCREEN_TEXTS[pageLang()];
  const raw = (lang && Object.hasOwn(lang, known) ? lang[known] : undefined) ?? EDGE_AUTH_TEXTS[known]!.text;
  return raw.replaceAll("{program}", v.program ?? "").replaceAll("{actions}", v.actions ?? "").replaceAll("{support}", v.support || supportFallback());
}

/** Message paragraph (a step error, "try later"). */
export function messageHtml(code: string | null, v: TextVars = {}): string {
  return code ? `<p class="msg" role="alert">${escapeHtml(screenText(code, v))}</p>` : "";
}

/** Hidden CSRF field of a form. */
export function csrfField(csrf: string): string {
  return `<input type="hidden" name="csrf" value="${escapeHtml(csrf)}">`;
}
