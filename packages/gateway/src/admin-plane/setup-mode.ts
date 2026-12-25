// Setup mode: one state of the whole installation — open until a moment in time, or closed.
//
// While it is open, the automation callers — the system key on the admin API and the provisioning command of the
// server command line — may make the configuration changes that otherwise need an administrator in a personal session
// through the identity provider. When it is closed, every rule is the one without setup mode.
//
//  * It opens by itself once: at the first-run call that creates the first administrator, for 72 hours
//    (setup_mode_open_first_run, in the transaction of that call). An installation that already had an administrator
//    when the schema was applied starts closed.
//  * It closes by any caller that may configure (the system key, the command line, an administrator in the panel), by
//    itself when its time is over, and when the security mode becomes advanced. Closing is a tightening.
//  * It reopens only by a memory administrator in a personal session (isHumanSession), for 1 to 72 hours. There is no
//    command-line and no system-key way to open it: the database function checks the session row itself.
//  * It exists only in the basic security mode.
//
// The state lives in the table setup_mode, which only the setup_mode_* functions write (the application roles hold
// SELECT): neither the settings API nor provisioning can reach it. "Open" is decided at check time by the database
// clock (until > now()); no background job takes part in enforcement. The expiry is written to the log lazily.
//
// What it never lifts: the security mode itself and everything of advanced, registering an administrator's security
// key, the trust anchors and the keys they pin, immutable settings, the credentials of real people, confirmations a
// person signs (attestations), incident actions (lifting an automatic shutdown, acknowledging an alert, resetting a
// person's factor).
import { Hono, type Context } from "hono";
import { canonicalJson, enqueueMail, isHumanSession, log, MAIL_RE, raiseAlert, renderMail, settingFingerprint, tx } from "@memory/shared";
import type pg from "pg";
import type { AdminCaller, App, Caller } from "../context.ts";
import { audit, auditInTx, type AuditEvent } from "../audit.ts";
import { actorText, HUMAN_SESSION_REQUIRED } from "./approvals.ts";
import { adminDb } from "./db.ts";
import { ROLE_FORBIDDEN, STEPUP_REQUIRED } from "./responses.ts";
import { freshUv } from "./session.ts";
import { instanceLocale, tr, trInstance } from "@memory/i18n/context";
import { ALERT } from "../messages/alerts.ts";
import { SETUP_MODE } from "../messages/setup-mode.ts";

type Q = Pick<pg.Pool, "query">;
type Env = { Variables: { caller: Caller } };

/** Hours setup mode stays open after the first-run call. */
export const SETUP_MODE_FIRST_RUN_HOURS = 72;
/** Hours an administrator opens it for when the request names none. */
export const SETUP_MODE_REOPEN_DEFAULT_HOURS = 4;
export const SETUP_MODE_MAX_HOURS = 72;

export type SetupModeOpenedBy = "first_run" | "person";
export type SetupModeClosedBy = "system_key" | "cli" | "person" | "local_admin" | "expired" | "advanced" | "upgrade";
/** Who closes through the close function (the other kinds are written by the database itself). */
export type SetupModeCloser = "system_key" | "cli" | "person" | "local_admin" | "advanced";

export interface SetupModeView {
  open: boolean;
  until: string | null;
  opened_at: string | null;
  opened_by: { kind: SetupModeOpenedBy; login: string | null } | null;
  closed_at: string | null;
  closed_by: { kind: SetupModeClosedBy; login: string | null } | null;
  /** Whether an administrator may open it at all: only the basic security mode has setup mode. */
  available: boolean;
}

/** Refusals of the routes, in the reader's language. */
const refusal = (id: Exclude<keyof typeof SETUP_MODE, "hours">): string => tr(SETUP_MODE[id]);
const hoursRefusal = (): string => tr(SETUP_MODE.hours, { max: SETUP_MODE_MAX_HOURS });

/** The administrators' sign-in: the settings that decide who signs in to the panel as an administrator. */
const ADMIN_SIGN_IN_SQL = "(w.category IN ('oidc', 'ldap') OR (w.category = 'admin' AND (w.key LIKE 'oidc\\_%' OR w.key IN ('ad_admin_group', 'sso_login_enabled'))))";

/**
 * Whether opening setup mode now would extend a window through what automation made in it: setup mode is open, and since
 * it opened the system key or provisioning wrote the administrators' sign-in settings, granted this person the memory
 * administrator role, or reactivated this person with the role kept. A window that closed since does not count. A read
 * that fails answers "unreadable" (the opening is refused).
 */
