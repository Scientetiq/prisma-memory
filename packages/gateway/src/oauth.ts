// Agent connections a person sees and ends (oauth_connections + api_keys): the list and the disconnect of
// GET/DELETE /api/v1/me/connections, the revocation of a person's connections, their status and expiry warning. A
// connection reaches the inside only from outside (origin edge, edge-calls/caller.ts); the inside agent sign-ins that
// made the origins keycloak and builtin are removed, their rows stay as history (revoked by the start step,
// inside-signin-retired.ts) and are listed with their origin.
import type pg from "pg";
import type { Hono } from "hono";
import { invalid, notFound, tx } from "@memory/shared";
import type { App, Caller } from "./context.ts";
import { audit } from "./audit.ts";
import { decodeKeyset, encodeKeyset, intParam, isUuidParam, keysetAtSql } from "./paging.ts";
import { requireHuman } from "./workplace.ts";
import { KEY_EXPIRY_WARN_DAYS } from "./key-expiry.ts";
import { ADMIN_REQUEST } from "./messages/admin-requests.ts";
import { tr } from "@memory/i18n/context";

type Env = { Variables: { caller: Caller } };
/**
 * An agent connection (oauth_connections + api_keys). origin: edge — signed in from outside; keycloak and builtin — the
 * removed inside sign-ins (through the identity provider, and the memory's own sign-in server), kept as history.
 */
export type Grant = { id: string; principal_id: string; client_kind: string; client_label: string | null;
  created_at: Date; expires_at: Date; revoked_at: Date | null; last_used_at: Date | null; issuer: string; resource_url: string;
  client_id: string; person_id: string; instance_id: string; origin?: "keycloak" | "edge" | "builtin" | null };
export const GRANT = "k.id,k.principal_id,k.instance_id,k.client_kind,k.client_label,k.created_at,k.expires_at,k.revoked_at,k.last_used_at,c.issuer,c.resource_url,c.client_id,c.person_id,c.origin";

/** The expiry warning of an agent connection: only a connection from outside (origin edge) is used any more — the inside
 *  sign-ins are removed and their connections never become a caller —, so only it is warned about; null otherwise. */
export function connectionExpiryWarning(expiresAt: Date | string, now = Date.now(), origin: Grant["origin"] = "edge"): string | null {
  if (origin !== "edge") return null;
  const at = new Date(expiresAt).getTime();
  if (!Number.isFinite(at) || at - now > KEY_EXPIRY_WARN_DAYS * 86_400_000) return null;
  return `The connection expires on ${new Date(at).toISOString().slice(0, 10)}; there is no extension. Connect the agent again from the program.`;
}
export function connectionStatus(g: Pick<Grant, "revoked_at" | "expires_at">, now = Date.now()): "revoked" | "expired" | "active" {
  return g.revoked_at ? "revoked" : new Date(g.expires_at).getTime() <= now ? "expired" : "active";
}

