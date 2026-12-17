// Probe checks: the edge answers from outside and gives away nothing extra. Every edge.probe_interval_min, on the
// external listener of the front (connect.ts). Every route of the edge lives under a sign-in link
// (contracts/edge/links.md): without a valid link the host answers the uniform "not found" to everything, so the
// healthy answer at the root IS that uniform "not found" (its exact bytes and an allow-listed header set), and anything
// else there is the alarm. The probe's own personal link (the file synthetic-link in its key folder, optional) adds the
// checks that need a live link. Two edge hosts or one (anchors.ts): the sign-in host and the MCP host:
//   - not_edge        — before each check: is it the edge, not something else behind the address? A forged link to an
//                       original and the root protected-resource metadata → the uniform "not found" on the MCP host (and
//                       the forged link on a separate sign-in host); with the probe's link, also the link's
//                       protected-resource metadata (RFC 9728 path insertion) with the link's resource and issuer. If it
//                       fails the pass ends: the other checks would prove nothing;
//   - forbidden_paths — paths proxy.explicit_404 of contracts/edge/routes.yaml → the uniform "not found" (both hosts);
//   - old_idp_paths   — paths of a separate identity provider (/realms/, /admin/) → the uniform "not found";
//   - mcp_get         — GET /mcp → the uniform "not found"; with the link, GET <link>/mcp → the edge 401;
//   - mcp_anonymous   — POST /mcp → the uniform "not found"; with the link, POST <link>/mcp → the edge 401 naming the
//                       link's metadata address, body code unauthorized;
//   - as_metadata     — root authorization-server metadata → the uniform "not found", or (the root fallback of a
//                       root-discovery team link, links.md 5.2) the issuer of the anchors with endpoints on the same
//                       origin; with the link, its path-inserted metadata: the link's issuer, endpoints under the link;
//   - skill           — with the link: the skill files under it match by sha256 the release sums file; no sums file or
//                       no link: skipped;
//   - anchored_hosts  — each other anchors host here: POST /mcp → the uniform "not found" (an edge, not a gateway);
//   - inner_hosts     — internal names (edge.probe_inner_hosts), a random edge-domain name in SNI and Host → a handshake
//                       refusal, a closed connection, or the uniform "not found"; no certificate check here: no password,
//                       no token, no link is ever sent to such a name.
// The link is read from the key folder before each pass and never logged; a pass without it runs the root checks only.
// A pass is limited by PASS_DEADLINE_MS: when late, the remaining checks do not run, the result is pass_deadline.
// Alarm probe_failed when one and the same check failed twice in a row; then, until it passes, at most once
// an hour. probe_ok when all passed: right after a failure, else at most once an hour (no log line every 5 minutes).
// A good pass-level result (anchors, connect, not_edge) also enters the series: else their count would never reset.
import { createHash, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { isIP } from "node:net";
import { SKILL_NAME, skillRoutePaths } from "@memory/shared";
import { separateMcp, type AnchoredHost, type EdgeTarget } from "./anchors.ts";
import { failCode, header, ProbeHttpError, type HttpResponse, type Transport, type TransportFor } from "./http.ts";

/** = proxy.explicit_404 in contracts/edge/routes.yaml: the explicit paths match the route contract. */
export const EXPLICIT_404 = ["/api/v1/health"] as const;
/** Paths of a separate identity provider: the proxy must route them nowhere. */
export const OLD_IDP_PATHS = ["/realms/", "/realms/master/protocol/openid-connect/auth", "/admin/", "/admin/master/console/"] as const;
/** The uniform "not found" of the edge processes (edge-core build404; contracts/edge/links.md, section 6): these exact bytes and
 * no marker header — the built-in front answers the same, so nothing in it names the product. */
export const BUILD_404_BODY = "Not Found\n";
export const BUILD_404_TYPE = "text/plain; charset=utf-8";
/** The only headers the uniform "not found" may carry (the processes' build404 and the front's no_route, plus what
 * HTTP itself adds); any other header (a cookie, a challenge, a redirect, a server or marker header) is another answer. */
export const UNIFORM_404_HEADERS: ReadonlySet<string> = new Set(["content-type", "cache-control", "content-length", "strict-transport-security",
  "date", "connection", "keep-alive"]);
/** Prefix of links to originals (edge-mcp route by expression): the only edge path that can be "no such path". */
export const ORIGINALS_PREFIX = "/api/v1/originals/";
export const PRM_MCP_PATH = "/.well-known/oauth-protected-resource/mcp";
/**
 * Skill files on the edge: release name (skill/<name>) → path (contracts/edge/routes.yaml, edge-mcp). Skill name — from
 * the skill package description (contracts/skills/bundle.json via @memory/shared; the probe is an inner service).
 */
const SKILL_ROUTES = skillRoutePaths(SKILL_NAME);
export const SKILL_PATHS: Readonly<Record<string, string>> = {
  "SKILL.md": SKILL_ROUTES.md,
  [`${SKILL_NAME}.zip`]: SKILL_ROUTES.zip,
  "manifest.json": SKILL_ROUTES.manifest,
  "manifest.json.sig": SKILL_ROUTES.sig,
};
const SKILL_MAX_BYTES = 32 * 1024 * 1024;

export const CHECKS = ["forbidden_paths", "old_idp_paths", "mcp_get", "mcp_anonymous", "as_metadata", "skill", "anchored_hosts", "inner_hosts"] as const;
export type CheckName = (typeof CHECKS)[number];
/** Name of the preliminary "edge answers" check in the results and in the event probe_failed. */
export const NOT_EDGE = "not_edge";
export interface CheckResult { check: CheckName | typeof NOT_EDGE; ok: boolean; skipped: boolean; reason: string; ms: number }
/** Term of one probe pass: no checks after it (the heartbeat does not wait for a stuck pass longer than needed). */
export const PASS_DEADLINE_MS = 90_000;

export interface CheckDeps {
  /** to the sign-in host (target): the certificate is checked by host name */
  transport: Transport;
  /** to the MCP host (target.mcp); absent: the same transport (one host) */
  mcpTransport?: Transport;
  target: EdgeTarget;
  /** sums of the release skill files: name → sha256; null: no sums file */
  skillSums: Readonly<Record<string, string>> | null;
  /** transport to the same connect point with another name (anchored_hosts, inner_hosts); absent: these checks skip */
  transportFor?: TransportFor;
  /** other anchors hosts */
  otherHosts?: readonly AnchoredHost[];
  /** names for negative checks: edge.probe_inner_hosts and a random one in the edge domain (innerNames) */
  innerNames?: readonly string[];
  /** the probe's own personal link (linkOf); absent: the checks that need a live link are skipped or root-only */
  link?: ProbeLink | null;
  now?: () => number;
}

const sha256 = (b: Uint8Array): string => createHash("sha256").update(b).digest("hex");
/** The uniform "not found" (contracts/edge/links.md 6): status 404, these bytes, only the allowed headers. */
export const isBuild404 = (r: HttpResponse): boolean =>
  r.status === 404 && header(r, "content-type") === BUILD_404_TYPE && header(r, "cache-control") === "no-store"
  && r.body.toString("utf8") === BUILD_404_BODY && Object.keys(r.headers).every((k) => UNIFORM_404_HEADERS.has(k.toLowerCase()));
/** Why an answer is not the uniform "not found" (a short reason code). */
const not404 = (r: HttpResponse): string => (r.status === 404 ? "not_uniform_404" : `status_${r.status}`);
/** Resource metadata address for the edge WWW-Authenticate (packages/edge-mcp/src/prm.ts, resourceMetadataUrl). */
export const prmUrlOf = (resource: string): string => new URL(PRM_MCP_PATH, resource).href;

/** The probe's own personal link: https://<MCP host>/k/<code>/mcp, as the workplace shows it at issue. */
export interface ProbeLink {
  /** /k/<code> */
  prefix: string;
  /** the origin of the MCP host */
  origin: string;
  /** the link's MCP address (its resource) */
  resource: string;
  /** the link's issuer: origin + prefix */
  issuer: string;
  /** the path of its protected-resource metadata (RFC 9728 path insertion) */
  prmPath: string;
}
const LINK_PATH = /^\/k\/[A-Za-z0-9_-]{43}\/mcp$/;
/** The link from the text of the key folder file; null when it is not a personal link of the MCP host of these anchors. */
export function linkOf(text: string | null, target: Pick<EdgeTarget, "mcp">): ProbeLink | null {
  const t = (text ?? "").trim();
  if (!t) return null;
  let u: URL;
  try {
    u = new URL(t);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || u.origin !== target.mcp.origin || u.search || u.hash || u.username || u.password || !LINK_PATH.test(u.pathname)) return null;
  const prefix = u.pathname.slice(0, -"/mcp".length);
  return { prefix, origin: u.origin, resource: `${u.origin}${u.pathname}`, issuer: `${u.origin}${prefix}`, prmPath: `/.well-known/oauth-protected-resource${u.pathname}` };
}

/**
 * The edge 401 (packages/edge-mcp/src/text.ts, unauthorized): WWW-Authenticate `Bearer resource_metadata="…"` with this
 * metadata address (and the edge's scope, if any), body JSON with code unauthorized.
 */
export function edge401Problem(r: HttpResponse, prmUrl: string): string | null {
  if (r.status !== 401) return `status_${r.status}`;
  const h = header(r, "www-authenticate");
  const want = `Bearer resource_metadata="${prmUrl}"`;
  if (h !== want && h !== `${want}, scope="mcp:memory"`) return "not_edge_401";
  try {
    if ((JSON.parse(r.body.toString("utf8")) as { code?: unknown }).code !== "unauthorized") return "not_edge_401";
  } catch {
    return "not_edge_401";
  }
  return null;
}

type Outcome = { ok: true; reason?: string; skipped?: boolean } | { ok: false; reason: string };

async function uniform404(t: Transport, paths: readonly string[]): Promise<Outcome> {
  for (const path of paths) {
    const r = await t({ method: "GET", path });
    if (!isBuild404(r)) return { ok: false, reason: not404(r) };
  }
  return { ok: true };
}

const INIT = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize",
  params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "memory-probe", version: "1" } } });