export async function automationMadeThisWindow(app: App, personId: string | null): Promise<"no" | "sign_in" | "role" | "unreadable"> {
  try {
    const st = (await app.db.control.query("SELECT s.opened_at, setup_mode_until($1) AS open_until FROM setup_mode s WHERE s.instance_id = $1", [app.instanceId])).rows[0] as
      { opened_at: Date | string | null; open_until: Date | string | null } | undefined;
    if (!st?.open_until || !st.opened_at) return "no";
    const marks = await app.db.control.query(
      `SELECT w.category || '.' || w.key AS key FROM setup_mode_writes w WHERE w.instance_id = $1 AND w.written_at >= $2 AND ${ADMIN_SIGN_IN_SQL} LIMIT 1`,
      [app.instanceId, st.opened_at]);
    if ((marks.rowCount ?? 0) > 0) return "sign_in";
    if (!personId) return "no";
    const made = await app.db.auditRead().query(
      `SELECT details->>'op' AS op FROM audit_events WHERE instance_id = $1 AND event_type = 'admin' AND at >= $2 AND details->>'person' = $3
          AND details->>'admin_auth' IN ('system_key', 'provision')
          AND ((details->>'op' = 'grant_create' AND details->>'role' = 'memory_admin') OR details->>'op' = 'person_reactivated') LIMIT 1`,
      [app.instanceId, st.opened_at, personId]);
    return (made.rowCount ?? 0) > 0 ? "role" : "no";
  } catch (e) {
    log.warn("setup_mode_extend_check_failed", { error: pgMessage(e).slice(0, 160) });
    return "unreadable";
  }
}

/** An alert letter about the opening to every active memory administrator (besides the alert recipients). */
async function mailAdminsOpened(app: App, by: string, until: Date): Promise<number> {
  if (app.settings.get<unknown>("smtp.enabled", false) !== true) return 0;
  const rows = (await adminDb(app).query(
    `SELECT DISTINCT lower(p.login) AS login FROM people p JOIN role_grants g ON g.person_id = p.id AND g.instance_id = p.instance_id
      WHERE p.instance_id = $1 AND p.active AND g.role_code = 'memory_admin' AND g.revoked_at IS NULL AND g.valid_from <= now() AND (g.valid_to IS NULL OR g.valid_to > now())`,
    [app.instanceId])).rows as Array<{ login: string }>;
  // an e-mail is stored and read later: the installation language, as every mail of renderMail
  const { subject, text } = renderMail("setupMode.opened", instanceLocale(), { by, until: until.toISOString().slice(0, 16).replace("T", " ") });
  let n = 0;
  for (const { login } of rows) {
    if (!MAIL_RE.test(login)) continue;
    try {
      const r = await enqueueMail(app.db.control, app.instanceId, { to: login, subject, text, kind: "alert", dedupeKey: `setup_mode_opened:${until.toISOString()}:${login}`, createdBy: "gateway:setup_mode" });
      if (r.created) n++;
    } catch (e) { log.warn("setup_mode_mail_failed", { error: pgMessage(e).slice(0, 160) }); }
  }
  return n;
}

const iso = (d: unknown): string | null => (d ? new Date(d as string).toISOString() : null);
const pgMessage = (e: unknown): string => String((e as { message?: string })?.message ?? "");
const pgCode = (e: unknown): string => String((e as { code?: string })?.code ?? "");

/**
 * Until when setup mode is open, or null when it is closed. With `q` of a write transaction the answer holds until the
 * transaction ends (a shared lock: a close waits for it); the read runs under a savepoint, so its failure does not abort
 * the caller's transaction. A read that fails — a database without the function, an unreachable pool, a lock timeout —
 * answers closed: doubt never opens anything.
 */
export async function setupModeUntil(app: Pick<App, "db" | "instanceId">, q?: Q): Promise<Date | null> {
  try {
    const r = q ? await inSavepoint(q, "setup_mode_read", () => q.query("SELECT setup_mode_hold($1) AS until", [app.instanceId]))
                : await app.db.control.query("SELECT setup_mode_until($1) AS until", [app.instanceId]);
    const v = r?.rows?.[0]?.until;
    return v ? new Date(v as string) : null;
  } catch (e) {
    log.warn("setup_mode_read_failed", { error: pgMessage(e).slice(0, 160) });
    return null;
  }
}

