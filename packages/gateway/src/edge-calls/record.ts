// The record of calls from outside (contracts/edge/calls.md 8.2): a call runs at most once. The first statement of the
// route inserts the call id; only the request that inserted the row goes on. A refusal is recorded too (not_run with its
// code): an id is spent at its first sight. A repeated id gets the stored answer, a repeated id with another envelope hash
// runs nothing. A running row of a runner that is gone becomes unknown and never runs again.
import { randomUUID } from "node:crypto";
import type pg from "pg";
import { log } from "@memory/shared";

/** This gateway process: a new value at every start (edge_calls.runner). */
export const RUNNER = randomUUID();
/** The envelope hash of an id that a status request spent (expire: true): the call itself, if it ever arrives, runs nothing. */
export const SPENT_HASH = Buffer.alloc(32);
/** A running row of another runner older than this becomes unknown at a read. */
export const STALE_RUNNING_MS = 600_000;

export type ToolResult =
  | { ok: true; text: string; structured: Record<string, unknown> }
  | { ok: false; error: { code: string; message: string; retry_after?: number; details?: Record<string, unknown> } };
export type CallAnswer =
  | { v: 1; verdict: "done"; result: ToolResult }
  | { v: 1; verdict: "refused"; code: string }
  | { v: 1; verdict: "retry"; code: string; retry_after_ms: number }
  | { v: 1; verdict: "status"; state: "running" | "unknown" | "absent" }
  | { v: 1; verdict: "status"; state: "done"; result: ToolResult }
  | { v: 1; verdict: "status"; state: "not_run"; code: string };

export interface CallRow {
  id: string; connection_id: string; person_id: string | null; tool: string | null; request_sha256: Buffer;
  state: "running" | "done" | "not_run" | "unknown"; runner: string; verdict: "done" | "refused" | "retry" | null; code: string | null;
  result: Record<string, unknown> | null; received_at: Date; finished_at: Date | null;
}
type Q = Pick<pg.PoolClient, "query">;
const COLS = "id, connection_id, person_id, tool, request_sha256, state, runner, verdict, code, result, received_at, finished_at";

/** The text of a done call whose result is no longer kept (cleared 24 hours after it finished). */
export const RESULT_GONE: ToolResult = { ok: true, text: "The call was carried out. Its answer is no longer kept.", structured: {} };

/**
 * Inserts the call as running for this runner: null when it was inserted, else the existing row; "unreadable" when the id
 * is taken but its row is not this instance's (or went away between the two statements) — never read as "inserted".
 */
export async function claimCall(q: Q, instanceId: string, id: string, connectionId: string, sha: Buffer): Promise<CallRow | "unreadable" | null> {
  const ins = await q.query(
    `INSERT INTO edge_calls (id, instance_id, connection_id, request_sha256, state, runner) VALUES ($1, $2, $3, $4, 'running', $5)
     ON CONFLICT (id) DO NOTHING RETURNING id`, [id, instanceId, connectionId, sha, RUNNER]);
  if (ins.rowCount) return null;
  return (await readCall(q, instanceId, id)) ?? "unreadable";
}

/** The row of a call; a running row of another runner older than 10 minutes becomes unknown first. */
export async function readCall(q: Q, instanceId: string, id: string): Promise<CallRow | null> {
  await q.query(`UPDATE edge_calls SET state = 'unknown', finished_at = now()
                  WHERE id = $1 AND instance_id = $2 AND state = 'running' AND runner <> $3 AND received_at < now() - make_interval(secs => $4)`,
                [id, instanceId, RUNNER, STALE_RUNNING_MS / 1000]);
  return (await q.query<CallRow>(`SELECT ${COLS} FROM edge_calls WHERE id = $1 AND instance_id = $2`, [id, instanceId])).rows[0] ?? null;
}

/** At the start of the gateway: every running row of another runner becomes unknown (its outcome is not known). */
export async function markOrphansUnknown(q: Q, instanceId: string): Promise<number> {
  const r = await q.query(`UPDATE edge_calls SET state = 'unknown', finished_at = now() WHERE instance_id = $1 AND state = 'running' AND runner <> $2`, [instanceId, RUNNER]);
  if (r.rowCount) log.warn("edge_calls_unknown", { count: r.rowCount });
  return r.rowCount ?? 0;
}

export interface Finish {
  answer: Exclude<CallAnswer, { verdict: "status" }>;
  personId?: string | null;
  tool?: string | null;
  units?: number;
  bytes?: number;
}

