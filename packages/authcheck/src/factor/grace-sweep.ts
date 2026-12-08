// Cleanup after grace — hourly, a second line in case the edge did not apply the grace rule
// (refusing token refresh and MCP calls to a connection without a factor). The DB function mfa_grace_sweep decides:
// mode required, grace known and over more than a day ago — live edge connections without a factor (mfa_level none)
// are revoked one by one (edge_revoke_connection, reason mfa_grace; to the edge as a connection revoke item).
// The service calls it in GRACE_SWEEP_BATCH portions while one is full (up to GRACE_SWEEP_MAX_BATCHES a pass), and
// writes one event mfa_grace_expired {count} per pass if something was revoked; who exactly — in service log lines
// (ids only). The same pass removes code-step tickets expired or spent over an hour ago
// (login_tickets: a ticket lives 5 min; its hash is not kept longer).
// Start of required unknown (mode required but grace_until empty — no → required row in the mode
// journal): the function marks the first finding and revokes a day after it; the service writes the high event
// mfa_grace_start_unknown — at most once per GRACE_UNKNOWN_ALERT_MS a process (after a restart, at once): in that day
// the admin restores the journal or accepts the revoke. The event is written before the revoke: a failure
// of the cleanup function (broken mark, DB) does not kill the alert. Its mail goes at once, even off work hours
// (audit-codes.json: work_hours_only false): else at weekends the revoke would beat the mail.
import type { Core } from "../core.ts";
import { factorEvent } from "./events.ts";

export const GRACE_SWEEP_EVERY_MS = 3_600_000;
export const GRACE_SWEEP_BATCH = 100;
export const GRACE_SWEEP_MAX_BATCHES = 50;
/** How long to keep a ticket row after its term or use. */
export const TICKET_KEEP_MS = 3_600_000;
/** How often to repeat the event start-of-required-unknown, ms. */
export const GRACE_UNKNOWN_ALERT_MS = 86_400_000;

/** When the process last wrote mfa_grace_start_unknown (by the service core). */
const unknownAlerted = new WeakMap<Core, number>();

export interface GraceSweepResult { revoked: number; tickets: number }

/** One cleanup pass (see header). */
export async function runGraceSweep(core: Core): Promise<GraceSweepResult> {
  const pol = (await core.db.query<{ mode: string; grace_until: Date | null }>("SELECT mode, grace_until FROM mfa_policy($1)", [core.instanceId])).rows[0];
  if (pol?.mode === "required" && pol.grace_until === null) {
    const last = unknownAlerted.get(core);
    if (last === undefined || core.now() - last >= GRACE_UNKNOWN_ALERT_MS) {
      unknownAlerted.set(core, core.now());
      await factorEvent(core.db, core.instanceId, core.log, "mfa_grace_start_unknown");
    }
  } else {
    unknownAlerted.delete(core);
  }
  let revoked = 0;
  for (let i = 0; i < GRACE_SWEEP_MAX_BATCHES; i++) {
    const { rows } = await core.db.query<{ connection_id: string; person_id: string }>(
      "SELECT connection_id, person_id FROM mfa_grace_sweep($1, $2)", [core.instanceId, GRACE_SWEEP_BATCH]);
    for (const r of rows) core.log.info("grace_revoked", { person_id: String(r.person_id), connection_id: String(r.connection_id) });
    revoked += rows.length;
    if (rows.length < GRACE_SWEEP_BATCH) break;
  }
  if (revoked > 0) await factorEvent(core.db, core.instanceId, core.log, "mfa_grace_expired", { count: revoked });
  const before = new Date(core.now() - TICKET_KEEP_MS);
  const t = await core.db.query("DELETE FROM login_tickets WHERE instance_id = $1 AND (expires_at < $2 OR used_at < $2)", [core.instanceId, before]);
  return { revoked, tickets: t.rowCount ?? 0 };
}