/** The automation callers: the system key, and the provisioning command acting through the admin routes; never a session. */
export const isAutomationCaller = (a: AdminCaller | null | undefined): boolean =>
  !!a && (a.authMethod === "system_key" || a.authMethod === "provision") && !a.sessionId && !a.breakglassWindowId;

/**
 * Whether the rule "only a person in a personal session" gives way for this caller: the caller is the system key (or the
 * provisioning command acting through the admin routes) and setup mode is open. A lifted caller is marked, so every log event of the request carries `setup_mode: true`.
 * Sessions of any kind (local administrator, tool session, emergency access) are never lifted: for them nothing changes.
 */
export async function setupModeLifts(app: Pick<App, "db" | "instanceId">, a: AdminCaller | null | undefined, q?: Q): Promise<boolean> {
  if (!a || !isAutomationCaller(a)) return false;
  if (!(await setupModeUntil(app, q))) return false;
  a.setupMode = true;
  return true;
}

/** The same for a hono context of the admin API. */
export const setupModeLiftsFor = (app: Pick<App, "db" | "instanceId">, c: { get: (k: "caller") => unknown }, q?: Q): Promise<boolean> =>
  setupModeLifts(app, (c.get("caller") as { admin?: AdminCaller } | undefined)?.admin, q);

/** The state for the panel, the system key and the command line. Notes an expiry that nobody noted yet. */
export async function setupModeState(app: App): Promise<SetupModeView> {
  await noteSetupModeExpiry(app);
  const r = await app.db.control.query(
    `SELECT s.until, s.opened_at, s.opened_by_kind, s.closed_at, s.closed_by_kind, op.login AS opened_login, cl.login AS closed_login,
            setup_mode_until($1) AS open_until, security_mode($1) AS mode
       FROM (SELECT $1::text AS id) i LEFT JOIN setup_mode s ON s.instance_id = i.id
       LEFT JOIN people op ON op.id = s.opened_by LEFT JOIN people cl ON cl.id = s.closed_by`, [app.instanceId]);
  const x = (r.rows[0] ?? {}) as Record<string, unknown>;
  const open = !!x.open_until;
  return {
    open, until: open ? iso(x.open_until) : null, opened_at: iso(x.opened_at),
    opened_by: x.opened_by_kind ? { kind: x.opened_by_kind as SetupModeOpenedBy, login: (x.opened_login as string | null) ?? null } : null,
    closed_at: open ? null : iso(x.closed_at),
    closed_by: !open && x.closed_by_kind ? { kind: x.closed_by_kind as SetupModeClosedBy, login: (x.closed_login as string | null) ?? null } : null,
    available: x.mode !== "advanced",
  };
}

/**
 * Write the expiry to the log once: the row is marked closed at its own end, then the event and the alert. Enforcement
 * does not depend on it. Called by every reader of the state and by the gateway's periodic pass.
 */
export async function noteSetupModeExpiry(app: App): Promise<boolean> {
  let until: unknown;
  try { until = (await app.db.control.query("SELECT setup_mode_note_expiry($1) AS until", [app.instanceId])).rows?.[0]?.until; }
  catch (e) { log.warn("setup_mode_expiry_failed", { error: pgMessage(e).slice(0, 160) }); return false; }
  if (!until) return false;
  await audit(app, null, { event_type: "admin", details: { op: "setup_mode_expired", until: iso(until) } });
  await raiseAlert({ control: app.db.control, audit: app.db.audit }, { instanceId: app.instanceId, level: "medium", code: "setup_mode_closed",
    summary: trInstance(ALERT.setupModeExpired),
    details: { by: "expired", until: iso(until) } });
  return true;
}

/**
 * Open at the first-run call, inside its transaction, before the first administrator is written. Answers the end of
 * the window, or null when the database did not open it (a row already exists, an administrator exists, advanced).
 */
export async function openSetupModeAtFirstRun(q: Q, instanceId: string): Promise<Date | null> {
  const v = (await q.query("SELECT setup_mode_open_first_run($1, $2) AS until", [instanceId, SETUP_MODE_FIRST_RUN_HOURS])).rows?.[0]?.until;
  return v ? new Date(v as string) : null;
}

/** The log event of the opening at first run (written by the first-run route after its transaction). */
export const firstRunOpenedDetails = (until: Date): Record<string, unknown> =>
  ({ op: "setup_mode_open", by: "first_run", until: until.toISOString(), hours: SETUP_MODE_FIRST_RUN_HOURS });

