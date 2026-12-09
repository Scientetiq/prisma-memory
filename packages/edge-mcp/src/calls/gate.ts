// The gate of the write tools (contracts/edge/calls.md 9.1): which C2 tools a connection is offered. All must hold:
//   1. edge.c2_enabled is true in edge_meta.settings (clamped: only the literal true);
//   2. the lane exists in this process and a call key and a signing key are usable (keys.ts);
//   3. the connection's consent_version (edge_connections, recorded inside at consent and exported) is at least 2;
//   4. one of the tool's actions is in edge.c2_actions.
// An argument the edge table names in argument_actions (members of memory_project_create) needs those actions as well when
// the call gives it a value: c2ArgumentRefusal answers action_off before anything is sealed, queued or spent; the inner
// server decides it again (calls.md 8.4 step 8).
// memory_status is offered whenever a C2 tool is. A C2 name that is not offered is refused as tool text before anything is
// spent or stored: the code says why (c2_off, consent_required, action_off; the texts of error-codes.json section 4). The
// consent is read only when 1 and 2 hold: with writing off the gate costs no database trip. Nothing the gate decides is a
// right: everything is decided again inside (calls.md 8.4).
// The PUT of an upload link has no token: uploadGate asks the same of the connection the link is bound to — the conditions
// of the token gate (edge_call_gate: active, not revoked, not expired or idle, the person active with outside access and
// fresh directory data, the program not disabled; through edge_original_gate, which has them for a connection id), the copy
// (callState: on, the right schema, fresh), the resource of the host, the connection made through the sign-in link of the
// path (as the token gate: a connection of another link is not found), the program enabled in the anchors, consent version 2,
// an action of the tool still allowed, the second-factor grace.
import { callsSettings, clampTheta } from "@memory/edge-core";
import type { Caller, EdgeMcpContext } from "../context.ts";
import { requestResource } from "../base.ts";
import { mfaLoginRequired } from "../mfa-grace.ts";
import { EDGE_C2_TOOLS, EDGE_STATUS_TOOL, type EdgeC2ToolSpec, type EdgeToolSpec } from "../tools.gen.ts";
import type { UploadGate } from "./upload.ts";

export type C2GateRefusal = "c2_off" | "consent_required" | "action_off" | "unreachable";

export interface C2Offer {
  /** the C2 tools this connection is offered now (memory_status not included) */
  tools: readonly EdgeC2ToolSpec[];
  /** why nothing is offered; null — at least one tool is */
  why: C2GateRefusal | null;
}

/** The consent version of a connection; null — the database did not answer (or no such row: 1). */
async function consentVersion(ctx: Pick<EdgeMcpContext, "db">, connectionId: string): Promise<number | null> {
  try {
    const r = await ctx.db.query<{ consent_version: number | string | null }>(
      "SELECT consent_version FROM edge_connections WHERE connection_id = $1::uuid", [connectionId]);
    const v = Number(r.rows[0]?.consent_version ?? 1);
    return Number.isInteger(v) ? v : 1;
  } catch {
    return null;
  }
}

/** The C2 tools offered to a caller (calls.md 9.1). */
export async function c2Offer(ctx: Pick<EdgeMcpContext, "db" | "meta" | "calls" | "now">, c: Pick<Caller, "connectionId">): Promise<C2Offer> {
  const s = callsSettings(ctx.meta.current().settings);
  if (!s.c2Enabled || !ctx.calls) return { tools: [], why: "c2_off" };
  if (!ctx.calls.keys.pick(ctx.now(), true).ok) return { tools: [], why: "c2_off" };
  const consent = await consentVersion(ctx, c.connectionId);
  if (consent === null) return { tools: [], why: "unreachable" };
  if (consent < 2) return { tools: [], why: "consent_required" };
  const allowed = new Set<string>(s.c2Actions);
  const tools = EDGE_C2_TOOLS.filter((t) => t.actions.some((a) => allowed.has(a)));
  return { tools, why: tools.length ? null : "action_off" };
}

/** An argument the call gives a value: a non-empty list, or any other value but null (as the inner server counts it). */
const given = (v: unknown): boolean => (Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null);

