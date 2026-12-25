// HTTP hygiene of an edge process — before any handler, in this order:
//   1. Cookie is cut whole (or down to the route's names from cookies.ours, edge-auth): neither handler nor log sees it;
//   2. client address: X-Forwarded-For only from the proxy (anchors' proxy_cidrs), else the socket address;
//   3. Host — only the anchor hosts of the role, else a build 404 (host_404);
//   4. the sign-in link (contracts/edge/links.md 5, 6): a path that names a link (/k/<code>/…, /t/<code>/…, or the link
//      inserted after a well-known name) — a segment that is not a code is refused at once; otherwise exactly one indexed
//      read by the hash of the code; no such link, the letter not of its kind, a frozen or revoked link, no route of the
//      process for the inner path in that form, a team link with networks and a source outside them (not on browser
//      routes), a paused team link on a browser route or registration — the uniform "not found" (LinkRefusals: the
//      build 404, counted in memory, no row). A path that names no link is served only by a root route of the table and
//      only while the process says the root is open (a root-discovery client kind exists); the handler then checks the
//      fallback's own conditions. Any other — the same refusal. The link store did not answer — 503 for every path that
//      names a link (linkStoreDown: no product word);
//      with respond — the route's reply;
//   5. Origin: set, not "null", not the host resource's origin — 403 (as originAllowed of the gateway);
//   6. body — within the route limit (Content-Length and the actual bytes), else 413; a route without a body forbids one;
//      body: query routes — the limit is the query length without "?", as the shared proxy ($args); over it — 414;
//      body: octet routes (an upload) are NOT read here: a declared Content-Length over the limit is 413 at once, and the
//      body goes on as the stream it is — the handler reads it piece by piece and counts the bytes against its own limit.
//   At the root (no link yet) every refusal of 5 and 6 is the uniform "not found" too: nothing tells a root route apart
//   from a path the process never heard of before its handler has established the link. So is every refusal of the
//   registration route (it answers nothing but its lookup).
// Hygiene returns a new Request without Cookie and X-Forwarded-For, with the body read (or streamed), the client data, the
// link the request came through (null at the root) and the inner path the route matched.
import type { EdgeAnchorsView } from "./anchors-load.ts";
import { inCidr, ipPrefix, parseIp } from "./ip.ts";
import { LINK_CODE, LETTER_OF, linkCodeHash, linkPrefix, linkServes, parseLinkPath, sourceAllowed, type EdgeLink, type LinkRefusals, type LinkResolver } from "./links.ts";
import type { EdgeEvents } from "./log.ts";
import { bodyLimit, build404, matchRoute, type EdgeProcessName, type EdgeRouteForm, type EdgeRouteSpec } from "./routes.ts";

export interface EdgeClient {
  /** client address (via proxy: X-Forwarded-For) */
  ip: string | null;
  /** client network for logs: /24 or /48 */
  ipPrefix: string | null;
  /** host name from Host, lower case, no port */
  host: string;
}

/** The link a request came through: the link row, its path prefix (/k/<code> or /t/<code>) and the form of the path. */
export interface RequestLink { link: EdgeLink; prefix: string }

export type HygieneResult =
  | { ok: true; req: Request; route: EdgeRouteSpec; client: EdgeClient; form: EdgeRouteForm; via: RequestLink | null; inner: string }
  | { ok: false; res: Response };

export interface HygieneOptions {
  proc: EdgeProcessName;
  anchors: Pick<EdgeAnchorsView, "hosts" | "originOf" | "proxyCidrs">;
  events: EdgeEvents;
  /** tool class for the /mcp body limit: c2 while writing from outside is on, otherwise c1 (the default) */
  toolClass?: string;
  /** the link store (edge_link_resolve) */
  links: Pick<LinkResolver, "byHash">;
  /** the uniform "not found" of the process */
  refusals: LinkRefusals;
  /** the root forms of the table are served at all (a root-discovery client kind exists); absent — never */
  rootOpen?: () => boolean;
}

