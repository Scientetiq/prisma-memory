// Attempt budget of an AD account: the failure series like the AD counter and the count for the day
// in auth_budget. The series resets when over W_eff has passed since the last failure (like AD badPwdCount at the next
// failure); days are UTC. A spent-budget refusal is not stored: it never reaches the directory, and the series must
// not grow from attempts AD never saw.
//
// The reserve comes before bind as a separate committed write: a service crash mid-check keeps the failure counted,
// a restart keeps it. Success clears the series and returns the day's reserve. All under the account lock (lock.ts), so
// parallel requests for one account go strictly one by one.
type Queryable = { query(sql: string, params?: unknown[]): Promise<{ rows: Array<Record<string, unknown>>; rowCount: number | null }> };

export type BudgetKind = "password" | "code";

export interface BudgetRow { runFailures: number; runLastAt: number | null; day: string; dayFailures: number }

/** Budget day: UTC date by service clock. */
export const utcDay = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

export async function readBudget(db: Queryable, guid: string, kind: BudgetKind): Promise<BudgetRow | null> {
  const { rows } = await db.query(
    "SELECT run_failures, run_last_at, to_char(day, 'YYYY-MM-DD') AS day, day_failures FROM auth_budget WHERE account_guid = $1 AND kind = $2",
    [guid, kind]);
  const r = rows[0];
  if (!r) return null;
  return {
    runFailures: Number(r.run_failures), runLastAt: r.run_last_at ? new Date(r.run_last_at as string | Date).getTime() : null,
    day: String(r.day), dayFailures: Number(r.day_failures),
  };
}

/** Numbers in force at now: the series with the window applied, the day only today's. */
export function budgetNow(row: BudgetRow | null, now: number, windowEffMin: number): { run: number; day: number } {
  if (!row) return { run: 0, day: 0 };
  const run = row.runLastAt === null || now - row.runLastAt > windowEffMin * 60_000 ? 0 : row.runFailures;
  const day = row.day === utcDay(now) ? row.dayFailures : 0;
  return { run, day };
}

export type BudgetVerdict = { ok: true; run: number; day: number } | { ok: false; scope: "window" | "day"; run: number; day: number };

/** Another attempt allowed: series < B and day failures < limit. */
export function budgetAllows(row: BudgetRow | null, now: number, o: { windowEffMin: number; budget: number; dayCap: number }): BudgetVerdict {
  const { run, day } = budgetNow(row, now, o.windowEffMin);
  if (day >= o.dayCap) return { ok: false, scope: "day", run, day };
  if (run >= o.budget) return { ok: false, scope: "window", run, day };
  return { ok: true, run, day };
}

/**
 * Attempt reserve before bind: series +1 (or 1 if the window passed), last failure time — now, day +1 (or 1 on a new
 * day). A separate autocommit write: it must be stored before the password goes to the directory.
 */
export async function reserveAttempt(db: Queryable, guid: string, kind: BudgetKind, now: number, windowEffMin: number): Promise<void> {
  await db.query(
    `INSERT INTO auth_budget AS b (account_guid, kind, run_failures, run_last_at, day, day_failures)
     VALUES ($1, $2, 1, $3, $4::date, 1)
     ON CONFLICT (account_guid, kind) DO UPDATE SET
       run_failures = CASE WHEN b.run_last_at IS NULL OR $3::timestamptz - b.run_last_at > make_interval(mins => $5::int) THEN 1 ELSE b.run_failures + 1 END,
       run_last_at  = $3,
       day_failures = CASE WHEN b.day = $4::date THEN b.day_failures + 1 ELSE 1 END,
       day          = $4::date`,
    [guid, kind, new Date(now), utcDay(now), windowEffMin]);
}

/** Password ok: series cleared (like AD badPwdCount), day reserve returned. */
export async function settleOk(db: Queryable, guid: string, kind: BudgetKind, now: number): Promise<void> {
  await db.query(
    `UPDATE auth_budget SET run_failures = 0,
            day_failures = CASE WHEN day = $3::date THEN greatest(day_failures - 1, 0) ELSE day_failures END
      WHERE account_guid = $1 AND kind = $2`,
    [guid, kind, utcDay(now)]);
}
