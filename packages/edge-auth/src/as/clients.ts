// What the authorization server takes from the anchors: hosts with the auth role and their issuer, MCP resources
// (rows with the mcp role), clients. A client is disabled in the anchors (enabled: false), in the edge setting
// disabled_clients or by an edge_client_blocks row (the store checks it: the row arrives before the setting).
import type { EdgeMfaMode } from "@memory/edge-core";
import { passwordSourceOf, type AnchorsClient, type AnchorsClientKind, type EdgeAnchors, type PasswordSource } from "@memory/wire/common";

export interface AuthSite {
  /** Issuer of a sign-in host (https://name[:port] without a path); not a sign-in host — null. */
  issuerOf(host: string): string | null;
  /** Default resource of a sign-in host: its own resource if the row has the mcp role, otherwise the first edge resource. */
  defaultResource(host: string): string | null;
  /** The resource is served by the edge (string comparison as in the anchors, RFC 8707). */
  servesResource(resource: string): boolean;
  /** The MCP resources of the anchors (https://<host>/mcp), in anchor order. */
  resources(): string[];
  /** The client from the anchors, enabled there; otherwise null. Disabling by setting is separate (clientAllowed). */
  client(clientId: string): AnchorsClient | null;
  /** client_id of the clients enabled in the anchors, in anchor order (the <sign-in>/account page takes the first not disabled). */
  clientIds(): string[];
  /** lower bound of the second-factor mode from the anchors; field absent or value outside the enum — required */
  mfaModeMin: EdgeMfaMode;
  /** where the password of the sign-in page is checked (the verified anchors); field absent — directory */
  passwordSource: PasswordSource;
}

const key = (h: string) => h.toLowerCase();
const resourceOfRow = (h: { host: string; resource?: string }) => h.resource ?? `https://${h.host}/mcp`;

const MFA_MODES: readonly EdgeMfaMode[] = ["off", "optional", "required"];

export function authSite(a: Pick<EdgeAnchors, "hosts" | "clients"> & Partial<Pick<EdgeAnchors, "mfa_mode_min" | "password_source">>): AuthSite {
  const auth = new Map(a.hosts.filter((h) => h.roles.includes("auth")).map((h) => [key(h.host), h]));
  const mcpRows = a.hosts.filter((h) => h.roles.includes("mcp"));
  const resources = new Set(mcpRows.map(resourceOfRow));
  const clients = new Map(a.clients.map((c) => [c.client_id, c]));
  return {
    issuerOf: (host) => {
      const h = auth.get(key(host));
      return h ? h.issuer ?? `https://${h.host}` : null;
    },
    defaultResource: (host) => {
      const h = auth.get(key(host));
      if (!h) return null;
      if (h.roles.includes("mcp")) return resourceOfRow(h);
      return mcpRows[0] ? resourceOfRow(mcpRows[0]) : null;
    },
    servesResource: (r) => resources.has(r),
    resources: () => [...resources],
    client: (id) => {
      const c = clients.get(id);
      return c && c.enabled === true ? c : null;
    },
    clientIds: () => a.clients.filter((c) => c.enabled === true).map((c) => c.client_id),
    mfaModeMin: (MFA_MODES as readonly unknown[]).includes(a.mfa_mode_min) ? a.mfa_mode_min! : "required",
    passwordSource: passwordSourceOf(a),
  };
}

/** Client kind of a connection: from the anchors, local_other by default. */
export const clientKind = (c: Pick<AnchorsClient, "kind">): AnchorsClientKind => c.kind ?? "local_other";