/**
 * action_off when an argument of an offered C2 tool that needs actions besides the tool's (argumentActions) has a value and
 * one of those actions is not in edge.c2_actions; null — the arguments need nothing more.
 */
export function c2ArgumentRefusal(ctx: Pick<EdgeMcpContext, "meta">, spec: Pick<EdgeC2ToolSpec, "argumentActions">, rawArgs: unknown): "action_off" | null {
  if (!spec.argumentActions || rawArgs === null || typeof rawArgs !== "object" || Array.isArray(rawArgs)) return null;
  const allowed = new Set<string>(callsSettings(ctx.meta.current().settings).c2Actions);
  for (const [arg, acts] of Object.entries(spec.argumentActions))
    if (given((rawArgs as Record<string, unknown>)[arg]) && !acts.every((a) => allowed.has(a))) return "action_off";
  return null;
}

/** The tools/list entries of an offer: the offered C2 tools and memory_status with them. */
export function offeredTools(o: C2Offer): readonly EdgeToolSpec[] {
  return o.tools.length ? [...o.tools, EDGE_STATUS_TOOL] : [];
}

/** Why a C2 (or status) tool by this name is refused under this offer; null — it is offered. */
export function c2Refusal(o: C2Offer, name: string): C2GateRefusal | null {
  if (o.why) return o.why;
  if (name === EDGE_STATUS_TOOL.name) return null;
  return o.tools.some((t) => t.name === name) ? null : "action_off";
}

/**
 * The connection conditions of the token gate for a connection id: edge_original_gate with a record id that never exists
 * checks the copy (edge_off, edge_stale) and then the connection exactly as edge_call_gate does (revoked: the state, the
 * person inactive, outside access off, stale directory data, a disabled program; expired: the connection or its idleness);
 * it then answers not_found for the record — which here means the connection passed.
 */
export const UPLOAD_GATE_SQL = `SELECT g.why, g.age_ms, g.theta_sec, c.client_id, c.resource, c.mfa_level, c.consent_version, c.link_id
  FROM edge_connections c CROSS JOIN LATERAL edge_original_gate('00000000-0000-0000-0000-000000000000'::uuid, 0, c.connection_id) g
 WHERE c.connection_id = $1::uuid`;

/** The gate of a PUT of an upload link (upload.ts): the gate of a tool call, for the connection the link is bound to. */
export function uploadGate(ctx: Pick<EdgeMcpContext, "db" | "meta" | "view" | "now">): UploadGate {
  return async (connectionId, spec, at) => {
    const s = callsSettings(ctx.meta.current().settings);
    if (!s.c2Enabled) return { ok: false, code: "c2_off" };
    if (!ctx.meta.current().schemaOk) return { ok: false, code: "edge_off" };
    const row = (await ctx.db.query<{ why: string; age_ms: string | number | null; theta_sec: number; client_id: string | null; resource: string | null;
                                      mfa_level: string | null; consent_version: number | string | null; link_id: string | null }>(UPLOAD_GATE_SQL, [connectionId])).rows[0];
    if (!row) return { ok: false, gone: true };
    if (row.why === "edge_off") return { ok: false, code: "edge_off" };
    const theta = clampTheta(Number(row.theta_sec), ctx.view.bounds);
    if (row.why === "edge_stale" || row.age_ms === null || Number(row.age_ms) > theta * 1000) return { ok: false, code: "edge_stale", retryAfter: 60 };
    if (row.why !== "not_found") return { ok: false, gone: true };
    if (row.resource !== requestResource(ctx.view, at) || !ctx.view.clientEnabled(row.client_id ?? "")) return { ok: false, gone: true };
    if (row.link_id !== at.linkId) return { ok: false, gone: true };
    if (Number(row.consent_version ?? 1) < 2) return { ok: false, code: "consent_required" };
    const allowed = new Set<string>(s.c2Actions);
    if (!spec.actions.some((a) => allowed.has(a))) return { ok: false, code: "action_off" };
    if (mfaLoginRequired(ctx, { ...(row.mfa_level ? { mfaLevel: row.mfa_level } : {}) })) return { ok: false, code: "mfa_login_required" };
    return { ok: true };
  };
}
