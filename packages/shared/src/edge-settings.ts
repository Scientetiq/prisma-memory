import { isIP } from "node:net";
import type pg from "pg";
import { parseCidr, wholeNetworkProblem } from "./channel-settings.ts";
import { RUN_MODES, type RunMode } from "./enums.gen.ts";
import { edgePasswordSource } from "./anchors.ts";
import { ALERT_MAIL_RE, C2_PAUSE_FIELDS, DOWNGRADE_DELAY_MAX_H, DOWNGRADE_DELAY_MIN_H, EXTERNAL_GATE_WOULD_BREAK, gateModeOf, gateWouldBreak,
  LDAP_CHANNEL_KEYS, LOGIN_FLAGS, ldapChannelOf, type LdapChannelReason } from "./security-mode.ts";
import { DEFAULT_PRODUCT, productNameFrom } from "@memory/i18n";
import { tr } from "@memory/i18n/context";
import { SP_EDGE } from "./messages/setting-problems-edge.ts";
export { externalLdapChannel, LDAP_CHANNEL_KEYS, LDAP_CHANNELS, type LdapChannel, type LdapChannelLevel, type LdapChannelReason, type LdapChannelVerdict } from "./security-mode.ts";
export { AUTHCHECK_PDC_MAX_AGE_SEC, AUTHCHECK_READINESS_EDGE_KEYS, authcheckReadinessKey, hostInServers, readinessDigestSql, readinessRowsSql } from "./security-mode.ts";

export type EdgeRange = (
  | { type: "bool" }
  // offCounted: the extra value `off` means "counted from the number of people", not "disabled" (the refusal says so)
  | { type: "int"; min: number; max: number; off?: number; offCounted?: true }
  | { type: "enum"; values: readonly string[] }
  | { type: "text"; max: number; line?: boolean }
  | { type: "list"; max: number; itemMax: number }
  | { type: "object"; fields: Readonly<Record<string, { min: number; max: number }>> }
  | { type: "json"; what: string }
) & {
  nullable?: boolean;
  check?: (value: unknown) => string[];
};

/** edge.record_link_base: the longest value (the edge refuses a longer one too, packages/edge-mcp/src/record-links.ts). */
export const RECORD_LINK_BASE_MAX = 512;

type Stage = "P0" | "1a" | "1b" | "1c" | "1d" | "1e" | "1f" | "S2-3" | "4" | "E2" | "5";

