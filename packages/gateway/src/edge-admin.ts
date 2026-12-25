import type { Context, Hono } from "hono";
import { edgePasswordSource, invalid, isHumanSession, notFound, tx } from "@memory/shared";
import { sprayLimits, sprayUnreachable } from "@memory/shared/edge-settings";
import { noticeNetwork, noticeTime, queueExternalNotice } from "@memory/shared/external-notices";
import { HUMAN_SESSION_REQUIRED } from "./admin-plane/approvals.ts";
import { adminDb, AdminPlaneNotConfigured } from "./admin-plane/db.ts";
import { listPersonalAdmins, personalRule } from "./admin-plane/personal-admins.ts";
import { authcheckStatus, AuthcheckUnavailable, closedReasonText, statusClosed } from "./authcheck-client.ts";
import type { App, Caller } from "./context.ts";
import { CONFIRM_TTL_HOURS } from "./external-access.ts";
import { jsonObjectBody, rejectUnknownFields } from "./key-kind.ts";
import { decodeKeyset, encodeKeyset, intParam, isUuidParam, keysetAtSql } from "./paging.ts";
import { tr } from "@memory/i18n/context";
import { EDGEA } from "./messages/edge-admin.ts";

type AdminAudit = (c: Context<any>, op: string, details?: Record<string, unknown>) => Promise<void>;

export const REQUEST_TTL_DAYS = 7;

const iso = (v: Date | string | null | undefined): string | null => (v ? new Date(v).toISOString() : null);

export function adminLoginOf(c: Context<any>): string {
  const caller = c.get("caller") as { admin?: { login?: string } | null; principalType?: string } | undefined;
  return (caller?.admin?.login || (caller?.principalType === "system" ? "system" : "admin")).slice(0, 200);
}

function planeDb(app: App, c: Context<any>): { db: ReturnType<typeof adminDb> } | { res: Response } {
  try {
    return { db: adminDb(app) };
  } catch (e) {
    if (!(e instanceof AdminPlaneNotConfigured)) throw e;
    return { res: c.json({ code: "admin_plane_required", message: tr(EDGEA.thisRequiresTheAdminPlaneWhich) }, 503) };
  }
}

/**
 * Spray thresholds the present access group cannot cross: with fewer people than the threshold needs, no
 * alert or pause can ever come. The same rule as the service's check (sprayLimits); the pause counts only while the
 * automatic pause is on.
 */
export async function sprayReachProblems(app: App): Promise<string[]> {
  const group = Number((await app.db.control.query<{ n: number }>(
    "SELECT count(*)::int AS n FROM external_access WHERE instance_id = $1 AND enabled_at IS NOT NULL AND disabled_at IS NULL", [app.instanceId])).rows[0]?.n ?? 0);
  const { alert, pause } = sprayLimits(group, {
    alertAccounts: Number(app.settings.get<number>("edge.spray_alert_accounts_10min", 30)),
    pauseAccounts: Number(app.settings.get<number>("edge.spray_pause_accounts_10min", 100)),
    alertPercent: Number(app.settings.get<number>("edge.spray_alert_group_percent", 10)),
    pausePercent: Number(app.settings.get<number>("edge.spray_pause_group_percent", 25)),
  });
  const out: string[] = [];
  if (sprayUnreachable(group, alert)) out.push(tr(EDGEA.sprayAlertOutOfReach, { threshold: alert, group }));
  if (app.settings.get<boolean>("edge.spray_auto_pause", true) === true && sprayUnreachable(group, pause))
    out.push(tr(EDGEA.sprayPauseOutOfReach, { threshold: pause, group }));
  return out;
}

