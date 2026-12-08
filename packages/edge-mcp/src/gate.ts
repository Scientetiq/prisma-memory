// The /mcp token gate, in order:
//   1. no "Authorization: Bearer": 401 (auth_401 missing);
//   2. the mem_ prefix (an inside memory key): 401 BEFORE any database access (prefix_mem);
//   3. not edge_at_ + 43 base64url characters: 401 (malformed);
//   4. edge_call_gate_link(sha256(token)), one query, no cache: no connection, revoked or the person inactive, expired,
//      idle: 401 (unknown, revoked, expired, idle). The database did not answer: 503 and a retry hint (not the token's fault);
//      the connection's resource is not the request host's by the anchors (a token for another MCP, RFC 8707): 401 (resource);
//      outside access off, directory data stale, the client program disabled, the account paused after unusual volume
//      from outside (reason paused → account_paused): NOT 401 (a new login would fix nothing):
//      the caller passes with a policy refusal, initialize and tools/list answer, tools refuse as text. The program is
//      disabled by the setting edge.disabled_clients (the gate answer) and by the anchors: a connection program not among
//      those enabled in the anchors gets the same refusal client_disabled;
//      ok: a use mark by edge_note_use (at most once a minute, by the function itself; the answer does not wait for it);
//   5–7 at a tool call (callState and limits in mcp.ts): off or a wrong schema: edge_off as text; a copy
//      older than θ: edge_stale as text (also over a policy refusal: a stale copy cannot know the inside now); policy refusal:
//      its code as text; the concurrency limit: rate_limited as text.
//   the sign-in link (contracts/edge/links.md 7): a connection made through another link (or through none) than the link of
//   the path, or a team link's connection of another client kind: the uniform "not found", as for a path never heard of
//   (a token of link A under link B's prefix proves nothing about B);
// 401 only for token problems; WWW-Authenticate carries the resource metadata address (RFC 9728) and scope="mcp:memory".
import { clampTheta, type EdgeClient, type RequestLink } from "@memory/edge-core";
import type { Caller, EdgeMcpContext } from "./context.ts";
import { requestBase, requestResource, resourceMetadataUrl } from "./base.ts";
import { unauthorized, unavailable } from "./text.ts";
import { sha256 } from "./util.ts";

export const TOKEN_RE = /^edge_at_[A-Za-z0-9_-]{43}$/;
export type Auth401Class = "missing" | "prefix_mem" | "malformed" | "unknown" | "expired" | "revoked" | "idle" | "resource";
/**
 * Gate reasons where the token is sound but no data is given: a refusal as text at a tool call. paused — the person's
 * external access is paused after unusual volume from outside (contracts/edge/calls.md 13.2, the people export): every tool,
 * reads included, answers account_paused.
 */
export type PolicyRefusal = "external_access_off" | "ad_stale" | "client_disabled" | "account_paused";
const POLICY: ReadonlyMap<string, PolicyRefusal> = new Map<string, PolicyRefusal>([
  ["external_access_off", "external_access_off"], ["ad_stale", "ad_stale"], ["client_disabled", "client_disabled"], ["paused", "account_paused"],
]);
const TOKEN_401: ReadonlySet<string> = new Set<Auth401Class>(["unknown", "expired", "revoked", "idle"]);

/** The caller after the gate: with a policy refusal, its code (a tool call then gets a refusal as text). */
export interface GateCaller extends Caller { refusal?: PolicyRefusal }

type GateRow = {
  reason: string; connection_id: string | null; person_id: string | null; client_id: string | null; client_kind: string | null; resource: string | null;
  mfa_level: string | null; link_id: string | null; created_at: Date | null; expires_at: Date | null; enabled: boolean; age_ms: string | number | null; theta_sec: number; schema_ok: boolean;
};

export type GateResult = { ok: true; caller: GateCaller } | { ok: false; res: Response };

/** The token from the Authorization header: the Bearer scheme (any case) and one value; otherwise null. */
export function bearerToken(header: string | null): string | null {
  const m = header ? /^Bearer +(\S+)$/i.exec(header.trim()) : null;
  return m ? m[1]! : null;
}