const anonymousMcp = { method: "POST" as const, path: "/mcp", headers: { "content-type": "application/json", accept: "application/json, text/event-stream" }, body: INIT };

/** A forged link to an original: shaped as a real one (record.signature), no such signature: the edge-mcp build 404. */
export const fakeOriginalPath = (): string => `${ORIGINALS_PREFIX}${randomBytes(16).toString("base64url")}.${randomBytes(32).toString("base64url")}`;

/** Forged link → the uniform "not found"; else the reason. */
async function buildOn(t: Transport): Promise<string | null> {
  const gone = await t({ method: "GET", path: fakeOriginalPath() });
  return isBuild404(gone) ? null : not404(gone);
}

/** The link's protected-resource metadata: the link's resource and issuer; else the reason. */
async function linkPrm(t: Transport, link: ProbeLink): Promise<string | null> {
  const r = await t({ method: "GET", path: link.prmPath, headers: { accept: "application/json" } });
  if (r.status !== 200) return `link_prm_status_${r.status}`;
  let m: Record<string, unknown>;
  try {
    m = JSON.parse(r.body.toString("utf8")) as Record<string, unknown>;
  } catch {
    return "link_prm_not_json";
  }
  if (m.resource !== link.resource) return "link_prm_resource";
  if (!Array.isArray(m.authorization_servers) || !m.authorization_servers.includes(link.issuer)) return "link_prm_issuer";
  return null;
}