const RANGES_BY_STAGE: Readonly<Record<Stage, Readonly<Record<string, EdgeRange>>>> = {
  P0: {},
  "1a": {
    "admin.sso_login_enabled": { type: "bool" },
    "admin.oidc_client_id": { type: "text", max: 200, line: true },
    "admin.oidc_client_secret": { type: "text", max: 4096, line: true, nullable: true },
    "admin.oidc_redirect_uri": { type: "text", max: 2048, line: true },
    "admin.ad_admin_group": { type: "text", max: 1024, line: true },
    "admin.oidc_username_form": { type: "enum", values: ["any", "account", "upn"] },
    "admin.networks": { type: "list", max: 20, itemMax: 64 },
    "admin.webauthn_rp_id": { type: "text", max: 253, line: true },
    "admin.webauthn_origins": { type: "list", max: 10, itemMax: 300 },
    "admin.webauthn_uv": { type: "enum", values: ["required", "preferred"] },
    "admin.webauthn_required": { type: "bool" },
    "admin.webauthn_min_keys": { type: "int", min: 1, max: 5 },
    "admin.stepup_max_min": { type: "int", min: 1, max: 15 },
    "admin.session_max_min": { type: "int", min: 15, max: 480 },
    "admin.session_idle_min": { type: "int", min: 5, max: 120 },
    "admin.tool_sessions": { type: "bool" },
    "admin.tool_session_max_min": { type: "int", min: 5, max: 60 },
    "admin.second_signature": { type: "enum", values: ["off", "on"] },
    "admin.second_signature_ttl_hours": { type: "int", min: 1, max: 72 },
    "admin.system_key_admin": { type: "bool" },
    "admin.local_login": { type: "enum", values: ["open", "breakglass", "off"] },
    "admin.local_totp_required": { type: "bool" },
    "admin.auditor_key_access": { type: "bool" },
    "admin.service_keys_by_fingerprint": { type: "bool" },
    "admin.breakglass_max_hours": { type: "int", min: 1, max: 2 },
    "admin.bastion_cidrs": { type: "list", max: 10, itemMax: 64 },
    "admin.alert_recipients": { type: "list", max: 10, itemMax: 254,
                                check: (v) => (v as string[]).filter((x) => !ALERT_MAIL_RE.test(x)).map((x) => tr(SP_EDGE.alertMailRefused, { value: JSON.stringify(x.slice(0, 80)) })) },
    "admin.alert_digest_hour": { type: "int", min: 0, max: 23 },
    "admin.audit_show_personal_titles": { type: "bool" },
    "admin.search_quality_query_texts": { type: "bool" },
    "access.obo_read_consent": { type: "enum", values: ["legacy", "consent", "off"] },
    "access.obo_read_consent_days": { type: "int", min: 1, max: 365 },
    "access.obo_read_alert_people_day": { type: "int", min: 1, max: 10_000 },
    "observability.audit_ship_mode": { type: "enum", values: ["off", "file", "syslog_tls"] },
    "observability.audit_ship_batch": { type: "int", min: 50, max: 5000 },
    "observability.audit_ship_interval_sec": { type: "int", min: 5, max: 300 },
    "observability.audit_ship_lag_sec": { type: "int", min: 30, max: 900 },
    "security.mode": { type: "enum", values: ["basic", "advanced"] },
    "security.downgrade_delay_hours": { type: "int", min: DOWNGRADE_DELAY_MIN_H, max: DOWNGRADE_DELAY_MAX_H },
    "admin.webauthn_aaguids": { type: "list", max: 50, itemMax: 36 },
  },
  "1b": {
    "edge.export_enabled": { type: "bool" },
    "edge.deadman_theta_sec": { type: "int", min: 60, max: 600 },
    "edge.revoke_lag_warn_sec": { type: "int", min: 5, max: 300 },
    "edge.revoke_lag_alarm_sec": { type: "int", min: 30, max: 900 },
    "edge.reconcile_light_min": { type: "int", min: 5, max: 60 },
    "edge.reconcile_full_hour": { type: "int", min: 0, max: 23 },
    "edge.projection_refresh_sec": { type: "int", min: 60, max: 3600 },
    "edge.originals_max_mib": { type: "int", min: 1, max: 20 },
    "edge.max_concurrent_per_connection": { type: "int", min: 1, max: 8 },
    "edge.connection_expiry_warn_days": { type: "int", min: 1, max: 14 },
    "edge.bridge_url": { type: "text", max: 2048, line: true },
  },
  "1c": {
    "edge.ldap_require_ldaps": { type: "bool" },
    "access.https_port": { type: "int", min: 1024, max: 65535, off: 0 },
  },
  "1d": {
    "edge.quota_mode": { type: "enum", values: ["observe", "enforce"] },
    "edge.quota_daily": { type: "json", what: "integer fields search, read, list, text_tokens, originals, originals_mib, c2_items and c2_mib, plus tz for the time zone", check: (v) => quotaDailyProblems(v) },
    "edge.max_new_connections_alert_day": { type: "int", min: 1, max: 100 },
    "edge.geo_alert_enabled": { type: "bool" },
    "edge.probe_enabled": { type: "bool" },
    "edge.probe_base_url": { type: "text", max: 2048, line: true, check: (v) => (v === "" || isHttpsUrl(v as string) ? [] : [tr(SP_EDGE.probeBaseUrlOrEmpty)]) },
    "edge.probe_connect_addr": { type: "text", max: 300, line: true,
      check: (v) => (v === "" || isConnectAddress(v as string) ? [] : [tr(SP_EDGE.connectAddressOrEmpty)]) },
    "edge.probe_inner_hosts": { type: "list", max: 20, itemMax: 253, check: (v) => listForm(v, isDnsName, () => tr(SP_EDGE.dnsHostname)) },
    "edge.probe_interval_min": { type: "int", min: 1, max: 60 },
    "edge.synthetic_login_enabled": { type: "bool" },
    "edge.synthetic_login_account": { type: "text", max: 254, line: true, check: (v) => (v === "" || isLoginName(v as string) ? [] : [tr(SP_EDGE.loginAccountOrEmpty)]) },
    "edge.synthetic_login_interval_min": { type: "int", min: 15, max: 1440 },
    "edge.geoip_db_path": { type: "text", max: 1024, line: true, check: (v) => (v === "" || isAbsolutePath(v as string) ? [] : [tr(SP_EDGE.absolutePathOrEmpty)]) },
    "admin.alert_work_hours": { type: "json", what: "fields weekdays (“09:00-19:00”) and tz (time zone)", check: (v) => workHoursProblems(v) },
    "admin.alert_cooldown_min": { type: "int", min: 5, max: 1440 },
  },
  "1e": {
    "edge.login_enabled": { type: "bool" },
    "edge.login_groups": { type: "list", max: 50, itemMax: 1024, check: unique },
    "edge.deny_groups": { type: "list", max: 50, itemMax: 1024, check: unique },
    "edge.deny_admin_count": { type: "bool" },
    "edge.decoy_guids": { type: "list", max: 10, itemMax: 36, check: (v) => listForm(v, isGuid, () => tr(SP_EDGE.objectGuid)) },
    "edge.login_domain": { type: "text", max: 189, line: true, check: (v) => (v === "" || isDomain(v as string) ? [] : [tr(SP_EDGE.domainNameOrEmpty)]) },
    "edge.optin_first_confirm": { type: "enum", values: ["office_or_support", "none"] },
    "edge.office_networks": { type: "list", max: 50, itemMax: 64, check: (v) => networksForm(v, NETWORK_WIDEST_1E) },
    "edge.ad_lockout_threshold": { type: "int", min: 0, max: 999, off: -1 },
    "edge.ad_lockout_window_min": { type: "int", min: 1, max: 1440, off: -1 },
    "edge.ad_pdc": { type: "text", max: 253, line: true, check: (v) => (v === "" || isHost(v as string) ? [] : [tr(SP_EDGE.controllerHostOrEmpty)]) },
    "edge.ad_state_max_age_hours": { type: "int", min: 1, max: 72 },
    "edge.ad_sweep_min": { type: "int", min: 1, max: 60 },
    "edge.ad_pso_visible": { type: "bool" },
    "edge.badpwd_reserve_min": { type: "int", min: 2, max: 10 },
    "edge.password_failures_per_window": { type: "int", min: 1, max: 3 },
    "edge.password_window_min": { type: "int", min: 15, max: 1440 },
    "edge.password_failures_per_day": { type: "int", min: 1, max: 20 },
    "edge.team_link_failures_per_hour": { type: "int", min: 3, max: 1000, off: 0, offCounted: true },
    "edge.team_link_failures_per_day": { type: "int", min: 3, max: 10000, off: 0, offCounted: true },
    "edge.link_failures_before_freeze": { type: "int", min: 5, max: 100 },
    "edge.team_link_pause_min": { type: "int", min: 5, max: 1440 },
    "edge.personal_links": { type: "bool" },
    "edge.global_binds_per_min": { type: "int", min: 5, max: 600 },
    "edge.spray_alert_accounts_10min": { type: "int", min: 1, max: 10000 },
    "edge.spray_pause_accounts_10min": { type: "int", min: 1, max: 10000 },
    "edge.spray_alert_group_percent": { type: "int", min: 1, max: 100 },
    "edge.spray_pause_group_percent": { type: "int", min: 1, max: 100 },
    "edge.spray_auto_pause": { type: "bool" },
    "edge.login_step_floor_ms": { type: "int", min: 500, max: 10000 },
    "edge.login_check_timeout_sec": { type: "int", min: 2, max: 20 },
    "edge.check_unhealthy_queue": { type: "int", min: 10, max: 200 },
    "edge.login_ip_limits": { type: "object", fields: {
      failed_per_15min: { min: 1, max: 10000 }, logins_per_hour: { min: 1, max: 10000 }, login_steps_per_15min: { min: 1, max: 10000 },
      token_per_min: { min: 1, max: 10000 }, authorize_per_min: { min: 1, max: 10000 }, nat_multiplier: { min: 1, max: 100 } } },
    "edge.nat_cidrs": { type: "list", max: 50, itemMax: 64, check: (v) => networksForm(v, NETWORK_WIDEST_1E) },
    "edge.mfa_mode": { type: "enum", values: ["off", "optional", "required"] },
    "edge.access_token_min": { type: "int", min: 5, max: 60 },
    "edge.connection_idle_days": { type: "int", min: 1, max: 90 },
    "edge.connection_max_days": { type: "int", min: 1, max: 90 },
    "edge.max_active_connections": { type: "int", min: 1, max: 20 },
    "edge.login_session_hours": { type: "int", min: 1, max: 24 },
    "edge.login_session_hours_no_mfa": { type: "int", min: 1, max: 12 },
    "edge.grant_ttl_min": { type: "int", min: 1, max: 30 },
    "edge.refresh_reuse_grace_sec": { type: "int", min: 0, max: 60 },
    "edge.refresh_reuse_action": { type: "enum", values: ["revoke_connection", "reject_only"] },
    "edge.account_page_enabled": { type: "bool" },
    "edge.disabled_clients": { type: "list", max: 50, itemMax: 64, check: (v) => listForm(v, (s) => /^[a-z0-9][a-z0-9-]{1,63}$/.test(s), () => tr(SP_EDGE.programClientId)) },
  },
  "1f": {
    "edge.mfa_provider": { type: "enum", values: ["totp"] },
    "edge.mfa_required_grace_days": { type: "int", min: 0, max: 60 },
    "edge.code_failures_per_window": { type: "int", min: 1, max: 20 },
    "edge.code_failures_per_day": { type: "int", min: 5, max: 100 },
    "edge.code_failures_window_min": { type: "int", min: 5, max: 120 },
    "edge.code_lock_min": { type: "int", min: 15, max: 1440 },
    "edge.mfa_fresh_login_min": { type: "int", min: 2, max: 60 },
    "edge.mfa_pending_ttl_min": { type: "int", min: 5, max: 60 },
    "edge.mfa_issuer_label": { type: "text", max: 40, line: true, check: (v) => issuerLabelProblems(v as string) },
    "edge.recovery_low_threshold": { type: "int", min: 0, max: 5 },
  },
  // no edge settings of its own
  "S2-3": {},
  // writing from outside: calls, their bodies and upload links, project spaces created by agents
  "4": {
    "edge.c2_enabled": { type: "bool" },
    "edge.c2_actions": { type: "list", max: 11, itemMax: 32, check: (v) => c2ActionsProblems(v) },
    "edge.c2_pause": { type: "json", what: "integer fields deletes_per_hour, deletes_per_day, changes_per_hour and changes_per_day", check: (v) => c2PauseProblems(v) },
    "edge.calls_wait_sec": { type: "int", min: 5, max: 50 },
    "edge.calls_body_max_mib": { type: "int", min: 1, max: 50 },
    "edge.calls_upload_link_sec": { type: "int", min: 60, max: 900 },
    "access.agent_project_create": { type: "enum", values: ["workplace", "allow"] },
  },
  // no edge settings of its own
  E2: {},
  // agents connected from outside: admission, idle term, search by meaning, meeting statuses, record links
  "5": {
    "edge.agents_admit_default": { type: "bool" },
    "edge.agents_idle_days": { type: "int", min: 0, max: 365 },
    // search by meaning for agents connected from outside: the query comes in as a sealed call, the answer goes out as ids
    "edge.search_semantic": { type: "bool" },
    // participant statuses of a meeting for agents connected from outside (memory_meeting_upload, check_only)
    "edge.meeting_statuses": { type: "bool" },
    "edge.record_link_base": { type: "text", max: RECORD_LINK_BASE_MAX, line: true,
      check: (v) => (v === "" || isRecordLinkBase(v as string) ? [] : [tr(SP_EDGE.recordLinkBaseOrEmpty)]) },
  },
};

