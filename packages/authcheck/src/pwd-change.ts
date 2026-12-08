// A password change in the directory revokes what was issued before it: login sessions, unused grants and edge
// connections — by one revoke edge_revoke_person(…, 'ad_password_changed', before). «Outside access» stays on.
//   - pwdLastSet newer than the last check minus 6 hours → revoke all issued before it. A 6-hour margin: a change
//     made on another controller reaches the read one late (replication), and the clocks of the service and
//     the directory differ; comparing with the last check time with no margin would lose such changes. One change
//     is revoked once (core.pwdRevoked; on restart once more, harmless: a revoke by «before» is idempotent).
//   - pwdLastSet = 0 («change the password at next login» — how the password of an account suspected of a break-in
//     is reset) → revoke all issued and ad_ok = false: step authorize issues no more grants, and no new login is allowed
//     until the person changes it. Not revoked again while ad_ok = false.
import type { AccountState } from "@memory/shared/ldap-account";
import type { Core } from "./core.ts";

type Queryable = { query(sql: string, params?: unknown[]): Promise<unknown> };

/** Margin for replication and clock drift when comparing pwdLastSet to the last check. */
export const PWD_CHANGE_MARGIN_MS = 6 * 3_600_000;

export interface PwdCheck {
  /** revoke queued by this call */
  revoked: boolean;
  /** pwdLastSet = 0: ad_ok must stay false */
  mustChange: boolean;
}

/**
 * Revoke what was issued before the password change if needed. lastCheck — last directory check (or access on), ms;
 * adOk — the person's ad_ok. The caller writes ad_ok and ad_checked_at.
 */
export async function revokeOnPasswordChange(core: Core, db: Queryable, personId: string, st: Pick<AccountState, "pwdLastSetMs" | "mustChangePassword">,
  lastCheck: number, adOk: boolean): Promise<PwdCheck> {
  if (st.mustChangePassword) {
    if (!adOk || core.pwdRevoked.get(personId) === 0) return { revoked: false, mustChange: true };
    await db.query("SELECT edge_revoke_person($1, 'ad_password_changed', $2)", [personId, new Date(core.now())]);
    core.pwdRevoked.set(personId, 0);
    core.log.info("password_must_change", { person_id: personId });
    return { revoked: true, mustChange: true };
  }
  if (core.pwdRevoked.get(personId) === 0) core.pwdRevoked.delete(personId);   // already changed after the reset
  const at = st.pwdLastSetMs;
  if (at === null || at <= lastCheck - PWD_CHANGE_MARGIN_MS || core.pwdRevoked.get(personId) === at) return { revoked: false, mustChange: false };
  await db.query("SELECT edge_revoke_person($1, 'ad_password_changed', $2)", [personId, new Date(at)]);
  core.pwdRevoked.set(personId, at);
  if (core.pwdRevoked.size > 100_000) core.pwdRevoked.clear();
  return { revoked: true, mustChange: false };
}