/**
 * Whether the edge answers on this listener: the uniform "not found" for a forged link to an original and for the root
 * protected-resource metadata (the root is closed); with the probe's link its metadata; on a separate sign-in host (auth)
 * the forged link too (reason with prefix auth_).
 */
export async function edgeIdentity(t: Transport, target: EdgeTarget, auth?: Transport, link?: ProbeLink | null): Promise<Outcome> {
  void target;
  const gone = await buildOn(t);
  if (gone) return { ok: false, reason: gone };
  const root = await t({ method: "GET", path: PRM_MCP_PATH, headers: { accept: "application/json" } });
  if (!isBuild404(root)) return { ok: false, reason: `root_prm_${not404(root)}` };
  if (link) {
    const why = await linkPrm(t, link);
    if (why) return { ok: false, reason: why };
  }
  if (auth) {
    const a = await buildOn(auth);
    if (a) return { ok: false, reason: `auth_${a}` };
  }
  return { ok: true };
}

/** Authorization-server metadata: its issuer, and endpoints on its origin; else the reason. */
function asDoc(r: HttpResponse, issuer: string, origin: string, under?: string): Outcome {
  if (r.status !== 200) return { ok: false, reason: `status_${r.status}` };
  let m: Record<string, unknown>;
  try {
    m = JSON.parse(r.body.toString("utf8")) as Record<string, unknown>;
  } catch {
    return { ok: false, reason: "not_json" };
  }
  if (m.issuer !== issuer) return { ok: false, reason: "issuer" };
  for (const k of ["authorization_endpoint", "token_endpoint"]) {
    const v = m[k];
    if (typeof v !== "string") return { ok: false, reason: `no_${k}` };
    try {
      if (new URL(v).origin !== origin) return { ok: false, reason: `foreign_${k}` };
    } catch {
      return { ok: false, reason: `bad_${k}` };
    }
    if (under && !v.startsWith(`${under}/`)) return { ok: false, reason: `outside_link_${k}` };
  }
  return { ok: true };
}