function mergeRanges(): Readonly<Record<string, EdgeRange>> {
  const out: Record<string, EdgeRange> = {};
  for (const [stage, ranges] of Object.entries(RANGES_BY_STAGE)) {
    for (const [path, range] of Object.entries(ranges)) {
      if (Object.hasOwn(out, path)) throw new Error(`edge-settings: limit ${path} is defined in two sections (the second is ${stage})`);
      out[path] = range;
    }
  }
  return out;
}

export const EDGE_RANGES: Readonly<Record<string, EdgeRange>> = mergeRanges();

/** The English text of the `SP_EDGE.nullValue` refusal (an empty value). */
export const EDGE_NULL_PROBLEM = "an empty value is not allowed. Set the default value to reset it";

export function edgeSettingProblems(path: string, value: unknown): string[] {
  const r = EDGE_RANGES[path];
  return r ? edgeValueProblems(r, value) : [];
}

export function edgeValueProblems(r: EdgeRange, value: unknown): string[] {
  if (value === null || value === undefined) return r.nullable ? [] : [tr(SP_EDGE.nullValue)];
  return rangeProblems(r, value);
}

export function rangeProblems(r: EdgeRange, value: unknown): string[] {
  const base = typeProblems(r, value);
  return base.length || !r.check ? base : r.check(value);
}

