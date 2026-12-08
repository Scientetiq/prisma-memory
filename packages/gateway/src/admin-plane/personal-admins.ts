// The personal administrator without a directory: confirming, listing and ending the rows of
// personal_admins, from the panel (POST /api/v1/admin/personal-admins, DELETE …/:login) and from the server's command
// line (/cli/personal-admin/*, cli.ts). The database decides whether a login may be confirmed (personal_admin_confirm);
// this module adds who may ask: in the panel only a personal session, never for the caller's own login. Only the
// administrator plane's role may confirm or end (adminDb). Every confirmation and ending leaves an audit event and an alert.
import { Hono, type Context } from "hono";
import { effectiveMode, isHumanSession, personalRuleOf, raiseAlert, type PersonalRule } from "@memory/shared";
import { trInstance } from "@memory/i18n/context";
import { audit } from "../audit.ts";
import { codeMessage } from "../code-message.ts";
import type { AdminCaller, App, Caller } from "../context.ts";
import { PERSONAL_ADMIN } from "../messages/personal-admins.ts";
import { HUMAN_SESSION_REQUIRED } from "./approvals.ts";
import { adminDb } from "./db.ts";
import type { AdminEnv } from "./middleware.ts";

export type PersonalAdminVia = "cli" | "panel";
export interface PersonalAdminItem { login: string; name: string | null; confirmed_at: string; via: PersonalAdminVia }
export type PersonalAdminMissing = "enabled" | "linked_person" | "own_code";

/** The rule that makes a panel session personal now (security-mode.ts personalRuleOf). */
export const personalRule = (app: App): PersonalRule =>
  personalRuleOf(app.settings.get<unknown>("ldap.enabled", null), effectiveMode(app.settings));

export const PERSONAL_ADMIN_ERRORS = {
  self: () => ({ code: "personal_admin_self", message: codeMessage("personal_admin_self") }),
  notReady: (missing: PersonalAdminMissing[]) => ({ code: "personal_admin_not_ready", message: codeMessage("personal_admin_not_ready"), details: { missing } }),
  directoryPresent: () => ({ code: "directory_present", message: codeMessage("directory_present") }),
  loginAmbiguous: () => ({ code: "login_ambiguous", message: codeMessage("login_ambiguous") }),
};

const LOGIN_MAX = 200;
export const loginArg = (x: unknown): string | null =>
  typeof x === "string" && x.trim().length >= 1 && x.trim().length <= LOGIN_MAX && !/[\u0000-\u001f\u007f]/.test(x) ? x.trim() : null;

export async function listPersonalAdmins(app: App): Promise<PersonalAdminItem[]> {
  const r = await app.db.control.query<{ login: string; name: string | null; confirmed_at: Date; via: PersonalAdminVia }>(
    `SELECT a.login, p.display_name AS name, a.confirmed_at, a.via FROM personal_admins a LEFT JOIN people p ON p.id = a.person_id
      WHERE a.instance_id = $1 AND a.ended_at IS NULL ORDER BY a.confirmed_at, a.login`, [app.instanceId]);
  return r.rows.map((x) => ({ login: x.login, name: x.name, confirmed_at: new Date(x.confirmed_at).toISOString(), via: x.via }));
}

export type ConfirmResult =
  | { ok: true; outcome: "confirmed" | "already"; person_id: string }
  | { ok: false; status: 409; body: ReturnType<(typeof PERSONAL_ADMIN_ERRORS)[keyof typeof PERSONAL_ADMIN_ERRORS]> };

/**
 * Confirm a login (the database checks: no directory, basic, enabled, linked to an active card, its own code). by — who
 * confirms (a login, or the command line); ip — the SSH source or the panel caller's address, for the audit event.
 */
export async function confirmPersonalAdmin(app: App, login: string, o: { via: PersonalAdminVia; by: string; caller: Caller | null; ip: string | null }): Promise<ConfirmResult> {
  const row = (await adminDb(app).query<{ outcome: string; missing: string[] | null; person_id: string | null }>(
    "SELECT outcome, missing, person_id FROM personal_admin_confirm($1, $2, $3, $4)", [login, app.instanceId, o.by, o.via])).rows[0];
  if (!row || row.outcome === "directory_present" || row.outcome === "advanced") return { ok: false, status: 409, body: PERSONAL_ADMIN_ERRORS.directoryPresent() };
  if (row.outcome === "not_ready") return { ok: false, status: 409, body: PERSONAL_ADMIN_ERRORS.notReady((row.missing ?? []) as PersonalAdminMissing[]) };
  const outcome = row.outcome === "already" ? "already" : "confirmed";
  if (outcome === "confirmed") {
    await audit(app, o.caller, { event_type: "admin", ip: o.ip, details: { op: "personal_admin_confirm", login, person_id: row.person_id, via: o.via } });
    await raiseAlert({ control: app.db.control, audit: app.db.audit }, { instanceId: app.instanceId, level: "high", code: "personal_admin_confirmed",
      summary: trInstance(PERSONAL_ADMIN.confirmed, { login, how: o.via === "cli" ? trInstance(PERSONAL_ADMIN.viaCli) : trInstance(PERSONAL_ADMIN.viaPanel, { by: o.by }) }),
      details: { person_id: row.person_id, via: o.via } });
  }
  return { ok: true, outcome, person_id: row.person_id! };
}

