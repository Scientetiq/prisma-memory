// Budget of wrong second-factor codes: auth_budget row of kind code. The row key is chosen by the caller
// (totp-provider.ts): outside sign-in — the AD account (like the password budget), workspace — the person (person_id);
// both share one count for app and recovery codes. Checked BEFORE the code is computed: a locked sign-in does
// not count.
//   - per window edge.code_failures_window_min — at most edge.code_failures_per_window wrong; per UTC day — at most
//     edge.code_failures_per_day;
//   - limit reached — code sign-in is locked: locked_until = now + edge.code_lock_min, and for the daily limit — not
//     before the UTC day ends; locking clears the series (after a lock a full window of tries again, the day keeps
//     its limit);
//   - a right code clears the series; day count stays.
// All in one transaction: the budget row is taken FOR UPDATE, so checks on one key go strictly in turn,
// and two parallel codes cannot pass the limit. Time: a parameter, service clock.
//
// Pool connections (the service has 12) must not go to waiting for one row — just as with the account lock
// (budget/lock.ts):
//   - withCodeBudget — first the in-process queue by key (KeyedMutex, key code:<key> — does not cross the account
//     lock <guid>, so a call from inside that lock does not wait for itself), and only then a pool connection;
//   - withCodeBudgetOn — on the caller's connection (e.g. the code step under the account lock): no second connection
//     is taken; no in-process queue (no waiting there with a connection held); the DB row wait is bounded;
//   - both use lock_timeout: row busy over CODE_LOCK_WAIT_MS (another process, a hung connection) —
//     CodeBudgetBusy, the caller answers unavailable (sign-in — retry), not counted.
import { commitOrThrow } from "@memory/shared/db-pool";   // a COMMIT answered with ROLLBACK is an error
import type pg from "pg";
import { budgetNow, utcDay, type BudgetRow } from "../budget/budget.ts";
import { KeyedMutex } from "../budget/lock.ts";

export interface CodeLimits { perWindow: number; windowMin: number; perDay: number; lockMin: number }

/** Check outcome in the budget: ok — right, bad — wrong (counted), skip — not counted (unavailable, no factor). */
export type BudgetOutcome<T> = { outcome: "ok" | "bad" | "skip"; value: T };

export type BudgetResult<T> =
  | { locked: false; outcome: "ok" | "bad" | "skip"; value: T; run: number; day: number }
  /** locked: by this try or earlier; fresh — this very call locked it (mail and event — once) */
  | { locked: true; lockedUntil: number; fresh: boolean; run: number; day: number; value?: T };

const nextUtcMidnight = (ms: number): number => {
  const d = new Date(ms);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
};

/** Lock until: for the daily limit, not before the UTC day ends. */
export function lockUntil(now: number, lim: CodeLimits, byDay: boolean): number {
  const t = now + lim.lockMin * 60_000;
  return byDay ? Math.max(t, nextUtcMidnight(now)) : t;
}

interface Row extends BudgetRow { lockedUntil: number | null }

async function takeRow(c: pg.PoolClient, key: string, now: number): Promise<Row> {
  await c.query(
    `INSERT INTO auth_budget (account_guid, kind, run_failures, run_last_at, day, day_failures)
     VALUES ($1, 'code', 0, NULL, $2::date, 0) ON CONFLICT (account_guid, kind) DO NOTHING`, [key, utcDay(now)]);
  const { rows } = await c.query(
    `SELECT run_failures, run_last_at, to_char(day, 'YYYY-MM-DD') AS day, day_failures, locked_until
       FROM auth_budget WHERE account_guid = $1 AND kind = 'code' FOR UPDATE`, [key]);
  const r = rows[0]!;
  return {
    runFailures: Number(r.run_failures), runLastAt: r.run_last_at ? new Date(r.run_last_at).getTime() : null,
    day: String(r.day), dayFailures: Number(r.day_failures), lockedUntil: r.locked_until ? new Date(r.locked_until).getTime() : null,
  };
}

async function setLock(c: pg.PoolClient, key: string, until: number): Promise<void> {
  await c.query("UPDATE auth_budget SET locked_until = $2, run_failures = 0 WHERE account_guid = $1 AND kind = 'code'", [key, new Date(until)]);
}

/** Budget row wait in the DB, ms (lock_timeout). */
export const CODE_LOCK_WAIT_MS = 5_000;

/** The budget row is busy longer than lock_timeout (SQLSTATE 55P03): no check was run, not counted. */
export class CodeBudgetBusy extends Error {
  constructor() { super("code budget: the row is busy, the check was not run"); this.name = "CodeBudgetBusy"; }
}

export interface CodeBudgetOptions {
  /** in-process queue (shared with the service: Core.mutex); none — no queue (checks, tools) */
  mutex?: KeyedMutex;
  /** lock_timeout, ms (default CODE_LOCK_WAIT_MS) */
  lockWaitMs?: number;
}

const waitMs = (o?: CodeBudgetOptions): number => {
  const ms = o?.lockWaitMs ?? CODE_LOCK_WAIT_MS;
  if (!Number.isInteger(ms) || ms < 1 || ms > 60_000) throw new RangeError("code budget: lockWaitMs must be 1–60000 ms");
  return ms;
};

/** The in-process queue keys by its own kind, unlike the account lock (budget/lock.ts keys by a bare guid). */
export const codeQueueKey = (key: string): string => `code:${key}`;

