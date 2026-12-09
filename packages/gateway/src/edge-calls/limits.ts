// The inner limits of calls from outside (contracts/edge/calls.md 13): the daily quota kinds c2_items and c2_mib of
// edge.quota_daily counted per person and day by the gateway itself (an edge that stopped counting gains nothing), and the
// pause counters of deletions and changes per hour and per day against edge.c2_pause. A call that would take a counter
// over its threshold is not run and pauses the account.
import type pg from "pg";
import { tx, type Settings } from "@memory/shared";
import type { ToolResult } from "./record.ts";

type Q = Pick<pg.PoolClient, "query">;
const MIB = 1_048_576;
export interface PauseThresholds { deletes_per_hour: number; deletes_per_day: number; changes_per_hour: number; changes_per_day: number }
export const C2_PAUSE_DEFAULT: Readonly<PauseThresholds> = Object.freeze({ deletes_per_hour: 100, deletes_per_day: 300, changes_per_hour: 200, changes_per_day: 600 });
const DELETING = new Set(["memory_delete"]);
const CHANGING = new Set(["memory_close", "memory_correct"]);
/**
 * The participants of meetings a person may have looked up with their statuses from outside in a day (edge.meeting_statuses,
 * calls.md 9.8): an answer with statuses — an upload or a check — counts its participants.
 */
export const MEETING_STATUS_LOOKUPS_PER_DAY = 300;
/** The most colleagues one memory_project_create call names from outside (the edge input schema, calls.md 9.8). */
export const PROJECT_MEMBERS_OUTSIDE_MAX = 20;

/** The zone of the day of the quotas (edge.quota_daily.tz); an unknown zone is UTC. */
export function quotaZone(settings: Pick<Settings, "get">): string {
  const tz = settings.get<Record<string, unknown>>("edge.quota_daily", {})?.tz;
  if (typeof tz !== "string" || !tz) return "UTC";
  try { new Intl.DateTimeFormat("en", { timeZone: tz }); return tz; } catch { return "UTC"; }
}

const positive = (v: unknown, d: number): number => typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : d;

/** The pause thresholds; a missing or broken field takes the product value. */
export function pauseThresholds(settings: Pick<Settings, "get">): PauseThresholds {
  const v = settings.get<Record<string, unknown>>("edge.c2_pause", {}) ?? {};
  return { deletes_per_hour: positive(v.deletes_per_hour, C2_PAUSE_DEFAULT.deletes_per_hour), deletes_per_day: positive(v.deletes_per_day, C2_PAUSE_DEFAULT.deletes_per_day),
           changes_per_hour: positive(v.changes_per_hour, C2_PAUSE_DEFAULT.changes_per_hour), changes_per_day: positive(v.changes_per_day, C2_PAUSE_DEFAULT.changes_per_day) };
}

interface Sums { items_day: number; bytes_day: number; deletes_day: number; changes_day: number; deletes_hour: number; changes_hour: number }

async function sums(q: Q, personId: string, tz: string): Promise<Sums> {
  const r = (await q.query<Record<keyof Sums, string>>(`SELECT
      COALESCE(SUM(items)   FILTER (WHERE day = (now() AT TIME ZONE $2)::date), 0) AS items_day,
      COALESCE(SUM(bytes)   FILTER (WHERE day = (now() AT TIME ZONE $2)::date), 0) AS bytes_day,
      COALESCE(SUM(deletes) FILTER (WHERE day = (now() AT TIME ZONE $2)::date), 0) AS deletes_day,
      COALESCE(SUM(changes) FILTER (WHERE day = (now() AT TIME ZONE $2)::date), 0) AS changes_day,
      COALESCE(SUM(deletes) FILTER (WHERE hour = date_trunc('hour', now())), 0) AS deletes_hour,
      COALESCE(SUM(changes) FILTER (WHERE hour = date_trunc('hour', now())), 0) AS changes_hour
    FROM edge_call_counters WHERE person_id = $1`, [personId, tz])).rows[0]!;
  return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Number(v)])) as unknown as Sums;
}

async function add(q: Q, instanceId: string, personId: string, tz: string,
                   d: { items?: number; bytes?: number; deletes?: number; changes?: number; lookups?: number }): Promise<void> {
  await q.query(`INSERT INTO edge_call_counters (instance_id, person_id, hour, day, items, bytes, deletes, changes, lookups)
                 VALUES ($1, $2, date_trunc('hour', now()), (now() AT TIME ZONE $3)::date, $4, $5, $6, $7, $8)
                 ON CONFLICT (person_id, hour) DO UPDATE SET items = edge_call_counters.items + EXCLUDED.items, bytes = edge_call_counters.bytes + EXCLUDED.bytes,
                   deletes = edge_call_counters.deletes + EXCLUDED.deletes, changes = edge_call_counters.changes + EXCLUDED.changes,
                   lookups = edge_call_counters.lookups + EXCLUDED.lookups`,
                [instanceId, personId, tz, d.items ?? 0, d.bytes ?? 0, d.deletes ?? 0, d.changes ?? 0, d.lookups ?? 0]);
}