// What a JSON setting holds, as the refusal says it. The `what` literals of EDGE_RANGES stay as they are (the settings
// registry reads them); the reader gets the table text of the same English.
const JSON_WHAT = new Map<string, () => string>([
  ["integer fields search, read, list, text_tokens, originals, originals_mib, c2_items and c2_mib, plus tz for the time zone", () => tr(SP_EDGE.whatQuotaDaily)],
  ["fields weekdays (“09:00-19:00”) and tz (time zone)", () => tr(SP_EDGE.whatWorkHours)],
]);
const jsonWhatText = (what: string): string => JSON_WHAT.get(what)?.() ?? what;

function typeProblems(r: EdgeRange, value: unknown): string[] {
  switch (r.type) {
    case "bool":
      return typeof value === "boolean" ? [] : [tr(SP_EDGE.yesOrNoTrueOrFalse)];
    case "int":
      if (typeof value === "number" && Number.isInteger(value) && (value === r.off || (value >= r.min && value <= r.max))) return [];
      return [tr(SP_EDGE.anIntegerFromTo, { min: r.min, max: r.max,
                                           value: r.off === undefined ? "" : tr(r.offCounted ? SP_EDGE.orOffCounted : SP_EDGE.orOffDisabled, { off: r.off }) })];
    case "enum":
      return typeof value === "string" && r.values.includes(value) ? [] : [tr(SP_EDGE.allowedValues, { values: r.values.map((v) => `"${v}"`).join(", ") })];
    case "text":
      if (typeof value !== "string") return [tr(SP_EDGE.aLine)];
      if (value.length > r.max) return [tr(SP_EDGE.atMostCharacters, { max: r.max })];
      if (r.line && /[\r\n]/.test(value)) return [tr(SP_EDGE.onOneLine)];
      return [];
    case "list":
      if (!Array.isArray(value) || value.some((x) => typeof x !== "string")) return [tr(SP_EDGE.listOfStrings)];
      if (value.length > r.max) return [tr(SP_EDGE.atMostValues, { max: r.max })];
      if (value.some((x: string) => x.length > r.itemMax)) return [tr(SP_EDGE.valuesUpToCharactersLong, { itemMax: r.itemMax })];
      return [];
    case "json":
      return value && typeof value === "object" && !Array.isArray(value) ? [] : [tr(SP_EDGE.objectWhat, { what: jsonWhatText(r.what) })];
    case "object": {
      const names = Object.keys(r.fields);
      if (!value || typeof value !== "object" || Array.isArray(value)) return [tr(SP_EDGE.objectWithFields, { names: names.join(", ") })];
      const v = value as Record<string, unknown>;
      const extra = Object.keys(v).filter((k) => !Object.hasOwn(r.fields, k));
      if (extra.length) return [tr(SP_EDGE.unexpectedFields, { extra: extra.join(", ") })];
      return Object.entries(r.fields).flatMap(([k, f]) => {
        const x = v[k];
        return typeof x === "number" && Number.isInteger(x) && x >= f.min && x <= f.max ? [] : [tr(SP_EDGE.anIntegerFromTo2, { k, min: f.min, max: f.max })];
      });
    }
  }
}

export interface SettingProblem { key: string; code: string; message: string }

export interface CrossCheckContext {
  db: Pick<pg.Pool, "query">;
  instanceId: string;
  future: (path: string) => unknown;
  current: (path: string) => unknown;
  changed: ReadonlySet<string>;
}

export type CrossCheck = (ctx: CrossCheckContext) => Promise<SettingProblem[]> | SettingProblem[];

const CROSS_CHECKS: CrossCheck[] = [];

export function registerCrossCheck(fn: CrossCheck): () => void {
  if (!CROSS_CHECKS.includes(fn)) CROSS_CHECKS.push(fn);
  return () => { const i = CROSS_CHECKS.indexOf(fn); if (i >= 0) CROSS_CHECKS.splice(i, 1); };
}

export async function runCrossChecks(ctx: CrossCheckContext): Promise<SettingProblem[]> {
  const out: SettingProblem[] = [];
  for (const fn of [...CROSS_CHECKS]) out.push(...(await fn(ctx)));
  return out;
}

/**
 * The action list of writing from outside: known names, each once; project_members (members of memory_project_create) only
 * together with project_create — alone it offers no tool and would only widen the consent screen (calls.md 2.2).
 */
function c2ActionsProblems(v: unknown): string[] {
  const form = listForm(v, (s) => (C2_ACTION_NAMES as readonly string[]).includes(s), () => tr(SP_EDGE.c2Action));
  if (form.length) return form;
  const list = v as string[];
  return list.includes("project_members") && !list.includes("project_create") ? [tr(SP_EDGE.c2MembersWithoutCreate)] : [];
}

