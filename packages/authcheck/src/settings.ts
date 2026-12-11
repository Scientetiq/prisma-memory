// Service settings: only from the settings table through the view v_authcheck_settings — categories edge and
// ldap of its instance and five listed keys (admin.webauthn_required, admin.webauthn_min_keys, access.test_sessions,
// locale.language and locale.product_name — the installation language and the name of the system of the e-mails the
// service queues; the name, marked " (agents)", is also the authenticator label while edge.mfa_issuer_label is empty).
// Re-read every 60 s. Of secrets the view has only the ldap.bind_password ciphertext, opened by the key of its kid
// from the service secrets dir (decryptSettingWithKey): settings-key-<n> — kid cred-<n> after the secrets move
// (written by the installer), settings-key — the earlier app-v1. The service has no shared app secret.
//
// A value out of bounds (edge-settings.ts — the same rules as the panel's) is not used, and the log gets
// setting_out_of_range (once per key per read). Instead — the strict side, not the seed default (a default can be
// softer than the broken value): flags and modes — «closed» (login off, factor required, threshold and window unknown),
// numbers — the panel bound's strict edge (fewer attempts and terms, more margin and window). A broken protection list
// (access and deny groups, decoys, disabled programs) is not «empty»: the service closes (settings_invalid), the
// sweep turns no one off. A DB edit past the panel widens no budget and lifts no protection.
//
// What was read: by the same query as the rows — a fingerprint of the readiness keys' content (readinessDigestSql,
// one expression with the gateway; one query — one DB snapshot): readinessDigest — what the service applied; the heartbeat
// carries it as settings_digest. Rows, mode and fingerprint change together, with no wait in between (the heartbeat
// never sees half a read). passwordRev — fingerprint of the ldap.bind_password ciphertext; a password re-saved is
// a new version: the service bind stop (shared/src/ldap.ts) lifts.
//
// Secrets without a key (an installation without a directory holds no settings key): a secret row whose
// ciphertext the service cannot open is UNREADABLE, not empty — secretState says so, and get() gives the caller's fallback
// as before (nothing is guessed). The value is never in the log; the log gets the key name once per read.
//
// Directory channel: on each read the service learns the active mode (securityModeOf of its instance: not read —
// advanced) and picks the channel by one shared rule, externalLdapChannel. Without encryption the service goes to
// the directory only when the rule says «allowed, with a warning» (basic, insecure_ack, «LDAPS only»
// off): ldap() then carries plain_allowed: true, else ldap-account.ts refuses before connecting.
import { createHash } from "node:crypto";
import { ENC_KID, type EncryptedValue } from "@memory/shared/crypto";
import { AUTHCHECK_READINESS_EDGE_KEYS, EDGE_RANGES, edgeSettingProblems, externalLdapChannel, readinessDigestSql, readinessRowsSql, type LdapChannelVerdict } from "@memory/shared/edge-settings";
import { ldapConfig } from "@memory/shared/ldap";
import type { AccountLdapConfig } from "@memory/shared/ldap-account";
import { decryptSettingWithKey } from "@memory/shared/settings-key";
import type { Logger } from "./log.ts";
import { securityModeOf } from "./v9.ts";

type Queryable = { query(sql: string, params?: unknown[]): Promise<{ rows: Array<Record<string, unknown>> }> };

export type MfaMode = "off" | "optional" | "required";

/** Settings the service works by. Defaults — as in 04-seed.sql (everything off). */
export interface EdgeSettings {
  login_enabled: boolean;
  login_groups: string[];
  deny_groups: string[];
  deny_admin_count: boolean;
  decoy_guids: string[];
  login_domain: string;
  ad_lockout_threshold: number;
  ad_lockout_window_min: number;
  ad_pdc: string;
  ad_state_max_age_hours: number;
  ad_sweep_min: number;
  badpwd_reserve_min: number;
  password_failures_per_window: number;
  password_window_min: number;
  password_failures_per_day: number;
  global_binds_per_min: number;
  spray_alert_accounts_10min: number;
  spray_pause_accounts_10min: number;
  /** share of the access group, %: the alert threshold in force is this share (at least 3), at most the absolute one */
  spray_alert_group_percent: number;
  /** share of the access group, %: the pause threshold in force is this share (at least 5), at most the absolute one */
  spray_pause_group_percent: number;
  spray_auto_pause: boolean;
  mfa_mode: MfaMode;
  login_session_hours: number;
  login_session_hours_no_mfa: number;
  grant_ttl_min: number;
  disabled_clients: string[];
  /** bridge address (edge.bridge_url); empty — requests are not taken */
  bridge_url: string;
  /** «LDAPS only» for checking passwords from outside: no row or out of bounds — true, the strict side */
  ldap_require_ldaps: boolean;
}

