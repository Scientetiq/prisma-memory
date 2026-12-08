// Closed on unknown (closed.ts, authcheck-socket.yaml ClosedReason): while something is unknown —
// no outside passwords are checked. Two kinds:
//   - lasting — from anchors, keys and settings: checked before each password request (step 5), again under the
//     account lock just before bind, in step authorize and /v1/status;
//   - found by the directory — PDC silent or not the PDC emulator, counter, PSO or group membership unreadable: these
//     a password check or the sweep learns; /v1/status shows the last known (the status never calls the directory).
//     pdc_not_emulator — also when edge.ad_pdc is not in ldap.servers (the service never calls it; the password step
//     refuses with reason pdc_untrusted), and when the PDC role is not visible (reason pdc_role_unknown) —
//     closed on unknown: a role sign that cannot be seen does not make a controller the emulator.
// Three service reasons are not in contract ClosedReason yet (settings_invalid, groups_unreadable, pdc_not_emulator — a
// change pending): /v1/status shows pdc_not_emulator as pdc_unreachable, the other two — ok: false without
// closed_reason (optional in the contract).
// tls_none — the directory channel is not allowed by the mode: in advanced — not LDAPS; in basic — unencrypted
// without insecure_ack or not LDAPS under edge.ldap_require_ldaps. One rule decides: externalLdapChannel.
// Profile-aware (password-agents.ts, step 8): in an installation without a directory (anchors password_source "agents") the
// lockout, PDC and directory-channel reasons do not exist — nothing goes to a directory; the head reasons stay (anchors,
// keys, the switch, a broken protection list) and one is added: source_mismatch — the directory is enabled (ldap.enabled)
// while the signed anchors say agents. It is a service reason like settings_invalid: /v1/status shows ok: false without
// closed_reason (the contract enum is not changed). So is settings_key_present — a settings key file lies in the
// service's key folder although no settings key is held without a directory (index.ts drops it): closed, also while
// sign-in is switched off, so that the gate reads the service as not ready until the file is taken away.
import { externalLdapChannel } from "@memory/shared/edge-settings";
import type { LdapConfig } from "@memory/shared/ldap";
import type { PasswordSource } from "@memory/wire/common";
import type { EdgeSettings } from "./settings.ts";

export const CLOSED_REASONS = ["threshold_unknown", "window_unknown", "pdc_unset", "pdc_unreachable", "counter_unreadable", "pso_unreadable",
  "tls_none", "no_keys", "anchors_invalid", "login_disabled"] as const;
/** Close reason by the contract authcheck-socket.yaml (ClosedReason). */
export type ClosedReason = (typeof CLOSED_REASONS)[number];

/** Service reasons beyond the contract: protection list out of bounds, group membership unreadable, edge.ad_pdc not the PDC emulator. */
export const INTERNAL_REASONS = ["settings_invalid", "groups_unreadable", "pdc_not_emulator"] as const;
export type InternalReason = (typeof INTERNAL_REASONS)[number];
/** Service reasons of the agents variant only: the directory is enabled, or a settings key file is there, while the anchors say agents. */
export const AGENTS_REASONS = ["source_mismatch", "settings_key_present"] as const;
export type AgentsReason = (typeof AGENTS_REASONS)[number];
export type ServiceClosedReason = ClosedReason | InternalReason | AgentsReason;

/** What the last directory call (password check or sweep) learned about the directory. */
export type DirectoryProblem = "pdc_unreachable" | "pdc_not_emulator" | "counter_unreadable" | "pso_unreadable" | "groups_unreadable";

export interface ClosedInput {
  anchorsOk: boolean;
  /** anchors' kid with a private key and a valid edge-auth signing key */
  keysOk: boolean;
  edge: Pick<EdgeSettings, "login_enabled" | "ad_lockout_threshold" | "ad_lockout_window_min" | "ad_pdc"> & Partial<Pick<EdgeSettings, "ldap_require_ldaps">>;
  ldap: Pick<LdapConfig, "tls_mode"> & Partial<Pick<LdapConfig, "insecure_ack">>;
  /** the effective security mode; none — as advanced */
  mode?: "basic" | "advanced";
  /** protection list (access and deny groups, decoys, off programs) in the DB out of bounds; in agents — off programs only */
  settingsInvalid?: boolean;
  /** where the outside password is checked, by the anchors the service verified; none — directory */
  source?: PasswordSource;
  /** ldap.enabled (agents: true is source_mismatch) */
  ldapEnabled?: boolean;
  /** a settings key file was found at start (agents: settings_key_present) */
  settingsKeyFound?: boolean;
}

/** Lasting close reason; null — by settings, keys and anchors, checking is possible. */
export function staticClosedReason(i: ClosedInput): ServiceClosedReason | null {
  if (!i.anchorsOk) return "anchors_invalid";
  if (i.source === "agents" && i.settingsKeyFound) return "settings_key_present";
  if (!i.keysOk) return "no_keys";
  if (!i.edge.login_enabled) return "login_disabled";
  if (i.settingsInvalid) return "settings_invalid";
  if (i.source === "agents") return i.ldapEnabled ? "source_mismatch" : null;
  if (i.edge.ad_lockout_threshold === -1) return "threshold_unknown";
  if (i.edge.ad_lockout_window_min === -1) return "window_unknown";
  if (!i.edge.ad_pdc) return "pdc_unset";
  if (externalLdapChannel(i.mode, i.ldap, i.edge.ldap_require_ldaps).level === "refuse") return "tls_none";
  return null;
}

/** /v1/status reason: the lasting one, else the last the directory found. */
export function statusClosedReason(i: ClosedInput, lastDirectoryProblem: DirectoryProblem | null): ServiceClosedReason | null {
  return staticClosedReason(i) ?? lastDirectoryProblem;
}

/** Service reason → closed_reason of the /v1/status answer; null — no field (ok: false says closed anyway). */
export function contractReason(r: ServiceClosedReason | null): ClosedReason | null {
  if (r === null || r === "settings_invalid" || r === "groups_unreadable" || r === "source_mismatch" || r === "settings_key_present") return null;
  return r === "pdc_not_emulator" ? "pdc_unreachable" : r;
}
