// Service events: alerts — an audit_spool row with event_type edge_alert and details {code, level, …}; login —
// event_type external with details {op: "login", …}. A worker logs them (audit_spool_drain); alerts are
// raised by the detector by code. It has no access to the log DB. Each event is also a service log line.
// details hold only the detail_keys of their code (the service codes and detail keys follow the audit-code registry
// contracts/edge/audit-codes.json), only numbers, booleans, short codes: no password, login, mail or name.
// Repeats of one alert are thinned (every): the high closed alert once in 10 min, a failed login event once a minute
// per account. Alerts that a captured bridge itself can raise (request_*: unknown key, no signature, replay,
// junk) are always thinned: a row a minute per (code, mark), at most 10 rows a minute per code — else the bridge floods
// the audit_spool queue and the service log. How many were dropped — the number suppressed in the next service log
// line (the contract has no details key for it). A failed event write does not break the check: the log line stays.
import { FACTOR_CODES, type FactorCode } from "./factor/events.ts";
import type { Logger } from "./log.ts";

type Queryable = { query(sql: string, params?: unknown[]): Promise<unknown> };

/** Event codes of memory-authcheck (audit-codes.json, source authcheck): level and allowed details keys. */
export const AUTHCHECK_CODES = {
  request_wrong_key: { level: "high", keys: ["kid"] },
  request_undecryptable: { level: "high", keys: ["kid", "kind"] },
  request_unsigned: { level: "high", keys: ["kid", "skid", "reason"] },
  request_replay: { level: "high", keys: ["kind"] },
  request_bad_payload: { level: "high", keys: ["kind", "field"] },
  request_unknown_kind: { level: "high", keys: ["kind"] },
  clock_skew: { level: "high", keys: ["skew_ms"] },
  ad_closed: { level: "high", keys: ["reason"] },
  counter_unreadable: { level: "high", keys: ["reason"] },
  ad_policy_mismatch: { level: "high", keys: ["setting", "configured", "directory"] },
  ad_state_stale: { level: "high", keys: ["count", "oldest_hours"] },
  sweep_unavailable: { level: "high", keys: ["minutes"] },
  group_list_failed: { level: "medium", keys: ["reason"] },
  decoy_attempt: { level: "high", keys: ["step", "ip_prefix"] },
  spray_alert: { level: "high", keys: ["accounts", "threshold"] },
  spray_pause: { level: "high", keys: ["accounts", "threshold", "until"] },
  budget_exhausted: { level: "medium", keys: ["person_id", "kind", "scope"] },
  link_binding: { level: "high", keys: ["link_id", "reason"] },
  link_frozen: { level: "medium", keys: ["link_id", "link_kind", "scope"] },
  team_link_paused: { level: "high", keys: ["link_id", "scope", "failures", "until"] },
  ad_counter: { level: "medium", keys: ["person_id", "bad_pwd_count", "threshold"] },
  global_binds_cap: { level: "medium", keys: ["per_min"] },
  authcheck_ldap_insecure: { level: "high", keys: ["reason"] },
  relay_edge_reply_invalid: { level: "high", keys: ["kind", "reason"] },
  mfa_floor_unrecorded: { level: "high", keys: ["from", "to", "ms"] },   // anchors floor (to) stricter than the DB mode (from)
  login: { level: "info", keys: ["person_id", "kind", "purpose", "verdict", "mfa_level", "ip_prefix"] },
  // an admission through the access group: an audit_spool row of type external written by external_access_group_admit
  // itself (09-external-access.sql), never raised from here
  group_admit: { level: "info", keys: ["person_id", "why", "first"] },
  // the same without a directory: written by external_access_default_admit itself (18-agents-sign-in.sql), never from here
  default_admit: { level: "info", keys: ["person_id", "why", "first"] },
  // without a directory a first set-up of the second factor has no first-confirmation rule: this medium
  // alert names the person (factor/enroll-api.ts)
  factor_enrolled_no_directory: { level: "medium", keys: ["person_id"] },
  // second factor codes: written as an audit_spool row of type factor (factor/events.ts factorEvent), not as an alert
  ...FACTOR_CODES,
} as const;

export type AuthcheckCode = keyof typeof AUTHCHECK_CODES;
/** edge_alert alerts: all but the login event and second factor codes (own row type, factor). */
export type AlertCode = Exclude<AuthcheckCode, "login" | FactorCode>;