export const EDGE_DEFAULTS: Readonly<EdgeSettings> = Object.freeze({
  login_enabled: false, login_groups: [], deny_groups: [], deny_admin_count: true, decoy_guids: [], login_domain: "",
  ad_lockout_threshold: -1, ad_lockout_window_min: -1, ad_pdc: "", ad_state_max_age_hours: 24, ad_sweep_min: 15,
  badpwd_reserve_min: 2, password_failures_per_window: 3, password_window_min: 30, password_failures_per_day: 10, global_binds_per_min: 60,
  spray_alert_accounts_10min: 30, spray_pause_accounts_10min: 100, spray_alert_group_percent: 10, spray_pause_group_percent: 25, spray_auto_pause: true, mfa_mode: "required", login_session_hours: 12,
  login_session_hours_no_mfa: 4, grant_ttl_min: 10, disabled_clients: [], bridge_url: "", ldap_require_ldaps: true,
});

/** Protection lists: out of bounds — the service closes (settings_invalid), not «list empty». */
export const PROTECTION_LISTS = ["login_groups", "deny_groups", "decoy_guids", "disabled_clients"] as const;
export type ProtectionList = (typeof PROTECTION_LISTS)[number];

/** Strict side for flags, modes and strings: login off, factor required, threshold, window and PDC unknown. */
const STRICT_FIXED: Partial<Record<keyof EdgeSettings, unknown>> = {
  login_enabled: false, deny_admin_count: true, spray_auto_pause: true, mfa_mode: "required",
  ad_lockout_threshold: -1, ad_lockout_window_min: -1, ad_pdc: "", login_domain: "", ldap_require_ldaps: true,
};
/** Strict side for numbers — the panel bound: min — fewer attempts, terms, thresholds; max — more margin and window. */
const STRICT_EDGE: Partial<Record<keyof EdgeSettings, "min" | "max">> = {
  ad_state_max_age_hours: "min", ad_sweep_min: "min", password_failures_per_window: "min",
  password_failures_per_day: "min", global_binds_per_min: "min", spray_alert_accounts_10min: "min", spray_pause_accounts_10min: "min",
  spray_alert_group_percent: "min", spray_pause_group_percent: "min",
  login_session_hours: "min", login_session_hours_no_mfa: "min", grant_ttl_min: "min",
  badpwd_reserve_min: "max", password_window_min: "max",
};

/** Out-of-bounds key → strict value; protection lists — empty (the service closes, see invalidLists). */
export function strictValue<K extends keyof EdgeSettings>(k: K): EdgeSettings[K] {
  if (Object.hasOwn(STRICT_FIXED, k)) return STRICT_FIXED[k] as EdgeSettings[K];
  const side = STRICT_EDGE[k], r = EDGE_RANGES[`edge.${k}`];
  if (side && r?.type === "int") return (side === "min" ? r.min : r.max) as unknown as EdgeSettings[K];
  return EDGE_DEFAULTS[k];
}

/** Settings of the agents variant, read by the local sweep; no effect with a directory. */
export interface AgentsSettings {
  /** edge.agents_admit_default; no row — true (the seed); out of bounds — false (the strict side: nobody new) */
  admit_default: boolean;
  /** edge.agents_idle_days, 0 — off; no row — 0 (the seed); out of bounds — 1 (the strict side: the shortest rest) */
  idle_days: number;
}

/** What a secret setting is to the service after the last read. */
export type SecretState = "absent" | "empty" | "readable" | "unreadable";

/** Keys of other categories it reads (admin WebAuthn rule, stand sweep on request). */
export interface OtherSettings {
  /** admin.webauthn_required; no row — false: then a memory admin does not log in from outside at all («closed») */
  webauthn_required: boolean;
  /** admin.webauthn_min_keys; no row — 1, outside 1…10 — 10 (the strict side) */
  webauthn_min_keys: number;
  /** access.test_sessions — stand only */
  test_sessions: boolean;
}

interface Row { category: string; key: string; value: unknown; secret: boolean; enc_kid: string | null; readiness_digest?: string | null }

const jsonType = (v: unknown): string => (v === null ? "null" : Array.isArray(v) ? "array" : typeof v);