/**
 * Close. `q` — inside the caller's transaction (turning advanced on). Answers whether an open setup mode was closed now;
 * the log event and the alert are written only then (`events: false` — the caller writes them after its transaction).
 */
export async function closeSetupMode(app: App, by: SetupModeCloser, o: { caller?: Caller | null; personId?: string | null; who?: string | null; ip?: string | null;
                                                                         q?: Q; events?: boolean } = {}): Promise<boolean> {
  const closed = (await (o.q ?? app.db.control).query("SELECT setup_mode_close($1, $2, $3) AS closed", [app.instanceId, by, o.personId ?? null])).rows?.[0]?.closed === true;
  if (closed && o.events !== false) await setupModeClosedEvents(app, by, o);
  return closed;
}

type ClosedEventsOptions = { caller?: Caller | null; who?: string | null; ip?: string | null; systemKeysRevoked?: number; systemKeyRotated?: boolean;
                             /** The close event as written inside the transaction of the close (auditInTx): the journal gets it under that id. */
                             kept?: AuditEvent | null };
const closedKeys = (o: ClosedEventsOptions) =>
  ({ ...(o.systemKeysRevoked !== undefined ? { system_keys_revoked: o.systemKeysRevoked } : {}), ...(o.systemKeyRotated ? { system_key_rotated: true } : {}) });
/** The log event of a close. */
export const setupModeCloseEvent = (by: SetupModeCloser, o: ClosedEventsOptions = {}): AuditEvent =>
  ({ event_type: "admin", ...(o.ip !== undefined ? { ip: o.ip } : {}), details: { op: "setup_mode_close", by, ...(by === "cli" ? { via: "cli" } : {}), ...closedKeys(o) } });

export async function setupModeClosedEvents(app: App, by: SetupModeCloser, o: ClosedEventsOptions = {}): Promise<void> {
  const keys = closedKeys(o);
  await audit(app, o.caller ?? null, o.kept ?? setupModeCloseEvent(by, o));
  await raiseAlert({ control: app.db.control, audit: app.db.audit }, { instanceId: app.instanceId, level: "medium", code: "setup_mode_closed",
    summary: trInstance(ALERT.setupModeClosedBy, { by: by === "advanced" ? trInstance(ALERT.setupModeClosedAdvanced) : o.who ? actorText(o.who) : by,
      keyChange: o.systemKeyRotated ? trInstance(ALERT.setupModeKeyReplaced) : o.systemKeysRevoked ? trInstance(ALERT.setupModeKeyRevoked) : "" }).slice(0, 300),
    details: { by, ...(o.who ? { admin_login: o.who } : {}), ...keys } });
}

// ---------------------------------------------------------------- what provisioning may write again

/** Fingerprint of a stored value, as the log writes it for secrets: an HMAC under the application secret. */
const fp = (app: Pick<App, "appSecret">, value: unknown): string => settingFingerprint(app.appSecret, value ?? null);

/**
 * Remember that these settings were last written by automation (provisioning or the system key), with the fingerprint
 * of the value written. Without `q` a failure is logged and changes nothing: the mark only decides what provisioning
 * may write again while setup mode is open. With `q`, the client of the transaction of the save, it is logged and
 * thrown on: that save does not stand without its mark.
 */
export async function noteAutomationWrites(app: Pick<App, "db" | "instanceId" | "appSecret">, writer: "provision" | "system_key",
                                           changes: ReadonlyArray<{ category: string; key: string; value: unknown }>, q?: Q): Promise<void> {
  if (!changes.length) return;
  const note = () => (q ?? app.db.control).query(
      `INSERT INTO setup_mode_writes (instance_id, category, key, value_fp, writer)
       SELECT $1, x.category, x.key, x.value_fp, $2 FROM jsonb_to_recordset($3::jsonb) AS x(category text, key text, value_fp text)
       ON CONFLICT (instance_id, category, key) DO UPDATE SET value_fp = EXCLUDED.value_fp, writer = EXCLUDED.writer, written_at = now()`,
      [app.instanceId, writer, JSON.stringify(changes.map((ch) => ({ category: ch.category, key: ch.key, value_fp: fp(app, ch.value) })))]);
  try { await (q ? inSavepoint(q, "setup_mode_writes_note", note) : note()); }
  catch (e) {
    log.warn("setup_mode_writes_failed", { error: pgMessage(e).slice(0, 160) });
    if (q) throw e;
  }
}

/**
 * A statement inside the caller's transaction that may fail without aborting it: run under a savepoint, undone to it on
 * failure. Outside a transaction (the SAVEPOINT itself is refused) it runs plainly.
 */