/** Host name from the Host header: no port, lower case; IPv6 without brackets. Empty or junk — null. */
export function hostName(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const h = raw.trim().toLowerCase();
  if (h.startsWith("[")) {
    const end = h.indexOf("]");
    return end > 1 ? h.slice(1, end) : null;
  }
  const name = h.split(":")[0]!;
  return /^[a-z0-9.-]{1,253}$/.test(name) ? name : null;
}

/** Client address: via proxy (socket in proxy_cidrs) — the last X-Forwarded-For address, else the socket. */
export function clientIp(peer: string | null | undefined, xff: string | null | undefined, proxyCidrs: EdgeAnchorsView["proxyCidrs"]): string | null {
  const p = peer ? parseIp(peer) : null;
  if (!p) return null;
  const sock = peer!.replace(/^::ffff:(?=\d+\.\d+\.\d+\.\d+$)/i, "");
  if (!xff || !proxyCidrs.some((c) => inCidr(p, c))) return sock;
  const last = xff.split(",").map((s) => s.trim()).filter(Boolean).pop();
  return last && parseIp(last) ? last.replace(/^::ffff:(?=\d+\.\d+\.\d+\.\d+$)/i, "") : sock;
}

/** Cookie by the route rule: strip_all — no header; a list of names — only those pairs. */
export function cookieFor(route: EdgeRouteSpec, raw: string | null): string | null {
  if (!raw || route.cookies === "strip_all") return null;
  const keep = raw.split(";").map((s) => s.trim()).filter((pair) => (route.cookies as readonly string[]).includes(pair.split("=")[0]!.trim()));
  return keep.length ? keep.join("; ") : null;
}

/** Body up to limit bytes: larger Content-Length — refused at once; no length — counted while read. */
export async function readLimited(req: Request, limit: number): Promise<Uint8Array | "too_large"> {
  const declared = req.headers.get("content-length");
  if (declared !== null && (!/^\d{1,15}$/.test(declared) || Number(declared) > limit)) return "too_large";
  if (!req.body) return new Uint8Array(0);
  const reader = req.body.getReader();
  const parts: Uint8Array[] = [];
  let n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.byteLength;
    if (n > limit) {
      await reader.cancel().catch(() => undefined);
      return "too_large";
    }
    parts.push(value);
  }
  const out = new Uint8Array(n);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.byteLength; }
  return out;
}

/** The answer while the link store does not answer: decided before any link is known, no product word. */
export const linkStoreDown = (): Response => new Response("Service Unavailable\n", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "retry-after": "30" } });

