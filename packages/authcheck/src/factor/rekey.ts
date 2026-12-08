// Re-encryption of second-factor secrets with a new key (after a key rotation): each mfa_factors row
// with key_version below the current mfa-key-<v> is opened with the old key, sealed with the current. The write —
// one statement with a condition on the old version: a parallel run or a code check loses nothing (the check writes
// last_step, another column of the same row). A repeated run changes nothing. Rows go in batches by id.
//
// Recovery codes are not re-encrypted (the HMAC needs the codes themselves): the report shows how many
// unused codes are still on old mfa-recovery-key-<v> versions — the old key goes when they are 0.
// Report — numbers only, no secrets or people.
import type pg from "pg";
import { FactorKeyMissing, openSecret, sealWith, type MfaKeys } from "./keys.ts";

export interface RekeyReport {
  dry_run: boolean;
  /** mfa-key version now */
  current: number;
  /** rows on old versions */
  total: number;
  /** re-encrypted (0 in a dry run) */
  rekeyed: number;
  /** open with the old key and are ready for re-encryption (dry run) */
  ready: number;
  /** re-encrypted by another run between our read and write */
  skipped: number;
  /** failed to open or lack their key */
  errors: number;
  /** rows on a version above the current (key file removed too early) — error */
  ahead: number;
  /** current mfa-recovery-key version; null — no codes key */
  recovery_current: number | null;
  /** unused recovery codes on versions older than the current */
  recovery_old_unused: number;
  /** unused codes by version */
  recovery_by_version: Record<string, number>;
}

export interface RekeyOptions { dryRun?: boolean; batch?: number }

export async function rekeyFactors(pool: Pick<pg.Pool, "query">, keys: MfaKeys, o: RekeyOptions = {}): Promise<RekeyReport> {
  const dryRun = o.dryRun ?? true;
  const batch = o.batch ?? 100;
  if (!Number.isInteger(batch) || batch < 1 || batch > 10_000) throw new RangeError("rekey: batch must be 1–10000 rows");
  const cur = keys.secret.current;
  const curKey = cur === null ? undefined : keys.secret.byVersion.get(cur);
  if (cur === null || !curKey) throw new FactorKeyMissing("secret", null);

  const count = async (sql: string): Promise<number> => Number((await pool.query(sql, [cur])).rows[0]?.n ?? 0);
  const report: RekeyReport = {
    dry_run: dryRun, current: cur,
    total: await count("SELECT count(*)::int AS n FROM mfa_factors WHERE key_version < $1"),
    rekeyed: 0, ready: 0, skipped: 0, errors: 0,
    ahead: await count("SELECT count(*)::int AS n FROM mfa_factors WHERE key_version > $1"),
    recovery_current: keys.recovery.current, recovery_old_unused: 0, recovery_by_version: {},
  };

  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { rows } = await pool.query(
      "SELECT id, person_id, key_version, secret_enc FROM mfa_factors WHERE key_version < $1 AND id > $2 ORDER BY id LIMIT $3",
      [cur, after, batch]);
    if (!rows.length) break;
    for (const r of rows) {
      const row = { id: String(r.id), person_id: String(r.person_id), key_version: Number(r.key_version), secret_enc: r.secret_enc as Buffer };
      after = row.id;
      let secret: Buffer;
      try {
        secret = openSecret(keys, row);
      } catch {
        report.errors++;
        continue;
      }
      try {
        if (dryRun) { report.ready++; continue; }
        const enc = sealWith(curKey, row.id, row.person_id, secret);
        const u = await pool.query("UPDATE mfa_factors SET secret_enc = $2, key_version = $3 WHERE id = $1 AND key_version = $4",
          [row.id, enc, cur, row.key_version]);
        if (u.rowCount) report.rekeyed++;
        else report.skipped++;
      } finally {
        secret.fill(0);
      }
    }
  }

  const { rows } = await pool.query(
    "SELECT key_version, count(*)::int AS n FROM mfa_recovery_codes WHERE used_at IS NULL GROUP BY key_version ORDER BY key_version");
  for (const r of rows) {
    const v = Number(r.key_version), n = Number(r.n);
    report.recovery_by_version[String(v)] = n;
    if (keys.recovery.current !== null && v < keys.recovery.current) report.recovery_old_unused += n;
  }
  return report;
}
