// Edge anchors at the probe. The probe needs from the anchors the edge hosts (hosts: issuer and resource) and
// the client memory-probe with a loopback redirect. The main rule, in both security modes: the service account
// password and code go only to the sign-in host of the checked anchors. The panel address (edge.probe_base_url) only
// selects this host: origin (scheme, name, port) not equal to the issuer of the auth-role host: no synthetic sign-in,
// the probe never goes there. Pinning the address by a signature (class anchored, second signature): advanced only.
// The MCP host is from the anchors too: either a separate MCP host name or the sign-in one.
//
// Signature and serial rollback checks are shared (lib/anchors.ts, loadInnerAnchors: two signatures, accepted serial in
// its state file). Here the same document is checked again without writing, to take the hosts and clients.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ANCHORS_KINDS, AnchorsError, anchorsSignatureFiles, parseStoredSerial, verifyAnchors, type AnchorsClient, type AnchorsHost } from "@memory/wire/common";
import { loadInnerAnchors, type InnerAnchorPaths } from "../lib/anchors.ts";

/** The probe client in the anchors: the synthetic sign-in acts as a desktop program, redirecting to 127.0.0.1. */
export const PROBE_CLIENT_ID = "memory-probe";
/** Redirect path to the loopback listener of the probe. */
export const PROBE_CALLBACK_PATH = "/callback";

export interface ProbeAnchors {
  serial: number;
  hosts: readonly AnchorsHost[];
  clients: readonly AnchorsClient[];
}

export type ProbeAnchorsLoad = { ok: true; anchors: ProbeAnchors; signers: number } | { ok: false; code: string };

export function loadProbeAnchors(p: InnerAnchorPaths): ProbeAnchorsLoad {
  const base = loadInnerAnchors(p);
  if (!base.ok) return base;
  try {
    const stored = existsSync(p.serialFile) ? parseStoredSerial(readFileSync(p.serialFile, "utf8")) : null;
    const sigs = anchorsSignatureFiles("edge", readdirSync(p.dir)).map((f) => readFileSync(join(p.dir, f), "utf8"));
    const v = verifyAnchors({ kind: "edge", document: readFileSync(join(p.dir, ANCHORS_KINDS.edge.file)), signatures: sigs,
                              trustedSigners: readFileSync(p.signersFile, "utf8"), stored });
    return { ok: true, signers: v.signers.length, anchors: { serial: v.anchors.serial, hosts: v.anchors.hosts, clients: v.anchors.clients } };
  } catch (e) {
    return { ok: false, code: e instanceof AnchorsError ? e.code : "anchors_unreadable" };
  }
}

/** The probe MCP host: where /mcp, resource metadata, the skill and links to originals go. */
export interface McpNode {
  /** https://name[:port], the resource origin */
  origin: string;
  host: string;
  port: number;
}

/**
 * The edge host the probe may visit and send the password to: all from the anchors, the panel address only picks it.
 * Sign-in host (origin, host, port, issuer): the auth-role host of the panel address; only it gets password, code.
 * MCP host (mcp, resource): the same host if it has role mcp, else the only host of the anchors with role mcp of
 * the same authorization server (a separate MCP host name: sign-in is one name, MCP another).
 */
export interface EdgeTarget {
  /** https://name[:port], the issuer of the sign-in host */
  origin: string;
  host: string;
  port: number;
  issuer: string;
  /** MCP resource (resource of the anchors of the MCP host) */
  resource: string;
  mcp: McpNode;
}

export type TargetReason = "base_url_empty" | "base_url_invalid" | "host_not_anchored" | "origin_mismatch" | "resource_mismatch"
  | "no_mcp_host" | "mcp_host_ambiguous";
export type TargetResult = { ok: true; target: EdgeTarget } | { ok: false; reason: TargetReason };

const originOf = (u: string): string | null => {
  try {
    return new URL(u).origin;
  } catch {
    return null;
  }
};

/** MCP resource of a host, as at the edge (resourceOf, edge-core): the anchors resource, else https://<host>/mcp. */
const resourceOfHost = (h: AnchorsHost): string => h.resource ?? `https://${h.host}/mcp`;

