// Edge sign-in settings: from edge_meta.settings — names without the prefix, already clamped
// by the anchor bounds where those exist (edge-core metaSnapshot). Here — each key's own bound (a value outside
// it — the bound; a wrong type — the default) and the defaults as in contracts/schema/04-seed.sql. Everything new is off: until
// login_enabled: true arrives from inside, there are no new sign-ins (issued connections live until expiry or revocation).
// The sign-in pause (login_paused_until) is a security setting: a value that is present but unreadable (not a date string, the database's "infinity")
// closes sign-in indefinitely rather than opening it; the key goes into malformed, the event meta_out_of_bounds — once (settingsSource).
// Sign-in steps: the answer time floor, the check wait, the "unhealthy" queue, the <sign-in>/account page and the
// second-factor mode. The mode is the stricter of mfa_mode and the derived mfa.mode (@memory/edge-core metaMfaMode: no
// keys — off, wrong shape — required); the sign-in steps add the mfa_mode_min bound of their anchors to it
// (pages/mfa-policy.ts). End of the grace of connections without a factor — mfa.grace_until.
import { createHash } from "node:crypto";
import { callsSettings, metaGraceUntil, metaMfaMode, parseCidr, type C2Action, type Cidr, type EdgeEvents, type EdgeMetaSnapshot, type EdgeMfaMode } from "@memory/edge-core";

export type RefreshReuseAction = "revoke_connection" | "reject_only";

export interface IpLimits {
  failedPer15min: number;
  loginsPerHour: number;
  loginStepsPer15min: number;
  tokenPerMin: number;
  authorizePerMin: number;
  natMultiplier: number;
}

export interface AsSettings {
  /** the database answered, the schema matches, the edge is enabled from inside */
  edgeOn: boolean;
  /** wrong schema version — no database writes */
  schemaOff: boolean;
  loginEnabled: boolean;
  /** sign-in pause (spraying, manual) until this moment, ms; null — no pause */
  loginPausedUntil: number | null;
  loginDomain: string;
  accessTokenMin: number;
  connectionIdleDays: number;
  connectionMaxDays: number;
  maxActiveConnections: number;
  refreshReuseGraceSec: number;
  refreshReuseAction: RefreshReuseAction;
  disabledClients: ReadonlySet<string>;
  ipLimits: IpLimits;
  natCidrs: readonly Cidr[];
  /** answer time floor of a sign-in step, ms (500–10000) */
  loginStepFloorMs: number;
  /** how long to wait for the sign-in check answer, s (2–20) */
  loginCheckTimeoutSec: number;
  /** untaken request queue above which the check is "unhealthy" (10–200) */
  checkUnhealthyQueue: number;
  /** the <sign-in>/account page (no key — on, as 04-seed.sql; not true — off; without sign-in it is closed anyway) */
  accountPageEnabled: boolean;
  /** second factor off (edge.mfa_mode = off and the derived mfa.mode, if present, also off) */
  mfaOff: boolean;
  /** second-factor mode from edge_meta (without the anchor bound; pages/mfa-policy.ts adds it) */
  mfaMode: EdgeMfaMode;
  /** end of the grace of connections without a factor, ms; absent — null (no grace) */
  mfaGraceUntil: number | null;
  /** θ of the dead man's switch, s (60–600, already clamped by the anchor bounds) */
  deadmanThetaSec: number;
  /**
   * Support contact for the "could not sign in" text (access.support_contact inside, once it is published to the edge):
   * one line up to 300 characters without control characters; absent or of a wrong shape — null (generic text).
   */
  supportContact: string | null;
  /** keys whose value is present but of a wrong shape and therefore taken on the closed side */
  malformed: readonly string[];
  /**
   * The consent version the consent screen shows and the authorize request carries (contracts/edge/calls.md 12.3): 2 —
   * reading and writing, when writing from outside is on and at least one action is allowed; otherwise 1 (reading only).
   */
  consentVersion: 1 | 2;
  /** the allowed actions named on the consent screen of version 2 (edge.c2_actions, unknown names already dropped) */
  c2Actions: readonly C2Action[];
}