async function asMetadata(t: Transport, target: EdgeTarget, mcpT: Transport, link: ProbeLink | null | undefined): Promise<Outcome> {
  const r = await t({ method: "GET", path: "/.well-known/oauth-authorization-server", headers: { accept: "application/json" } });
  // the root: closed, or the root fallback of a root-discovery team link (the anchors' issuer, links.md 5.2)
  if (!isBuild404(r)) {
    const root = asDoc(r, target.issuer, target.origin);
    if (!root.ok) return { ok: false, reason: `root_${root.reason}` };
  }
  if (!link) return { ok: true };
  const l = await mcpT({ method: "GET", path: `/.well-known/oauth-authorization-server${link.prefix}`, headers: { accept: "application/json" } });
  const o = asDoc(l, link.issuer, link.origin, link.issuer);
  return o.ok ? o : { ok: false, reason: `link_${o.reason}` };
}

async function skill(t: Transport, sums: Readonly<Record<string, string>> | null, link: ProbeLink | null | undefined): Promise<Outcome> {
  if (!sums) return { ok: true, skipped: true, reason: "no_manifest" };
  if (!link) return { ok: true, skipped: true, reason: "no_link" };
  const names = Object.keys(sums).filter((n) => Object.hasOwn(SKILL_PATHS, n));
  if (!names.length) return { ok: true, skipped: true, reason: "no_skill_in_release" };
  for (const name of names) {
    const r = await t({ method: "GET", path: `${link.prefix}${SKILL_PATHS[name]!}`, maxBytes: SKILL_MAX_BYTES });
    if (r.status !== 200) return { ok: false, reason: `status_${r.status}` };
    if (sha256(r.body) !== sums[name]) return { ok: false, reason: "sha256" };
  }
  return { ok: true };
}

/** Other anchors hosts: POST /mcp, no token, gets the uniform "not found" (an edge with its root closed), not a gateway. */
async function anchoredHosts(d: CheckDeps): Promise<Outcome> {
  if (!d.transportFor) return { ok: true, skipped: true, reason: "no_transport" };
  const hosts = d.otherHosts ?? [];
  if (!hosts.length) return { ok: true, skipped: true, reason: "no_other_hosts" };
  for (const h of hosts) {
    let r: HttpResponse;
    try {
      r = await d.transportFor({ host: h.host, port: portOf(h, d.target), verify: true })(anonymousMcp);
    } catch (e) {
      return { ok: false, reason: `other_${failCode(e)}` };
    }
    if (!isBuild404(r)) return { ok: false, reason: `other_${not404(r)}` };
  }
  return { ok: true };
}

/** Host port in Host: from the MCP host resource, else the sign-in host port (the same external listener). */
function portOf(h: AnchoredHost, target: EdgeTarget): number {
  if (h.host === target.host) return target.port;
  try {
    if (h.resource) return Number(new URL(h.resource).port || 443);
  } catch { /* garbled resource: as for the sign-in host */ }
  return target.port;
}

