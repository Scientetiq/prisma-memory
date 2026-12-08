// The local sweep without a directory (anchors password_source "agents"). It runs every
// edge.ad_sweep_min in place of the directory sweep (sweep.ts runSweep chooses by the variant) and never reaches a
// directory. Required, not optional: authorize refuses an account state older than edge.ad_state_max_age_hours, so a
// stopped sweep closes sign-in from outside by itself.
// Before anything: the database itself says agents (agents_variant_applied) and the directory is not enabled — else the
// pass fails and touches nothing (sign-in is closed then anyway: closed.ts source_mismatch, the verifier function).
//   1. Every row that is on, in batches of 50:
//      - the card inactive or a demo persona → external_access_disable(…, 'auto', 'person_inactive');
//      - a verified active directory identity → revoke (edge_revoke_person 'source_conflict') and ad_ok = false; the row
//        stays on and comes back by itself when the identity goes (as the directory sweep's ad_link_missing);
//      - the person's own account switched off → external_access_disable(…, 'auto', 'admin'): a strong code, so neither
//        the sweep nor the admission switches it on again (the gateway records the same off itself when an administrator
//        switches the account off; this is the net for an account switched off before);
//      - not eligible for another reason (a showcase login) → 'person_inactive';
//      - the administrators' rule (v9.ts) → 'admin_no_webauthn';
//      - the password for agents made after the last check → revoke what was issued before it
//        (edge_revoke_person 'agent_password_changed'; agent_password_set already did so in its transaction — the net);
//      - edge.agents_idle_days > 0 and no workplace sign-in for that long (since the first admission when there was
//        none) → external_access_disable(…, 'auto', 'idle'); no notice: the row comes back by itself with the next
//        workplace sign-in (step 2), and the idle_off notice speaks of sign-in from outside, which is not the rule here;
//      - else ad_checked_at = now, ad_ok = true ("the account state confirmed").
//   2. Admission (edge.login_enabled and edge.agents_admit_default on): every active, non-demo card without a directory
//      identity that has no row, or a row this sweep switched off (a sweep code, EXTERNAL_SWEEP_CODES), and is not idle and not an
//      administrator without WebAuthn, is offered to external_access_default_admit; the database decides (and writes the
//      audit event default_admit). Admitted rows are confirmed at once (ad_checked_at, ad_ok). No mail: being an active
//      account is the grant. A row switched off by the person, an administrator or support, or for a compromise, is
//      never a candidate.
// Workplace sign-in times come from v_authcheck_workplace_signin (person and time only). Nothing here reads a verifier:
// authcheck_agents_state answers eligibility, the own account and the time the password in force was made.
import { EXTERNAL_SWEEP_CODES } from "@memory/shared/external-notices";
import type { Core } from "./core.ts";
import { ACCESS_COLUMNS, accessOf, hasDirectoryIdentity, personById, type AccessRow } from "./people.ts";
import type { SweepResult } from "./sweep.ts";
import { adminWithoutWebauthn } from "./v9.ts";

const BATCH = 50;
const DAY = 86_400_000;

type AgentsDisableCode = "person_inactive" | "admin" | "admin_no_webauthn" | "idle";

async function disable(core: Core, personId: string, code: AgentsDisableCode): Promise<boolean> {
  const { rows } = await core.db.query("SELECT external_access_disable($1, 'auto', $2) AS off", [personId, code]);
  const off = rows[0]?.off === true;
  if (off) core.log.info("sweep_disabled", { person_id: personId, reason: code });
  return off;
}

interface AgentsState { eligible: boolean; ownAccountOff: boolean; rotatedAt: number | null }

async function stateOf(core: Core, personId: string): Promise<AgentsState> {
  const { rows } = await core.db.query("SELECT eligible, own_account_off, rotated_at FROM authcheck_agents_state($1, $2)", [personId, core.instanceId]);
  const r = rows[0] ?? {};
  return { eligible: r.eligible === true, ownAccountOff: r.own_account_off === true, rotatedAt: r.rotated_at ? new Date(r.rotated_at as string | Date).getTime() : null };
}

/** No workplace sign-in for edge.agents_idle_days (0 — the rule is off); with none at all — since the first admission. */
export function isIdle(idleDays: number, signedInAt: number | null, firstEnabledAt: number | null, now: number): boolean {
  if (!(idleDays > 0)) return false;
  const since = signedInAt ?? firstEnabledAt;
  return since !== null && since < now - idleDays * DAY;
}

const ms = (v: unknown): number | null => (v ? new Date(v as string | Date).getTime() : null);

