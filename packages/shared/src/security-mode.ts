// display names
// Stored value | Display name
// basic        | Standard
// advanced     | Hardened
import { createHash, createHmac } from "node:crypto";
import { tr } from "@memory/i18n/context";
import { SM } from "./messages/security-mode.ts";
import { canonicalJson, derivedKey, isWeakening, policyOf } from "./settings-policy.ts";
import { edgeSideAnchorsUnconfirmed, rootMadeOf } from "./edge-side-anchors.ts";

export type SecurityMode = "basic" | "advanced";
export const SECURITY_MODES: readonly SecurityMode[] = ["basic", "advanced"];
export const SECURITY_MODE_SETTING = "security.mode";
export const DOWNGRADE_DELAY_SETTING = "security.downgrade_delay_hours";
export const DOWNGRADE_DELAY_DEFAULT_H = 24;
export const DOWNGRADE_DELAY_MIN_H = 24;
export const DOWNGRADE_DELAY_MAX_H = 168;
export const DOWNGRADE_REASON_MIN = 20;

export const modeOf = (v: unknown): SecurityMode => (v === "advanced" ? "advanced" : "basic");

export const SECURITY_MODE_DISPLAY_NAMES = Object.freeze({
  basic: "Standard",
  advanced: "Hardened",
} as const satisfies Record<SecurityMode, string>);

export const securityModeDisplayName = (value: unknown) => SECURITY_MODE_DISPLAY_NAMES[modeOf(value)];

export const stricterMode = (a: SecurityMode, b: SecurityMode | null | undefined): SecurityMode => (a === "advanced" || b === "advanced" ? "advanced" : "basic");

interface FloorSource { floor: SecurityMode | null; serial: number | null }
let loaderFloor: FloorSource = { floor: null, serial: null };
let dbFloor: FloorSource | null = null;
export function setSecurityModeFloor(f: SecurityMode | null, serial: number | null = null): void { loaderFloor = { floor: f, serial }; }
export function setSecurityModeDbFloor(f: SecurityMode | null, serial: number | null): void { dbFloor = { floor: f, serial }; }
export function resetSecurityModeFloorForTests(): void { loaderFloor = { floor: null, serial: null }; dbFloor = null; }
export function securityModeFloor(): SecurityMode | null {
  return loaderFloor.floor === "advanced" || dbFloor?.floor === "advanced" ? "advanced" : null;
}

// ---------------------------------------------------------------- advanced refused in this release

/**
 * Reason of the refusal. This release refuses a new advanced floor and a switch to advanced mode because it cannot
 * establish that each service has independent database credentials. Existing floor values remain effective.
 */
export const ROLES_NOT_SPLIT = "roles_not_split";

/** Why the floor advanced is refused in this release (the draft and the loaders add what to do). */
export const ROLES_NOT_SPLIT_TEXT = "advanced is closed in this release (roles_not_split): it cannot check yet that every service has "
  + "its own database password — the gateway and the workers may still derive theirs from the shared PG_APP_PASSWORD, and then the "
  + "workers cannot confirm the anchors row independently of the gateway, so a signed floor advanced would switch advanced on "
  + "without that boundary";

let rolesSplitAssumed = false;

/**
 * The refusal of a floor advanced (ROLES_NOT_SPLIT_TEXT), or null when it may be applied. In this release it is always the
 * refusal.
 */
export function rolesSplitRefusal(): string | null {
  return rolesSplitAssumed ? null : ROLES_NOT_SPLIT_TEXT;
}

/**
 * Overrides the role-independence assumption for an isolated check. The default is false. No source of a package
 * calls it.
 */
export function assumeRolesSplitForTests(on: boolean): void { rolesSplitAssumed = on; }

export const gateModeOf = (v: unknown, f: SecurityMode | null = securityModeFloor()): SecurityMode => (v === "basic" && f !== "advanced" ? "basic" : "advanced");

export type LdapChannel = "ldaps" | "starttls" | "plain";
export type LdapChannelLevel = "ok" | "warn" | "refuse";
export type LdapChannelReason = "ldaps_required" | "plain_unacknowledged" | "plain_in_advanced";
export interface LdapChannelVerdict { level: LdapChannelLevel; channel: LdapChannel; reason?: LdapChannelReason }
export const LDAP_CHANNELS: readonly LdapChannel[] = ["ldaps", "starttls", "plain"];
export const LDAP_CHANNEL_KEYS = ["ldap.tls_mode", "ldap.insecure_ack", "edge.ldap_require_ldaps"] as const;

export function externalLdapChannel(mode: unknown, ldap: { tls_mode?: unknown; insecure_ack?: unknown }, requireLdaps: unknown): LdapChannelVerdict {
  const required = requireLdaps !== false;
  if (ldap.tls_mode === "ldaps") return { level: "ok", channel: "ldaps" };
  if (ldap.tls_mode === "starttls") return required ? { level: "refuse", channel: "starttls", reason: "ldaps_required" } : { level: "warn", channel: "starttls" };
  if (ldap.insecure_ack !== true) return { level: "refuse", channel: "plain", reason: "plain_unacknowledged" };
  if (mode !== "basic") return { level: "refuse", channel: "plain", reason: "plain_in_advanced" };
  if (required) return { level: "refuse", channel: "plain", reason: "ldaps_required" };
  return { level: "warn", channel: "plain" };
}

export const ldapChannelOf = (get: (path: string) => unknown, mode: unknown): LdapChannelVerdict =>
  externalLdapChannel(mode, { tls_mode: get("ldap.tls_mode"), insecure_ack: get("ldap.insecure_ack") }, get("edge.ldap_require_ldaps"));

export const LDAP_CHANNEL_WORDS: Readonly<Record<LdapChannel, string>> = { ldaps: "LDAPS", starttls: "StartTLS", get plain() { return tr(SM.noEncryption); } };

/** The risk of an unencrypted directory channel in basic, as the gate profile shows it. */
export const ldapPlainRiskText = (): string => tr(SM.ldapPlainRisk);

export interface SettingsReader { get<T>(path: string, fallback: T): T; securityMode?(): SecurityMode }

export function effectiveMode(s: SettingsReader, f: SecurityMode | null = securityModeFloor()): SecurityMode {
  const own = typeof s.securityMode === "function" ? s.securityMode() : modeOf(s.get<unknown>(SECURITY_MODE_SETTING, "basic"));
  return stricterMode(own, f);
}

export function approvalsRequired(app: { settings: SettingsReader }): boolean {
  return effectiveMode(app.settings) === "advanced";
}

export const ADVANCED_SESSION_MAX_MIN = 60;
export const ADVANCED_SESSION_IDLE_MIN = 15;

const atMost = (limit: number) => (v: unknown): unknown => (typeof v === "number" && Number.isFinite(v) && v < limit ? v : limit);