const lock = (q: Q, personId: string) => q.query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [`edge-call-counters:${personId}`]);

/** What a call is about to add to the pause counters: one record for a single-record tool, every item of a plan it applies. */
export interface Deltas { deletes: number; changes: number }

/** The most items one memory_apply call applies (plans.ts takes at most this many pending items per call). */
export const APPLY_CHUNK_MAX = 50;

/**
 * Before the call (13.2: "every applied item is counted before it is applied"): memory_delete — a deletion, memory_close and
 * memory_correct — a change, memory_project_create — a change for each colleague its `members` names (at most the bound of
 * the edge input schema: a longer list is refused by the schema after this reservation, which it keeps),
 * memory_apply — what this call can still apply of a plan it may apply: the plan's pending items,
 * at most one call's chunk, of a deletion or closing plan of this person prepared through an edge connection and not yet
 * finished (delete — deletions, close — changes). A finished plan (its repeat only returns the stored result), a plan prepared
 * inside or another person's (the tool answers not_found), a plan sent to the workplace (the tool refuses it for any key)
 * counts nothing.
 */
const planIdOf = (args: Record<string, unknown>): string | null =>
  typeof args.plan_id === "string" && /^[0-9a-f-]{36}$/i.test(args.plan_id) ? args.plan_id : null;

export async function plannedDeltas(q: Q, personId: string, tool: string, args: Record<string, unknown>): Promise<Deltas> {
  if (tool === "memory_apply") {
    const id = planIdOf(args);
    const row = id ? (await q.query<{ op: string; n: number }>(
      `SELECT p.op, LEAST(count(*), $3)::int AS n
         FROM action_plans p
         JOIN oauth_connections c ON c.id = p.key_id AND c.origin = 'edge' AND c.person_id = p.person_id AND c.instance_id = p.instance_id
         JOIN action_plan_items i ON i.plan_id = p.id AND i.status = 'pending'
        WHERE p.id = $1 AND p.person_id = $2 AND p.status IN ('pending', 'applying') AND p.op IN ('delete', 'close')
          AND p.apply_via <> 'workplace'
        GROUP BY p.op`, [id, personId, APPLY_CHUNK_MAX])).rows[0] : undefined;
    return { deletes: row?.op === "delete" ? row.n : 0, changes: row?.op === "close" ? row.n : 0 };
  }
  if (tool === "memory_project_create")
    return { deletes: 0, changes: Array.isArray(args.members) ? Math.min(new Set(args.members).size, PROJECT_MEMBERS_OUTSIDE_MAX) : 0 };
  return { deletes: DELETING.has(tool) ? 1 : 0, changes: CHANGING.has(tool) ? 1 : 0 };
}

/**
 * Step 9 of the decision order, in its transaction: the daily quotas (the call is one c2_items and its body c2_mib), then
 * the pause thresholds for the deletions or changes this call would add. A call within both reserves its items and bytes
 * and the deletions and changes it plans, under the person's lock: parallel calls cannot take a counter past a threshold.
 * `paused_now` — this call paused the account (the mail, the alert); `account_paused` — it was paused already, also by a
 * call that committed the pause after this call's caller was read.
 */
export async function quotaAndPause(q: Q, instanceId: string, personId: string, settings: Pick<Settings, "get">, d: Deltas, bytes: number)
    : Promise<"quota_exceeded" | "account_paused" | "paused_now" | null> {
  await lock(q, personId);
  // the pause is read again under the lock: a call that read "not paused" before a parallel call paused the account and
  // committed (that call held this lock) must not run on the paused account
  const paused = (await q.query<{ p: boolean }>("SELECT paused_at IS NOT NULL AS p FROM external_access WHERE person_id = $1", [personId])).rows[0]?.p === true;
  if (paused) return "account_paused";
  const tz = quotaZone(settings);
  const s = await sums(q, personId, tz);
  const quota = settings.get<Record<string, unknown>>("edge.quota_daily", {}) ?? {};
  const items = positive(quota.c2_items, 500), mib = positive(quota.c2_mib, 200);
  if (s.items_day + 1 > items || s.bytes_day + bytes > mib * MIB) return "quota_exceeded";
  const p = pauseThresholds(settings);
  if ((d.deletes && (s.deletes_hour + d.deletes > p.deletes_per_hour || s.deletes_day + d.deletes > p.deletes_per_day))
      || (d.changes && (s.changes_hour + d.changes > p.changes_per_hour || s.changes_day + d.changes > p.changes_per_day))) {
    const now = (await q.query<{ p: boolean }>("SELECT external_access_pause($1, 'c2_volume') AS p", [personId])).rows[0]?.p === true;
    return now ? "paused_now" : "account_paused";
  }
  await add(q, instanceId, personId, tz, { items: 1, bytes, deletes: d.deletes, changes: d.changes });
  return null;
}