/**
 * The hidden field of the consent form: the version, and for version 2 also a digest of the action list the screen named
 * ("2." + 16 hex of SHA-256 of the names joined by commas, in their order). At "Allow" the field must equal the field of the
 * settings then: a list that changed between the screen and the click (even with the same version) shows the screen again,
 * so nothing is granted that the person did not see.
 */
export function consentField(version: 1 | 2, actions: readonly string[]): string {
  return version === 2 ? `2.${createHash("sha256").update(actions.join(","), "utf8").digest("hex").slice(0, 16)}` : "1";
}

/** The consent version of the calls settings: 2 only with the switch on and a non-empty list of actions. */
export function consentVersionOf(settings: Readonly<Record<string, unknown>>): { version: 1 | 2; actions: readonly C2Action[] } {
  const c = callsSettings(settings);
  return c.c2Enabled && c.c2Actions.length > 0 ? { version: 2, actions: c.c2Actions } : { version: 1, actions: [] };
}

/** Defaults (as the rows of 04-seed.sql). */
export const DEFAULT_IP_LIMITS: IpLimits = { failedPer15min: 10, loginsPerHour: 5, loginStepsPer15min: 10, tokenPerMin: 60, authorizePerMin: 30, natMultiplier: 10 };

const int = (v: unknown, lo: number, hi: number, fallback: number): number => {
  if (typeof v !== "number" || !Number.isInteger(v)) return fallback;
  return Math.min(hi, Math.max(lo, v));
};

const CLIENT_ID = /^[a-z0-9][a-z0-9-]{1,63}$/;

/**
 * Sign-in pause: no key or null — no pause; a date string — until then; "infinity" (how the timestamptz of the switch's indefinite pause
 * comes out of to_jsonb) — indefinitely, "-infinity" — no pause. Anything else (not a string, a string that is not a date) —
 * indefinitely and bad = true: a broken setting must not open sign-in.
 */
export function pausedUntil(v: unknown): { until: number | null; bad: boolean } {
  if (v === undefined || v === null) return { until: null, bad: false };
  if (v === "infinity") return { until: Number.POSITIVE_INFINITY, bad: false };
  if (v === "-infinity") return { until: null, bad: false };
  const t = typeof v === "string" ? Date.parse(v) : Number.NaN;
  return Number.isFinite(t) ? { until: t, bad: false } : { until: Number.POSITIVE_INFINITY, bad: true };
}

/** Support contact: a string without control characters and line breaks, no spaces at the edges, 1–300 characters; otherwise null. */
export function supportContact(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t.length >= 1 && t.length <= 300 && !/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/.test(t) ? t : null;
}

