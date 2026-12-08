// Password spraying and the external login pause. Every 30 s: how many distinct AD accounts in
// the last 10 minutes failed from outside (auth_budget: only canonical GUIDs of opted-in people count — only they
// reach the directory). Wrong second factor codes from outside count too (kind code, key — the
// AD account; series or lockout in window): code spraying over many locks their code login and else raised no alert.
// Workplace code rows (key — the person, totp-provider.ts budgetKey) do not count: not an external login.
// The thresholds in force are relative to the access group (people whose external access is on): a share of it
// (edge.spray_alert_group_percent, edge.spray_pause_group_percent; rounded up, at least 3 and 5 accounts) and never
// above the absolute edge.spray_alert_accounts_10min and edge.spray_pause_accounts_10min (sprayLimits, shared with
// the health check, which warns when the group is too small to cross one).
// Without a directory (anchors password_source "agents") the floor is absolute: no setting goes below it,
// so that a team of five is not paused by two typing mistakes. With g admitted people, A/P the absolute settings and a/p
// the shares (%):
//   alert = max(3, min(A, ⌈g·a/100⌉)),  pause = max(5, min(P, ⌈g·p/100⌉));
// with a directory as before: alert = min(A, max(3, ⌈g·a/100⌉)), pause = min(P, max(5, ⌈g·p/100⌉)) — an administrator's
// absolute number below the floor stays stricter. Crossed when MORE distinct accounts than the threshold fail in 10 min;
// the accounts counted are the derived outside keys (people.ts outsideKey) — never a person id, so the workplace's own code
// rows (keyed by the person) stay out as before.
// Over the alert threshold — alert spray_alert (at most once in 10 min); over the pause threshold with
// edge.spray_auto_pause — auth_pause(reason 'spray', 15 min, by 'auto') and alert spray_pause. During a spray pause no second is written. It ends by itself: the service does not lift it
// (it has no right to change pause rows — guard auth_pause_guard).
import { randomUUID } from "node:crypto";
import { SPRAY_ALERT_FLOOR, SPRAY_PAUSE_FLOOR, sprayLimits, type SprayLimits } from "@memory/shared/edge-settings";
import type { PasswordSource } from "@memory/wire/common";
import type { Alerts } from "../alerts.ts";

type Queryable = { query(sql: string, params?: unknown[]): Promise<{ rows: Array<Record<string, unknown>>; rowCount: number | null }> };

export const SPRAY_WINDOW_MS = 10 * 60_000;
export const SPRAY_PAUSE_MS = 15 * 60_000;
export const SPRAY_EVERY_MS = 30_000;

export interface SprayThresholds {
  spray_alert_accounts_10min: number; spray_pause_accounts_10min: number; spray_alert_group_percent: number; spray_pause_group_percent: number;
  spray_auto_pause: boolean;
}

/** People of the instance whose external access is on — the access group the thresholds are relative to. */
export async function accessGroupSize(db: Queryable, instanceId: string): Promise<number> {
  const { rows } = await db.query(
    "SELECT count(*)::int AS n FROM external_access WHERE instance_id = $1 AND enabled_at IS NOT NULL AND disabled_at IS NULL", [instanceId]);
  return Number(rows[0]?.n ?? 0);
}

/** Distinct accounts failing outside (password or code) in 10 min before now. */
export async function sprayAccounts(db: Queryable, now: number): Promise<number> {
  const { rows } = await db.query(
    `SELECT count(DISTINCT b.account_guid)::int AS n FROM auth_budget b
      WHERE b.run_last_at > $1
        AND ((b.kind = 'password' AND b.run_failures > 0)
             OR (b.kind = 'code' AND (b.run_failures > 0 OR b.locked_until > $1) AND NOT EXISTS (SELECT 1 FROM people p WHERE p.id = b.account_guid)))`,
    [new Date(now - SPRAY_WINDOW_MS)]);
  return Number(rows[0]?.n ?? 0);
}

/**
 * The external login pause in force (any reason): until when, ms; null — no pause. An endless one (the export switch
 * edge_kill writes until = 'infinity', 10-edge-export-control.sql; pg gives a number Infinity or a string) —
 * Number.POSITIVE_INFINITY, not NaN. An unparsable term counts as endless too: the pause row
 * exists and still holds, and login in doubt is closed.
 */
export async function livePauseUntil(db: Queryable, instanceId: string, now: number): Promise<number | null> {
  const { rows } = await db.query(
    "SELECT max(until) AS until FROM auth_pause WHERE instance_id = $1 AND lifted_at IS NULL AND until > $2", [instanceId, new Date(now)]);
  const u = rows[0]?.until;
  if (u === null || u === undefined) return null;
  if (u === Number.POSITIVE_INFINITY || u === "infinity") return Number.POSITIVE_INFINITY;
  const t = new Date(u as string | Date).getTime();
  return Number.isFinite(t) ? t : Number.POSITIVE_INFINITY;
}

/** Thresholds in force (see the header): the directory's formula, and without a directory the absolute floor. */
export function sprayThresholds(group: number, t: SprayThresholds, source: PasswordSource = "directory"): SprayLimits {
  const l = sprayLimits(group, { alertAccounts: t.spray_alert_accounts_10min, pauseAccounts: t.spray_pause_accounts_10min,
    alertPercent: t.spray_alert_group_percent, pausePercent: t.spray_pause_group_percent });
  return source === "agents" ? { alert: Math.max(SPRAY_ALERT_FLOOR, l.alert), pause: Math.max(SPRAY_PAUSE_FLOOR, l.pause) } : l;
}

export interface SprayResult { accounts: number; group: number; alert: number; pause: number; alerted: boolean; paused: boolean }

/** One pass of the spray check. */
export async function sprayCheck(db: Queryable, instanceId: string, now: number, t: SprayThresholds, alerts: Alerts,
                                 source: PasswordSource = "directory"): Promise<SprayResult> {
  const accounts = await sprayAccounts(db, now);
  const group = await accessGroupSize(db, instanceId);
  const { alert, pause } = sprayThresholds(group, t, source);
  let alerted = false, paused = false;
  if (accounts > alert)
    alerted = await alerts.alert("spray_alert", { accounts, threshold: alert }, { every: SPRAY_WINDOW_MS });
  if (t.spray_auto_pause && accounts > pause) {
    const until = new Date(now + SPRAY_PAUSE_MS);
    const r = await db.query(
      `INSERT INTO auth_pause (id, instance_id, started_at, until, reason, by)
       SELECT $1, $2, $3, $4, 'spray', 'auto'
        WHERE NOT EXISTS (SELECT 1 FROM auth_pause WHERE instance_id = $2 AND reason = 'spray' AND lifted_at IS NULL AND until > $3)`,
      [randomUUID(), instanceId, new Date(now), until]);
    if ((r.rowCount ?? 0) > 0) {
      paused = true;
      await alerts.alert("spray_pause", { accounts, threshold: pause, until: until.toISOString() });
    }
  }
  return { accounts, group, alert, pause, alerted, paused };
}