export class AuthcheckSettings {
  private rows = new Map<string, unknown>();
  /** which out-of-bounds key was already reported since the last read (edge() runs on each request) */
  private warned = new Set<string>();
  /** protection lists out of bounds — per last read */
  private invalid: ProtectionList[] = [];
  /** secret rows by the last read: "empty" (no ciphertext), "readable" (opened), "unreadable" (not opened) */
  private secrets = new Map<string, Exclude<SecretState, "absent">>();
  private loaded = false;
  loadedAt = 0;
  /** active mode by the last read; before a read and on error — advanced (doubt goes to «closed») */
  mode: "basic" | "advanced" = "advanced";
  /**
   * Fingerprint of readiness keys (authcheckReadinessKey — ldap.*, edge.ad_pdc, threshold, window, margin, limits,
   * «LDAPS only») in the read snapshot; null — not read. The heartbeat carries it (settings_digest), the login gate
   * compares it with the same rows' fingerprint in the DB.
   */
  readinessDigest: string | null = null;
  /** Version of the saved password of the service account — fingerprint of the row's ciphertext (never leaves); null — no row. */
  private passwordRev: string | null = null;

  /** Settings keys by kid (cred-<n> after the secrets move, app-v1 — the old one); Buffer — one app-v1 key, as before. */
  private readonly keys: ReadonlyMap<string, Buffer>;

  constructor(private readonly db: Queryable, readonly instanceId: string, settingsKey: Buffer | ReadonlyMap<string, Buffer> | null, private readonly log: Logger) {
    this.keys = settingsKey === null ? new Map() : Buffer.isBuffer(settingsKey) ? new Map([[ENC_KID, settingsKey]]) : settingsKey;
  }

  /** Re-read the view. A database error — an exception; the old values stay. */
  async load(): Promise<void> {
    // rows and the readiness fingerprint — in one query: the subquery sees the same snapshot as the rows
    const { rows } = await this.db.query(
      `SELECT category, key, value, secret, enc_kid,
              (SELECT ${readinessDigestSql("d")} FROM v_authcheck_settings d WHERE d.instance_id = $1 AND ${readinessRowsSql("d", "$2")}) AS readiness_digest
         FROM v_authcheck_settings WHERE instance_id = $1`, [this.instanceId, AUTHCHECK_READINESS_EDGE_KEYS]);
    // always its own instance: security_mode(NULL) with several instances fails, and basic reads as advanced; before
    // replacing rows — so rows, fingerprint and mode change together
    const mode = await securityModeOf(this.db as Parameters<typeof securityModeOf>[0], this.instanceId);
    const next = new Map<string, unknown>();
    const secrets = new Map<string, Exclude<SecretState, "absent">>();
    let digest: string | null = null, rev: string | null = null;
    for (const r of rows as unknown as Row[]) {
      let value = r.value;
      const path = `${r.category}.${r.key}`;
      if (r.secret) {
        value = this.decrypt(r);
        secrets.set(path, r.value === null || r.value === "" ? "empty" : value === null ? "unreadable" : "readable");
      }
      next.set(path, value);
      if (typeof r.readiness_digest === "string" && /^[0-9a-f]{64}$/.test(r.readiness_digest)) digest = r.readiness_digest;
      if (path === "ldap.bind_password") rev = createHash("sha256").update(JSON.stringify([r.value ?? null, r.enc_kid ?? null])).digest("hex").slice(0, 32);
    }
    this.rows = next;
    this.secrets = secrets;
    this.readinessDigest = digest;
    this.passwordRev = rev;
    this.mode = mode;
    this.warned = new Set();
    this.invalid = PROTECTION_LISTS.filter((k) => next.has(`edge.${k}`) && this.outOfRange(`edge.${k}`, next.get(`edge.${k}`), EDGE_DEFAULTS[k]));
    if (this.invalid.length) this.log.error("settings_invalid", { keys: this.invalid.length });
    this.loaded = true;
    this.loadedAt = Date.now();
  }

  get isLoaded(): boolean { return this.loaded; }

  /** A secret setting by the last read: no row — absent; no ciphertext — empty; opened — readable; not opened — unreadable. */
  secretState(path: string): SecretState { return this.secrets.get(path) ?? "absent"; }

  /** edge.agents_* (see AgentsSettings): read here, not through edge(). */
  agents(): AgentsSettings {
    // the fallback null gives the stored value as it is (no row or NULL — null: the seed applies), so a value of another
    // type is seen and taken by the strict side rather than replaced by the seed
    const admit = this.get<unknown>("edge.agents_admit_default", null);
    const idle = this.get<unknown>("edge.agents_idle_days", null);
    const admitOk = admit === null || (typeof admit === "boolean" && edgeSettingProblems("edge.agents_admit_default", admit).length === 0);
    const idleOk = idle === null || (typeof idle === "number" && edgeSettingProblems("edge.agents_idle_days", idle).length === 0);
    for (const [k, ok] of [["edge.agents_admit_default", admitOk], ["edge.agents_idle_days", idleOk]] as const)
      if (!ok && !this.warned.has(k)) { this.warned.add(k); this.log.warn("setting_out_of_range", { key: k }); }
    return {
      admit_default: admit === null ? true : admitOk ? (admit as boolean) : false,
      idle_days: idle === null ? 0 : idleOk ? (idle as number) : 1,
    };
  }

