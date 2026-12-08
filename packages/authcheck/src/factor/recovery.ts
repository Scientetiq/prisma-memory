// Recovery codes: 10 one-time codes of 10 base32 chars (≈ 50 bits), form XXXX-XXXX-XX. The person
// sees them once; inside, only HMAC-SHA-256(mfa-recovery-key-<v>, person_id ‖ ":" ‖ code) and key version.
//   - issue — only with an active factor (setup confirmation, new codes by an app code):
//     the old set goes in the same transaction;
//   - check — by input form: 10 chars after normalizing (case, spaces, hyphens, 0/O, 1/I, 8/B) — a
//     recovery code, 6 digits — an app code (totp-provider.ts); HMAC is computed for all key versions of which the
//     person has unused codes; a code is spent by one statement — under a race one passes;
//   - the check runs inside the code budget (budget.ts): totp-provider.ts calls it, not workspace or sign-in directly;
//   - person_id in canonical uuid form (as in the DB): HMAC uses it, else codes would silently fail.
import { randomBytes } from "node:crypto";
import type pg from "pg";
import { normalizeHumanCode } from "@memory/shared/factor";
import { canonicalUuid, FactorKeyMissing, recoveryHmac, type MfaKeys } from "./keys.ts";

export const RECOVERY_CODES = 10;
export const RECOVERY_CODE_CHARS = 10;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

type Q = Pick<pg.PoolClient, "query">;

/** A new recovery code: 10 base32 chars (each from a random byte mod 32 — no bias), XXXX-XXXX-XX. */
export function newRecoveryCode(random: (n: number) => Buffer = randomBytes): string {
  const b = random(RECOVERY_CODE_CHARS);
  if (b.length < RECOVERY_CODE_CHARS) throw new Error("recovery codes: too few random bytes");
  let s = "";
  for (let i = 0; i < RECOVERY_CODE_CHARS; i++) s += ALPHABET[b[i]! & 31];
  b.fill(0);
  return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
}

/** Person's input as a recovery code: normalized 10 base32 chars; else null. */
export function recoveryForm(input: string): string | null {
  if (typeof input !== "string" || input.length > 64) return null;
  const n = normalizeHumanCode(input);
  return /^[A-Z2-7]{10}$/.test(n) ? n : null;
}

/**
 * Issue a new set in the caller's transaction: old codes of the person go, 10 new are written as HMAC by the current
 * key. No key — FactorKeyMissing (nothing changed). Returns the codes — show them once.
 */
export async function issueRecoveryCodes(c: Q, keys: MfaKeys, personId: string, now: number,
                                         random: (n: number) => Buffer = randomBytes): Promise<string[]> {
  const v = keys.recovery.current;
  const key = v === null ? undefined : keys.recovery.byVersion.get(v);
  if (v === null || !key) throw new FactorKeyMissing("recovery", null);
  const pid = canonicalUuid(personId);
  if (!pid) throw new TypeError("recovery codes: person_id is not a uuid");
  const codes = new Set<string>();
  while (codes.size < RECOVERY_CODES) codes.add(newRecoveryCode(random));
  const list = [...codes];
  const hmacs = list.map((code) => recoveryHmac(key, pid, recoveryForm(code)!));
  await c.query("DELETE FROM mfa_recovery_codes WHERE person_id = $1", [pid]);
  await c.query(
    `INSERT INTO mfa_recovery_codes (person_id, code_hmac, key_version, created_at)
     SELECT $1, h, $3, $4 FROM unnest($2::bytea[]) AS h`, [pid, hmacs, v, new Date(now)]);
  return list;
}

export type RecoveryCheck = { ok: true; id: string; left: number } | { ok: false; reason: "bad" | "unavailable" };

/**
 * Check and spend a recovery code (in the code budget transaction). Wrong input form or no such code — bad;
 * if the person's unused codes are only of versions whose keys the service lacks — unavailable (not counted).
 */
export async function verifyRecovery(c: Q, keys: MfaKeys, personId: string, input: string, now: number): Promise<RecoveryCheck> {
  const norm = recoveryForm(input);
  const pid = canonicalUuid(personId);
  if (!norm || !pid) return { ok: false, reason: "bad" };
  const { rows } = await c.query(
    "SELECT DISTINCT key_version FROM mfa_recovery_codes WHERE person_id = $1 AND used_at IS NULL", [pid]);
  const versions = rows.map((r) => Number(r.key_version));
  const usable = versions.filter((v) => keys.recovery.byVersion.has(v));
  if (versions.length && !usable.length) return { ok: false, reason: "unavailable" };
  if (!usable.length) return { ok: false, reason: "bad" };
  const hmacs = usable.map((v) => recoveryHmac(keys.recovery.byVersion.get(v)!, pid, norm));
  const r = await c.query(
    `UPDATE mfa_recovery_codes SET used_at = $3
      WHERE person_id = $1 AND code_hmac = ANY($2::bytea[]) AND used_at IS NULL
      RETURNING id`, [pid, hmacs, new Date(now)]);
  if (!r.rowCount) return { ok: false, reason: "bad" };
  return { ok: true, id: String(r.rows[0]!.id), left: await recoveryLeft(c, pid) };
}

/** How many unused recovery codes a person has. */
export async function recoveryLeft(c: Q, personId: string): Promise<number> {
  const { rows } = await c.query("SELECT count(*)::int AS n FROM mfa_recovery_codes WHERE person_id = $1 AND used_at IS NULL", [personId]);
  return Number(rows[0]?.n ?? 0);
}