const tooLarge = () => new Response("Payload Too Large\n", { status: 413, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
const uriTooLong = () => new Response("URI Too Long\n", { status: 414, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
const forbiddenOrigin = () => new Response(JSON.stringify({ code: "forbidden", message: "Origin does not match the edge address" }),
  { status: 403, headers: { "content-type": "application/json", "cache-control": "no-store" } });

/** The registration route of edge-auth: a paused link does not serve it, and every refusal of it is the uniform answer. */
const isRegister = (proc: EdgeProcessName, inner: string): boolean => proc === "edge-auth" && inner === "/oauth/register";

/** Hygiene of one request. peer: socket address (HTTP server). */
export async function hygiene(raw: Request, peer: string | null, o: HygieneOptions): Promise<HygieneResult> {
  // 1. Cookie first: after this it exists in no form in the code
  const cookie = raw.headers.get("cookie");
  const headers = new Headers(raw.headers);
  headers.delete("cookie");
  const xff = headers.get("x-forwarded-for");
  headers.delete("x-forwarded-for");
  headers.delete("x-real-ip");

  // 2. client
  const ip = clientIp(peer, xff, o.anchors.proxyCidrs);
  const prefix = ipPrefix(ip);

  // 3. Host
  const host = hostName(headers.get("host"));
  if (!host || !o.anchors.hosts.has(host)) {
    o.events.emit("warn", "host_404", { ip_prefix: prefix });
    return { ok: false, res: build404(o.proc) };
  }

  // 4. link and process route
  const url = new URL(raw.url);
  const method = raw.method.toUpperCase();
  const refuse = (why: Parameters<LinkRefusals["notFound"]>[0]): HygieneResult => ({ ok: false, res: o.refusals.notFound(why) });
  const lp = parseLinkPath(url.pathname);
  let route: EdgeRouteSpec | null;
  let via: RequestLink | null = null;
  let form: EdgeRouteForm;
  let inner: string;
  if (lp) {
    if (!LINK_CODE.test(lp.segment)) return refuse("no_link");
    let link: EdgeLink | null;
    try {
      link = await o.links.byHash(linkCodeHash(lp.segment));
    } catch {
      o.events.emit("warn", o.proc === "edge-mcp" ? "mcp_refused" : "oauth_store_failed", o.proc === "edge-mcp" ? { error_code: "db_unavailable" } : { kind: "link" });
      return { ok: false, res: linkStoreDown() };
    }
    if (!link || LETTER_OF[link.kind] !== lp.letter) return refuse("unknown");
    if (link.state !== "active" && link.state !== "paused") return refuse("state");
    form = lp.form;
    inner = lp.inner;
    route = matchRoute(o.proc, method, inner, form);
    if (!route) return refuse("route");
    if (!linkServes(link, { browser: route.browser === true, register: isRegister(o.proc, inner) })) return refuse("state");
    if (!route.browser && !sourceAllowed(link, ip)) return refuse("source");
    via = { link, prefix: linkPrefix(lp.letter, lp.segment) };
  } else {
    form = "root";
    inner = url.pathname;
    route = o.rootOpen?.() ? matchRoute(o.proc, method, inner, "root") : null;
    if (!route) return refuse("no_link");
  }
  if (route.respond) return { ok: false, res: new Response(null, { status: route.respond.status, headers: { ...route.respond.headers, "cache-control": "no-store" } }) };
  // at the root nothing is established yet, and registration answers nothing but its lookup: a refusal of the request's
  // form there is the uniform "not found"
  const deny = (res: () => Response): HygieneResult =>
    (!via ? refuse("no_link") : isRegister(o.proc, inner) ? refuse("route") : { ok: false, res: res() });

  // 5. Origin
  const origin = headers.get("origin");
  if (origin && origin !== "null" && origin !== o.anchors.originOf(host)) return deny(forbiddenOrigin);

  // 6. body
  const kept = cookieFor(route, cookie);
  if (kept) headers.set("cookie", kept);
  let body: Uint8Array | null = null;
  // GET and HEAD never carry a body (GET of a form route shows the page): a body there is as on a bodiless route
  if (route.body === "none" || route.body === "query" || method === "GET" || method === "HEAD") {
    if ((headers.get("content-length") ?? "0") !== "0" || headers.has("transfer-encoding")) return deny(tooLarge);
    // the query string is counted without "?"; over the limit — 414, as at the shared proxy ($args, see the proxy pack
    // probes): else an /oauth/authorize exactly at the proxy limit would pass the proxy but be refused at the edge
    if (route.body === "query" && url.search.slice(1).length > bodyLimit(route, o.toolClass)) return deny(uriTooLong);
  } else if (route.body === "octet") {
    const declared = headers.get("content-length");
    if (declared !== null && (!/^\d{1,15}$/.test(declared) || Number(declared) > bodyLimit(route, o.toolClass))) return deny(tooLarge);
    const req = new Request(raw.url, { method, headers, signal: raw.signal, ...(raw.body ? { body: raw.body, duplex: "half" } : {}) } as RequestInit);
    return { ok: true, req, route, client: { ip, ipPrefix: prefix, host }, form, via, inner };
  } else {
    const got = await readLimited(raw, bodyLimit(route, o.toolClass));
    if (got === "too_large") return deny(tooLarge);
    body = got;
    headers.delete("transfer-encoding");
    headers.set("content-length", String(got.byteLength));
  }
  // the original request's signal goes on: a client that left early is seen by the handler (originals, limit slots)
  // at once, not by the watchdog
  const req = new Request(raw.url, { method, headers, signal: raw.signal, ...(body ? { body: body as BodyInit } : {}) });
  return { ok: true, req, route, client: { ip, ipPrefix: prefix, host }, form, via, inner };
}