  private decrypt(r: Row): unknown {
    if (r.value === null || r.value === "") return null;
    if (!this.keys.size) { this.log.warn("setting_secret_no_key", { key: `${r.category}.${r.key}` }); return null; }
    // a row is opened by the key of its kid: the service has none such — «wrong kid», no value is guessed
    const key = this.keys.get(r.enc_kid ?? ENC_KID);
    if (!key) { this.log.warn("setting_secret_kid", { key: `${r.category}.${r.key}` }); return null; }
    try {
      return decryptSettingWithKey(key, r.value as EncryptedValue);
    } catch {
      this.log.warn("setting_secret_undecryptable", { key: `${r.category}.${r.key}` });
      return null;
    }
  }

  /** Value as Settings.get: no row or a value of another JSON type than the fallback — the fallback. */
  get<T>(path: string, fallback: T): T {
    if (!this.rows.has(path)) return fallback;
    const v = this.rows.get(path);
    if (v === null || v === undefined) return fallback;
    if (fallback !== null && fallback !== undefined && jsonType(fallback) !== jsonType(v)) return fallback;
    return v as T;
  }

  private outOfRange(path: string, v: unknown, d: unknown): boolean {
    return jsonType(v) !== jsonType(d) || edgeSettingProblems(path, v).length > 0;
  }

  /** Protection lists out of bounds in the DB: while any, the service closes (settings_invalid). */
  invalidLists(): readonly ProtectionList[] { return this.invalid; }

  /** An edge.* key within bounds; out of bounds — the strict side (strictValue) and a log line. */
  private edgeValue<K extends keyof EdgeSettings>(k: K): EdgeSettings[K] {
    const path = `edge.${k}`, d = EDGE_DEFAULTS[k];
    if (!this.rows.has(path)) return d;
    const v = this.rows.get(path);
    if (k === "bridge_url") return (typeof v === "string" ? v.trim() : d) as EdgeSettings[K];
    if (this.outOfRange(path, v, d)) {
      if (!this.warned.has(path)) { this.warned.add(path); this.log.warn("setting_out_of_range", { key: path }); }
      return strictValue(k);
    }
    return v as EdgeSettings[K];
  }

  /** Writing from outside is on inside: edge.c2_enabled and at least one allowed action (calls.md 12.3, consent 2). */
  writingFromOutside(): boolean {
    const actions = this.rows.get("edge.c2_actions");
    return this.rows.get("edge.c2_enabled") === true && Array.isArray(actions) && actions.length > 0;
  }

  edge(): EdgeSettings {
    const out = {} as Record<string, unknown>;
    for (const k of Object.keys(EDGE_DEFAULTS) as Array<keyof EdgeSettings>) out[k] = this.edgeValue(k);
    const e = out as unknown as EdgeSettings;
    e.ad_pdc = e.ad_pdc.trim();
    return e;
  }

  other(): OtherSettings {
    const minKeys = this.rows.get("admin.webauthn_min_keys");
    const keysOk = typeof minKeys === "number" && Number.isInteger(minKeys) && minKeys >= 1 && minKeys <= 10;
    return {
      webauthn_required: this.get<unknown>("admin.webauthn_required", false) === true,
      webauthn_min_keys: !this.rows.has("admin.webauthn_min_keys") ? 1 : keysOk ? minKeys : 10,
      test_sessions: this.get<unknown>("access.test_sessions", false) === true,
    };
  }

  /**
   * LDAP channel by the shared rule (externalLdapChannel): active mode, ldap.tls_mode, ldap.insecure_ack and
   * edge.ldap_require_ldaps (out of bounds — true). refuse — service closed (tls_none), warn — allowed but warned.
   */
  channel(): LdapChannelVerdict {
    const c = ldapConfig(this);
    return externalLdapChannel(this.mode, { tls_mode: c.tls_mode, insecure_ack: c.insecure_ack }, this.edgeValue("ldap_require_ldaps"));
  }

  /**
   * Directory settings shaped as the gateway's (ldapConfig): addresses, TLS, the service account, base DN; plain_allowed —
   * only when the channel rule allows an unencrypted channel (warn, plain); bind_password_rev — the saved password's version.
   */
  ldap(): AccountLdapConfig {
    const v = this.channel();
    return { ...ldapConfig(this), plain_allowed: v.level === "warn" && v.channel === "plain", ...(this.passwordRev ? { bind_password_rev: this.passwordRev } : {}) };
  }
}