/** One pass (see the header); the caller (sweep.ts runSweep) records the outcome. Answers the problem or null. */
export async function agentsPass(core: Core, res: SweepResult, now: number): Promise<string | null> {
  const edge = core.settings.edge(), other = core.settings.other(), agents = core.settings.agents();
  if (core.settings.ldap().enabled === true) return "source_mismatch";
  const { rows: variant } = await core.db.query("SELECT agents_variant_applied($1) AS agents", [core.instanceId]);
  if (variant[0]?.agents !== true) return "variant_unapplied";

  // 1. Rows that are on
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { rows } = await core.db.query(
      `SELECT ${ACCESS_COLUMNS.split(", ").map((c) => `e.${c}`).join(", ")}, e.first_enabled_at, w.signed_in_at
         FROM external_access e
         LEFT JOIN v_authcheck_workplace_signin w ON w.person_id = e.person_id AND w.instance_id = e.instance_id
        WHERE e.instance_id = $1 AND e.enabled_at IS NOT NULL AND e.disabled_at IS NULL AND e.person_id > $2
        ORDER BY e.person_id LIMIT ${BATCH}`,
      [core.instanceId, after]);
    if (!rows.length) break;
    for (const r of rows) {
      const a = accessOf(r);
      after = a.personId;
      try {
        await one(core, res, a, { idleDays: agents.idle_days, signedInAt: ms(r.signed_in_at), firstEnabledAt: ms(r.first_enabled_at) ?? a.enabledAt }, other, now);
      } catch (e) {
        res.errors++;
        core.log.warn("sweep_person_failed", { person_id: a.personId, reason: "error", sqlstate: (e as { code?: string }).code ?? null });
      }
    }
    if (rows.length < BATCH) break;
  }

  // 2. Admission
  if (edge.login_enabled && agents.admit_default) {
    const { rows } = await core.db.query(
      `SELECT p.id AS person_id, e.first_enabled_at, w.signed_in_at
         FROM people p
         LEFT JOIN external_access e ON e.person_id = p.id
         LEFT JOIN v_authcheck_workplace_signin w ON w.person_id = p.id AND w.instance_id = p.instance_id
        WHERE p.instance_id = $1 AND p.active AND COALESCE(p.attrs->>'demo', '') <> 'true'
          AND NOT EXISTS (SELECT 1 FROM v_authcheck_ad_links l WHERE l.person_id = p.id AND l.verified AND l.active)
          AND (e.person_id IS NULL OR (e.disabled_at IS NOT NULL AND e.disabled_by = 'auto' AND e.disabled_code = ANY ($2::text[])))
        ORDER BY p.id`,
      [core.instanceId, EXTERNAL_SWEEP_CODES]);
    for (const r of rows) {
      const personId = String(r.person_id);
      try {
        if (isIdle(agents.idle_days, ms(r.signed_in_at), ms(r.first_enabled_at), now)) continue;
        if (await adminWithoutWebauthn(core.db, personId, other)) continue;
        const { rows: ok } = await core.db.query("SELECT external_access_default_admit($1, $2) AS admitted", [personId, core.instanceId]);
        if (ok[0]?.admitted !== true) continue;
        await core.db.query("UPDATE external_access SET ad_checked_at = $2, ad_ok = true, updated_at = $2 WHERE person_id = $1 AND disabled_at IS NULL",
          [personId, new Date(core.now())]);
        core.log.info("sweep_admitted", { person_id: personId });
        res.admitted++;
      } catch (e) {
        res.errors++;
        core.log.warn("sweep_admit_failed", { person_id: personId, reason: "error", sqlstate: (e as { code?: string }).code ?? null });
      }
    }
  }
  return res.errors ? "person_errors" : null;
}

async function one(core: Core, res: SweepResult, a: AccessRow, idle: { idleDays: number; signedInAt: number | null; firstEnabledAt: number | null },
                   other: ReturnType<Core["settings"]["other"]>, now: number): Promise<void> {
  const person = await personById(core.db, core.instanceId, a.personId);
  if (!person) return;
  res.checked++;
  if (!person.active || person.demo) {
    if (await disable(core, a.personId, "person_inactive")) res.disabled++;
    return;
  }
  if (await hasDirectoryIdentity(core.db, a.personId)) {
    core.log.warn("sweep_source_conflict", { person_id: a.personId });
    if (a.adOk) {
      await core.db.query("SELECT edge_revoke_person($1, 'source_conflict', NULL)", [a.personId]);
      await core.db.query("UPDATE external_access SET ad_ok = false, updated_at = $2 WHERE person_id = $1 AND disabled_at IS NULL", [a.personId, new Date(core.now())]);
      res.revoked++;
    }
    return;
  }
  const st = await stateOf(core, a.personId);
  if (st.ownAccountOff) {
    if (await disable(core, a.personId, "admin")) res.disabled++;
    return;
  }
  if (!st.eligible) {
    if (await disable(core, a.personId, "person_inactive")) res.disabled++;
    return;
  }
  if (await adminWithoutWebauthn(core.db, a.personId, other)) {
    if (await disable(core, a.personId, "admin_no_webauthn")) res.disabled++;
    return;
  }
  if (st.rotatedAt !== null && st.rotatedAt > (a.adCheckedAt ?? a.enabledAt ?? 0)) {
    await core.db.query("SELECT edge_revoke_person($1, 'agent_password_changed', $2)", [a.personId, new Date(st.rotatedAt)]);
    core.pwdRevoked.set(a.personId, st.rotatedAt);
    core.log.info("sweep_password_changed", { person_id: a.personId });
    res.revoked++;
  }
  if (isIdle(idle.idleDays, idle.signedInAt, idle.firstEnabledAt, now)) {
    if (await disable(core, a.personId, "idle")) res.disabled++;
    return;
  }
  await core.db.query("UPDATE external_access SET ad_checked_at = $2, ad_ok = true, updated_at = $2 WHERE person_id = $1 AND disabled_at IS NULL",
    [a.personId, new Date(core.now())]);
}