/** Codes raised by bridge request content: their thinning does not depend on the caller. */
export const HOSTILE_CODES: ReadonlySet<AlertCode> = new Set<AlertCode>(
  ["request_wrong_key", "request_undecryptable", "request_unsigned", "request_replay", "request_bad_payload", "request_unknown_kind"]);
export const HOSTILE_EVERY_MS = 60_000;
export const HOSTILE_PER_MIN = 10;
export type Detail = string | number | boolean | null;

const SAFE = /^[A-Za-z0-9_.:/+-]{1,128}$/;

/** details by the code's key list: extras are dropped, strings only as short codes and identifiers. */
export function pickDetails(code: AuthcheckCode, details: Record<string, Detail | undefined>): Record<string, Detail> {
  const out: Record<string, Detail> = {};
  for (const k of AUTHCHECK_CODES[code].keys) {
    const v = details[k];
    if (v === undefined) continue;
    if (typeof v === "string" && !SAFE.test(v)) continue;
    if (typeof v === "number" && !Number.isFinite(v)) continue;
    out[k] = v;
  }
  return out;
}

export class Alerts {
  private last = new Map<string, number>();
  /** rows per code this minute (HOSTILE_CODES only) */
  private perCode = new Map<string, { start: number; n: number }>();
  /** code alerts dropped since the last written one */
  private suppressed = new Map<string, number>();

  constructor(private readonly db: Queryable, private readonly instanceId: string, private readonly log: Logger,
              private readonly clock: () => number = Date.now) {}

  /** Thinned? An event with this key came less than every ms ago. Else mark it and let it through. */
  private throttled(key: string, every: number | undefined): boolean {
    if (!every) return false;
    const now = this.clock(), prev = this.last.get(key);
    if (prev !== undefined && now - prev < every) return true;
    this.last.set(key, now);
    if (this.last.size > 10_000) for (const [k, t] of this.last) if (now - t > 86_400_000) this.last.delete(k);
    return false;
  }

  /**
   * Alert: an audit_spool row (edge_alert) and a log line. every — at most once in so many ms per (code, key).
   * db — the connection to write on (under the account lock: that same one, not a second from the pool).
   */
  async alert(code: AlertCode, details: Record<string, Detail | undefined> = {}, o: { every?: number; key?: string; db?: Queryable } = {}): Promise<boolean> {
    const hostile = HOSTILE_CODES.has(code);
    const now = this.clock();
    let w = hostile ? this.perCode.get(code) : undefined;
    if (w && now - w.start >= 60_000) w = undefined;
    if ((w && w.n >= HOSTILE_PER_MIN) || this.throttled(`${code}:${o.key ?? ""}`, o.every ?? (hostile ? HOSTILE_EVERY_MS : undefined))) {
      if (hostile) this.suppressed.set(code, (this.suppressed.get(code) ?? 0) + 1);
      return false;
    }
    if (hostile) this.perCode.set(code, w ? { start: w.start, n: w.n + 1 } : { start: now, n: 1 });
    const skipped = this.suppressed.get(code);
    if (skipped) this.suppressed.delete(code);
    const level = AUTHCHECK_CODES[code].level;
    const d = pickDetails(code, details);
    const line = level === "high" ? this.log.error : level === "medium" ? this.log.warn : this.log.info;
    line(code, { ...d, alert_level: level, ...(skipped ? { suppressed: skipped } : {}) });
    await this.spool("edge_alert", { code, level, ...d }, o.db);
    return true;
  }

  /** Login event (code login, event_type external). every/key — thinning (failures once a minute per account). */
  async login(details: Record<string, Detail | undefined>, o: { every?: number; key?: string; db?: Queryable } = {}): Promise<void> {
    if (this.throttled(`login:${o.key ?? ""}`, o.every)) return;
    const d = pickDetails("login", details);
    this.log.info("login", d);
    await this.spool("external", { op: "login", ...d }, o.db);
  }

  private async spool(eventType: "edge_alert" | "external", details: Record<string, Detail>, db?: Queryable): Promise<void> {
    try {
      await (db ?? this.db).query("INSERT INTO audit_spool (instance_id, event_type, details) VALUES ($1, $2, $3::jsonb)",
        [this.instanceId, eventType, JSON.stringify(details)]);
    } catch (e) {
      this.log.error("audit_spool_failed", { event_type: eventType, sqlstate: (e as { code?: string }).code ?? null });
    }
  }
}