function listForm(v: unknown, ok: (s: string) => boolean, what: () => string): string[] {
  const bad = (v as string[]).find((s) => !ok(s));
  return bad === undefined ? unique(v) : [tr(SP_EDGE.listItemExpected, { value: JSON.stringify(bad.slice(0, 80)), what: what() })];
}

function unique(v: unknown): string[] {
  const list = v as string[];
  const dup = list.find((s, i) => list.indexOf(s) !== i);
  return dup === undefined ? [] : [tr(SP_EDGE.duplicateValue, { value: JSON.stringify(dup.slice(0, 80)) })];
}

const isGuid = (s: string): boolean => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
const isDomain = (s: string): boolean => s.length <= 189 && /^(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+[\p{L}\p{N}]{2,63}$/u.test(s);
const isHost = (s: string): boolean =>
  isIP(s) !== 0 || (s.length <= 253 && /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i.test(s));

export const NETWORK_WIDEST_1E: Readonly<{ ipv4: number; ipv6: number }> = { ipv4: 16, ipv6: 48 };

export function cidrProblem(s: string, widest: Readonly<{ ipv4: number; ipv6: number }>): string | null {
  const net = parseCidr(s);
  if (!net) return tr(SP_EDGE.useAddressLengthNotationWithNo);
  const whole = wholeNetworkProblem(net);
  if (whole !== null) return whole;
  return net.bits < widest[net.family] ? tr(SP_EDGE.broaderThan, { widest: widest[net.family] }) : null;
}

function networksForm(v: unknown, widest: Readonly<{ ipv4: number; ipv6: number }>): string[] {
  for (const s of v as string[]) {
    const why = cidrProblem(s, widest);
    if (why !== null) return [tr(SP_EDGE.networkRefused, { value: JSON.stringify(s.slice(0, 80)), why, ipv4: widest.ipv4, ipv6: widest.ipv6 })];
  }
  return unique(v);
}

export const SPRAY_THRESHOLDS = "spray_thresholds";

export const sprayThresholdProblems: CrossCheck = (ctx) => {
  const out: SettingProblem[] = [];
  for (const [a, p] of [["edge.spray_alert_accounts_10min", "edge.spray_pause_accounts_10min"], ["edge.spray_alert_group_percent", "edge.spray_pause_group_percent"]] as const) {
    const alert = ctx.future(a), pause = ctx.future(p);
    if (!ctx.changed.has(a) && !ctx.changed.has(p)) continue;
    if (typeof alert !== "number" || typeof pause !== "number" || pause >= alert) continue;
    out.push({ key: p, code: SPRAY_THRESHOLDS, message: tr(SP_EDGE.theAutomaticPauseThresholdIsLower, { pause, alert }) });
  }
  return out;
};

registerCrossCheck(sprayThresholdProblems);

/** Least spray thresholds whatever the group: an alert needs more than 3 accounts, a pause more than 5. */
export const SPRAY_ALERT_FLOOR = 3;
export const SPRAY_PAUSE_FLOOR = 5;

export interface SprayLimitSettings { alertAccounts: number; pauseAccounts: number; alertPercent: number; pausePercent: number }
export interface SprayLimits { alert: number; pause: number }

/**
 * Spray thresholds in force for an access group of `group` people: the share of the group (rounded up, no less than
 * the floor) and never above the absolute setting — an administrator who sets a lower absolute number stays stricter
 * than the floor. A threshold is crossed when MORE distinct accounts than it fail in 10 minutes.
 */
export function sprayLimits(group: number, s: SprayLimitSettings): SprayLimits {
  const g = Number.isFinite(group) && group > 0 ? Math.floor(group) : 0;
  const rel = (pct: number, floor: number) => Math.max(floor, Math.ceil((g * pct) / 100));
  return { alert: Math.min(s.alertAccounts, rel(s.alertPercent, SPRAY_ALERT_FLOOR)), pause: Math.min(s.pauseAccounts, rel(s.pausePercent, SPRAY_PAUSE_FLOOR)) };
}

/** A threshold the group cannot cross: it needs more failing accounts than the group has people. */
export const sprayUnreachable = (group: number, limit: number): boolean => !(group > limit);

export const RUN_MODE_USER = "run_mode_user";
export const HEARTBEAT_FRESH_SEC = 120;
export const RUN_MODES_ALLOWED: readonly RunMode[] = RUN_MODES.filter((m) => m !== "user");

export const RUN_MODE_FLAGS: Readonly<Record<string, string>> = {
  // the switch setting of each process -> the process whose run mode it governs
  "edge.export_enabled": "exporter",
  "edge.login_enabled": "memory-authcheck",
  "edge.synthetic_login_enabled": "memory-probe",
  "edge.probe_enabled": "memory-probe",
  "edge.c2_enabled": "memory-callexec",
};


export const runModeProblems: CrossCheck = async (ctx) => {
  const turningOn = Object.entries(RUN_MODE_FLAGS).filter(([flag]) => ctx.future(flag) === true && ctx.current(flag) !== true);
  if (!turningOn.length) return [];
  const beats = new Map<string, { run_mode: string; fresh: boolean }>();
  const { rows: [t] } = await ctx.db.query("SELECT to_regclass('service_heartbeats') IS NOT NULL AS ok");
  if (t?.ok) {
    const { rows } = await ctx.db.query(
      "SELECT service, run_mode, at >= now() - make_interval(secs => $2::int) AS fresh FROM service_heartbeats WHERE instance_id = $1",
      [ctx.instanceId, HEARTBEAT_FRESH_SEC]);
    for (const r of rows as Array<{ service: string; run_mode: string; fresh: boolean }>) beats.set(r.service, r);
  }
  const out: SettingProblem[] = [];
  for (const [flag, service] of turningOn) {
    const hb = beats.get(service);
    if (hb && hb.fresh && (RUN_MODES_ALLOWED as readonly string[]).includes(hb.run_mode)) continue;
    out.push({ key: flag, code: RUN_MODE_USER, message: tr(SP_EDGE.runModeUser, { service }) });
  }
  return out;
};

registerCrossCheck(runModeProblems);

export const QUOTA_KINDS = ["search", "read", "list", "text_tokens", "originals", "originals_mib", "c2_items", "c2_mib"] as const;
export const QUOTA_DAILY_MAX: Readonly<Record<(typeof QUOTA_KINDS)[number], number>> = {
  search: 1_000_000, read: 1_000_000, list: 1_000_000, text_tokens: 1_000_000_000,
  originals: 100_000, originals_mib: 1_000_000, c2_items: 100_000, c2_mib: 100_000,
};

/**
 * An IANA time zone name (Area/City or UTC): the same form as in edge-meta.schema.json (the edge checks it too), known to Node.
 * null means valid.
 */
export function timeZoneProblem(tz: unknown): string | null {
  if (typeof tz !== "string" || tz.length > 64 || !/^[A-Za-z][A-Za-z0-9_+-]*(\/[A-Za-z0-9_+-]+){0,2}$/.test(tz)) return tr(SP_EDGE.tzAnIanaTimeZoneName);
  try { new Intl.DateTimeFormat("en-US", { timeZone: tz }); } catch { return tr(SP_EDGE.tzUnknownTimeZone, { tz: JSON.stringify(tz.slice(0, 64)) }); }
  return null;
}

/** The actions of writing from outside (contracts/edge/calls.md 2.2; the same names as mcp-tools-edge.json#/actions/names). */
export const C2_ACTION_NAMES = ["note", "text_file", "document", "close_own", "delete_own", "correct_own", "suggest_correction", "bulk", "meeting", "project_create", "project_members"] as const;

function c2PauseProblems(v: unknown): string[] {
  const o = v as Record<string, unknown>;
  const extra = Object.keys(o).filter((k) => !(C2_PAUSE_FIELDS as readonly string[]).includes(k));
  if (extra.length) return [tr(SP_EDGE.unexpectedFields, { extra: extra.join(", ") })];
  return C2_PAUSE_FIELDS.flatMap((k) => {
    const x = o[k];
    return typeof x === "number" && Number.isInteger(x) && x >= 1 && x <= 100_000 ? [] : [tr(SP_EDGE.c2PauseField, { k })];
  });
}

function quotaDailyProblems(v: unknown): string[] {
  const o = v as Record<string, unknown>;
  const extra = Object.keys(o).filter((k) => k !== "tz" && !(QUOTA_KINDS as readonly string[]).includes(k));
  if (extra.length) return [tr(SP_EDGE.unexpectedFields, { extra: extra.join(", ") })];
  const out = QUOTA_KINDS.flatMap((k) => {
    const x = o[k];
    return typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= QUOTA_DAILY_MAX[k] ? [] : [tr(SP_EDGE.anIntegerFrom0To, { k, quotaDailyMax: QUOTA_DAILY_MAX[k] })];
  });
  const tz = timeZoneProblem(o.tz);
  return tz !== null ? [...out, tz] : out;
}

function workHoursProblems(v: unknown): string[] {
  const o = v as Record<string, unknown>;
  const extra = Object.keys(o).filter((k) => k !== "weekdays" && k !== "tz");
  if (extra.length) return [tr(SP_EDGE.unexpectedFields, { extra: extra.join(", ") })];
  const out: string[] = [];
  const m = typeof o.weekdays === "string" ? /^([01]\d|2[0-3]):([0-5]\d)-([01]\d|2[0-3]):([0-5]\d)$/.exec(o.weekdays) : null;
  if (!m || Number(m[1]) * 60 + Number(m[2]) >= Number(m[3]) * 60 + Number(m[4])) out.push(tr(SP_EDGE.weekdays09001900Start));
  const tz = "tz" in o ? timeZoneProblem(o.tz) : null;
  return tz ? [...out, tz] : out;
}

function isHttpsUrl(s: string): boolean {
  try {
    const u = new URL(s);
    return u.protocol === "https:" && u.hostname !== "" && u.username === "" && u.password === "";
  } catch { return false; }
}

const LINK_LABEL = "[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?";
/** scheme, host (a DNS name or IPv4 address, or an IPv6 address in brackets), port, path prefix of non-empty segments */
const RECORD_LINK_RE = new RegExp(`^(https?)://(${LINK_LABEL}(?:\\.${LINK_LABEL})*|\\[[0-9A-Fa-f:.]+\\])(?::(\\d{1,5}))?`
  + "((?:/(?:[A-Za-z0-9._~-]|%[0-9A-Fa-f]{2})+)*)$");
/** Plain HTTP is allowed only for localhost and 127.0.0.1. */
const RECORD_LINK_HTTP_HOSTS: ReadonlySet<string> = new Set(["localhost", "127.0.0.1"]);

/**
 * edge.record_link_base: one plain address of the workplace — https (plain http only for localhost and 127.0.0.1), a
 * host, an optional port and path prefix; no user name or password, no query or fragment, no white space or control
 * character, no character outside A–Z a–z 0–9 . _ ~ / % - : and the brackets of an IPv6 host, no dot segment, and no
 * slash at the end (the stored value is the address served, the record's path follows it). The parser must keep the
 * host and the path as written, so that what the edge serves is what the administrator saw. The edge checks the
 * value again with the same address rules and additionally tolerates one trailing slash (packages/edge-mcp/src/record-links.ts).
 */
export function isRecordLinkBase(s: string): boolean {
  if (s.length > RECORD_LINK_BASE_MAX) return false;
  const m = RECORD_LINK_RE.exec(s);
  if (!m) return false;
  const [, scheme, host, port, path] = m as unknown as [string, string, string, string | undefined, string];
  const v6 = host.startsWith("[");
  if (v6 && isIP(host.slice(1, -1)) !== 6) return false;
  if (port !== undefined && !(Number(port) >= 1 && Number(port) <= 65535)) return false;
  let u: URL;
  try { u = new URL(s); } catch { return false; }
  if (scheme === "http" && !RECORD_LINK_HTTP_HOSTS.has(u.hostname)) return false;
  if (!v6 && u.hostname !== host.toLowerCase()) return false;
  return u.pathname === (path || "/") && u.search === "" && u.hash === "" && u.username === "" && u.password === "";
}

function isConnectAddress(s: string): boolean {
  const v6 = /^\[([0-9A-Fa-f:.]+)\](?::(\d{1,5}))?$/.exec(s);
  const portOk = (p: string | undefined) => p === undefined || (Number(p) >= 1 && Number(p) <= 65535);
  if (v6) return isIP(v6[1]!) === 6 && portOk(v6[2]);
  if (s.includes("%")) return false;
  if (isIP(s) === 6) return true;
  const m = /^([A-Za-z0-9.-]{1,253})(?::(\d{1,5}))?$/.exec(s);
  if (!m || !portOk(m[2])) return false;
  return isIP(m[1]!) === 4 || m[1]!.split(".").every((l) => /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(l));
}

const isDnsName = (s: string): boolean =>
  isIP(s) === 0 && s.length <= 253 && /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(s);

const isLoginName = (s: string): boolean => /^[^\s@]{1,64}@[^\s@]+\.[^\s@]+$/.test(s) || /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(s);

const isAbsolutePath = (s: string): boolean =>
  s.startsWith("/") && s.length > 1 && !/[\u0000-\u001f]/.test(s) && s.slice(1).split("/").every((p) => p !== "" && p !== "." && p !== "..");

// edge.mfa_issuer_label: empty means the name of the system (locale.product_name, else the software's name) marked
// " (agents)"; a value of spaces only is refused
function issuerLabelProblems(s: string): string[] {
  if (s === "") return [];
  if (s.trim() === "") return [tr(SP_EDGE.nonemptyName)];
  if (s.includes(":") || /[\u0000-\u001f]/.test(s)) return [tr(SP_EDGE.noColonsOrControlCharacters)];
  return [];
}

interface IssuerSettings { get<T>(path: string, fallback: T): T }

/** A value the line of an authenticator app may carry as its issuer: not blank and within the rule of edge.mfa_issuer_label. */
export const issuerLabelAccepted = (v: string): boolean => v.trim() !== "" && edgeSettingProblems("edge.mfa_issuer_label", v).length === 0;

/** What follows the name of the system in the default issuer, so that the line of the code for agents stands apart in the
 *  authenticator app from any other line of the same system (an administrator's sign-in, for one). */
export const AGENT_CODE_ISSUER_MARK = " (agents)";

/**
 * The issuer of the line of the code for agents while edge.mfa_issuer_label is empty (or refused): the name of the system
 * (locale.product_name when accepted, else the software's name) followed by " (agents)" — "Prisma Memory (agents)". A
 * name that does not pass the label's own rule is replaced by the software's name; a name too long to carry the mark
 * within the label's rule is used alone.
 */
export function defaultAgentCodeIssuerOf(s: IssuerSettings): string {
  const raw = productNameFrom(s.get<unknown>("locale.product_name", ""));
  const name = issuerLabelAccepted(raw) ? raw : DEFAULT_PRODUCT;
  const marked = `${name}${AGENT_CODE_ISSUER_MARK}`;
  return issuerLabelAccepted(marked) ? marked : name;
}

/**
 * The issuer of the line an authenticator app shows for the code for agents: an accepted edge.mfa_issuer_label as typed
 * (trimmed), else the default above. It is written into the otpauth address only when a new line is made (setup or a
 * new phone); nothing compares or verifies by it, and a line made earlier keeps the issuer it was made with.
 */
export function agentCodeIssuerOf(s: IssuerSettings): string {
  const label = s.get<unknown>("edge.mfa_issuer_label", "");
  return typeof label === "string" && issuerLabelAccepted(label) ? label.trim() : defaultAgentCodeIssuerOf(s);
}

/** edge.mfa_fresh_login_min while it is unset — the same as in 04-seed.sql. */
export const FRESH_LOGIN_MIN_DEFAULT = 10;

/**
 * How recent the workplace sign-in must be for a set-up of the code for agents, in minutes: edge.mfa_fresh_login_min
 * within its bounds; unset — the default; out of the bounds or of another type (a string, for one) — the strict side,
 * the lower bound, and `refused` is called. The sign-in check service enforces this value and the gateway tells the
 * person the same one.
 */
export function freshLoginMinutesOf(s: IssuerSettings, refused?: () => void): number {
  const v = s.get<unknown>("edge.mfa_fresh_login_min", undefined);
  if (v === undefined || v === null) return FRESH_LOGIN_MIN_DEFAULT;
  if (typeof v === "number" && edgeSettingProblems("edge.mfa_fresh_login_min", v).length === 0) return v;
  refused?.();
  const r = EDGE_RANGES["edge.mfa_fresh_login_min"];
  return r && r.type === "int" ? r.min : FRESH_LOGIN_MIN_DEFAULT;
}

export const EXTERNAL_LOGIN_LDAP_TLS = "external_login_ldap_tls";

const LDAP_TLS_CHECK_KEYS: readonly string[] = [...LOGIN_FLAGS, ...LDAP_CHANNEL_KEYS];

const LDAP_TLS_OPEN_TEXT: Readonly<Record<LdapChannelReason, () => string>> = {
  ldaps_required: () => tr(SP_EDGE.ldapTlsOpenLdapsRequired),
  plain_unacknowledged: () => tr(SP_EDGE.ldapTlsOpenPlainUnacknowledged),
  plain_in_advanced: () => tr(SP_EDGE.ldapTlsOpenPlainInAdvanced),
};
const LDAP_TLS_KEEP_TEXT: Readonly<Record<LdapChannelReason, () => string>> = {
  ldaps_required: () => tr(SP_EDGE.ldapTlsKeepLdapsRequired),
  plain_unacknowledged: () => tr(SP_EDGE.ldapTlsKeepPlainUnacknowledged),
  plain_in_advanced: () => tr(SP_EDGE.ldapTlsKeepPlainInAdvanced),
};

export const externalLoginLdapTlsProblems: CrossCheck = (ctx) => {
  if (!LDAP_TLS_CHECK_KEYS.some((k) => ctx.changed.has(k))) return [];
  const on = LOGIN_FLAGS.filter((f) => ctx.future(f) === true);
  if (!on.length) return [];
  const v = ldapChannelOf(ctx.future, gateModeOf(ctx.future("security.mode")));
  if (v.level !== "refuse") return [];
  const reason = v.reason ?? "ldaps_required";
  const opening = on.find((f) => ctx.changed.has(f) && ctx.current(f) !== true);
  if (opening) return [{ key: opening, code: EXTERNAL_LOGIN_LDAP_TLS, message: LDAP_TLS_OPEN_TEXT[reason]() }];
  const key = LDAP_CHANNEL_KEYS.find((k) => ctx.changed.has(k)) ?? on[0];
  return [{ key, code: EXTERNAL_LOGIN_LDAP_TLS, message: LDAP_TLS_KEEP_TEXT[reason]() }];
};

registerCrossCheck(externalLoginLdapTlsProblems);

export const PROBE_NO_CONNECT_ADDR = "probe_no_connect_addr";

const PROBE_FLAGS = ["edge.probe_enabled", "edge.synthetic_login_enabled"] as const;
const PROBE_ADDR = "edge.probe_connect_addr";

export const probeConnectProblems: CrossCheck = (ctx) => {
  if (!ctx.changed.has(PROBE_ADDR) && !PROBE_FLAGS.some((f) => ctx.changed.has(f))) return [];
  const addr = ctx.future(PROBE_ADDR);
  if (typeof addr === "string" && addr.trim() !== "") return [];
  const on = PROBE_FLAGS.filter((f) => ctx.future(f) === true);
  if (!on.length) return [];
  const turnedOn = on.filter((f) => ctx.changed.has(f));
  const keys: string[] = turnedOn.length ? turnedOn : ctx.changed.has(PROBE_ADDR) ? [PROBE_ADDR] : [];
  return keys.map((key) => ({ key, code: PROBE_NO_CONNECT_ADDR, message: key === PROBE_ADDR
    ? tr(SP_EDGE.theSharedProxyHasNoExternal)
    : tr(SP_EDGE.theSharedProxyHasNoExternal2) }));
};

registerCrossCheck(probeConnectProblems);

// the variant read from the verified edge document: a save that did not pass a panel request sees it too
export const externalGateProblems: CrossCheck = async (ctx) =>
  gateWouldBreak(ctx.future, ctx.current, ctx.changed, gateModeOf(ctx.future("security.mode")), await edgePasswordSource()).map((x) => ({
    key: x.key, code: EXTERNAL_GATE_WOULD_BREAK, message: tr(SP_EDGE.externalGateWouldBreak, { flag: x.flag, condition: x.condition }),
  }));

registerCrossCheck(externalGateProblems);

export const MFA_MODE_BELOW_FLOOR = "mfa_mode_below_floor";
const MFA_MODE_ORDER = ["off", "optional", "required"] as const;
const MFA_MODE_TEXT: Readonly<Record<string, () => string>> = { off: () => tr(SP_EDGE.mfaOff), optional: () => tr(SP_EDGE.mfaOptional), required: () => tr(SP_EDGE.mfaRequired) };

export const mfaModeFloorProblems: CrossCheck = async (ctx) => {
  if (!ctx.changed.has("edge.mfa_mode")) return [];
  const want = ctx.future("edge.mfa_mode");
  const { rows: [t] } = await ctx.db.query(
    `SELECT to_regprocedure('mfa_mode_floor(text)') IS NOT NULL
            AND has_function_privilege(to_regprocedure('mfa_mode_floor(text)'), 'EXECUTE') AS ok`);
  if (!(t as { ok?: boolean } | undefined)?.ok) return [];
  const { rows: [f] } = await ctx.db.query("SELECT mfa_mode_floor($1) AS f", [ctx.instanceId]);
  const floor = String((f as { f?: unknown } | undefined)?.f ?? "off");
  const rank = (m: unknown): number => { const i = (MFA_MODE_ORDER as readonly unknown[]).indexOf(m); return i < 0 ? MFA_MODE_ORDER.length - 1 : i; };
  if (rank(want) >= rank(floor)) return [];
  return [{ key: "edge.mfa_mode", code: MFA_MODE_BELOW_FLOOR,
            message: tr(SP_EDGE.theModeCannotBeLowerThan, { value: MFA_MODE_TEXT[floor]?.() ?? floor }) }];
};

registerCrossCheck(mfaModeFloorProblems);