export async function gate(ctx: EdgeMcpContext, req: Request, client: EdgeClient, via: RequestLink): Promise<GateResult> {
  const deny = (cls: Auth401Class): GateResult => {
    ctx.events.emit("warn", "auth_401", { class: cls, ip_prefix: client.ipPrefix });
    return { ok: false, res: unauthorized(resourceMetadataUrl(ctx.view, { host: client.host, prefix: via.prefix })) };
  };
  const token = bearerToken(req.headers.get("authorization"));
  if (!token) return deny("missing");
  if (token.startsWith("mem_")) return deny("prefix_mem");
  if (!TOKEN_RE.test(token)) return deny("malformed");
  let row: GateRow | undefined;
  try {
    row = (await ctx.db.query<GateRow>(
      "SELECT reason, connection_id, person_id, client_id, client_kind, resource, mfa_level, link_id, created_at, expires_at, enabled, age_ms, theta_sec, schema_ok FROM edge_call_gate_link($1)",
      [sha256(token)])).rows[0];
  } catch {
    ctx.events.emit("warn", "mcp_refused", { error_code: "db_unavailable" });
    return { ok: false, res: unavailable() };
  }
  // a connection of another link (or of none): not found, whatever its state; a team link: only its client kind
  if (row?.connection_id && row.link_id !== via.link.id) return { ok: false, res: ctx.refusals.notFound("token_link") };
  if (row?.connection_id && via.link.kind === "team" && row.client_kind !== via.link.clientKind) return { ok: false, res: ctx.refusals.notFound("client") };
  if (row?.connection_id && row.person_id && via.link.kind === "personal" && row.person_id !== via.link.personId) return { ok: false, res: ctx.refusals.notFound("token_link") };
  const reason = row?.reason ?? "unknown";
  if (!row || !row.connection_id || !row.person_id || (reason !== "ok" && !POLICY.has(reason))) {
    return deny(TOKEN_401.has(reason) ? (reason as Auth401Class) : "unknown");
  }
  // the token was issued for another host's resource (a separate MCP host name and the sign-in one are different resources): none for this host
  if (row.resource !== requestResource(ctx.view, client)) return deny("resource");
  // the connection's program is disabled in the anchors (enabled: false) or absent there: a policy refusal, as by the setting
  const refusal: PolicyRefusal | null = reason !== "ok" ? POLICY.get(reason)!
    : ctx.view.clientEnabled(row.client_id ?? "") ? null : "client_disabled";
  const caller: GateCaller = {
    connectionId: row.connection_id, personId: row.person_id, linkId: via.link.id, base: requestBase(ctx.view, { host: client.host, prefix: via.prefix }), clientId: row.client_id ?? "", clientKind: row.client_kind ?? "", resource: row.resource,
    createdAt: new Date(row.created_at ?? 0), expiresAt: new Date(row.expires_at ?? 0), enabled: row.enabled === true, schemaOk: row.schema_ok === true,
    ageMs: row.age_ms === null || row.age_ms === undefined ? null : Number(row.age_ms), thetaSec: Number(row.theta_sec), host: client.host, ipPrefix: client.ipPrefix,
    ...(typeof row.mfa_level === "string" ? { mfaLevel: row.mfa_level } : {}),
    ...(refusal ? { refusal } : {}),
  };
  if (refusal === null) noteUse(ctx, row.connection_id);
  return { ok: true, caller };
}

/**
 * The connection use mark (last_used_at, end of idleness, connection_used into the back channel): edge_note_use itself
 * skips marks more often than once a minute. The answer does not wait; a failure is only a bare event (the call goes on).
 */
function noteUse(ctx: Pick<EdgeMcpContext, "db" | "events">, connectionId: string): void {
  ctx.db.query("SELECT edge_note_use($1::uuid)", [connectionId]).catch(() => {
    ctx.events.emit("warn", "mcp_refused", { error_code: "note_use_failed", connection_id: connectionId });
  });
}

/**
 * May data be given now (steps 5–6): off from inside, or a wrong schema (by the gate and by the build version of edge_meta):
 * edge_off; a copy older than θ (from the database, clamped by anchor bounds) or no watermark: edge_stale; a gate policy refusal
 * (external_access_off, ad_stale, client_disabled): its code; otherwise null. A stale copy comes before a policy refusal: it
 * may not know that the person has turned outside access on again, and the advice to turn it on and reconnect would be false;
 * also the fresh ↔ stale switch (event stale_on/stale_off) is marked on any call, not only for those the
 * policy lets in. The dead man's switch does not depend on the token: a valid token with a stale copy gets edge_stale.
 */
export function callState(ctx: Pick<EdgeMcpContext, "meta" | "view" | "stale">, c: Pick<GateCaller, "enabled" | "schemaOk" | "ageMs" | "thetaSec" | "refusal">):
  "edge_off" | PolicyRefusal | "edge_stale" | null {
  if (!c.enabled || !c.schemaOk || !ctx.meta.current().schemaOk) return "edge_off";
  const theta = clampTheta(c.thetaSec, ctx.view.bounds);
  const stale = c.ageMs === null || c.ageMs > theta * 1000;
  ctx.stale.observe(stale, c.ageMs, theta);
  if (stale) return "edge_stale";
  return c.refusal ?? null;
}