/** Revoke and pending-plan cancellation share one statement/transaction. Already applying plans follow their existing continuation rules. */
export async function revokeWhere(q: Pick<pg.PoolClient, "query">, where: string, values: unknown[]): Promise<number> {
  const out = await q.query(`WITH revoked AS (UPDATE api_keys k SET revoked_at=now() FROM oauth_connections c
    WHERE c.id=k.id AND k.auth_method='oauth' AND k.revoked_at IS NULL AND ${where} RETURNING k.id),
    cancelled AS (UPDATE action_plans SET status='cancelled' WHERE status='pending' AND key_id IN (SELECT id FROM revoked))
    SELECT count(*)::int AS n FROM revoked`, values);
  return out.rows[0]?.n ?? 0;
}
export async function revokePersonConnections(app: App, personId: string): Promise<number> {
  return tx(app.db.control, async (q) => {
    const person = await q.query("SELECT 1 FROM people WHERE id=$1 AND instance_id=$2 FOR UPDATE", [personId, app.instanceId]);
    if (!person.rowCount) throw notFound();
    const edge = Number((await q.query<{ n: number }>("SELECT edge_revoke_person($1::uuid, 'admin') AS n", [personId])).rows[0]?.n ?? 0);
    return edge + await revokeWhere(q, "c.instance_id=$1 AND c.person_id=$2", [app.instanceId, personId]);
  });
}
export function registerConnections(r: Hono<Env>, app: App): void {
  const human = async (caller: Caller, bucket: "me_keys" | "me_keys_view") => { await requireHuman(app, caller, "Manage agent connections", { path: "/connect", section: "Connect an agent" }); app.limiter.check(caller, bucket); return caller.person!.id; };
  r.get("/api/v1/me/connections", async (c) => {
    const personId = await human(c.get("caller"), "me_keys_view"), limit = intParam(c.req.query("limit"), 50, 1, 100), cur = decodeKeyset(c.req.query("cursor"));
    const expiring = c.req.query("expiring");
    if (expiring !== undefined && expiring !== "true" && expiring !== "false") throw invalid(tr(ADMIN_REQUEST.expiring_true_or_false));
    const origin = c.req.query("origin");
    if (origin !== undefined && origin !== "edge" && origin !== "keycloak" && origin !== "builtin") throw invalid(tr(ADMIN_REQUEST.origin_edge_keycloak_or_builtin));
    const args: unknown[] = [personId, app.instanceId];
    if (cur) args.push(cur.at, cur.id);
    args.push(limit + 1);
    const rows = (await app.db.control.query<Grant & { at_key: string }>(`SELECT ${GRANT},${keysetAtSql("k.created_at")} AS at_key FROM oauth_connections c JOIN api_keys k ON k.id=c.id
      WHERE c.person_id=$1 AND c.instance_id=$2 ${expiring === "true" ? "AND k.revoked_at IS NULL AND k.expires_at>now() AND k.expires_at<=now()+interval '14 days'" : ""} ${origin === "edge" ? "AND c.origin='edge'" : origin === "keycloak" ? "AND c.origin<>'edge' AND c.origin<>'builtin'" : origin === "builtin" ? "AND c.origin='builtin'" : ""} ${cur ? "AND (k.created_at,k.id)<($3::timestamptz,$4::uuid)" : ""}
      ORDER BY k.created_at DESC,k.id DESC LIMIT $${args.length}`, args)).rows;
    const page = rows.slice(0, limit);
    return c.json({ items: page.map((g) => ({ id: g.id, client_id: g.client_id, client_kind: g.client_kind, created_at: g.created_at,
      last_used_at: g.last_used_at, expires_at: g.expires_at, revoked_at: g.revoked_at,
      expires_warning: connectionStatus(g) === "active" ? connectionExpiryWarning(g.expires_at, Date.now(), g.origin) : null, status: connectionStatus(g),
      origin: g.origin ?? "keycloak" })),
      next_cursor: rows.length > limit ? encodeKeyset(page.at(-1)!.at_key, page.at(-1)!.id) : null });
  });
  r.delete("/api/v1/me/connections/:id", async (c) => {
    const caller = c.get("caller"), personId = await human(caller, "me_keys"), id = c.req.param("id");
    if (!isUuidParam(id)) throw notFound();
    const changed = await tx(app.db.control, async (q) => {
      await q.query("SELECT 1 FROM people WHERE id=$1 AND instance_id=$2 FOR UPDATE", [personId, app.instanceId]);
      const own = (await q.query<{ origin: string | null }>("SELECT origin FROM oauth_connections WHERE id=$1 AND person_id=$2 AND instance_id=$3", [id, personId, app.instanceId])).rows[0];
      if (!own) throw notFound();
      if (own.origin === "edge") return (await q.query<{ ok: boolean }>("SELECT edge_revoke_connection($1::uuid, 'self') AS ok", [id])).rows[0]?.ok ? 1 : 0;
      return revokeWhere(q, "c.id=$1 AND c.person_id=$2 AND c.instance_id=$3", [id, personId, app.instanceId]);
    });
    if (changed) await audit(app, caller, { event_type: "admin", details: { op: "connection_revoke_self", connection_id: id } });
    return c.json({ revoked: true });
  });
}