export async function externalLoginCheck(app: App): Promise<{ ok: boolean; level: "ok" | "warn" | "fail"; detail: string } | null> {
  if (app.settings.get<boolean>("edge.login_enabled", false) !== true) return null;
  try {
    const s = await authcheckStatus();
    const closed = statusClosed(s);
    if (closed) return { ok: false, level: "fail", detail: tr(EDGEA.signInFromOutsideIsEnabled, { closedReasonText: closedReasonText(closed) }) };
    const warns = [...(s.sweep_ok ? [] : [tr(EDGEA.signInFromOutsideWorksThe)]), ...(await sprayReachProblems(app))];
    if (warns.length) return { ok: true, level: "warn", detail: warns.join("; ") };
    return { ok: true, level: "ok", detail: tr(EDGEA.signInFromOutsideWorksThe2) };
  } catch (e) {
    if (!(e instanceof AuthcheckUnavailable)) throw e;
    return { ok: false, level: "fail", detail: tr(EDGEA.signInFromOutsideIsEnabled2) };
  }
}

interface PersonRow {
  person_id: string; display_name: string; enabled_at: Date | null; disabled_at: Date | null; disabled_code: string | null; disabled_by: string | null;
  last_external_login_at: Date | null; ad_checked_at: Date | null; ad_ok: boolean; connections_active: number; at_key: string;
  first_confirm: string | null; agent_password: boolean; inside_seen_at: Date | null;
}

/**
 * The people list without a directory for state off or all: the external_access rows of the state and every eligible
 * person with no row (enabled false, no dates, codes or admission; placed by the card's creation time), one keyset over
 * both — the same columns and parameters as the list with a directory.
 */
function agentsPeopleSql(cond: string, cursor: boolean, limitArg: number): string {
  const after = cursor ? "WHERE (x.at, x.person_id) < ($2::timestamptz, $3::uuid)" : "";
  return `SELECT x.person_id, x.display_name, x.enabled_at, x.disabled_at, x.disabled_code, x.disabled_by, x.last_external_login_at, x.ad_checked_at, x.ad_ok,
              (SELECT count(*)::int FROM oauth_connections oc JOIN api_keys k ON k.id = oc.id
                WHERE oc.person_id = x.person_id AND oc.origin = 'edge' AND k.revoked_at IS NULL AND k.expires_at > now()) AS connections_active,
              x.first_confirm,
              EXISTS (SELECT 1 FROM agent_passwords ap WHERE ap.person_id = x.person_id AND ap.instance_id = $1) AS agent_password,
              (SELECT max(COALESCE(us.auth_time, us.created_at)) FROM user_sessions us WHERE us.person_id = x.person_id AND us.instance_id = $1) AS inside_seen_at,
              ${keysetAtSql("x.at")} AS at_key
         FROM (SELECT a.person_id, p.display_name, a.enabled_at, a.disabled_at, a.disabled_code, a.disabled_by, a.last_external_login_at, a.ad_checked_at,
                      a.ad_ok, a.first_confirm, COALESCE(a.enabled_at, a.updated_at) AS at
                 FROM external_access a JOIN people p ON p.id = a.person_id
                WHERE a.instance_id = $1 ${cond}
               UNION ALL
               SELECT p.id, p.display_name, NULL::timestamptz, NULL::timestamptz, NULL::text, NULL::text, NULL::timestamptz, NULL::timestamptz,
                      false, NULL::text, p.created_at
                 FROM people p
                WHERE p.instance_id = $1 AND NOT EXISTS (SELECT 1 FROM external_access e WHERE e.person_id = p.id)
                  AND agents_person_eligible(p.id, $1)) x
        ${after}
        ORDER BY x.at DESC, x.person_id DESC LIMIT $${limitArg}`;
}

