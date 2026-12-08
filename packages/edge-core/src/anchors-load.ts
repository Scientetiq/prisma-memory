// Anchors at the start of an edge process: loadEdgeAnchors (verifyAnchors() from @memory/wire/common, at least two
// signatures, serial not below the one saved in /var/lib/memory-edge/anchors.serial) and what the process needs of it:
// hosts of its role, issuer, MCP resource, proxy networks, setting bounds, the skill signing key. Without valid anchors
// the process does not start (code 78): no hosts to check Host against, no PRM to serve.
import type { EdgeAnchors, EdgeBounds } from "@memory/wire/common";
import { edgeAnchorsPaths, type AnchorsPaths } from "./anchors.ts";
import { startupGuard } from "./guard.ts";
import { parseCidr, type Cidr } from "./ip.ts";
import { logEvent, type LogSink } from "./log.ts";

/** Role in the anchors (hosts[].roles): edge-mcp — mcp, edge-auth — auth. */
export type EdgeHostRole = "mcp" | "auth";

/** What the process needs from anchors, parsed. */
export interface EdgeAnchorsView {
  serial: number;
  role: EdgeHostRole;
  /** Host names of its role, lower case: a Host not in the list — a build 404. */
  hosts: ReadonlySet<string>;
  /** Origin (https://host[:port]) of its role's resource or issuer, for the Origin check. */
  originOf(host: string): string | null;
  /** MCP resource of the host (hosts[].resource), else https://<host>/mcp. */
  resourceOf(host: string): string;
  /** Login issuer for PRM: the host with the auth role (one name — the same host). */
  issuer(): string | null;
  proxyCidrs: readonly Cidr[];
  bounds: EdgeBounds;
  skillSigningPub: string | null;
  /** The program is in the anchors and enabled (enabled: true); absent or disabled — false (the /mcp gate). */
  clientEnabled(clientId: string): boolean;
  /** Client kinds with an enabled client that discovers the authorization server only at the host root (discovery: root). */
  rootKinds: ReadonlySet<string>;
}

const hostKey = (h: string) => h.toLowerCase();

/** Anchors view for the process role. The schema check is done (verifyAnchors); this only selects. */
export function anchorsView(a: EdgeAnchors, role: EdgeHostRole): EdgeAnchorsView {
  const mine = a.hosts.filter((h) => h.roles.includes(role));
  const byHost = new Map(mine.map((h) => [hostKey(h.host), h]));
  const auth = a.hosts.find((h) => h.roles.includes("auth"));
  const enabledClients = new Set(a.clients.filter((c) => c.enabled === true).map((c) => c.client_id));
  const originFromUrl = (u: string | undefined): string | null => {
    if (!u) return null;
    try {
      return new URL(u).origin;
    } catch {
      return null;
    }
  };
  return {
    serial: a.serial,
    role,
    hosts: new Set(byHost.keys()),
    originOf: (host) => {
      const h = byHost.get(hostKey(host));
      if (!h) return null;
      return originFromUrl(role === "mcp" ? h.resource : h.issuer) ?? `https://${h.host}`;
    },
    resourceOf: (host) => byHost.get(hostKey(host))?.resource ?? `https://${byHost.get(hostKey(host))?.host ?? host}/mcp`,
    issuer: () => auth?.issuer ?? (auth ? `https://${auth.host}` : null),
    proxyCidrs: a.proxy_cidrs.map(parseCidr).filter((c): c is Cidr => c !== null),
    bounds: a.edge_bounds as EdgeBounds,
    skillSigningPub: a.skill_signing_pub ?? null,
    clientEnabled: (id) => enabledClients.has(id),
    rootKinds: new Set(a.clients.filter((c) => c.enabled === true && c.discovery === "root").map((c) => c.kind ?? "local_other")),
  };
}

export interface ProcessAnchorsDeps {
  paths?: AnchorsPaths;
  /** Anchors folder from edge.json (anchors_dir): overrides MEMORY_ANCHORS_DIR of a test setup. */
  anchorsDir?: string;
  log?: LogSink;
}

/** rootSha256 — fingerprint of the trust root the anchors were accepted by (rootFingerprint): the edge reports it to edge_meta. */
export type ProcessAnchors = { ok: true; anchors: EdgeAnchors; view: EdgeAnchorsView; rootSha256: string } | { ok: false; code: string };

/**
 * Process anchors: the check (log anchors_accepted or a refusal code, startupGuard) and its role's view. A refusal
 * is also the event edge_anchors_rejected (level page; anchors_rejected alerts the internal services): it wakes the on-call.
 */
export function loadProcessAnchors(proc: string, role: EdgeHostRole, deps: ProcessAnchorsDeps = {}): ProcessAnchors {
  const paths = deps.paths ?? (deps.anchorsDir ? { ...edgeAnchorsPaths(), anchorsDir: deps.anchorsDir } : edgeAnchorsPaths());
  const r = startupGuard(proc, { paths, log: deps.log });
  if (!r.ok) {
    logEvent(proc, "error", "edge_anchors_rejected", { process: proc, problem: r.code }, deps.log);
    return r;
  }
  const view = anchorsView(r.verified.anchors, role);
  if (!view.hosts.size) {
    // the anchors are valid, but no host has this role: nothing to serve
    logEvent(proc, "error", "edge_anchors_rejected", { process: proc, problem: "no_host_for_role" }, deps.log);
    return { ok: false, code: "anchors_format" };
  }
  return { ok: true, anchors: r.verified.anchors, view, rootSha256: r.verified.rootSha256 };
}