export const ADVANCED_LAYER: Readonly<Record<string, (v: unknown) => unknown>> = {
  "admin.webauthn_required": () => true,
  "admin.system_key_admin": () => false,
  "admin.local_login": (v) => (v === "off" ? "off" : "breakglass"),
  "admin.second_signature": () => "on",
  "admin.auditor_key_access": () => false,
  "admin.service_keys_by_fingerprint": () => true,
  "admin.session_max_min": atMost(ADVANCED_SESSION_MAX_MIN),
  "admin.session_idle_min": atMost(ADVANCED_SESSION_IDLE_MIN),
};

export const ADVANCED_SET_VALUES: ReadonlyArray<{ category: "admin"; key: string; value: unknown }> = [
  { category: "admin", key: "webauthn_required", value: true },
  { category: "admin", key: "system_key_admin", value: false },
  { category: "admin", key: "local_login", value: "breakglass" },
  { category: "admin", key: "second_signature", value: "on" },
  { category: "admin", key: "auditor_key_access", value: false },
  { category: "admin", key: "service_keys_by_fingerprint", value: true },
  { category: "admin", key: "session_max_min", value: ADVANCED_SESSION_MAX_MIN },
  { category: "admin", key: "session_idle_min", value: ADVANCED_SESSION_IDLE_MIN },
];

export function advancedTargets(get: (path: string) => unknown): Array<{ category: "admin"; key: string; value: unknown }> {
  return ADVANCED_SET_VALUES.map((v) => ({ ...v, value: ADVANCED_LAYER[`${v.category}.${v.key}`]!(get(`${v.category}.${v.key}`) ?? null) }));
}

export interface HumanSessionCaller {
  sessionId: string | null;
  personId: string | null;
  authMethod: string;
  breakglassWindowId: string | null;
  /**
   * A personal administrator without a directory: a local panel sign-in with the panel's own code, outside an
   * emergency window, of a login linked to an active card and confirmed in personal_admins, while the directory is not
   * enabled and the mode is basic. Computed by the gateway where a session becomes a caller, on every request; absent — no.
   */
  personalLocal?: boolean;
}

export function isHumanSession(a: HumanSessionCaller | null | undefined): boolean {
  return !!a && !!a.sessionId && !!a.personId && !a.breakglassWindowId
    && (a.authMethod === "sso" || a.authMethod === "sso_webauthn" || (a.authMethod === "local" && a.personalLocal === true));
}

/**
 * Which rule makes a panel session personal: "sso" — through the identity provider (a directory, or the advanced mode);
 * "local" — while the directory is not enabled and the mode is basic, also a confirmed personal administrator of the panel.
 * ldapEnabled — the value of ldap.enabled.
 */
export type PersonalRule = "sso" | "local";
export function personalRuleOf(ldapEnabled: unknown, mode: SecurityMode): PersonalRule {
  return ldapEnabled !== true && mode === "basic" ? "local" : "sso";
}

export const HUMAN_SESSION_REQUIRED_TEXT =
  "Only an administrator in a personal session through the identity provider makes this change: the system key, a tool session, emergency access and admin@local do not qualify";
/** The refusal text while the rule in force is "local" (personalRuleOf). */
export const HUMAN_SESSION_REQUIRED_LOCAL_TEXT =
  "Only a personal administrator makes this change: a panel login linked to a person, signed in with its own code and confirmed on the server (memory-admin personal-admin confirm). The system key, a tool session, emergency access, a recovery code and admin@local do not qualify";

export const EXTERNAL_FLAGS = ["edge.export_enabled", "edge.login_enabled", "edge.c2_enabled"] as const;
export type ExternalFlag = (typeof EXTERNAL_FLAGS)[number];
export const LOGIN_FLAGS: readonly ExternalFlag[] = ["edge.login_enabled", "edge.c2_enabled"];

export type Getter = (path: string) => unknown;

const nonEmptyList = (v: unknown): boolean => Array.isArray(v) && v.length > 0;