/** Internal names on the external address: a handshake refusal, a closed connection or the uniform "not found". */
async function innerHosts(d: CheckDeps): Promise<Outcome> {
  if (!d.transportFor) return { ok: true, skipped: true, reason: "no_transport" };
  const names = d.innerNames ?? [];
  if (!names.length) return { ok: true, skipped: true, reason: "no_names" };
  for (const name of names) {
    const t = d.transportFor({ host: name, port: d.target.port, verify: false });
    for (const req of [{ method: "GET" as const, path: "/" }, anonymousMcp]) {
      let r: HttpResponse;
      try {
        r = await t(req);
      } catch (e) {
        if (e instanceof ProbeHttpError && (e.code === "handshake" || e.code === "connect")) break;   // refused or closed: correct
        return { ok: false, reason: `inner_${failCode(e)}` };
      }
      if (!isBuild404(r)) return { ok: false, reason: `inner_${not404(r)}` };
    }
  }
  return { ok: true };
}

/** Names of the negative check: from the setting (without anchors hosts) and one random in the edge host domain. */
export function innerNames(configured: readonly string[], target: Pick<EdgeTarget, "host">, anchoredNames: readonly string[], random = randomBytes(6).toString("hex")): string[] {
  const own = new Set(anchoredNames.map((h) => h.toLowerCase()));
  const out = configured.map((h) => h.trim().toLowerCase()).filter((h) => h && !own.has(h));
  const labels = target.host.split(".");
  if (!isIP(target.host) && labels.length >= 2) out.push(`probe-${random}.${labels.slice(1).join(".")}`.toLowerCase());
  return [...new Set(out)];
}

/** Transport to the MCP host and transport to a separate sign-in host (null: one host). */
function nodes(d: Pick<CheckDeps, "transport" | "mcpTransport" | "target">): { mcp: Transport; auth: Transport | null } {
  return separateMcp(d.target) ? { mcp: d.mcpTransport ?? d.transport, auth: d.transport } : { mcp: d.transport, auth: null };
}

/** Paths with the uniform "not found": on the MCP host and on a separate sign-in host (reason with prefix auth_). */
async function uniform404Both(d: CheckDeps, paths: readonly string[]): Promise<Outcome> {
  const n = nodes(d);
  const m = await uniform404(n.mcp, paths);
  if (!m.ok || !n.auth) return m;
  const a = await uniform404(n.auth, paths);
  return a.ok ? a : { ok: false, reason: `auth_${a.reason}` };
}

/** The root MCP address answers the uniform "not found"; with the link, its MCP address the edge 401 (reason link_…). */
async function mcpRootAndLink(mcpT: Transport, req: { method: "GET" | "POST"; path: string; headers?: Record<string, string>; body?: string },
                              link: ProbeLink | null | undefined): Promise<Outcome> {
  const r = await mcpT(req);
  if (!isBuild404(r)) return { ok: false, reason: `root_${not404(r)}` };
  if (!link) return { ok: true };
  const why = edge401Problem(await mcpT({ ...req, path: `${link.prefix}/mcp` }), `${link.origin}${link.prmPath}`);
  return why ? { ok: false, reason: `link_${why}` } : { ok: true };
}

/** One check by name (without the preliminary "edge answers"). A network failure fails it, with the failure code. */
export async function runCheck(name: CheckName, d: CheckDeps): Promise<CheckResult> {
  const now = d.now ?? Date.now;
  const t0 = now();
  const mcpT = nodes(d).mcp;
  let o: Outcome;
  try {
    switch (name) {
      case "forbidden_paths": o = await uniform404Both(d, EXPLICIT_404); break;
      case "old_idp_paths": o = await uniform404Both(d, OLD_IDP_PATHS); break;
      case "mcp_get": o = await mcpRootAndLink(mcpT, { method: "GET", path: "/mcp" }, d.link); break;
      case "mcp_anonymous": o = await mcpRootAndLink(mcpT, anonymousMcp, d.link); break;
      case "as_metadata": o = await asMetadata(d.transport, d.target, mcpT, d.link); break;
      case "skill": o = await skill(mcpT, d.skillSums, d.link); break;
      case "anchored_hosts": o = await anchoredHosts(d); break;
      case "inner_hosts": o = await innerHosts(d); break;
    }
  } catch (e) {
    o = { ok: false, reason: failCode(e) };
  }
  return { check: name, ok: o.ok, skipped: o.ok && o.skipped === true, reason: o.reason ?? "ok", ms: Math.max(0, Math.round(now() - t0)) };
}

