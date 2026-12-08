// The one table "reason code → plain sentence" of POST /cli/edge (edge-open.ts): the readiness gate's reasons
// (externalGate of @memory/shared, the `reason` of a GateFailure), profile_unconfirmed and writing_in_panel. Each
// sentence says what a person does next; it carries no setting value, address or code. A code that is not in the table
// falls back to the gate's own title, which the caller passes.
import type { Message } from "@memory/i18n";
import { tr } from "@memory/i18n/context";
import { passwordSourceNoted, type PasswordSourceVariant } from "@memory/shared";
import { EDGE_OPEN } from "../messages/edge-open.ts";

const REASONS: Readonly<Record<string, Message<unknown>>> = {
  run_mode_user: EDGE_OPEN.runModeUser,
  anchors_unknown: EDGE_OPEN.anchorsUnknown,
  reconcile_dirty: EDGE_OPEN.reconcileDirty,
  setting_ldap_channel: EDGE_OPEN.settingLdapChannel,
  setting_lockout_threshold: EDGE_OPEN.settingLockoutThreshold,
  setting_lockout_window: EDGE_OPEN.settingLockoutWindow,
  setting_pdc: EDGE_OPEN.settingPdc,
  setting_spray_auto_pause: EDGE_OPEN.settingSprayAutoPause,
  setting_deny_admin_count: EDGE_OPEN.settingDenyAdminCount,
  setting_login_groups: EDGE_OPEN.settingLoginGroups,
  setting_admin_sso: EDGE_OPEN.settingAdminSso,
  setting_c2_login_export: EDGE_OPEN.settingC2LoginExport,
  setting_c2_quota_enforce: EDGE_OPEN.settingC2QuotaEnforce,
  setting_c2_actions: EDGE_OPEN.settingC2Actions,
  setting_c2_pause: EDGE_OPEN.settingC2Pause,
  alert_mail_stale: EDGE_OPEN.alertMailStale,
  authcheck_not_ready: EDGE_OPEN.authcheckNotReady,
  admin_listener: EDGE_OPEN.adminListener,
  callexec_not_ready: EDGE_OPEN.callexecNotReady,
  calls_listener: EDGE_OPEN.callsListener,
  profile_unconfirmed: EDGE_OPEN.profileUnconfirmed,
  writing_in_panel: EDGE_OPEN.writingInPanel,
};

/** The codes the table has a sentence for. */
export const EDGE_OPEN_REASON_CODES: readonly string[] = Object.freeze(Object.keys(REASONS));

/**
 * The sentence of a reason in the current language. `directory`: a company directory is connected (a link made for a
 * directory cannot be ready without one, so its sentence then says to connect it). `source`: the password source of
 * the signed anchors (the noted one when absent): with "agents" the check needs no directory and only reports late, so
 * its sentence says to wait. `title`: the gate's own title, the fallback.
 */
export function reasonText(code: string, o: { directory: boolean; title: string; source?: PasswordSourceVariant }): string {
  if (code === "authcheck_not_ready" && (o.source ?? passwordSourceNoted()) === "agents") return tr(EDGE_OPEN.authcheckNotReadyAgents);
  if (code === "authcheck_not_ready" && !o.directory) return tr(EDGE_OPEN.authcheckNoDirectory);
  const m = REASONS[code];
  return m ? tr(m) : o.title;
}
