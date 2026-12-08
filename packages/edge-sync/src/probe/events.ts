// Probe events: an audit_spool row with event_type ops and details {code, level, …}; the source is set by
// a role trigger (memory_probe), the worker moves it to the log, the detector raises the alarm by code (high: a mail).
// details hold only detail_keys of its code (contracts/edge/audit-codes.json; a test compares the table below with it)
// and only numbers and short codes: no address, sign-in name, token or edge answer text. A failed event write does not
// break the probe: the service log line stays.
import type { Log } from "../lib/log.ts";

/** memory-probe codes (audit-codes.json, source probe): level and allowed details keys. */
export const PROBE_CODES = {
  probe_failed: { level: "high", keys: ["check", "reason", "ms"] },
  synthetic_login_failed: { level: "high", keys: ["step", "reason", "ms"] },
  probe_ok: { level: "info", keys: ["ms"] },
  synthetic_login_ok: { level: "info", keys: ["ms"] },
} as const;

export type ProbeCode = keyof typeof PROBE_CODES;
export type Detail = string | number;

const SAFE = /^[a-z0-9_.:-]{1,64}$/;

/** details by the key list of the code: extra keys dropped, strings only as short codes. */
export function pickProbeDetails(code: ProbeCode, details: Record<string, Detail | undefined>): Record<string, Detail> {
  const out: Record<string, Detail> = {};
  for (const k of PROBE_CODES[code].keys) {
    const v = details[k];
    if (v === undefined) continue;
    if (typeof v === "string" && !SAFE.test(v)) continue;
    if (typeof v === "number" && !Number.isFinite(v)) continue;
    out[k] = v;
  }
  return out;
}

type Queryable = { query(sql: string, params?: unknown[]): Promise<unknown> };

/** Writes an event to the log queue; the service log line always. */
export async function probeEvent(db: Queryable, instanceId: string, log: Log, code: ProbeCode, details: Record<string, Detail | undefined> = {}): Promise<void> {
  const d = pickProbeDetails(code, details);
  const level = PROBE_CODES[code].level;
  // the same values to the service log; the check goes as field kind (check is not in the log field list)
  const fields: Record<string, Detail> = {};
  for (const [k, v] of Object.entries(d)) fields[k === "check" ? "kind" : k] = v;
  log(level === "high" ? "warn" : "info", code, fields);
  try {
    await db.query("INSERT INTO audit_spool (instance_id, event_type, details) VALUES ($1, 'ops', $2::jsonb)", [instanceId, JSON.stringify({ code, level, ...d })]);
  } catch {
    log("warn", "event_write_failed", { kind: code });
  }
}