/**
 * Run a code check inside the budget of key `key` on a pool connection (in-process queue first, then the connection).
 * fn gets a connection in an open transaction (changes go with the budget) and returns the outcome. An fn error rolls
 * back all; budget unchanged. Row busy past lock_timeout — CodeBudgetBusy.
 */
export async function withCodeBudget<T>(pool: pg.Pool, key: string, now: number, lim: CodeLimits,
                                        fn: (c: pg.PoolClient) => Promise<BudgetOutcome<T>>, o?: CodeBudgetOptions): Promise<BudgetResult<T>> {
  const ms = waitMs(o);
  const run = async (): Promise<BudgetResult<T>> => {
    const c = await pool.connect();
    const conn: ConnState = {};
    try {
      return await budgetTx(c, key, now, lim, fn, ms, conn);
    } finally {
      c.release(conn.broken);
    }
  };
  return o?.mutex ? o.mutex.run(codeQueueKey(key), run) : run();
}

/**
 * The same on the caller's connection (e.g. under the account lock withAccountLock): no second pool connection is
 * taken. The connection must have no open transaction: the budget runs its own (BEGIN … COMMIT).
 */
export async function withCodeBudgetOn<T>(c: pg.PoolClient, key: string, now: number, lim: CodeLimits,
                                          fn: (c: pg.PoolClient) => Promise<BudgetOutcome<T>>, o?: Pick<CodeBudgetOptions, "lockWaitMs">): Promise<BudgetResult<T>> {
  return budgetTx(c, key, now, lim, fn, waitMs(o), {});
}

/** Connection after the transaction: a failed rollback keeps it out of the pool. */
interface ConnState { broken?: Error }

async function budgetTx<T>(c: pg.PoolClient, key: string, now: number, lim: CodeLimits,
                           fn: (c: pg.PoolClient) => Promise<BudgetOutcome<T>>, lockWaitMs: number, conn: ConnState): Promise<BudgetResult<T>> {
  await c.query("BEGIN");
  try {
    await c.query(`SET LOCAL lock_timeout = ${lockWaitMs}`);
    const row = await takeRow(c, key, now);
    const { run, day } = budgetNow(row, now, lim.windowMin);
    if (row.lockedUntil !== null && row.lockedUntil > now) {
      await commitOrThrow(c);
      return { locked: true, lockedUntil: row.lockedUntil, fresh: false, run, day };
    }
    if (day >= lim.perDay || run >= lim.perWindow) {           // limits lowered since the last failures
      const until = lockUntil(now, lim, day >= lim.perDay);
      await setLock(c, key, until);
      await commitOrThrow(c);
      return { locked: true, lockedUntil: until, fresh: true, run, day };
    }
    const r = await fn(c);
    if (r.outcome === "ok") {
      await c.query("UPDATE auth_budget SET run_failures = 0 WHERE account_guid = $1 AND kind = 'code'", [key]);
      await commitOrThrow(c);
      return { locked: false, outcome: "ok", value: r.value, run: 0, day };
    }
    if (r.outcome === "skip") {
      await commitOrThrow(c);
      return { locked: false, outcome: "skip", value: r.value, run, day };
    }
    const run2 = run + 1, day2 = day + 1;
    await c.query(
      `UPDATE auth_budget SET run_failures = $2, run_last_at = $3, day = $4::date, day_failures = $5
        WHERE account_guid = $1 AND kind = 'code'`, [key, run2, new Date(now), utcDay(now), day2]);
    if (day2 >= lim.perDay || run2 >= lim.perWindow) {
      const until = lockUntil(now, lim, day2 >= lim.perDay);
      await setLock(c, key, until);
      await commitOrThrow(c);
      return { locked: true, lockedUntil: until, fresh: true, run: run2, day: day2, value: r.value };
    }
    await commitOrThrow(c);
    return { locked: false, outcome: "bad", value: r.value, run: run2, day: day2 };
  } catch (e) {
    try { await c.query("ROLLBACK"); } catch (e2) { conn.broken = e2 as Error; }
    // waiting for a row (budget or factor) past lock_timeout — busy, not a failure
    throw (e as { code?: string }).code === "55P03" ? new CodeBudgetBusy() : e;
  }
}

/**
 * Clear a person's code budget — both workspace (by person_id) and outside sign-in (by AD account, if a link
 * exists): after a support factor reset, the old lock does not block a new setup.
 */
export async function clearCodeBudgets(q: Pick<pg.PoolClient, "query">, personId: string, accountGuid: string | null): Promise<number> {
  const keys = accountGuid ? [personId, accountGuid] : [personId];
  const r = await q.query("DELETE FROM auth_budget WHERE kind = 'code' AND account_guid = ANY($1::uuid[])", [keys]);
  return r.rowCount ?? 0;
}

/** Is code sign-in locked now (for the factor state in the workspace); null — not locked. */
export async function codeLockedUntil(db: Pick<pg.Pool, "query">, key: string, now: number): Promise<number | null> {
  const { rows } = await db.query("SELECT locked_until FROM auth_budget WHERE account_guid = $1 AND kind = 'code'", [key]);
  const t = rows[0]?.locked_until ? new Date(rows[0].locked_until).getTime() : null;
  return t !== null && t > now ? t : null;
}