/** End a login's live row: true when one was ended (then an audit event and an alert). */
export async function endPersonalAdmin(app: App, login: string, o: { via: PersonalAdminVia; by: string; caller: Caller | null; ip: string | null }): Promise<boolean> {
  const personId = (await app.db.control.query<{ person_id: string }>(
    "SELECT person_id FROM personal_admins WHERE login = $1 AND instance_id = $2 AND ended_at IS NULL", [login, app.instanceId])).rows[0]?.person_id ?? null;
  const ended = (await adminDb(app).query<{ ok: boolean }>("SELECT personal_admin_end($1, $2, 'ended') AS ok", [login, app.instanceId])).rows[0]?.ok === true;
  if (ended) {
    await audit(app, o.caller, { event_type: "admin", ip: o.ip, details: { op: "personal_admin_end", login, person_id: personId, via: o.via } });
    await raiseAlert({ control: app.db.control, audit: app.db.audit }, { instanceId: app.instanceId, level: "medium", code: "personal_admin_ended",
      summary: trInstance(PERSONAL_ADMIN.ended, { login, how: o.via === "cli" ? trInstance(PERSONAL_ADMIN.viaCli) : trInstance(PERSONAL_ADMIN.viaPanel, { by: o.by }) }),
      details: { person_id: personId, via: o.via } });
  }
  return ended;
}

/** Whether a panel login is the caller's own: the login of the session, or a login linked to the caller's person. */
async function ownLogin(app: App, a: AdminCaller, login: string): Promise<boolean> {
  if (a.localLogin && a.localLogin === login) return true;
  if (!a.personId) return false;
  return (await app.db.control.query("SELECT 1 FROM admin_users WHERE login = $1 AND instance_id = $2 AND person_id = $3", [login, app.instanceId, a.personId])).rowCount !== 0;
}

/** Panel routes of the personal administrators, mounted under /api/v1/admin. */
export function personalAdminRoutes(app: App): Hono<AdminEnv> {
  const r = new Hono<AdminEnv>();
  const adminOf = (c: Context): AdminCaller | null => (c.get("caller") as Caller | undefined)?.admin ?? null;
  const ipOf = (c: Context): string | null => (c.get("caller") as Caller | undefined)?.ip ?? null;

  r.post("/personal-admins", async (c) => {
    const a = adminOf(c);
    if (!isHumanSession(a)) return c.json(HUMAN_SESSION_REQUIRED, 403);
    const b = await c.req.json<Record<string, unknown>>().catch(() => null);
    const login = b && typeof b === "object" && !Array.isArray(b) && Object.keys(b).every((k) => k === "login") ? loginArg(b.login) : null;
    if (!login) return c.json({ code: "invalid_argument", message: "body: {login} — a panel login, 1 to 200 characters" }, 400);
    if (await ownLogin(app, a!, login)) return c.json(PERSONAL_ADMIN_ERRORS.self(), 409);
    const res = await confirmPersonalAdmin(app, login, { via: "panel", by: a!.login, caller: c.get("caller") as Caller, ip: ipOf(c) });
    if (!res.ok) return c.json(res.body, res.status);
    return c.json({ login, confirmed: res.outcome === "confirmed", personal_admins: await listPersonalAdmins(app) });
  });

  r.delete("/personal-admins/:login", async (c) => {
    const a = adminOf(c);
    if (!isHumanSession(a)) return c.json(HUMAN_SESSION_REQUIRED, 403);
    const login = loginArg(decodeURIComponent(c.req.param("login")));
    if (!login) return c.json({ code: "invalid_argument", message: "login: a panel login, 1 to 200 characters" }, 400);
    if (personalRule(app) !== "local") return c.json(PERSONAL_ADMIN_ERRORS.directoryPresent(), 409);
    const ended = await endPersonalAdmin(app, login, { via: "panel", by: a!.login, caller: c.get("caller") as Caller, ip: ipOf(c) });
    return c.json({ login, ended, personal_admins: await listPersonalAdmins(app) });
  });
  return r;
}
