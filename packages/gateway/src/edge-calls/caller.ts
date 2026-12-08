// The caller of a call from outside (contracts/edge/calls.md 8.4): built from the inner tables by the connection id the
// sealed call names, never from what the edge says about a person, a client or a consent. Only the route of the `calls`
// listener (route.ts) calls it — a unit test pins that no other module imports this file. Everywhere else an edge
// connection is refused: authenticate takes only api_key rows by hash, and callerForKey returns null for every
// auth_method oauth row.
import type pg from "pg";
import type { ClientKind } from "@memory/shared";
import type { Caller, PersonRow } from "../context.ts";
import { personCols } from "../auth.ts";

/** The mark the tools read for the rules of an edge caller (calls.md 9.2): the call id and the allowed actions. */
export interface EdgeCallMark { id: string; actions: ReadonlySet<string> }

export type EdgeCallerResult =
  | { ok: true; caller: Caller & { edgeCall: EdgeCallMark }; consentVersion: number }
  | { ok: false; code: "connection_invalid" }
  | { ok: false; code: "access_off" | "account_paused"; personId: string };

interface ConnectionRow { person_id: string; client_id: string; client_kind: ClientKind; client_label: string | null; consent_version: number | null; expires_at: Date }
interface AccessRow extends PersonRow { ea_on: boolean | null; ea_paused: boolean | null }

/**
 * One lookup in the transaction that records the call: the connection (origin edge, OAuth, not revoked, not expired),
 * the sign-in link it was made through (contracts/edge/links.md: active, or a paused team link — a pause stops only new
 * sign-ins, the connections made through it keep working; a frozen or revoked link serves nothing, and an edge
 * connection without a link is one the links upgrade revoked), its person (active, not a demo persona) and the person's
 * "External access" (enabled, not switched off, not paused). The state of the link is read here, never taken on the
 * edge's word.
 */
export async function edgeCallCaller(q: Pick<pg.PoolClient, "query">, instanceId: string, connectionId: string, mark: EdgeCallMark): Promise<EdgeCallerResult> {
  const c = (await q.query<ConnectionRow>(
    `SELECT c.person_id, c.client_id, k.client_kind, k.client_label, c.consent_version, k.expires_at
       FROM oauth_connections c JOIN api_keys k ON k.id = c.id
            JOIN login_links l ON l.id = c.link_id AND l.instance_id = c.instance_id AND l.state IN ('active', 'paused')
      WHERE c.id = $1 AND c.instance_id = $2 AND c.origin = 'edge'
        AND k.auth_method = 'oauth' AND k.revoked_at IS NULL AND k.expires_at > now()
        AND k.principal_type = 'person' AND k.principal_id = c.person_id`, [connectionId, instanceId])).rows[0];
  if (!c) return { ok: false, code: "connection_invalid" };
  const p = (await q.query<AccessRow>(
    `SELECT ${personCols("p")},
            (ea.enabled_at IS NOT NULL AND ea.disabled_at IS NULL) AS ea_on, (ea.paused_at IS NOT NULL) AS ea_paused
       FROM people p LEFT JOIN external_access ea ON ea.person_id = p.id AND ea.instance_id = p.instance_id
      WHERE p.id = $1 AND p.instance_id = $2`, [c.person_id, instanceId])).rows[0];
  if (!p || !p.active || p.demo || p.ea_on !== true) return { ok: false, code: "access_off", personId: c.person_id };
  if (p.ea_paused === true) return { ok: false, code: "account_paused", personId: c.person_id };
  const { ea_on: _on, ea_paused: _paused, ...person } = p;
  const caller: Caller & { edgeCall: EdgeCallMark } = {
    keyId: connectionId, keyKind: "connection", tier: "T2", principalType: "person", person, service: null, onBehalfOf: false,
    allowedOps: null, clientLabel: c.client_label, clientKind: c.client_kind, expiresAt: new Date(c.expires_at), ip: null,
    netBound: false, preview: false, scope: { classes: ["open"], tier: "T2", keyKind: "connection" }, baseUrl: "",
    channel: "external", connectionOrigin: "edge", transport: "mcp", edgeCall: { id: mark.id, actions: new Set(mark.actions) },
  };
  return { ok: true, caller, consentVersion: Number(c.consent_version ?? 0) };
}