/**
 * What a finished call adds to the pause counters beyond what it reserved before (`planned`): memory_delete and
 * memory_close moved `affected` records (a record with its derived ones counts them all), memory_correct — one,
 * memory_apply — its items were all counted before it ran (a refused one gives back what it did not apply:
 * unusedReservation). Any other refused or failed call keeps its reservation: counting more is the safe side of a pause.
 */
export function counterDeltas(tool: string, result: ToolResult, planned: Deltas = { deletes: 0, changes: 0 }): Deltas {
  if (!result.ok || tool === "memory_apply") return { deletes: 0, changes: 0 };
  const st = (result.structured ?? {}) as Record<string, unknown>;
  const affected = typeof st.affected === "number" && Number.isInteger(st.affected) && st.affected > 0 ? st.affected : 1;
  const moved = { deletes: DELETING.has(tool) ? affected : 0, changes: CHANGING.has(tool) ? (tool === "memory_correct" ? 1 : affected) : 0 };
  return { deletes: Math.max(0, moved.deletes - planned.deletes), changes: Math.max(0, moved.changes - planned.changes) };
}

/** memory_apply: the items of its plan this call applied (done since `since`, the database clock before the tool ran). */
export async function appliedSince(q: Q, args: Record<string, unknown>, since: Date): Promise<number> {
  const id = planIdOf(args);
  if (!id) return 0;
  return Number((await q.query<{ n: string }>("SELECT count(*) AS n FROM action_plan_items WHERE plan_id = $1 AND status = 'done' AND done_at >= $2",
                                              [id, since])).rows[0]?.n ?? 0);
}

/**
 * A refused memory_apply gives back the part of its reservation it did not apply (a plan sent to the workplace, busy, the
 * rate limit, a refusal after some items): honest retries of a refused plan must not pause the account. What it applied
 * stays counted.
 */
export function unusedReservation(planned: Deltas, applied: number): Deltas {
  return { deletes: planned.deletes ? Math.max(0, planned.deletes - applied) : 0, changes: planned.changes ? Math.max(0, planned.changes - applied) : 0 };
}

/** Takes a released reservation off the person's newest counter row of the last two hours (never below zero). */
export async function releaseCounters(db: Q, personId: string, d: Deltas): Promise<void> {
  if (!d.deletes && !d.changes) return;
  await db.query(`UPDATE edge_call_counters SET deletes = GREATEST(0, deletes - $2), changes = GREATEST(0, changes - $3)
                   WHERE person_id = $1 AND hour = (SELECT max(hour) FROM edge_call_counters
                                                      WHERE person_id = $1 AND hour >= date_trunc('hour', now()) - interval '1 hour')`,
                 [personId, d.deletes, d.changes]);
}

/** Step 12: what the call moved beyond its reservation is added after it. */
export async function recordCounters(db: Q, instanceId: string, personId: string, settings: Pick<Settings, "get">, d: { deletes: number; changes: number }): Promise<void> {
  if (!d.deletes && !d.changes) return;
  await add(db, instanceId, personId, quotaZone(settings), d);
}

/**
 * Participant statuses from outside (calls.md 9.8): takes `n` looked-up participants from the person's budget of the day
 * (MEETING_STATUS_LOOKUPS_PER_DAY, the day of edge.quota_daily.tz) under the person's lock. Over the budget nothing is
 * taken and the answer names when the next day begins; the statuses are then left out, the call itself goes on.
 */
export async function takeStatusLookups(db: pg.Pool, instanceId: string, personId: string, settings: Pick<Settings, "get">, n: number)
    : Promise<{ ok: true } | { ok: false; resetsAt: string }> {
  const tz = quotaZone(settings);
  return tx(db, async (q) => {
    await lock(q, personId);
    const r = (await q.query<{ used: string; next: Date }>(
      `SELECT COALESCE(SUM(lookups) FILTER (WHERE day = (now() AT TIME ZONE $2)::date), 0) AS used,
              (((now() AT TIME ZONE $2)::date + 1)::timestamp AT TIME ZONE $2) AS next
         FROM edge_call_counters WHERE person_id = $1`, [personId, tz])).rows[0]!;
    if (Number(r.used) + n > MEETING_STATUS_LOOKUPS_PER_DAY) return { ok: false as const, resetsAt: new Date(r.next).toISOString() };
    if (n > 0) await add(q, instanceId, personId, tz, { lookups: n });
    return { ok: true as const };
  });
}
