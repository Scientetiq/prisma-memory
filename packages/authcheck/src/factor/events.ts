// Second-factor events from memory-authcheck: an audit_spool row of type factor (audit_spool_types)
// with details {code, level, …}; the worker moves it to the journal; the detector raises the alert by code.
// Codes and detail keys — contracts/edge/audit-codes.json, section 1f;
// details hold only numbers, booleans and short codes: no code, secret, login. A failed event write does not break
// the check: a service log line remains.
import type { Logger } from "../log.ts";

type Queryable = { query(sql: string, params?: unknown[]): Promise<unknown> };

/**
 * The factor events written through the audit spool: core (factor_locked, recovery_used, mfa_provider_unknown), reset
 * (factor_reset, by enroll-api.ts in the reset transaction), steps (mfa_step_mismatch, mfa_ticket_person, by
 * check/mfa-steps.ts) and the periodic sweep (mfa_grace_expired, mfa_grace_start_unknown, by factor/grace-sweep.ts). The table is FACTOR_CODES below; its levels and detail keys follow
 * section 1f of contracts/edge/audit-codes.json. Other alerts of the sign-in service are in AUTHCHECK_CODES (alerts.ts).
 */
export const FACTOR_CODES = {
  factor_reset: { level: "high", keys: ["person_id", "kind"] },
  factor_locked: { level: "medium", keys: ["person_id", "count"] },
  recovery_used: { level: "medium", keys: ["person_id", "count"] },
  mfa_step_mismatch: { level: "medium", keys: ["step", "reason"] },
  mfa_ticket_person: { level: "high", keys: ["person_id"] },
  mfa_provider_unknown: { level: "medium", keys: ["reason"] },
  mfa_grace_expired: { level: "medium", keys: ["person_id", "connection_id", "count"] },
  mfa_grace_start_unknown: { level: "high", keys: [] },
} as const;

export type FactorCode = keyof typeof FACTOR_CODES;
export type FactorDetail = string | number | boolean | null;

const SAFE = /^[A-Za-z0-9_.:/+-]{1,128}$/;

/** details by the code's keys: the rest is dropped, strings only short codes and ids. */
export function factorDetails(code: FactorCode, d: Record<string, FactorDetail | undefined>): Record<string, FactorDetail> {
  const out: Record<string, FactorDetail> = {};
  for (const k of FACTOR_CODES[code].keys) {
    const v = d[k];
    if (v === undefined) continue;
    if (typeof v === "string" && !SAFE.test(v)) continue;
    if (typeof v === "number" && !Number.isFinite(v)) continue;
    out[k] = v;
  }
  return out;
}

/** Write the event (and a service log line). true — the audit_spool row is in. */
export async function factorEvent(db: Queryable, instanceId: string, log: Logger, code: FactorCode,
                                  details: Record<string, FactorDetail | undefined> = {}): Promise<boolean> {
  const level = FACTOR_CODES[code].level;
  const d = factorDetails(code, details);
  log.warn(code, { ...d, alert_level: level });
  try {
    await db.query("INSERT INTO audit_spool (instance_id, event_type, details) VALUES ($1, 'factor', $2::jsonb)",
      [instanceId, JSON.stringify({ code, level, ...d })]);
    return true;
  } catch (e) {
    log.error("audit_spool_failed", { event_type: "factor", sqlstate: (e as { code?: string }).code ?? null });
    return false;
  }
}