export const ALERT_MAIL_RE = /^[^\s@<>()",;:\\[\]]{1,64}@[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/i;
export function deliverableRecipients(v: unknown): string[] {
  const list = (Array.isArray(v) ? v : []).filter((x): x is string => typeof x === "string").map((x) => x.trim().toLowerCase()).filter((x) => ALERT_MAIL_RE.test(x));
  return [...new Set(list)];
}
const setNumber = (v: unknown): boolean => typeof v === "number" && Number.isFinite(v) && v !== -1;

export function hostInServers(servers: unknown, host: unknown): boolean {
  const h = typeof host === "string" ? host.trim().toLowerCase() : "";
  return h !== "" && Array.isArray(servers) && servers.some((x) => typeof x === "string" && x.trim().toLowerCase() === h);
}
function pdcOk(g: Getter): boolean {
  const pdc = g("edge.ad_pdc");
  return typeof pdc === "string" && pdc.trim() !== "" && hostInServers(g("ldap.servers"), pdc);
}

/**
 * The kind of a reason that keeps access from outside closed. needed — without it the access cannot work, or would work
 * without the product's own structure: it refuses in both modes. advice — a protection the product recommends and a
 * person may decide against: in basic it never refuses (a save goes through and says it), in advanced it refuses.
 */
export type GateReasonKind = "needed" | "advice";
const ADVICE_IN_BASIC: Readonly<Record<SecurityMode, GateReasonKind>> = Object.freeze({ basic: "advice", advanced: "needed" });

/**
 * A setting condition of a gate. kind — its kind per mode (absent: needed in both); advice — what is weaker, what that
 * means and where to change it, said when the condition is unmet and is advice in the mode.
 */
export interface GateSettingCondition { id: string; keys: readonly string[]; ok: (get: Getter) => boolean; title: string; failTitle?: (get: Getter) => string;
                                        kind?: Readonly<Record<SecurityMode, GateReasonKind>>; advice?: string }
export const conditionKind = (c: Pick<GateSettingCondition, "kind">, mode: SecurityMode): GateReasonKind => c.kind?.[mode] ?? "needed";

/** The reason of an external sign-in profile weaker than its baseline that nobody confirmed (advice in basic). */
export const PROFILE_UNCONFIRMED = "external_profile_unconfirmed";
/** The reasons that are advice in basic: three setting conditions of the gate and the unconfirmed profile. */
export const BASIC_ADVICE_REASONS: readonly string[] = Object.freeze(["setting_c2_quota_enforce", "setting_c2_pause", "setting_spray_auto_pause", PROFILE_UNCONFIRMED]);
/** The kind of a reason code (a GateFailure reason, or external_profile_unconfirmed) in a mode. */
export const reasonKind = (reason: string, mode: SecurityMode): GateReasonKind => (mode === "basic" && BASIC_ADVICE_REASONS.includes(reason) ? "advice" : "needed");
/**
 * The keys of the profile whose unconfirmed weakening stays needed in basic too: the second factor for sign-in from
 * outside (no agent connects from outside without it). Every other key of the profile is advice in basic.
 */
export const PROFILE_NEEDED_KEYS: readonly string[] = Object.freeze(["edge.mfa_mode"]);
/** The kind of one unconfirmed key of the profile in a mode: needed in advanced; in basic needed only for PROFILE_NEEDED_KEYS. */
export const profileKeyKind = (key: string, mode: SecurityMode): GateReasonKind =>
  (reasonKind(PROFILE_UNCONFIRMED, mode) === "needed" || PROFILE_NEEDED_KEYS.includes(key) ? "needed" : "advice");
/** The advice of an unconfirmed profile: the keys only, never a value. */
export const profileAdviceTitle = (keys: readonly string[]): string => tr(SM.adviceProfileUnconfirmed, { keys: keys.join(", ") });

const LDAP_REFUSE_TITLES: Readonly<Record<LdapChannelReason, string>> = {
  get ldaps_required() { return tr(SM.theDirectoryConnectionDoesNotUse); },
  get plain_unacknowledged() { return tr(SM.theDirectoryConnectionIsUnencryptedAnd); },
  get plain_in_advanced() { return tr(SM.advancedModeDisallowsAnUnencryptedDirectory); },
};

/**
 * Alert e-mail works: conditions of sign-in and writing from outside in the advanced mode only. In basic they are no
 * conditions; the gate shows the warning alert_mail instead (gateWarnings).
 */
export const ALERT_MAIL_CONDITIONS: readonly GateSettingCondition[] = [
  { id: "alerts_mail", keys: ["smtp.enabled"], ok: (g) => g("smtp.enabled") === true, get title() { return tr(SM.alertEMailIsEnabledSmtp); } },
  { id: "alert_recipients", keys: ["admin.alert_recipients"], ok: (g) => deliverableRecipients(g("admin.alert_recipients")).length > 0, get title() { return tr(SM.alertRecipientsAreSetAdminAlert); } },
];
const ADVANCED_LDAP: readonly GateSettingCondition[] = [
  { id: "ldaps", keys: ["ldap.tls_mode"], ok: (g) => g("ldap.tls_mode") === "ldaps", get title() { return tr(SM.directoryUsesLdapsOnlyLdapTls); } },
  { id: "require_ldaps", keys: ["edge.ldap_require_ldaps"], ok: (g) => g("edge.ldap_require_ldaps") === true, get title() { return tr(SM.externalSignInRequiresLdapsEdge); } },
];
const BASIC_LDAP: readonly GateSettingCondition[] = [
  { id: "ldap_channel", keys: LDAP_CHANNEL_KEYS, ok: (g) => ldapChannelOf(g, "basic").level !== "refuse",
    get title() { return tr(SM.theDirectoryChannelIsAllowedBy); },
    failTitle: (g) => { const v = ldapChannelOf(g, "basic"); return v.reason ? LDAP_REFUSE_TITLES[v.reason] : tr(SM.theModeDoesNotAllowThe); } },
];
const TAIL: readonly GateSettingCondition[] = [
  { id: "lockout_threshold", keys: ["edge.ad_lockout_threshold"], ok: (g) => setNumber(g("edge.ad_lockout_threshold")), get title() { return tr(SM.adLockoutThresholdIsSetEdge); } },
  { id: "lockout_window", keys: ["edge.ad_lockout_window_min"], ok: (g) => setNumber(g("edge.ad_lockout_window_min")), get title() { return tr(SM.adLockoutWindowIsSetEdge); } },
  { id: "pdc", keys: ["edge.ad_pdc", "ldap.servers"], ok: pdcOk, get title() { return tr(SM.pdcIsSetAndMatchesA); },
    failTitle: (g) => typeof g("edge.ad_pdc") === "string" && (g("edge.ad_pdc") as string).trim() !== ""
      ? tr(SM.pdcEdgeAdPdcDoesNot)
      : tr(SM.pdcIsSetEdgeAdPdc) },
  { id: "spray_auto_pause", keys: ["edge.spray_auto_pause"], ok: (g) => g("edge.spray_auto_pause") === true, get title() { return tr(SM.automaticPauseOnPasswordSprayingIs); },
    kind: ADVICE_IN_BASIC, get advice() { return tr(SM.adviceSprayAutoPauseOff); } },
  { id: "deny_admin_count", keys: ["edge.deny_admin_count"], ok: (g) => g("edge.deny_admin_count") === true, get title() { return tr(SM.adAdministratorsCannotSignInFrom); } },
  { id: "login_groups", keys: ["edge.login_groups"], ok: (g) => nonEmptyList(g("edge.login_groups")), get title() { return tr(SM.signInGroupsAreSetEdge); } },
  { id: "admin_sso", keys: ["admin.sso_login_enabled"], ok: (g) => g("admin.sso_login_enabled") === true, get title() { return tr(SM.singleSignOnIsEnabledFor); } },
];

export const LOGIN_SETTING_CONDITIONS: readonly GateSettingCondition[] = [...ALERT_MAIL_CONDITIONS, ...ADVANCED_LDAP, ...TAIL];
export const BASIC_LOGIN_SETTING_CONDITIONS: readonly GateSettingCondition[] = [...BASIC_LDAP, ...TAIL];

/**
 * The variant of the outside password (the signed edge anchors' password_source). Without a directory ("agents") the
 * gate of sign-in names no directory key: of the tail only spray_auto_pause stays, and in advanced the alert e-mail
 * conditions; lockout, PDC, the LDAP channel, deny_admin_count, login_groups and admin_sso are no conditions there.
 */
export type PasswordSourceVariant = "directory" | "agents";
let sourceNoted: PasswordSourceVariant = "directory";
/** Noted by the gateway from the verified edge document on every administrator request; the default of the functions below. */
export const notePasswordSource = (v: unknown): void => { sourceNoted = v === "agents" ? "agents" : "directory"; };
export const passwordSourceNoted = (): PasswordSourceVariant => sourceNoted;
const AGENTS_TAIL: readonly GateSettingCondition[] = TAIL.filter((c) => c.id === "spray_auto_pause");
export const AGENTS_LOGIN_SETTING_CONDITIONS: readonly GateSettingCondition[] = [...ALERT_MAIL_CONDITIONS, ...AGENTS_TAIL];
export const BASIC_AGENTS_LOGIN_SETTING_CONDITIONS: readonly GateSettingCondition[] = [...AGENTS_TAIL];

/** The four pause thresholds of writing from outside (contracts/edge/calls.md 13.2). */
export const C2_PAUSE_FIELDS = ["deletes_per_hour", "deletes_per_day", "changes_per_hour", "changes_per_day"] as const;
const pauseComplete = (v: unknown): boolean => !!v && typeof v === "object" && !Array.isArray(v)
  && C2_PAUSE_FIELDS.every((k) => { const x = (v as Record<string, unknown>)[k]; return typeof x === "number" && Number.isInteger(x) && x >= 1; });

/** The setting conditions of edge.c2_enabled on top of those of the sign-in (calls.md 12.2, points 2, 5, 6, 7). */
export const C2_SETTING_CONDITIONS: readonly GateSettingCondition[] = [
  { id: "c2_login_export", keys: ["edge.login_enabled", "edge.export_enabled"], ok: (g) => g("edge.login_enabled") === true && g("edge.export_enabled") === true,
    get title() { return tr(SM.c2NeedsLoginAndExport); } },
  { id: "c2_quota_enforce", keys: ["edge.quota_mode"], ok: (g) => g("edge.quota_mode") === "enforce", get title() { return tr(SM.c2NeedsQuotaEnforce); },
    kind: ADVICE_IN_BASIC, get advice() { return tr(SM.adviceQuotaObserve); } },
  { id: "c2_actions", keys: ["edge.c2_actions"], ok: (g) => nonEmptyList(g("edge.c2_actions")), get title() { return tr(SM.c2NeedsActions); } },
  // an incomplete value is no failure: the executor takes the product threshold for a missing field (edge-calls/limits.ts)
  { id: "c2_pause", keys: ["edge.c2_pause"], ok: (g) => pauseComplete(g("edge.c2_pause")), get title() { return tr(SM.c2NeedsPause); },
    kind: ADVICE_IN_BASIC, get advice() { return tr(SM.adviceC2PauseIncomplete); } },
];
const C2_ADVANCED: readonly GateSettingCondition[] = [...LOGIN_SETTING_CONDITIONS, ...C2_SETTING_CONDITIONS];
const C2_BASIC: readonly GateSettingCondition[] = [...BASIC_LOGIN_SETTING_CONDITIONS, ...C2_SETTING_CONDITIONS];
const C2_AGENTS_ADVANCED: readonly GateSettingCondition[] = [...AGENTS_LOGIN_SETTING_CONDITIONS, ...C2_SETTING_CONDITIONS];
const C2_AGENTS_BASIC: readonly GateSettingCondition[] = [...BASIC_AGENTS_LOGIN_SETTING_CONDITIONS, ...C2_SETTING_CONDITIONS];

export const settingConditionsOf = (flag: ExternalFlag, mode: SecurityMode, variant: PasswordSourceVariant = passwordSourceNoted()): readonly GateSettingCondition[] =>
  flag === "edge.export_enabled" ? []
    : variant === "agents"
      ? (flag === "edge.c2_enabled" ? (mode === "basic" ? C2_AGENTS_BASIC : C2_AGENTS_ADVANCED) : mode === "basic" ? BASIC_AGENTS_LOGIN_SETTING_CONDITIONS : AGENTS_LOGIN_SETTING_CONDITIONS)
      : flag === "edge.c2_enabled" ? (mode === "basic" ? C2_BASIC : C2_ADVANCED)
        : mode === "basic" ? BASIC_LOGIN_SETTING_CONDITIONS : LOGIN_SETTING_CONDITIONS;

/** The advice of a gate in basic (gateAdvice): the reason code of the condition, as externalGate gives it in advanced. */
export type GateAdviceId = "setting_c2_quota_enforce" | "setting_c2_pause" | "setting_spray_auto_pause" | typeof PROFILE_UNCONFIRMED;
/** A yellow line of a gate: a warning, or advice (keys — the settings behind it; never a value). */
export interface GateWarning { id: "ldap_plain" | "ldap_starttls" | "alert_mail" | "personal_admin" | GateAdviceId; title: string; detail?: string; keys?: readonly string[] }
export const isGateAdvice = (w: Pick<GateWarning, "id">): boolean => BASIC_ADVICE_REASONS.includes(w.id);

/**
 * The advice of a flag in the mode: its advice-kind setting conditions that are unmet, each with its own sentence and
 * keys. In advanced, and for the export — none (in advanced the same conditions refuse, externalGate).
 */
export function gateAdvice(get: Getter, flag: ExternalFlag, mode: SecurityMode, variant: PasswordSourceVariant = passwordSourceNoted()): GateWarning[] {
  if (flag === "edge.export_enabled" || mode !== "basic") return [];
  return settingConditionsOf(flag, mode, variant).filter((c) => conditionKind(c, mode) === "advice" && !c.ok(get))
    .map((c) => ({ id: `setting_${c.id}` as GateAdviceId, title: c.advice ?? c.title, keys: [...c.keys] }));
}
export const ldapPlainWarning = (): string => tr(SM.ldapPlainWarning);
export const alertMailWarning = (): string => tr(SM.alertMailWarning);

/** Alert e-mail works: mail is on, a recipient the queue accepts is set, and a high alert letter went out recently. */
export function alertMailWorks(get: Getter, facts: Pick<GateFacts, "alertMailOk">): boolean {
  return ALERT_MAIL_CONDITIONS.every((c) => c.ok(get)) && facts.alertMailOk === true;
}
export const ldapStarttlsWarning = (): string => tr(SM.ldapStarttlsWarning);

export const ldapReportedPlainWarning = (): string => tr(SM.ldapReportedPlainWarning);
export const ldapReportedStarttlsWarning = (): string => tr(SM.ldapReportedStarttlsWarning);
const CHANNEL_RANK: Readonly<Record<LdapChannel, number>> = { plain: 0, starttls: 1, ldaps: 2 };

/**
 * The yellow warnings of a gate in basic: the directory channel allowed with a reservation, and, when the facts are given,
 * alert e-mail that does not work (alert_mail); after them the advice of the flag (gateAdvice). In advanced and for the
 * export — none.
 */
export function gateWarnings(get: Getter, flag: ExternalFlag, mode: SecurityMode, reported?: unknown,
                             facts?: Pick<GateFacts, "alertMailOk" | "passwordSource" | "personalAdmins">): GateWarning[] {
  if (flag === "edge.export_enabled" || mode !== "basic") return [];
  const variant = facts?.passwordSource ?? passwordSourceNoted();
  // without a directory: no directory channel to warn about; nobody confirmed as a personal administrator is said with
  // the command that confirms the first one (no condition: the closed side needs nobody)
  if (variant === "agents") {
    const out: GateWarning[] = [];
    if (facts && !alertMailWorks(get, facts)) out.push({ id: "alert_mail", title: alertMailWarning() });
    if (facts?.personalAdmins === 0 && get("ldap.enabled") !== true) out.push({ id: "personal_admin", title: tr(SM.noPersonalAdmin) });
    return [...out, ...gateAdvice(get, flag, mode, variant)];
  }
  const v = ldapChannelOf(get, "basic");
  const out: GateWarning[] = [];
  const said = typeof reported === "string" ? (LDAP_CHANNEL_WORDS as Record<string, string>)[reported] ?? tr(SM.channelUnrecognized) : null;
  if (v.level === "warn")
    out.push({ id: v.channel === "plain" ? "ldap_plain" : "ldap_starttls", title: v.channel === "plain" ? ldapPlainWarning() : ldapStarttlsWarning(),
               ...(said ? { detail: tr(SM.signInCheckServiceReportsConnection, { said: said }) } : {}) });
  const rep = reported === "plain" || reported === "starttls" ? reported : null;
  if (rep && CHANNEL_RANK[rep] < CHANNEL_RANK[v.channel])
    out.push({ id: rep === "plain" ? "ldap_plain" : "ldap_starttls", title: rep === "plain" ? ldapReportedPlainWarning() : ldapReportedStarttlsWarning(),
               detail: tr(SM.signInCheckServiceReportsConnection2, { value: LDAP_CHANNEL_WORDS[rep], value2: LDAP_CHANNEL_WORDS[v.channel] }) });
  if (facts && !alertMailWorks(get, facts)) out.push({ id: "alert_mail", title: alertMailWarning() });
  return [...out, ...gateAdvice(get, flag, mode, variant)];
}

export interface HeartbeatFact {
  run_mode: string; fresh: boolean; detail: Record<string, unknown>;
  age_sec?: number;
}
export interface GateFacts {
  heartbeats: Readonly<Record<string, HeartbeatFact | undefined>>;
  reconcile: Record<string, unknown> | null;
  alertMailOk: boolean;
  adminListenerUnix: boolean;
  edgeAnchorsSerial: number | null;
  /** This gateway opened the `calls` listener on a unix socket and holds its token verifier (edge.c2_enabled only). */
  callsListener?: boolean;
  authcheckSettingsDigest?: string | null | typeof AUTHCHECK_SETTINGS_UNREAD;
  authcheckSettingsPending?: readonly string[];
  /** The variant of the edge document the gateway verified; absent — not compared (directory). */
  passwordSource?: PasswordSourceVariant;
  /** The variant of the newest applied edge anchors row (anchors_applied.password_source; none or null — directory). */
  appliedPasswordSource?: PasswordSourceVariant | null;
  /** Live rows of personal_admins (the warning personal_admin); absent — unknown, no warning. */
  personalAdmins?: number;
}

/**
 * The three sources of the variant: the sign-in check's heartbeat (detail.password_source; absent — directory), the
 * edge document the gateway verified and the newest applied edge anchors row. null — they agree (or the gateway's is
 * not given); otherwise what each says.
 */
export function passwordSourceDisagreement(ac: HeartbeatFact | undefined, facts: Pick<GateFacts, "passwordSource" | "appliedPasswordSource">):
    { heartbeat: PasswordSourceVariant; document: PasswordSourceVariant; applied: PasswordSourceVariant } | null {
  if (facts.passwordSource === undefined) return null;
  const heartbeat: PasswordSourceVariant = ac?.detail?.password_source === "agents" ? "agents" : "directory";
  const applied: PasswordSourceVariant = facts.appliedPasswordSource === "agents" ? "agents" : "directory";
  return heartbeat === facts.passwordSource && applied === facts.passwordSource ? null : { heartbeat, document: facts.passwordSource, applied };
}

export const AUTHCHECK_PDC_MAX_AGE_SEC = 600;
export const AUTHCHECK_SETTINGS_UNREAD = "unread" as const;
export const AUTHCHECK_READINESS_EDGE_KEYS: readonly string[] = ["ad_pdc", "ad_lockout_threshold", "ad_lockout_window_min", "badpwd_reserve_min",
  "password_failures_per_window", "password_window_min", "ldap_require_ldaps"];
export function authcheckReadinessKey(path: string): boolean {
  if (path.startsWith("ldap.")) return true;
  return path.startsWith("edge.") && AUTHCHECK_READINESS_EDGE_KEYS.includes(path.slice(5));
}
export const readinessRowsSql = (t: string, param: string): string => `(${t}.category = 'ldap' OR (${t}.category = 'edge' AND ${t}.key = ANY(${param}::text[])))`;
export const readinessDigestSql = (t: string): string =>
  `encode(sha256(convert_to(coalesce(string_agg(${t}.category || '.' || ${t}.key || '=' || coalesce(${t}.value::text, 'null') || '/' || coalesce(${t}.enc_kid, ''), chr(10) ORDER BY ${t}.category, ${t}.key), ''), 'UTF8')), 'hex')`;

const DIGEST = /^[0-9a-f]{64}$/;
function authcheckNotReady(ac: HeartbeatFact | undefined, facts: GateFacts, mode: SecurityMode): { title: string; keys?: readonly string[] } | null {
  const d = ac?.detail ?? {};
  const closed = d.closed_reason ?? null;
  if (passwordSourceDisagreement(ac, facts)) return { title: tr(SM.passwordSourceDisagrees) };
  // without a directory (the gateway's document and the heartbeat both say agents) there is no PDC to demand
  const agents = facts.passwordSource === "agents" && d.password_source === "agents";
  if (!ac?.fresh || d.sweep_ok !== true || (!agents && d.pdc_emulator !== true) || d.budgets_ok !== true || (closed !== null && closed !== "login_disabled"))
    return { title: tr(SM.theSignInCheckHasNot) };
  const age = d.pdc_checked_age_sec;
  const row = typeof ac.age_sec === "number" && Number.isFinite(ac.age_sec) ? Math.max(0, ac.age_sec) : 0;
  const total = typeof age === "number" && Number.isFinite(age) && age >= 0 ? age + row : Number.NaN;
  if (!agents && !(total <= AUTHCHECK_PDC_MAX_AGE_SEC))
    return { title: tr(SM.theSignInCheckSPdc) };
  if (d.security_mode !== mode)
    return { title: tr(SM.theSignInCheckReportsOn) };
  const pending = facts.authcheckSettingsPending ?? [];
  if (pending.length)
    return { title: tr(SM.thisBatchAlsoChangesDirectoryPdc), keys: pending };
  const want = facts.authcheckSettingsDigest;
  if (want !== undefined && want !== null) {
    const seen = d.settings_digest;
    if (want === AUTHCHECK_SETTINGS_UNREAD || !DIGEST.test(want) || typeof seen !== "string" || seen !== want)
      return { title: tr(SM.theSignInCheckHasNot2) };
  }
  return null;
}

export interface GateFailure { flag: ExternalFlag; reason: string; title: string; keys?: readonly string[] }

export const EXPORT_SERVICES = ["exporter", "intake", "reconciler"] as const;

/**
 * memory-callexec reports in its heartbeat that it can open calls and check them (calls.md 12.2, point 3): a private key
 * for a call kid of the applied anchors, and the edge-mcp signing keys the anchors carry. Silence is not a yes.
 */
export function callexecReady(h: HeartbeatFact | undefined): boolean {
  const d = h?.detail ?? {};
  return !!h?.fresh && Array.isArray(d.call_kids) && d.call_kids.length > 0 && typeof d.sign_keys === "number" && d.sign_keys > 0;
}

/**
 * The executor runs with the applied anchors, not older ones (as the exporter): after a rotation that retires a signing
 * key, an executor still on the earlier serial would accept that key until its not_after.
 */
export function callexecAnchorsCurrent(h: HeartbeatFact | undefined, applied: number | null): boolean {
  const serial = h?.detail?.anchors_serial;
  return typeof serial === "number" && (applied === null || serial >= applied);
}

/**
 * The latest reconciliation keeps nothing closed. Records missing outside do not refuse the export alone: only the export
 * can send them, and with it off no later run counts them again (a restored database whose copy had the export off).
 * An unfinished revocation (`revoke: pending`) does not refuse either: with the export off no run would finish it, and the
 * exporter sends its first watermark only after a clean run over the new full sync (edge-sync/src/lib/sweep.ts).
 */
export function reconcileClean(r: Record<string, unknown> | null, flag?: ExternalFlag): boolean {
  if (!r) return true;
  const n = (k: string) => (typeof r[k] === "number" ? (r[k] as number) : 0);
  return !r.error_code && n("extra") === 0 && (flag === "edge.export_enabled" || n("missing") === 0) && n("canary") === 0 && r.revoke !== "failed";
}

/**
 * What keeps a flag closed in the mode: only the reasons that refuse there. An advice-kind condition (conditionKind) is
 * not among them in basic; gateAdvice says it next to this answer.
 */
export function externalGate(get: Getter, facts: GateFacts, flag: ExternalFlag, mode: SecurityMode): GateFailure[] {
  const out: GateFailure[] = [];
  const hb = (s: string) => facts.heartbeats[s];
  const container = (s: string) => { const h = hb(s); return !!h && h.fresh && h.run_mode === "container"; };
  const services = flag === "edge.export_enabled" ? [...EXPORT_SERVICES] : flag === "edge.c2_enabled" ? [...EXPORT_SERVICES, "memory-authcheck", "memory-callexec"]
    : [...EXPORT_SERVICES, "memory-authcheck"];
  const notContainer = services.filter((s) => !container(s));
  if (notContainer.length) out.push({ flag, reason: "run_mode_user", title: tr(SM.servicesAreOutsideTheContainerOr, { notContainer: notContainer.join(", ") }) });
  const ex = hb("exporter");
  const serial = typeof ex?.detail?.anchors_serial === "number" ? (ex.detail.anchors_serial as number) : null;
  if (!ex?.fresh || serial === null || (facts.edgeAnchorsSerial !== null && serial < facts.edgeAnchorsSerial))
    out.push({ flag, reason: "anchors_unknown", title: tr(SM.exporterHasNotConfirmedTheCurrent) });
  const side = edgeSideAnchorsUnconfirmed(facts.heartbeats, facts.edgeAnchorsSerial);
  if (side.length) out.push({ flag, reason: "anchors_unknown", title: tr(SM.edgeAndBridgeHaveNotConfirmed, { side: side.join(", ") }) });
  if (!reconcileClean(facts.reconcile, flag)) out.push({ flag, reason: "reconcile_dirty", title: tr(SM.theLatestEdgeReconciliationDidNot) });
  for (const c of settingConditionsOf(flag, mode, facts.passwordSource ?? passwordSourceNoted())) if (conditionKind(c, mode) === "needed" && !c.ok(get)) out.push({ flag, reason: `setting_${c.id}`, title: c.failTitle?.(get) ?? c.title, keys: c.keys });
  if (flag !== "edge.export_enabled") {
    if (mode !== "basic" && !facts.alertMailOk) out.push({ flag, reason: "alert_mail_stale", title: tr(SM.noHighAlertEMailWas) });
    const nr = authcheckNotReady(hb("memory-authcheck"), facts, mode);
    if (nr) out.push({ flag, reason: "authcheck_not_ready", title: nr.title, ...(nr.keys ? { keys: [...nr.keys] } : {}) });
    if (!facts.adminListenerUnix) out.push({ flag, reason: "admin_listener", title: tr(SM.theAdminListenerIsNotIsolated) });
  }
  if (flag === "edge.c2_enabled") {
    if (!callexecReady(hb("memory-callexec"))) out.push({ flag, reason: "callexec_not_ready", title: tr(SM.c2CallexecNotReady) });
    else if (!callexecAnchorsCurrent(hb("memory-callexec"), facts.edgeAnchorsSerial)) out.push({ flag, reason: "anchors_unknown", title: tr(SM.c2CallexecAnchorsOld) });
    if (facts.callsListener !== true) out.push({ flag, reason: "calls_listener", title: tr(SM.c2CallsListenerClosed) });
  }
  return out;
}

function gateBreaks(future: Getter, current: Getter, changed: ReadonlySet<string>, mode: SecurityMode, variant: PasswordSourceVariant,
                    kind: GateReasonKind): Array<{ key: string; flag: ExternalFlag; condition: string }> {
  const out: Array<{ key: string; flag: ExternalFlag; condition: string }> = [];
  for (const flag of EXTERNAL_FLAGS) {
    if (future(flag) !== true || current(flag) !== true) continue;
    for (const c of settingConditionsOf(flag, mode, variant)) {
      // closing sign-in or the export, or emptying the actions, closes writing with it (the database trigger
      // settings_c2_close of 14-c2-intake.sql): such a change is not refused
      if (flag === "edge.c2_enabled" && C2_CLOSED_BY_DB.has(c.id)) continue;
      if (conditionKind(c, mode) !== kind) continue;
      const touched = c.keys.filter((k) => changed.has(k));
      if (touched.length && !c.ok(future)) for (const key of touched) out.push({ key, flag, condition: c.id });
    }
  }
  return out;
}

/**
 * While a flag is on, the changes of this batch that would break one of its needed-kind conditions (refused:
 * external_gate_would_break). An advice-kind condition is not among them in basic: gateBreakAdvice names it.
 */
export function gateWouldBreak(future: Getter, current: Getter, changed: ReadonlySet<string>, mode: SecurityMode,
                               variant: PasswordSourceVariant = passwordSourceNoted()): Array<{ key: string; flag: ExternalFlag; condition: string }> {
  return gateBreaks(future, current, changed, mode, variant, "needed");
}

/** The same for the advice-kind conditions (basic only): such a change is saved with the advice. */
export function gateBreakAdvice(future: Getter, current: Getter, changed: ReadonlySet<string>, mode: SecurityMode,
                                variant: PasswordSourceVariant = passwordSourceNoted()): Array<{ key: string; flag: ExternalFlag; condition: string }> {
  return mode === "basic" ? gateBreaks(future, current, changed, mode, variant, "advice") : [];
}
/** The conditions of edge.c2_enabled whose break turns writing off in the same transaction instead of being refused. */
export const C2_CLOSED_BY_DB: ReadonlySet<string> = new Set(["c2_login_export", "c2_actions"]);
export const EXTERNAL_GATE_WOULD_BREAK = "external_gate_would_break";
export const EXTERNAL_GATE_WOULD_BREAK_TEXT = "while the external perimeter is open, this change would weaken a condition for opening it. Close the perimeter first";

/**
 * The actions writing from outside opens with when the product opens it together with sign-in from outside (calls.md
 * 12.1): new records and corrections of the caller's own records, proposals for others' records. No delete, close,
 * bulk, meeting or project action.
 */
export const C2_DEFAULT_ACTIONS: readonly string[] = Object.freeze(["note", "text_file", "document", "correct_own", "suggest_correction"]);

/**
 * The profile baseline of a key whose reference is not its seed default: edge.c2_actions is measured against
 * C2_DEFAULT_ACTIONS, so a list within it needs no confirmation of the profile and any other action still does. Every
 * other key is measured against its seed default.
 */
export const PROFILE_BASELINES: Readonly<Record<string, unknown>> = Object.freeze({ "edge.c2_actions": C2_DEFAULT_ACTIONS });

// edge.c2_actions: what agents from outside may write — a person decides it, like who signs in (calls.md 12.1); in the
// profile circle of the sign-in flags it is measured against C2_DEFAULT_ACTIONS (PROFILE_BASELINES), not its seed default
export const GROUP1_KEYS: readonly string[] = ["edge.login_enabled", "edge.export_enabled", "edge.c2_enabled", "edge.login_groups", "edge.deny_groups", "edge.deny_admin_count", "edge.c2_actions",
  "edge.agents_admit_default", "edge.agents_idle_days"];
/** The keys of GROUP1_KEYS that name the directory: in the group only in the variant directory. */
export const GROUP1_DIRECTORY_KEYS: readonly string[] = ["edge.login_groups", "edge.deny_groups", "edge.deny_admin_count"];
/** The keys of GROUP1_KEYS that exist only without a directory: in the group only in the variant agents. */
export const GROUP1_AGENTS_KEYS: readonly string[] = ["edge.agents_admit_default", "edge.agents_idle_days"];
export const group1KeysOf = (variant: PasswordSourceVariant = passwordSourceNoted()): readonly string[] =>
  GROUP1_KEYS.filter((k) => (variant === "agents" ? !GROUP1_DIRECTORY_KEYS.includes(k) : !GROUP1_AGENTS_KEYS.includes(k)));

/** directory — the entry names a directory key: it applies only in the variant directory. */
interface CoreEntry { key: string | RegExp; rule?: string; directory?: true }

const CORE_WHILE_LOGIN: readonly CoreEntry[] = [
  { key: "ldap.tls_mode", directory: true }, { key: "edge.ldap_require_ldaps", directory: true }, { key: "edge.ad_lockout_threshold", directory: true },
  { key: "edge.ad_lockout_window_min", directory: true }, { key: "edge.badpwd_reserve_min", directory: true }, { key: /^edge\.password_failures_/ }, { key: /^edge\.team_link_failures_/ }, { key: "edge.link_failures_before_freeze" },
  { key: "edge.team_link_pause_min" }, { key: "edge.personal_links" },
  { key: "edge.global_binds_per_min" },
  { key: /^edge\.spray_/ }, { key: /^edge\.code_failures_/ }, { key: /^edge\.device_/ }, { key: "edge.mfa_mode" }, { key: "edge.refresh_reuse_action" },
  { key: "edge.optin_first_confirm" }, { key: "edge.office_networks" }, { key: "edge.decoy_guids", directory: true }, { key: "edge.disabled_clients" },
  { key: "edge.passkey_enabled" }, { key: "edge.cimd_enabled" },
  // the address agents outside link records to: changed by an agent with a system key it would send people to a foreign page
  { key: "edge.record_link_base" },
  { key: "admin.alert_recipients", rule: "list_remove" },
  // switching alert mail off while sign-in is open stays a person's decision, as removing a recipient (no gate condition in basic)
  { key: "smtp.enabled", rule: "bool_true_to_false" },
  { key: "ldap.insecure_ack", rule: "any", directory: true },
];
const whileLogin = (variant: PasswordSourceVariant): readonly CoreEntry[] =>
  variant === "agents" ? CORE_WHILE_LOGIN.filter((e) => !e.directory) : CORE_WHILE_LOGIN;
const CORE_WHILE_EXPORT: readonly CoreEntry[] = [{ key: /^open_check\./ }, { key: "access.external_channel_off" }];
const CORE_WHILE_ANY: readonly CoreEntry[] = [{ key: "edge.bridge_url" }];

const CORE_ALWAYS: readonly CoreEntry[] = [
  { key: "access.internal_networks", rule: "list_add" }, { key: "access.trusted_proxies", rule: "list_add" },
  { key: /^oidc\.(issuer|ca_cert|claims|private_networks)$/, rule: "any" },
  { key: /^admin\.(oidc_client_id|oidc_client_secret|oidc_redirect_uri|ad_admin_group)$/, rule: "any" },
  { key: /^ldap\.(servers|port|ca_cert|tls_server_name|base_dn)$/, rule: "any" },
  { key: "edge.ad_pdc", rule: "any" },
  { key: /^smtp\.(host|port|security|insecure_ack|ca_cert|username|password|from_address)$/, rule: "any" },
  // who signs agents in through the browser and how (built-in sign-in): mode, apps, client metadata documents and
  // automatic registration are a human decision; an agent with a system key under a closed contour would admit its own app
  { key: /^agent_auth\.(mode|clients|cimd_hosts|cimd_any_https|dcr_enabled)$/, rule: "any" },
];

const CORE_AFTER_EDGE: readonly CoreEntry[] = [{ key: "smtp.enabled", rule: "bool_true_to_false" }, { key: "admin.alert_recipients", rule: "list_remove" }];

export const SMTP_TRANSPORT_RE = /^smtp\.(host|port|security|insecure_ack|ca_cert|username|password|from_address)$/;

export interface CoreContext { edgePrepared?: boolean; humanSessions?: boolean; passwordSource?: PasswordSourceVariant }

const matches = (k: string | RegExp, path: string): boolean => (typeof k === "string" ? k === path : k.test(path));

export function coreAlways(path: string, ctx: CoreContext = {}): boolean {
  if (ctx.humanSessions === false) return false;
  return CORE_ALWAYS.some((e) => matches(e.key, path)) || (ctx.edgePrepared === true && CORE_AFTER_EDGE.some((e) => matches(e.key, path)));
}

export function coreRule(path: string): string | null {
  for (const e of [...CORE_ALWAYS, ...CORE_AFTER_EDGE, ...CORE_WHILE_LOGIN, ...CORE_WHILE_EXPORT, ...CORE_WHILE_ANY]) if (matches(e.key, path)) return e.rule ?? policyOf(path)?.weaken ?? null;
  return null;
}

export function coreKeyActive(path: string, current: Getter, ctx: CoreContext = {}): boolean {
  if (coreAlways(path, ctx)) return true;
  const login = LOGIN_FLAGS.some((f) => current(f) === true), exp = current("edge.export_enabled") === true;
  if ((login || exp) && CORE_WHILE_ANY.some((e) => matches(e.key, path))) return true;
  if (login && whileLogin(ctx.passwordSource ?? passwordSourceNoted()).some((e) => matches(e.key, path))) return true;
  if (login && ctx.humanSessions === false && CORE_ALWAYS.some((e) => matches(e.key, path))) return true;
  if (exp && CORE_WHILE_EXPORT.some((e) => matches(e.key, path))) return true;
  return false;
}

export function alwaysKeysOf(all: readonly string[]): string[] {
  return all.filter((p) => CORE_ALWAYS.some((e) => matches(e.key, p)) || CORE_AFTER_EDGE.some((e) => matches(e.key, p)));
}

export function coreKeysFor(flag: ExternalFlag, all: readonly string[], variant: PasswordSourceVariant = passwordSourceNoted()): string[] {
  const groups = flag === "edge.export_enabled" ? [...CORE_WHILE_EXPORT, ...CORE_WHILE_ANY, ...CORE_ALWAYS, ...CORE_AFTER_EDGE]
    : [...whileLogin(variant), ...CORE_WHILE_ANY, ...CORE_ALWAYS, ...CORE_AFTER_EDGE];
  const circle = flag === "edge.export_enabled" ? [] : group1KeysOf(variant).filter((k) => !(EXTERNAL_FLAGS as readonly string[]).includes(k));
  return all.filter((p) => circle.includes(p) || groups.some((e) => matches(e.key, p)));
}

export interface CoreChange { key: string; group: "1" | "1b" | "always"; before: unknown; after: unknown }

export function coreChanges(changes: ReadonlyArray<{ path: string; before: unknown; after: unknown }>, current: Getter, ctx: CoreContext = {}): CoreChange[] {
  const out: CoreChange[] = [];
  const loginOpen = LOGIN_FLAGS.some((f) => current(f) === true);
  const group1 = group1KeysOf(ctx.passwordSource ?? passwordSourceNoted());
  for (const ch of changes) {
    if (group1.includes(ch.path)) {
      const flag = (EXTERNAL_FLAGS as readonly string[]).includes(ch.path);
      if ((flag || loginOpen) && isWeakening(policyOf(ch.path)?.weaken ?? null, ch.before, ch.after)) out.push({ key: ch.path, group: "1", before: ch.before, after: ch.after });
      continue;
    }
    if (!coreKeyActive(ch.path, current, ctx)) continue;
    const rule = coreRule(ch.path);
    const always = coreAlways(ch.path, ctx);
    if (isWeakening(rule, ch.before, ch.after)) out.push({ key: ch.path, group: always ? "always" : "1b", before: ch.before, after: ch.after });
  }
  return out;
}

export function openingFlags(changes: ReadonlyArray<{ path: string; before: unknown; after: unknown }>): ExternalFlag[] {
  return EXTERNAL_FLAGS.filter((f) => changes.some((ch) => ch.path === f && ch.before !== true && ch.after === true));
}

export function profileWeakenings(flag: ExternalFlag, keys: readonly string[], value: Getter, seedDefault: Getter,
                                  skip: (key: string) => boolean = () => false,
                                  variant: PasswordSourceVariant = passwordSourceNoted()): Array<{ key: string; value: unknown; seed: unknown }> {
  const out: Array<{ key: string; value: unknown; seed: unknown }> = [];
  for (const key of coreKeysFor(flag, keys, variant)) {
    if (skip(key)) continue;
    const rule = GROUP1_KEYS.includes(key) ? policyOf(key)?.weaken ?? null : coreRule(key);
    if (rule === null) continue;
    const v = value(key), d = Object.hasOwn(PROFILE_BASELINES, key) ? [...(PROFILE_BASELINES[key] as readonly unknown[])] : seedDefault(key);
    if (isWeakening(rule, d, v)) out.push({ key, value: v, seed: d });
  }
  return out;
}

export function valueDigest(v: unknown): string {
  return createHash("sha256").update(canonicalJson(v ?? null)).digest("hex");
}

export function secretValueDigest(appSecret: string, path: string, v: unknown): string {
  return createHmac("sha256", derivedKey(appSecret, "memory-profile-attest")).update(`${path}\n${canonicalJson(v ?? null)}`).digest("hex");
}

export function profileDigest(appSecret: string, path: string, v: unknown, secret: boolean): string {
  return secret ? secretValueDigest(appSecret, path, v) : valueDigest(v);
}

export const HUMAN_ONLY_ACTIONS: ReadonlySet<string> = new Set(["edge.unkill", "mfa.factor_reset"]);

export const deviceBoundKey = (backupEligible: boolean | null | undefined): boolean => backupEligible === false;
export const DEVICE_BOUND_SQL = "backup_eligible IS FALSE";

export interface CompletionFacts {
  floorAdvanced: boolean;
  roots: ReadonlyArray<{ service: string; root: string | null }>;
  humanSigners: ReadonlySet<string>;
  attested: ReadonlySet<string>;
}

export interface CompletionItem { id: "inner_anchors" | "roots" | "machine_keys" | "host" | "release_signers"; ok: boolean; title: string; detail?: string; missing: string }

export const ROOT_SERVICES_MIN = 4;

export function advancedCompletion(f: CompletionFacts): CompletionItem[] {
  const humans = new Set([...f.humanSigners].map((x) => x.toLowerCase()));
  const reported = f.roots.filter((r) => typeof r.root === "string" && r.root !== "").map((r) => (r.root as string).toLowerCase());
  const rootsOk = reported.length >= ROOT_SERVICES_MIN && new Set(reported).size === 1 && rootMadeOf(reported[0]!, [...humans]);
  return [
    f.floorAdvanced ? { id: "inner_anchors", ok: true, title: tr(SM.internalAnchorsWithAnAdvancedSecurity), missing: tr(SM.securityFloorInTheAnchors) }
      : { id: "inner_anchors", ok: false, title: tr(SM.ofInternalAnchorsWithAnAdvanced),
          detail: tr(SM.signTheDocumentOnTheInner), missing: tr(SM.securityFloorInTheAnchors) },
    rootsOk ? { id: "roots", ok: true, title: tr(SM.theTrustRootsForTheEdge), missing: tr(SM.trustRoots) }
      : { id: "roots", ok: false, title: tr(SM.trustRootsHaveNotSwitchedTo), detail: tr(SM.servicesReportingARootFingerprintOf, { reportedCount: reported.length, ROOT_SERVICES_MIN: ROOT_SERVICES_MIN }), missing: tr(SM.trustRoots) },
    f.attested.has("machine_keys_destroyed") ? { id: "machine_keys", ok: true, title: tr(SM.basicMachineKeysDestroyed), missing: tr(SM.basicMachineKeys) }
      : { id: "machine_keys", ok: false, title: tr(SM.destructionOfTheBasicMachineKeys), missing: tr(SM.basicMachineKeys) },
    f.attested.has("host_hardened") ? { id: "host", ok: true, title: tr(SM.accountsHaveBeenRemovedFromDocker), missing: tr(SM.hostAccounts) }
      : { id: "host", ok: false, title: tr(SM.itHasNotConfirmedRemovalOf), missing: tr(SM.hostAccounts) },
    f.attested.has("release_signers_human") ? { id: "release_signers", ok: true, title: tr(SM.releasesAreSignedWithHumanHeld), missing: tr(SM.humanHeldReleaseKey) }
      : { id: "release_signers", ok: false, title: tr(SM.switchingReleaseSigningToHumanHeld),
          detail: tr(SM.followTheReleaseSignersStepIn), missing: tr(SM.humanHeldReleaseKey) },
  ];
}
