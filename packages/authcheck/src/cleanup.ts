// Cleanup of own tables: request nonces after 2 min; grants — used ones after 30 days,
// unused ones a day after issue; sign-in sessions 30 days after expiry (if no grant refers
// to them); budget 2 days after the last failure; support confirmation requests: used ones after
// 30 days, expired after a day, unconfirmed after 7 days.
import type { Core } from "./core.ts";

export interface CleanupResult { nonces: number; grants: number; sessions: number; budget: number; confirmations: number }

export async function runCleanup(core: Core): Promise<CleanupResult> {
  const now = new Date(core.now());
  const q = async (sql: string, params: unknown[]): Promise<number> => (await core.db.query(sql, params)).rowCount ?? 0;
  const res: CleanupResult = {
    nonces: await q("DELETE FROM login_check_nonces WHERE seen_at < $1::timestamptz - interval '2 minutes'", [now]),
    grants: await q(`DELETE FROM edge_grants WHERE (used_at IS NOT NULL AND used_at < $1::timestamptz - interval '30 days')
                       OR (used_at IS NULL AND created_at < $1::timestamptz - interval '24 hours')`, [now]),
    sessions: await q(`DELETE FROM login_sessions s WHERE s.expires_at < $1::timestamptz - interval '30 days'
                         AND NOT EXISTS (SELECT 1 FROM edge_grants g WHERE g.session_id = s.id)`, [now]),
    budget: await q("DELETE FROM auth_budget WHERE COALESCE(run_last_at, day::timestamptz) < $1::timestamptz - interval '2 days'", [now]),
    confirmations: await q(`DELETE FROM external_access_confirmations
                             WHERE (used_at IS NOT NULL AND used_at < $1::timestamptz - interval '30 days')
                                OR (used_at IS NULL AND expires_at IS NOT NULL AND expires_at < $1::timestamptz - interval '1 day')
                                OR (used_at IS NULL AND confirmed_at IS NULL AND requested_at < $1::timestamptz - interval '7 days')`, [now]),
  };
  const total = res.nonces + res.grants + res.sessions + res.budget + res.confirmations;
  if (total) core.log.info("cleanup_done", { ...res });
  return res;
}