export async function inSavepoint<R>(q: Q, name: string, run: () => Promise<R>): Promise<R> {
  let savepoint = false;
  try { await q.query(`SAVEPOINT ${name}`); savepoint = true; } catch { /* not in a transaction block */ }
  if (!savepoint) return run();
  try {
    const r = await run();
    await q.query(`RELEASE SAVEPOINT ${name}`);
    return r;
  } catch (e) {
    await q.query(`ROLLBACK TO SAVEPOINT ${name}`).catch(() => undefined);
    throw e;
  }
}

/**
 * A save by anyone but automation: the marks of the keys whose value it changes go, so provisioning keeps what a person
 * wrote. A save that writes back the value in force (`before`, in the order of `changes`) clears nothing: a re-save is
 * not a review. Inside the save transaction; a failure is logged, and with `strict` thrown on.
 */
export async function clearAutomationWrites(q: Q, instanceId: string, changes: ReadonlyArray<{ category: string; key: string; value?: unknown }>,
                                            before: readonly unknown[], strict = false): Promise<void> {
  // only a key whose value the save changes: writing back the value in force is not a review of it
  const moved = changes.filter((ch, n) => canonicalJson(before[n] ?? null) !== canonicalJson(ch.value ?? null));
  if (!moved.length) return;
  try {
    await inSavepoint(q, "setup_mode_writes_clear", () => q.query(
      "DELETE FROM setup_mode_writes WHERE instance_id = $1 AND (category || '.' || key) = ANY($2::text[])",
      [instanceId, moved.map((ch) => `${ch.category}.${ch.key}`)]));
  } catch (e) {
    log.warn("setup_mode_writes_clear_failed", { error: pgMessage(e).slice(0, 160) });
    if (strict) throw e;
  }
}

/**
 * The test "the last writer of this key was automation": the key has a mark and the stored value still has the marked
 * fingerprint (a person who changed it since left another value). A read failure answers "nobody": everything is kept.
 */
export async function automationWritten(app: Pick<App, "db" | "instanceId" | "appSecret">): Promise<(path: string, stored: unknown) => boolean> {
  let marks = new Map<string, string>();
  try {
    const rows = (await app.db.control.query("SELECT category, key, value_fp FROM setup_mode_writes WHERE instance_id = $1", [app.instanceId])).rows as
      Array<{ category: string; key: string; value_fp: string }>;
    marks = new Map(rows.map((r) => [`${r.category}.${r.key}`, r.value_fp]));
  } catch (e) { log.warn("setup_mode_writes_read_failed", { error: pgMessage(e).slice(0, 160) }); }
  return (path, stored) => marks.has(path) && marks.get(path) === fp(app, stored);
}

// ---------------------------------------------------------------- routes of the admin API

const closerOf = (a: AdminCaller): SetupModeCloser =>
  a.authMethod === "system_key" ? "system_key" : a.personId ? "person" : "local_admin";

async function hasKeys(app: App, personId: string | null): Promise<boolean> {
  if (!personId) return false;
  const r = await adminDb(app).query("SELECT 1 FROM admin_webauthn_credentials WHERE person_id = $1 AND instance_id = $2 AND disabled_at IS NULL LIMIT 1", [personId, app.instanceId]);
  return (r.rowCount ?? 0) > 0;
}