export function registerEdgeAdmin(r: Hono<any>, app: App, adminAudit: AdminAudit): void {
  r.get("/external/people", async (c) => {
    const state = c.req.query("state") ?? "on";
    if (!["on", "off", "all"].includes(state)) throw invalid(tr(EDGEA.stateOnOffOrAll));
    const limit = intParam(c.req.query("limit"), 50, 1, 100), cur = decodeKeyset(c.req.query("cursor"));
    const args: unknown[] = [app.instanceId];
    const cond = state === "on" ? "AND a.enabled_at IS NOT NULL AND a.disabled_at IS NULL" : state === "off" ? "AND (a.enabled_at IS NULL OR a.disabled_at IS NOT NULL)" : "";
    if (cur) args.push(cur.at, cur.id);
    args.push(limit + 1);
    const at = "COALESCE(a.enabled_at, a.updated_at)";
    // without a directory "off" and "all" also list whom the default admission would admit and who has no row yet (the
    // database's own rule, agents_person_eligible): the panel's "allow" admits them; with a directory — the query as it was
    const rows = (await app.db.control.query<PersonRow>(state !== "on" && (await edgePasswordSource()) === "agents" ? agentsPeopleSql(cond, !!cur, args.length) :
      `SELECT a.person_id, p.display_name, a.enabled_at, a.disabled_at, a.disabled_code, a.disabled_by, a.last_external_login_at, a.ad_checked_at, a.ad_ok,
              (SELECT count(*)::int FROM oauth_connections oc JOIN api_keys k ON k.id = oc.id
                WHERE oc.person_id = a.person_id AND oc.origin = 'edge' AND k.revoked_at IS NULL AND k.expires_at > now()) AS connections_active,
              a.first_confirm,
              EXISTS (SELECT 1 FROM agent_passwords ap WHERE ap.person_id = a.person_id AND ap.instance_id = a.instance_id) AS agent_password,
              (SELECT max(COALESCE(us.auth_time, us.created_at)) FROM user_sessions us WHERE us.person_id = a.person_id AND us.instance_id = a.instance_id) AS inside_seen_at,
              ${keysetAtSql(at)} AS at_key
         FROM external_access a JOIN people p ON p.id = a.person_id
        WHERE a.instance_id = $1 ${cond} ${cur ? `AND (${at}, a.person_id) < ($2::timestamptz, $3::uuid)` : ""}
        ORDER BY ${at} DESC, a.person_id DESC LIMIT $${args.length}`, args)).rows;
    const page = rows.slice(0, limit);
    // the second factor of the sign-in from outside is read through the database (the gateway reads nothing of mfa_factors)
    const factor = new Set(page.length ? (await app.db.control.query<{ id: string }>("SELECT mfa_factor_set($1, $2::uuid[]) AS id",
                                                                                    [app.instanceId, page.map((x) => x.person_id)])).rows.map((x) => x.id) : []);
    // the live personal link of each person of the page (at most one; active or frozen) and the live connections made through
    // it: an administrator's off leaves the link alive, so a row that is off may have one too
    const links = new Map(page.length ? (await app.db.control.query<{ person_id: string; state: string; connections_active: number }>(
      `SELECT l.person_id, l.state,
              (SELECT count(*)::int FROM oauth_connections oc JOIN api_keys k ON k.id = oc.id
                WHERE oc.link_id = l.id AND oc.origin = 'edge' AND k.revoked_at IS NULL AND k.expires_at > now()) AS connections_active
         FROM login_links l
        WHERE l.instance_id = $1 AND l.person_id = ANY($2::uuid[]) AND l.revoked_at IS NULL`,
      [app.instanceId, page.map((x) => x.person_id)])).rows.map((x) => [x.person_id, { state: x.state, connections_active: Number(x.connections_active) }] as const) : []);
    return c.json({
      items: page.map((x) => ({ person_id: x.person_id, display_name: x.display_name, enabled: !!x.enabled_at && !x.disabled_at, enabled_at: iso(x.enabled_at),
        disabled_at: iso(x.disabled_at), disabled_code: x.disabled_code, disabled_by: x.disabled_by, last_external_login_at: iso(x.last_external_login_at),
        ad_checked_at: iso(x.ad_checked_at), ad_ok: x.ad_ok, connections_active: Number(x.connections_active),
        admitted_by: x.first_confirm, agent_password: x.agent_password === true, inside_seen_at: iso(x.inside_seen_at),
        factor: factor.has(x.person_id) ? "set" as const : "none" as const, personal_link: links.get(x.person_id) ?? null })),
      next_cursor: rows.length > limit ? encodeKeyset(page.at(-1)!.at_key, page.at(-1)!.person_id) : null,
    });
  });

  r.post("/external/people/:id/disable", async (c) => {
    const id = c.req.param("id");
    if (!isUuidParam(id)) throw notFound();
    const login = adminLoginOf(c);
    const agents = (await edgePasswordSource()) === "agents";
    const off = await tx(app.db.control, async (q) => {
      if (!(await q.query("SELECT 1 FROM people WHERE id = $1 AND instance_id = $2 FOR UPDATE", [id, app.instanceId])).rowCount) throw notFound();
      const done = (await q.query<{ ok: boolean }>("SELECT external_access_disable($1::uuid, $2, 'admin') AS ok", [id, `admin:${login}`])).rows[0]?.ok === true;
      if (done) {
        await queueExternalNotice(q, id, "optin_disabled", { time: noticeTime(new Date()) });
        return "disabled" as const;
      }
      // without a directory every active account may be admitted by default: a person who has no row yet gets an off row,
      // which neither the sweep's admission nor the default switches on (no notice — the person had no access to lose)
      if (agents && (await q.query<{ ok: boolean }>("SELECT external_access_admin_off($1::uuid, $2, $3) AS ok", [id, app.instanceId, `admin:${login}`])).rows[0]?.ok === true)
        return "no_row" as const;
      return null;
    });
    if (off) await adminAudit(c, "external_disable", { person_id: id, ...(off === "no_row" ? { no_row: true } : {}) });
    return c.json({ disabled: off !== null });
  });

  // An administrator's (or support's) off is lifted only here: a personal administrator session, the row must be one an
  // administrator or support switched off (the person's own off and the sweep's are not an administrator's to undo),
  // never the administrator's own row and never for an inactive card. No notice to the person — they did nothing; the
  // administrator's action is in the audit log.
  r.post("/external/people/:id/enable", async (c) => {
    const id = c.req.param("id");
    if (!isUuidParam(id)) throw notFound();
    const a = (c.get("caller") as { admin?: Parameters<typeof isHumanSession>[0] } | undefined)?.admin ?? null;
    if (!isHumanSession(a)) return c.json(HUMAN_SESSION_REQUIRED, 403);
    if (a?.personId && a.personId === id) return c.json({ code: "own_request", message: tr(EDGEA.youCannotAllowYourOwnAccess) }, 409);
    // without a directory (the applied edge anchors say agents) the database admits a person who has no row yet, or whose
    // row the sweep switched off, and switches on an administrator's or support's off; it refuses an administrator the
    // administrators' rule bars and confirms the account state at once, so the person can sign in without waiting for the
    // next sweep (external_access_admin_enable, 18-agents-sign-in.sql)
    const agents = (await edgePasswordSource()) === "agents";
    const session = a?.sessionId && isUuidParam(a.sessionId) ? a.sessionId : null;
    const on = await tx(app.db.control, async (q) => {
      const p = (await q.query<{ active: boolean }>("SELECT active FROM people WHERE id = $1 AND instance_id = $2 FOR UPDATE", [id, app.instanceId])).rows[0];
      if (!p) throw notFound();
      if (!p.active) return "inactive" as const;
      if (agents) {
        const how = (await q.query<{ how: string | null }>("SELECT external_access_admin_enable($1::uuid, $2, $3::uuid) AS how", [id, app.instanceId, session])).rows[0]?.how;
        return how === "admitted" || how === "switched_on" ? how : null;
      }
      return (await q.query<{ ok: boolean }>("SELECT external_access_switch_on($1::uuid, $2, ARRAY['admin', 'support'], NULL, NULL) AS ok",
                                            [id, app.instanceId])).rows[0]?.ok === true ? "switched_on" as const : null;
    });
    if (on === "inactive") return c.json({ code: "person_inactive", message: tr(EDGEA.anInactiveCardCannotBeAllowed) }, 409);
    if (on) await adminAudit(c, "external_enable", { person_id: id, ...(on === "admitted" ? { admitted: true } : {}) });
    return c.json({ enabled: on !== null });
  });

  // The pause of calls from outside (contracts/edge/calls.md 13.2): who is paused, and lifting it (step 4).
  r.get("/external/paused", async (c) => {
    const rows = (await app.db.control.query<{ person_id: string; display_name: string; paused_at: Date; pause_reason: string }>(
      `SELECT a.person_id, p.display_name, a.paused_at, a.pause_reason FROM external_access a JOIN people p ON p.id = a.person_id
        WHERE a.instance_id = $1 AND a.paused_at IS NOT NULL ORDER BY a.paused_at DESC, a.person_id DESC LIMIT 200`, [app.instanceId])).rows;
    return c.json({ items: rows.map((x) => ({ person_id: x.person_id, display_name: x.display_name, paused_at: iso(x.paused_at)!, reason: x.pause_reason })) });
  });

  // Lifting the pause widens again: like allowing access again (above), only in a personal administrator session.
  r.post("/external/people/:id/resume", async (c) => {
    const id = c.req.param("id");
    if (!isUuidParam(id)) throw notFound();
    const a = (c.get("caller") as { admin?: Parameters<typeof isHumanSession>[0] } | undefined)?.admin ?? null;
    if (!isHumanSession(a)) return c.json(HUMAN_SESSION_REQUIRED, 403);
    const resumed = await tx(app.db.control, async (q) => {
      if (!(await q.query("SELECT 1 FROM people WHERE id = $1 AND instance_id = $2 FOR UPDATE", [id, app.instanceId])).rowCount) throw notFound();
      const done = (await q.query<{ ok: boolean }>("SELECT external_access_resume($1::uuid) AS ok", [id])).rows[0]?.ok === true;
      if (done) await queueExternalNotice(q, id, "external_resumed", { time: noticeTime(new Date()) });
      return done;
    });
    if (resumed) await adminAudit(c, "external_resume", { person_id: id });
    return c.json({ resumed });
  });

  r.get("/external/confirmations", async (c) => {
    const rows = (await app.db.control.query<{ id: string; person_id: string; display_name: string; requested_at: Date; requested_ip: string | null;
                                                confirmed_by: string | null; confirmed_at: Date | null; expires_at: Date | null; used_at: Date | null }>(
      `SELECT x.id, x.person_id, p.display_name, x.requested_at, host(x.requested_ip) AS requested_ip, x.confirmed_by, x.confirmed_at, x.expires_at, x.used_at
         FROM external_access_confirmations x JOIN people p ON p.id = x.person_id
        WHERE x.instance_id = $1 AND x.requested_at > now() - make_interval(days => 30)
        ORDER BY (x.used_at IS NULL AND x.confirmed_at IS NULL) DESC, x.requested_at DESC, x.id DESC LIMIT 200`, [app.instanceId])).rows;
    return c.json({ items: rows.map((x) => ({ id: x.id, person_id: x.person_id, display_name: x.display_name, requested_at: iso(x.requested_at)!,
      requested_network: x.requested_ip ? noticeNetwork(x.requested_ip) || null : null, confirmed_by: x.confirmed_by, confirmed_at: iso(x.confirmed_at),
      expires_at: iso(x.expires_at), used_at: iso(x.used_at) })) });
  });

  r.post("/external/confirmations", async (c) => {
    const b = jsonObjectBody(await c.req.json().catch(() => null), "{id}");
    rejectUnknownFields(b, ["id"]);
    if (typeof b.id !== "string" || !isUuidParam(b.id)) throw invalid(tr(EDGEA.idRequestIdentifier));
    const a = (c.get("caller") as { admin?: Parameters<typeof isHumanSession>[0] } | undefined)?.admin ?? null;
    if (!isHumanSession(a)) return c.json(HUMAN_SESSION_REQUIRED, 403);
    const own = (await app.db.control.query<{ person_id: string }>("SELECT person_id FROM external_access_confirmations WHERE id = $1 AND instance_id = $2",
                                                                    [b.id, app.instanceId])).rows[0];
    if (own && a?.personId && own.person_id === a.personId)
      return c.json({ code: "own_request", message: tr(EDGEA.youCannotConfirmYourOwnRequest) }, 409);
    const row = (await app.db.control.query<{ person_id: string; expires_at: Date }>(
      `UPDATE external_access_confirmations SET confirmed_by = $3, confirmed_at = now(), expires_at = now() + make_interval(hours => $4)
        WHERE id = $1 AND instance_id = $2 AND used_at IS NULL AND confirmed_at IS NULL AND requested_at > now() - make_interval(days => $5)
          AND person_id IS DISTINCT FROM $6::uuid
        RETURNING person_id, expires_at`, [b.id, app.instanceId, `support:${adminLoginOf(c)}`, CONFIRM_TTL_HOURS, REQUEST_TTL_DAYS, a?.personId ?? null])).rows[0];
    if (!row) throw notFound();
    await adminAudit(c, "external_confirm", { request_id: b.id, person_id: row.person_id });
    return c.json({ confirmed: true, expires_at: iso(row.expires_at)! });
  });

  r.post("/external/pause", async (c) => {
    const b = jsonObjectBody(await c.req.json().catch(() => null), "{minutes}");
    rejectUnknownFields(b, ["minutes"]);
    if (!Number.isInteger(b.minutes) || b.minutes < 1 || b.minutes > 1440) throw invalid(tr(EDGEA.minutesAnIntegerFromTo));
    const p = planeDb(app, c);
    if ("res" in p) return p.res;
    const row = (await p.db.query<{ id: string; reason: string; started_at: Date; until: Date; by: string }>(
      `INSERT INTO auth_pause (id, instance_id, until, reason, "by") VALUES (gen_random_uuid(), $1, now() + make_interval(mins => $2), 'manual', $3)
       RETURNING id, reason, started_at, until, "by"`, [app.instanceId, b.minutes, `admin:${adminLoginOf(c)}`])).rows[0]!;
    await adminAudit(c, "pause_manual", { until: iso(row.until) });
    return c.json({ id: row.id, reason: row.reason, started_at: iso(row.started_at)!, until: iso(row.until)!, by: row.by });
  });

  r.delete("/external/pause", async (c) => {
    const p = planeDb(app, c);
    if ("res" in p) return p.res;
    const r2 = await p.db.query(
      `UPDATE auth_pause SET lifted_at = now(), lifted_by = $2 WHERE instance_id = $1 AND reason = 'manual' AND lifted_at IS NULL AND until > now()`,
      [app.instanceId, `admin:${adminLoginOf(c)}`]);
    const lifted = r2.rowCount ?? 0;
    if (lifted) await adminAudit(c, "pause_manual", { lifted });
    return c.json({ lifted });
  });

  r.get("/external/status", async (c) => {
    // the variant of the signed anchors, the admission rules without a directory and, while the personal rule is
    // "local", the confirmed personal administrators and whether the caller is one (the core's own person rule)
    const rule = personalRule(app);
    const idle = Number(app.settings.get<unknown>("edge.agents_idle_days", 0));
    const extra = {
      password_source: await edgePasswordSource(),
      admit_default: app.settings.get<unknown>("edge.agents_admit_default", true) === true,
      idle_days: Number.isInteger(idle) && idle >= 0 && idle <= 365 ? idle : 0,
      personal_rule: rule,
      ...(rule === "local" ? { personal_admins: await listPersonalAdmins(app), personal_you: isHumanSession((c.get("caller") as Caller | undefined)?.admin) } : {}),
    };
    try {
      return c.json({ reachable: true, status: await authcheckStatus(), ...extra });
    } catch (e) {
      if (!(e instanceof AuthcheckUnavailable)) throw e;
      return c.json({ reachable: false, status: null, ...extra });
    }
  });
}
