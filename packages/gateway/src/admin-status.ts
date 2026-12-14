import type { Hono } from "hono";
import type pg from "pg";
import type { App } from "./context.ts";
import { withAuditRead } from "./report-search-quality.ts";

export const STATUS_LOOKBACK_DAYS = 90;

export interface CheckSummary { at: string; ok: boolean; failed: string[]; failed_steps: string[] }
export interface LoginSourceStatus { last_check: CheckSummary | null; last_login_at: string | null; logins_24h: number; refusals_24h: number }

const iso = (v: unknown): string | null => (v ? new Date(v as string).toISOString() : null);
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
// A row of the sign-in limiter stands for itself and for the refusals it reports (details.suppressed); those are counted
// only when the first of them (details.suppressed_since) is within the same 24 hours, (now − 24 h, now], so a burst
// counts on its own day and a time ahead of now (a clock step) adds nothing. The row itself is held to the same window.
// No stored value is cast from text: suppressed_since is compared as the fixed-format UTC text the product writes
// (byte order, against bounds written the same way), so an impossible date or garbage adds nothing and cannot fail the query;
// the pattern also refuses a month, day, hour, minute or second no clock shows (month 13, day 32, 08:70 and the like), and
// the date must be the UTC date of one end of the window — a calendar date that does not exist (31 April, 29 February
// in a common year) is neither, though as text it may sort between them.
// The count is held to [0, 10^9] before it is rounded down, so no stored number, however long, can overflow the rounding.
// A row marked details.parked only carries a count parked under overflow: it adds that count, not a refusal of its own.
const NOT_PARKED = `(a.event_type = 'auth_failure' OR (a.details->'parked') IS DISTINCT FROM 'true'::jsonb)`;
const UTC_TEXT = (t: string) => `to_char((${t}) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') COLLATE "C"`;
const UTC_DATE = (t: string) => `to_char((${t}) AT TIME ZONE 'UTC', 'YYYY-MM-DD') COLLATE "C"`;
const SINCE = `(a.details->>'suppressed_since') COLLATE "C"`;
const SUPPRESSED_IN_DAY = `CASE WHEN jsonb_typeof(a.details->'suppressed') = 'number' AND ${SINCE} ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]\\.[0-9]{3}Z$'
      AND left(${SINCE}, 10) IN (${UTC_DATE("now() - interval '24 hours'")}, ${UTC_DATE("now()")})
      AND ${SINCE} > ${UTC_TEXT("now() - interval '24 hours'")} AND ${SINCE} <= ${UTC_TEXT("now()")}
    THEN floor(LEAST(GREATEST((a.details->'suppressed')::numeric, 0), 1000000000)) ELSE 0 END`;
export const changedBy = (label: unknown): string | null => (typeof label === "string" && label.startsWith("admin:") ? label.slice(6) : null);

async function sourceStatus(q: pg.PoolClient, instanceId: string, source: "ldap" | "oidc"): Promise<LoginSourceStatus> {
  const look = `a.at > now() - interval '${STATUS_LOOKBACK_DAYS} days'`;
  const check = (await q.query(
    `SELECT a.at, a.details FROM audit_events a WHERE a.instance_id = $1 AND a.event_type = 'admin' AND a.details->>'op' = $2 AND ${look}
      ORDER BY a.at DESC LIMIT 1`, [instanceId, `${source}_check`])).rows[0];
  const login = (await q.query(
    `SELECT a.at FROM audit_events a WHERE a.instance_id = $1 AND a.event_type = 'admin' AND a.details->>'op' = 'login' AND a.details->>'source' = $2 AND ${look}
      ORDER BY a.at DESC LIMIT 1`, [instanceId, source])).rows[0];
  const day = (await q.query(
    `SELECT count(*) FILTER (WHERE a.event_type = 'admin' AND a.details->>'op' = 'login' AND a.details->>'source' = $2)::int AS logins,
            LEAST(count(*) FILTER (WHERE a.event_type IN ('auth_failure', 'rate_limited') AND a.details->>'reason' = $3 AND ${NOT_PARKED})
             + COALESCE(sum(${SUPPRESSED_IN_DAY}) FILTER (WHERE a.event_type = 'rate_limited' AND a.details->>'reason' = $3), 0), 2147483647)::int AS refusals
       FROM audit_events a WHERE a.instance_id = $1 AND a.event_type IN ('admin', 'auth_failure', 'rate_limited')
         AND a.at > now() - interval '24 hours' AND a.at <= now()`,
    [instanceId, source, `${source}_login`])).rows[0];
  return {
    last_check: check ? { at: iso(check.at)!, ok: check.details?.ok === true, failed: strings(check.details?.failed), failed_steps: strings(check.details?.failed_steps) } : null,
    last_login_at: iso(login?.at), logins_24h: Number(day?.logins ?? 0), refusals_24h: Number(day?.refusals ?? 0),
  };
}

export async function loginStatus(app: App) {
  const audit = await withAuditRead(app, async (q) => {
    const ldap = await sourceStatus(q, app.instanceId, "ldap");
    const oidc = await sourceStatus(q, app.instanceId, "oidc");
    const test = (await q.query(
      `SELECT a.at, a.details FROM audit_events a WHERE a.instance_id = $1 AND a.event_type = 'admin' AND a.details->>'op' = 'smtp_test'
          AND a.at > now() - interval '${STATUS_LOOKBACK_DAYS} days' ORDER BY a.at DESC LIMIT 1`, [app.instanceId])).rows[0];
    const change = (await q.query(
      `SELECT a.at, a.client_label FROM audit_events a WHERE a.instance_id = $1 AND a.event_type = 'admin' AND a.details->>'op' = 'settings_update'
          AND a.at > now() - interval '${STATUS_LOOKBACK_DAYS} days'
          AND EXISTS (SELECT 1 FROM jsonb_array_elements_text(CASE WHEN jsonb_typeof(a.details->'keys') = 'array' THEN a.details->'keys' ELSE '[]'::jsonb END) k WHERE k LIKE 'smtp.%')
        ORDER BY a.at DESC LIMIT 1`, [app.instanceId])).rows[0];
    return { ldap, oidc, test, change };
  });
  const sent = (await app.db.control.query("SELECT max(sent_at) AS at FROM mail_outbox WHERE instance_id = $1 AND status = 'sent'", [app.instanceId])).rows[0];
  const t = audit.test;
  return {
    ldap: audit.ldap, oidc: audit.oidc,
    smtp: {
      last_test: t ? { at: iso(t.at)!, via: typeof t.details?.via === "string" ? t.details.via : null, ok: typeof t.details?.ok === "boolean" ? t.details.ok : null,
                       code: typeof t.details?.code === "string" ? t.details.code : null } : null,
      last_settings_change: audit.change ? { at: iso(audit.change.at)!, by: changedBy(audit.change.client_label) } : null,
      last_sent_at: iso(sent?.at),
    },
  };
}

export function registerStatusAdmin(r: Hono<any>, app: App): void {
  r.get("/login-status", async (c) => c.json(await loginStatus(app)));
}