/** MCP host by an anchors row: a resource on https with the same name as the row; else null. */
function mcpNodeOf(h: AnchorsHost): { node: McpNode; resource: string } | null {
  const resource = resourceOfHost(h);
  let u: URL;
  try {
    u = new URL(resource);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || u.username || u.password || u.hostname.toLowerCase() !== h.host.toLowerCase()) return null;
  return { node: { origin: u.origin, host: u.hostname.toLowerCase(), port: Number(u.port || 443) }, resource };
}

/**
 * The rule: the probe address is https without login and password; its host is the auth-role host of the anchors, and
 * the address origin (scheme, name, port) equals that issuer origin. The MCP host is the same (it has role mcp) or
 * the only other host with role mcp of that issuer (no issuer on the row, or the same); none: no_mcp_host, several:
 * mcp_host_ambiguous. The probe goes to no other host with a token.
 */
export function anchoredTarget(a: Pick<ProbeAnchors, "hosts">, baseUrl: string): TargetResult {
  if (!baseUrl) return { ok: false, reason: "base_url_empty" };
  let u: URL;
  try {
    u = new URL(baseUrl);
  } catch {
    return { ok: false, reason: "base_url_invalid" };
  }
  if (u.protocol !== "https:" || u.username || u.password || !u.hostname) return { ok: false, reason: "base_url_invalid" };
  const host = u.hostname.toLowerCase();
  const h = a.hosts.find((x) => x.host.toLowerCase() === host && x.roles.includes("auth"));
  if (!h) return { ok: false, reason: "host_not_anchored" };
  const issuer = h.issuer ?? `https://${h.host}`;
  const origin = originOf(issuer);
  if (!origin || origin !== u.origin) return { ok: false, reason: "origin_mismatch" };
  let mcp: { node: McpNode; resource: string } | null;
  if (h.roles.includes("mcp")) {
    mcp = mcpNodeOf(h);
    if (!mcp) return { ok: false, reason: "resource_mismatch" };
  } else {
    const rows = a.hosts.filter((x) => x.roles.includes("mcp") && x.host.toLowerCase() !== host && (x.issuer === undefined || x.issuer === issuer));
    if (!rows.length) return { ok: false, reason: "no_mcp_host" };
    if (rows.length > 1) return { ok: false, reason: "mcp_host_ambiguous" };
    mcp = mcpNodeOf(rows[0]!);
    if (!mcp) return { ok: false, reason: "resource_mismatch" };
  }
  return { ok: true, target: { origin, host, port: Number(u.port || 443), issuer, resource: mcp.resource, mcp: mcp.node } };
}

/** Whether the target has a separate MCP host (the sign-in name and the MCP name differ). */
export const separateMcp = (t: Pick<EdgeTarget, "origin" | "mcp">): boolean => t.mcp.origin !== t.origin;

/** Another anchors host on the same external listener: name and MCP resource (null: the host has no role mcp). */
export interface AnchoredHost { host: string; resource: string | null }

/**
 * Anchors hosts other than the probe MCP host (anchored_hosts): resource as at the edge (resourceOf, edge-core). A
 * sign-in host without role mcp is included: on the external listener its /mcp is the edge build 404, not the gateway.
 */
export function otherHosts(a: Pick<ProbeAnchors, "hosts">, target: Pick<EdgeTarget, "mcp">): AnchoredHost[] {
  return a.hosts.filter((h) => h.host.toLowerCase() !== target.mcp.host)
    .map((h) => ({ host: h.host.toLowerCase(), resource: h.roles.includes("mcp") ? resourceOfHost(h) : null }));
}

/** The memory-probe client in the anchors is enabled and allows the redirect http://127.0.0.1:<any port>/callback. */
export function probeClientAllowed(a: Pick<ProbeAnchors, "clients">): boolean {
  const c = a.clients.find((x) => x.client_id === PROBE_CLIENT_ID);
  if (!c?.enabled) return false;
  return c.redirects.some((r) => r.scheme === "http" && r.host === "127.0.0.1" && r.port === "any"
    && (r.path === PROBE_CALLBACK_PATH || (r.path_regex !== undefined && new RegExp(r.path_regex).test(PROBE_CALLBACK_PATH))));
}
