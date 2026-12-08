// The upgrade step of the removed inside agent sign-ins. Agents no longer sign in inside the network — neither through the
// company identity provider (connections of origin keycloak) nor through the memory's own sign-in server (origin builtin):
// they connect through the external part. auth.ts already refuses every token of those connections; this step also marks
// every one of them that is not revoked yet as revoked, so that people see it as disconnected and administrators are told.
//
// It runs at every gateway start, in the background, and is idempotent: a second run finds nothing and does nothing — no
// marker of a done run is kept. In one transaction: the connections are revoked through revokeWhere (api_keys.revoked_at;
// their pending action plans are cancelled), one audit event oauth_connection_revoked per connection is spooled with them,
// and — only when at least one connection is revoked — the row of one alert with the count. The alert is written in the
// same transaction, so the administrator cannot miss it: if its write fails, nothing is revoked and the next start does
// both; the alert's own audit event is spooled with the others. After the commit: the audit events and the log lines.
// No row of any table is deleted: sign-in transactions, codes, tokens and registered clients stay as they are.
import { insertAlertRow, log, logText, newId, tx, type AlertInput } from "@memory/shared";
import { trInstance } from "@memory/i18n/context";
import type { App } from "./context.ts";
import { audit, auditInTx, type AuditEvent } from "./audit.ts";
import { revokeWhere } from "./oauth.ts";
import { ALERT } from "./messages/alerts.ts";

/** The origins of the removed inside sign-ins. */
export const INSIDE_ORIGINS = ["keycloak", "builtin"] as const;
export const INSIDE_SIGNIN_RETIRED = "inside_signin_retired";

interface Revoked { id: string; origin: (typeof INSIDE_ORIGINS)[number] }

/** The step itself; the number of connections it revoked. Throws on a database failure (nothing is then revoked). */
export async function retireInsideConnections(app: App): Promise<number> {
  const held: Array<{ ev: AuditEvent | null; fallback: AuditEvent }> = [];
  const alerts: string[] = [];
  const revoked = await tx(app.db.control, async (q) => {
    // the rows the step revokes, locked so a concurrent start of another gateway waits and then finds them revoked
    const rows = (await q.query<Revoked>(`SELECT k.id, c.origin FROM oauth_connections c JOIN api_keys k ON k.id=c.id
      WHERE c.instance_id=$1 AND c.origin = ANY($2::text[]) AND k.auth_method='oauth' AND k.revoked_at IS NULL
      ORDER BY k.id FOR UPDATE OF k`, [app.instanceId, [...INSIDE_ORIGINS]])).rows;
    if (!rows.length) return 0;
    const n = await revokeWhere(q, "c.instance_id=$1 AND c.id = ANY($2::uuid[])", [app.instanceId, rows.map((r) => r.id)]);
    for (const r of rows) {
      const e: AuditEvent = { event_type: "admin", details: { op: "oauth_connection_revoked", reason: INSIDE_SIGNIN_RETIRED, connection_id: r.id, origin: r.origin } };
      held.push({ ev: await auditInTx(app, q, null, e), fallback: e });
    }
    if (n > 0) {
      const input: AlertInput = { instanceId: app.instanceId, level: "medium", code: INSIDE_SIGNIN_RETIRED,
        summary: trInstance(ALERT.insideSignInRetired, { count: n }).slice(0, 300), details: { count: n } };
      const id = newId();
      // a failed write throws and rolls the revocation back with it
      if (await insertAlertRow(q, input, id)) {
        const e: AuditEvent = { event_type: "admin", details: { op: "alert", code: INSIDE_SIGNIN_RETIRED, level: "medium", alert: id } };
        held.push({ ev: await auditInTx(app, q, null, e), fallback: e });
        alerts.push(id);
      }
    }
    return n;
  });
  for (const h of held) await audit(app, null, h.ev ?? h.fallback);
  for (const id of alerts) log.warn("admin_alert", { code: INSIDE_SIGNIN_RETIRED, alert_level: "medium", alert: id });
  if (revoked > 0) log.info("inside_signin_retired", { revoked });
  return revoked;
}

/** At gateway start, in the background (index.ts). An error goes to the log and never stops the start; the next start tries again. */
export async function insideSignInRetiredStep(app: App): Promise<number | null> {
  try {
    return await retireInsideConnections(app);
  } catch (e) {
    log.warn("inside_signin_retired_step_failed", { error: (logText(e, "message") ?? "").slice(0, 200) });
    return null;
  }
}
