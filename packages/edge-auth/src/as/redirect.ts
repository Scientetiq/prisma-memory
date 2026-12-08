// Redirect address — the rules are applied literally:
//   1. redirect_uri is required; exact comparison after parsing, no case folding of the path, no decoding of %XX, dots and
//      slashes; the host name exactly as registered (127.1, 0x7f.0.0.1, LOCALHOST are not loopback names of the anchors);
//   2. the port may differ only for an address registered with port "any" (the anchors allow this only for loopback:
//      http, localhost / 127.0.0.1 / [::1], RFC 8252 §7.3); others need exactly the registered port; an address without
//      a port has the scheme's default port (https — 443, http — 80): WHATWG parsing drops ":443" itself, so a registered
//      port 443 and an address without a port are the same address;
//   3. userinfo, fragment and query in the address are forbidden (even an empty "?" and "#");
//   4. a custom scheme (cursor://…) — only as the exact string of an anchors row { uri } of the same client, mode
//      custom. The anchors schema does not allow such rows yet (only http and https), so today any such address is
//      refused; the path mask of the memory-codex client (path_regex) is a narrow exception, not a general rule;
//   5. a refusal is an error page at sign-in without a redirect (RFC 6749 §4.1.2.1), otherwise sign-in would be an open redirect.
// [::1] — mode link: the code is handed over by a page with a link, not by a redirect.
import type { AnchorsClient, AnchorsRedirect } from "@memory/wire/common";

export const REDIRECT_MAX = 2048;

export type RedirectMode = "redirect" | "link" | "custom";

/**
 * Anchors row for a client's custom scheme (a proposed addition to anchors.schema.json and @memory/wire): the whole address,
 * compared as an exact string. While the anchors schema does not allow it, verified anchors never contain it.
 */
export interface AnchorsCustomRedirect { uri: string }
type RedirectRow = AnchorsRedirect | AnchorsCustomRedirect;
export type RedirectMatch = { ok: true; uri: string; mode: RedirectMode } | { ok: false };

// scheme://authority path — without query and fragment (their presence is checked separately)
const SHAPE = /^([a-z][a-z0-9+.-]*):\/\/([^/?#]*)([^?#]*)$/;
const PORT = /^[1-9][0-9]{0,4}$/;
// eslint-disable-next-line no-control-regex
const BAD_CHARS = /[\u0000- \u007f-￿\\]/;
// custom scheme: not http, not https, not a scheme the browser executes; no spaces, query or fragment
const CUSTOM = /^(?!(?:https?|javascript|vbscript|data|blob|file|about|filesystem):)[a-z][a-z0-9+.-]*:[^\s?#]+$/;
const customOk = (u: string): boolean => u.length <= REDIRECT_MAX && !BAD_CHARS.test(u) && CUSTOM.test(u);
const DEFAULT_PORT: Record<string, number> = { http: 80, https: 443 };

interface Parsed { scheme: string; host: string; port: number | null; path: string }

/** Parse the address shape; null — the address fits no rule. */
export function parseRedirect(raw: unknown): Parsed | null {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > REDIRECT_MAX) return null;
  if (BAD_CHARS.test(raw) || raw.includes("?") || raw.includes("#")) return null;
  const m = SHAPE.exec(raw);
  if (!m) return null;
  const [, scheme, authority, rest] = m as unknown as [string, string, string, string];
  if (authority.includes("@") || authority === "") return null;
  let host: string;
  let portText: string | undefined;
  if (authority.startsWith("[")) {
    const end = authority.indexOf("]");
    if (end < 0) return null;
    host = authority.slice(0, end + 1);
    const tail = authority.slice(end + 1);
    if (tail && !tail.startsWith(":")) return null;
    portText = tail ? tail.slice(1) : undefined;
  } else {
    const parts = authority.split(":");
    if (parts.length > 2) return null;
    host = parts[0]!;
    portText = parts[1];
  }
  let port: number | null = null;
  if (portText !== undefined) {
    if (!PORT.test(portText)) return null;
    port = Number(portText);
    if (port > 65535) return null;
  }
  const path = rest === "" ? "/" : rest;
  if (!path.startsWith("/")) return null;
  // WHATWG parsing must also accept the address and see the same host: otherwise the browser would go elsewhere than checked
  try {
    const u = new URL(raw);
    if (u.protocol !== `${scheme}:` || u.hostname !== host || u.username || u.password || u.search || u.hash) return null;
  } catch {
    return null;
  }
  return { scheme, host, port, path };
}

function pathMatches(r: AnchorsRedirect, path: string): boolean {
  if (typeof r.path === "string") return path === r.path;
  if (typeof r.path_regex !== "string") return false;
  try {
    return new RegExp(r.path_regex).test(path);
  } catch {
    return false;
  }
}

const isCustomRow = (r: RedirectRow): r is AnchorsCustomRedirect => typeof (r as Partial<AnchorsCustomRedirect>).uri === "string";

/** Does the parsed address match one anchors row (http, https). */
function redirectMatches(r: AnchorsRedirect, p: Parsed): boolean {
  if (p.scheme !== r.scheme || p.host !== r.host) return false;
  if (r.port === "any") {
    // any port only for loopback over http (the anchors schema holds the same)
    if (r.scheme !== "http" || !["localhost", "127.0.0.1", "[::1]"].includes(r.host)) return false;
  } else if ((p.port ?? DEFAULT_PORT[p.scheme]) !== r.port) return false;
  return pathMatches(r, p.path);
}

/** The client's redirect address by the rules: valid — the same string and the code delivery mode; not valid — error page. */
export function matchRedirect(client: { readonly redirects: readonly RedirectRow[] } | Pick<AnchorsClient, "redirects">, raw: unknown): RedirectMatch {
  const rows: readonly RedirectRow[] = client.redirects;
  // custom scheme — the exact string of its own client
  if (typeof raw === "string" && /^[a-z][a-z0-9+.-]*:/.test(raw) && !/^https?:/.test(raw)) {
    return customOk(raw) && rows.some((r) => isCustomRow(r) && r.uri === raw) ? { ok: true, uri: raw, mode: "custom" } : { ok: false };
  }
  const p = parseRedirect(raw);
  if (!p) return { ok: false };
  if (!rows.some((r) => !isCustomRow(r) && redirectMatches(r, p))) return { ok: false };
  return { ok: true, uri: raw as string, mode: p.host === "[::1]" ? "link" : "redirect" };
}