/** Stores the outcome of a call this runner holds: done (the tool answered) or not_run (refused or retry). */
export async function finishCall(q: Q, instanceId: string, id: string, f: Finish): Promise<void> {
  const a = f.answer;
  const state = a.verdict === "done" ? "done" : "not_run";
  const code = a.verdict === "done" ? null : a.code;
  const result = a.verdict === "done" ? a.result : a.verdict === "retry" ? { retry_after_ms: a.retry_after_ms } : null;
  await q.query(`UPDATE edge_calls SET state = $3, verdict = $4, code = $5, result = $6::jsonb, person_id = COALESCE($7, person_id), tool = COALESCE($8, tool),
                        units = $9, bytes = $10, finished_at = now()
                  WHERE id = $1 AND instance_id = $2 AND state = 'running' AND runner = $11`,
                [id, instanceId, state, a.verdict, code, result === null ? null : JSON.stringify(result), f.personId ?? null, f.tool ?? null,
                 f.units ?? 0, f.bytes ?? 0, RUNNER]);
}

/** A call of this runner whose tool failed unexpectedly: it started and its outcome is not known; it never runs again. */
export async function markUnknown(q: Q, instanceId: string, id: string, personId: string | null, tool: string): Promise<void> {
  await q.query(`UPDATE edge_calls SET state = 'unknown', person_id = COALESCE($3, person_id), tool = $4, finished_at = now()
                  WHERE id = $1 AND instance_id = $2 AND state = 'running' AND runner = $5`, [id, instanceId, personId, tool, RUNNER]);
}

/** The stored answer of a finished row, sealed anew by the executor for this delivery. */
export function storedAnswer(row: CallRow): Exclude<CallAnswer, { verdict: "status" }> | null {
  if (row.state === "done") return { v: 1, verdict: "done", result: (row.result as ToolResult | null) ?? RESULT_GONE };
  if (row.state !== "not_run" || !row.code) return null;
  if (row.verdict === "retry") {
    const after = Number((row.result as { retry_after_ms?: unknown } | null)?.retry_after_ms);
    return { v: 1, verdict: "retry", code: row.code, retry_after_ms: Number.isSafeInteger(after) && after >= 1 && after <= 600_000 ? after : 5000 };
  }
  return { v: 1, verdict: "refused", code: row.code };
}

/**
 * A status request (calls.md 8.4 step 6, 9.7): the row of call_id of THIS connection. Another connection's row is absent
 * and is never touched. With expire, an absent id is spent in the same statement — recorded as not_run (expired).
 */
export async function statusOf(q: Q, instanceId: string, connectionId: string, callId: string, expire: boolean): Promise<CallAnswer> {
  if (expire) {
    await q.query(`INSERT INTO edge_calls (id, instance_id, connection_id, request_sha256, state, runner, verdict, code, finished_at)
                   VALUES ($1, $2, $3, $4, 'not_run', $5, 'refused', 'expired', now()) ON CONFLICT (id) DO NOTHING`,
                  [callId, instanceId, connectionId, SPENT_HASH, RUNNER]);
  }
  const row = await readCall(q, instanceId, callId);
  if (!row || row.connection_id !== connectionId) return { v: 1, verdict: "status", state: "absent" };
  if (row.state === "running" || row.state === "unknown") return { v: 1, verdict: "status", state: row.state };
  if (row.state === "done") return { v: 1, verdict: "status", state: "done", result: (row.result as ToolResult | null) ?? RESULT_GONE };
  return { v: 1, verdict: "status", state: "not_run", code: row.code ?? "expired" };
}

/** Retention: the result is cleared 24 hours after the call finished; the row goes after 7 days. */
export async function retainCalls(q: Q): Promise<{ cleared: number; deleted: number }> {
  const cleared = await q.query("UPDATE edge_calls SET result = NULL WHERE result IS NOT NULL AND finished_at < now() - interval '24 hours'");
  const deleted = await q.query("DELETE FROM edge_calls WHERE received_at < now() - interval '7 days' AND state <> 'running'");
  await q.query(`UPDATE edge_calls SET state = 'unknown', finished_at = now()
                  WHERE state = 'running' AND runner <> $1 AND received_at < now() - make_interval(secs => $2)`, [RUNNER, STALE_RUNNING_MS / 1000]);
  await q.query("DELETE FROM edge_call_counters WHERE hour < now() - interval '3 days'");
  return { cleared: cleared.rowCount ?? 0, deleted: deleted.rowCount ?? 0 };
}