export function setupModeRoutes(app: App): Hono {
  const r = new Hono<Env>();
  r.get("/api/v1/admin/setup-mode", async (c) => c.json(await setupModeState(app)));

  // close: a tightening — the system key, an administrator of any sign-in kind. With revoke_system_keys, every system key
  // is revoked in the same transaction (the caller's own one too): a copy of the key left in an agent's files or logs is
  // useless afterwards. The admin API never hands out a system key; a new one is issued on the server (system-key issue)
  r.post("/api/v1/admin/setup-mode/close", async (c: Context<Env>) => {
    const caller = c.get("caller");
    const a = caller?.admin;
    if (!a || a.role !== "memory_admin") return c.json(ROLE_FORBIDDEN, 403);
    const b = await c.req.json().catch(() => ({})) as { revoke_system_keys?: unknown };
    if (b?.revoke_system_keys !== undefined && b.revoke_system_keys !== true && b.revoke_system_keys !== false)
      return c.json({ code: "invalid_argument", message: refusal("revoke") }, 400);
    await noteSetupModeExpiry(app);
    const by = closerOf(a);
    // the log events of the close and of the revocation commit with them (the outbox, inside the transaction); the journal
    // row and the alerts follow after the commit
    if (b?.revoke_system_keys !== true) {
      const out = await tx(app.db.control, async (q) => {
        const closed = await closeSetupMode(app, by, { q, events: false, personId: a.personId });
        return { closed, kept: closed ? await auditInTx(app, q, caller, setupModeCloseEvent(by)) : null };
      });
      if (out.closed) await setupModeClosedEvents(app, by, { caller, who: a.login, kept: out.kept });
      return c.json({ closed: out.closed, ...(await setupModeState(app)) });
    }
    const out = await tx(app.db.control, async (q) => {
      await q.query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [`system-key:${app.instanceId}`]);
      const revoked = (await q.query("UPDATE api_keys SET revoked_at = now() WHERE instance_id = $1 AND principal_type = 'system' AND revoked_at IS NULL RETURNING id", [app.instanceId])).rowCount ?? 0;
      const closed = await closeSetupMode(app, by, { q, events: false, personId: a.personId });
      const revokeEvent: AuditEvent = { event_type: "admin", details: { op: "system_key_revoke", revoked, with: "setup_mode_close" } };
      return { closed, revoked, revokeEvent, keptRevoke: await auditInTx(app, q, caller, revokeEvent),
               kept: closed ? await auditInTx(app, q, caller, setupModeCloseEvent(by, { systemKeysRevoked: revoked })) : null };
    });
    await audit(app, caller, out.keptRevoke ?? out.revokeEvent);
    if (out.closed) await setupModeClosedEvents(app, by, { caller, who: a.login, systemKeysRevoked: out.revoked, kept: out.kept });
    return c.json({ closed: out.closed, system_keys_revoked: out.revoked, ...(await setupModeState(app)) });
  });

  // open again: only a memory administrator in a personal session, with a fresh touch when the person has keys
  r.post("/api/v1/admin/setup-mode/open", async (c: Context<Env>) => {
    const caller = c.get("caller");
    const a = caller?.admin;
    if (!a || a.role !== "memory_admin") return c.json(ROLE_FORBIDDEN, 403);
    if (!isHumanSession(a)) return c.json(HUMAN_SESSION_REQUIRED, 403);
    if (await hasKeys(app, a.personId) && !freshUv(app, a.uvAt)) return c.json(STEPUP_REQUIRED, 403);
    const b = await c.req.json().catch(() => ({})) as { hours?: unknown };
    const hours = b?.hours === undefined ? SETUP_MODE_REOPEN_DEFAULT_HOURS : b.hours;
    if (typeof hours !== "number" || !Number.isInteger(hours) || hours < 1 || hours > SETUP_MODE_MAX_HOURS)
      return c.json({ code: "invalid_argument", message: hoursRefusal() }, 400);
    await noteSetupModeExpiry(app);
    // an open window is not extended through an administrator or a sign-in that automation made in it
    const made = await automationMadeThisWindow(app, a.personId);
    if (made !== "no") return c.json({ code: "setup_mode_extend_refused", message: made === "unreadable" ? refusal("extendUnread") : refusal("extend") }, 409);
    let until: Date;
    try {
      until = new Date((await adminDb(app).query("SELECT setup_mode_open_person($1, $2, $3, $4) AS until", [app.instanceId, a.personId, a.sessionId, hours])).rows[0]!.until as string);
    } catch (e) {
      if (pgMessage(e).startsWith("setup_mode_advanced")) return c.json({ code: "setup_mode_advanced", message: refusal("advanced") }, 409);
      if (pgMessage(e).startsWith("setup_mode_hours")) return c.json({ code: "invalid_argument", message: hoursRefusal() }, 400);
      if (pgCode(e) === "42501") return c.json({ ...HUMAN_SESSION_REQUIRED, message: refusal("session") }, 403);
      throw e;
    }
    await audit(app, caller, { event_type: "admin", details: { op: "setup_mode_open", by: "person", until: until.toISOString(), hours } });
    await raiseAlert({ control: app.db.control, audit: app.db.audit }, { instanceId: app.instanceId, level: "high", code: "setup_mode_opened",
      summary: trInstance(ALERT.setupModeOpened, { login: a.login, hours }).slice(0, 300),
      details: { admin_login: a.login, admin_person: a.personId, until: until.toISOString(), hours } });
    await mailAdminsOpened(app, a.login, until);
    return c.json(await setupModeState(app), 201);
  });
  return r as unknown as Hono;
}