/** Sign-in settings from the edge_meta snapshot. */
export function asSettings(snap: Pick<EdgeMetaSnapshot, "off" | "settings">): AsSettings {
  const s = snap.settings;
  const lim = s.login_ip_limits && typeof s.login_ip_limits === "object" && !Array.isArray(s.login_ip_limits) ? (s.login_ip_limits as Record<string, unknown>) : {};
  const paused = pausedUntil(s.login_paused_until);
  const maxDays = int(s.connection_max_days, 1, 90, 30);
  const mfaMode = metaMfaMode(s);
  const consent = consentVersionOf(s);
  return {
    edgeOn: snap.off === null,
    schemaOff: snap.off === "schema",
    loginEnabled: s.login_enabled === true,
    loginPausedUntil: paused.until,
    loginDomain: typeof s.login_domain === "string" ? s.login_domain : "",
    accessTokenMin: int(s.access_token_min, 5, 60, 15),
    // idle time no longer than the maximum lifetime
    connectionIdleDays: Math.min(int(s.connection_idle_days, 1, 90, 7), maxDays),
    connectionMaxDays: maxDays,
    maxActiveConnections: int(s.max_active_connections, 1, 20, 8),
    refreshReuseGraceSec: int(s.refresh_reuse_grace_sec, 0, 60, 60),
    refreshReuseAction: s.refresh_reuse_action === "reject_only" ? "reject_only" : "revoke_connection",
    disabledClients: new Set(Array.isArray(s.disabled_clients) ? s.disabled_clients.filter((x): x is string => typeof x === "string" && CLIENT_ID.test(x)) : []),
    ipLimits: {
      failedPer15min: int(lim.failed_per_15min, 1, 10_000, DEFAULT_IP_LIMITS.failedPer15min),
      loginsPerHour: int(lim.logins_per_hour, 1, 10_000, DEFAULT_IP_LIMITS.loginsPerHour),
      loginStepsPer15min: int(lim.login_steps_per_15min, 1, 10_000, DEFAULT_IP_LIMITS.loginStepsPer15min),
      tokenPerMin: int(lim.token_per_min, 1, 10_000, DEFAULT_IP_LIMITS.tokenPerMin),
      authorizePerMin: int(lim.authorize_per_min, 1, 10_000, DEFAULT_IP_LIMITS.authorizePerMin),
      natMultiplier: int(lim.nat_multiplier, 1, 100, DEFAULT_IP_LIMITS.natMultiplier),
    },
    natCidrs: (Array.isArray(s.nat_cidrs) ? s.nat_cidrs : []).slice(0, 50).map((c) => (typeof c === "string" ? parseCidr(c) : null)).filter((c): c is Cidr => c !== null),
    loginStepFloorMs: int(s.login_step_floor_ms, 500, 10_000, 1500),
    loginCheckTimeoutSec: int(s.login_check_timeout_sec, 2, 20, 8),
    checkUnhealthyQueue: int(s.check_unhealthy_queue, 10, 200, 100),
    // no key — on (as 04-seed.sql); a value other than true (including a wrong shape) — off: the page checks
    // a password from outside, a broken setting does not open it
    accountPageEnabled: s.account_page_enabled === undefined || s.account_page_enabled === true,
    // no key — off (as 04-seed.sql); a wrong shape — required (the closed side)
    mfaOff: mfaMode === "off",
    mfaMode,
    mfaGraceUntil: metaGraceUntil(s),
    deadmanThetaSec: int(s.deadman_theta_sec, 60, 600, 120),
    supportContact: supportContact(s.support_contact),
    malformed: paused.bad ? ["login_paused_until"] : [],
    consentVersion: consent.version,
    c2Actions: consent.actions,
  };
}

/**
 * Settings by the current edge_meta snapshot for the core: recomputed only when the snapshot changes (every 5 s, not on every request);
 * a key that became malformed — event meta_out_of_bounds {key, bound: "format"} once, while it stays so.
 */
export function settingsSource(current: () => Pick<EdgeMetaSnapshot, "off" | "settings">, events: Pick<EdgeEvents, "emit">): () => AsSettings {
  let snap: Pick<EdgeMetaSnapshot, "off" | "settings"> | null = null;
  let value: AsSettings | null = null;
  let reported: readonly string[] = [];
  return () => {
    const now = current();
    if (now !== snap || !value) {
      snap = now;
      value = asSettings(now);
      for (const key of value.malformed) if (!reported.includes(key)) events.emit("error", "meta_out_of_bounds", { key, bound: "format" });
      reported = value.malformed;
    }
    return value;
  };
}

/** A new sign-in is possible: the edge works, sign-in is on and not paused. */
export function loginOpen(s: AsSettings, now: number): boolean {
  return s.edgeOn && s.loginEnabled && !(s.loginPausedUntil !== null && s.loginPausedUntil > now);
}

/**
 * Sign-in steps (e-mail, code, password, "Allow", <sign-in>/account) are possible: sign-in is open. The second-factor mode no longer
 * closes the steps: with optional and required sign-in goes e-mail → code → password (routes/login.ts).
 */
export function stepsOpen(s: AsSettings, now: number): boolean {
  return loginOpen(s, now);
}