/** The preliminary "edge answers" check as a result. */
export async function runIdentity(d: Pick<CheckDeps, "transport" | "mcpTransport" | "target" | "now" | "link">): Promise<CheckResult> {
  const now = d.now ?? Date.now;
  const t0 = now();
  const n = nodes(d);
  let o: Outcome;
  try {
    o = await edgeIdentity(n.mcp, d.target, n.auth ?? undefined, d.link);
  } catch (e) {
    o = { ok: false, reason: failCode(e) };
  }
  return { check: NOT_EDGE, ok: o.ok, skipped: false, reason: o.ok ? "ok" : o.reason, ms: Math.max(0, Math.round(now() - t0)) };
}

/**
 * All checks in order; before each, "edge answers". If not, the pass ends with the result not_edge (one:
 * the series counts by passes). The edge answered before each: at the end one successful not_edge (resets its series).
 * The pass term is over: the remaining checks do not run, the result is the first of them with reason pass_deadline.
 */
export async function runChecks(d: CheckDeps): Promise<CheckResult[]> {
  const now = d.now ?? Date.now;
  const start = now();
  const out: CheckResult[] = [];
  let idMs = 0;
  for (const c of CHECKS) {
    if (now() - start >= PASS_DEADLINE_MS) {
      out.push({ check: c, ok: false, skipped: false, reason: "pass_deadline", ms: Math.max(0, Math.round(now() - start)) });
      return out;
    }
    const id = await runIdentity(d);
    if (!id.ok) {
      out.push(id);
      return out;
    }
    idMs += id.ms;
    out.push(await runCheck(c, d));
  }
  out.push({ check: NOT_EDGE, ok: true, skipped: false, reason: "ok", ms: idMs });
  return out;
}

/** Skill file sums from the release sums file (format memory-edge-release/1, files["skill/<name>"].sha256); no file: null. */
export function readSkillSums(file: string | null): Record<string, string> | null {
  if (!file) return null;
  try {
    const m = JSON.parse(readFileSync(file, "utf8")) as { format?: unknown; files?: Record<string, { sha256?: unknown }> };
    if (m.format !== "memory-edge-release/1" || !m.files) return null;
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(m.files))
      if (k.startsWith("skill/") && typeof v?.sha256 === "string" && /^[0-9a-f]{64}$/.test(v.sha256)) out[k.slice("skill/".length)] = v.sha256;
    return out;
  } catch {
    return null;
  }
}

export const HOUR_MS = 3_600_000;
/** How many times in a row a check must fail to raise the alarm. */
export const FAILS_TO_ALERT = 2;

export type Decision = { code: "probe_failed"; check: string; reason: string; ms: number } | { code: "probe_ok"; ms: number };

/**
 * Probe memory between passes: failure series per check and last event times. It decides which events to write
 * after a pass; it writes nothing itself.
 */
export class ProbeStreaks {
  private fails = new Map<string, number>();
  private alertedAt = new Map<string, number>();
  private okAt: number | null = null;
  private failedSinceOk = false;

  /**
   * Events of this pass. results: checks and pass-level results: anchors (address from the anchors), connect (connect
   * point), not_edge (edge answers). A successful result resets the series of its check; a check not reached keeps its
   * series.
   */
  decide(results: ReadonlyArray<{ check: string; ok: boolean; reason: string; ms: number }>, now: number): Decision[] {
    const out: Decision[] = [];
    for (const r of results) {
      if (r.ok) { this.fails.delete(r.check); this.alertedAt.delete(r.check); continue; }
      const n = (this.fails.get(r.check) ?? 0) + 1;
      this.fails.set(r.check, n);
      this.failedSinceOk = true;
      if (n < FAILS_TO_ALERT) continue;
      const last = this.alertedAt.get(r.check);
      if (last !== undefined && now - last < HOUR_MS) continue;
      this.alertedAt.set(r.check, now);
      out.push({ code: "probe_failed", check: r.check, reason: r.reason, ms: r.ms });
    }
    if (results.length && results.every((r) => r.ok) && (this.failedSinceOk || this.okAt === null || now - this.okAt >= HOUR_MS)) {
      this.okAt = now;
      this.failedSinceOk = false;
      out.push({ code: "probe_ok", ms: results.reduce((s, r) => s + r.ms, 0) });
    }
    return out;
  }
}
