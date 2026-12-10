// A person's own second factor of the workplace sign-in by e-mail and password (/api/v1/me/local-factor…). Only the
// person, in a workplace session (not a key, not a preview), and only with a local account: the state; a setup with the
// password; its confirmation with the first code; new recovery codes, a replacement and the switch-off with the password
// and a current code. A confirmed setup or replacement ends every local session of the person and, when the caller signed
// in by e-mail and password, issues a new one that carries the proof — in the same transaction. The switch-off ends every
// local session. The model is the panel's own factor operations (admin-plane/local-totp-routes.ts).
//
// Each write holds, in its transaction: the credential with the very password record the request verified (a password
// changed meanwhile refuses it), and the calling session alive (locked). A setup or replacement begun here belongs to this
// page and to the session that began it, with that password record; the confirmation takes only such a pending state —
// never one begun at sign-in (its ticket and handle), and the sign-in's confirmation never takes one begun here.
import type { Context, Hono } from "hono";
import type pg from "pg";
import { log, tx } from "@memory/shared";
import { TOTP_CODE_INPUT_MAX } from "@memory/shared/factor";
import { audit } from "./audit.ts";
import { AUTH_FAILED_TEXT } from "./auth.ts";
import type { App, Caller } from "./context.ts";
import { FailureWindow } from "./failure-window.ts";
import { LocalAccountsBusy, PASSWORD_MAX, verifyLocalPassword } from "./local-accounts.ts";
import { localLoginLimited, localLoginMessage } from "./local-login.messages.ts";
import { loginPolicyLock } from "./login-policy.ts";
import { checkFactorRow, otpForm, WORKPLACE_FACTOR_TABLE } from "./totp-factor.ts";
import { createSession } from "./user-sessions.ts";
import { isHumanSession } from "./workplace.ts";
import { confirmPending, dropGrants, factorState, lockWorkplaceFactor, removeFactor, renewRecoveryCodes, startPending, startReplacement,
         workplaceBinding, workplaceFactorRequired, type SetupOrigin } from "./workplace-factor.ts";

export const LOCAL_FACTOR_PATH = "/api/v1/me/local-factor";
/** Wrong passwords per person in the window, as the password change. */
export const localFactorFailures = new FailureWindow(15 * 60_000);
const PASSWORD_FAILURES = 5;

class AuditDown extends Error {}

type Account = { record: string; login: string };

/** The person's live local credential (a password set, not disabled), or null. */
async function accountOf(q: Pick<pg.Pool, "query"> | Pick<pg.PoolClient, "query">, app: App, personId: string, lock = false): Promise<Account | null> {
  const r = (await q.query(
    `SELECT c.password_hash, p.login FROM local_credentials c JOIN people p ON p.id = c.person_id AND p.instance_id = c.instance_id
      WHERE c.instance_id = $1 AND c.person_id = $2 AND c.disabled_at IS NULL AND c.password_hash IS NOT NULL AND p.active${lock ? " FOR SHARE OF c, p" : ""}`,
    [app.instanceId, personId])).rows[0] as { password_hash: string; login: string } | undefined;
  return r ? { record: r.password_hash, login: r.login } : null;
}

const fieldOk = (v: unknown, max: number): v is string => typeof v === "string" && v.length > 0 && v.length <= max;

export function registerLocalFactorRoutes(r: Hono<any>, app: App, seam?: { now?: () => number }): void {
  const now = () => seam?.now?.() ?? Date.now();
  const sessionOnly = (c: Context) => c.json({ code: "forbidden", message: localLoginMessage("factor_session_only") }, 403);
  const noAccount = (c: Context) => c.json({ code: "not_found", message: localLoginMessage("factor_no_account") }, 404);
  const badRequest = (c: Context) => c.json({ code: "invalid_argument", message: localLoginMessage("factor_bad_request") }, 400);
  const conflict = (c: Context, key: "factor_already_active" | "factor_not_active" | "factor_required_on" | "factor_nothing_pending", reason: string) =>
    c.json({ code: "conflict", reason, message: localLoginMessage(key) }, 409);
  const internal = (c: Context, op: string, personId: string, error: unknown) => {
    if (error instanceof AuditDown) return c.json({ code: "internal", message: localLoginMessage("audit_down") }, 503);
    log.error("local_factor_internal", { op, person: personId });
    return c.json({ code: "internal", message: localLoginMessage("internal") }, 503);
  };
  const strictAudit = async (caller: Caller, op: string, details: Record<string, unknown> = {}) => {
    try {
      await audit(app, caller, { event_type: "admin", details: { op, person: caller.person!.id, session_id: caller.keyId, ...details } }, { strict: true });
    } catch { throw new AuditDown(); }
  };

  /**
   * The password of the request against the person's record, with the person's own window of wrong passwords. A Response —
   * refused (the answer); else the account it was checked against.
   */
  const passwordStep = async (c: Context, caller: Caller, op: string, password: unknown): Promise<Account | Response> => {
    const person = caller.person!;
    if (!fieldOk(password, PASSWORD_MAX * 2)) return badRequest(c);
    const key = "lfp:" + person.id;
    const slot = localFactorFailures.reserve([[key, PASSWORD_FAILURES]]);
    if ("wait" in slot) {
      await audit(app, caller, { event_type: "rate_limited", details: { reason: "local_factor", op, person: person.id } });
      c.header("Retry-After", String(slot.wait));
      return c.json({ code: "rate_limited", message: slot.inFlight ? localLoginMessage("in_flight") : localLoginLimited(Math.ceil(slot.wait / 60)),
                      retry_after: slot.wait, ...(slot.inFlight ? { reason: "in_flight" } : {}) }, 429);
    }
    try {
      const account = await accountOf(app.db.control, app, person.id);
      if (!account) return noAccount(c);
      if (!(await verifyLocalPassword(password, account.record))) {
        localFactorFailures.record([key]);
        await audit(app, caller, { event_type: "auth_failure", details: { reason: "local_factor", op, result: "wrong_password", person: person.id } });
        return c.json({ code: "current_password_wrong", message: localLoginMessage("factor_wrong_password") }, 400);
      }
      localFactorFailures.clear([key]);
      return account;
    } catch (error) {
      if (error instanceof LocalAccountsBusy) {
        c.header("Retry-After", "5");
        return c.json({ code: "rate_limited", message: localLoginMessage("busy"), retry_after: 5, reason: "busy" }, 429);
      }
      throw error;
    } finally {
      slot.release();
    }
  };

  /** The code of the request against the active factor, inside the transaction; a refusal ends the transaction with its answer committed. */
  const codeStep = async (c: Context, q: pg.PoolClient, caller: Caller, op: string, otp: unknown, onRight: () => Promise<void>): Promise<Response | null> => {
    const person = caller.person!;
    const checked = await checkFactorRow(app, q, WORKPLACE_FACTOR_TABLE, workplaceBinding(person.id), otpForm(otp), now(), { beforeSpend: async () => onRight() });
    if (!checked) return conflict(c, "factor_not_active", "factor_not_active");
    if (checked.ok) return null;
    if (checked.why === "otp_required") return c.json({ code: "unauthorized", reason: "otp_required", message: localLoginMessage("otp_required") }, 401);
    await audit(app, caller, { event_type: "auth_failure", details: { reason: "local_factor", op, result: checked.why === "locked" ? "factor_locked" : "bad_code", person: person.id } });
    if (checked.why === "bad_code") return c.json({ code: "unauthorized", reason: "bad_code", message: localLoginMessage("bad_code"), server_time: new Date().toISOString() }, 401);
    const wait = Math.max(1, checked.retryAfter ?? 900);
    c.header("Retry-After", String(wait));
    return c.json({ code: "rate_limited", reason: "factor_locked", message: localLoginMessage("factor_locked"), retry_after: wait }, 429);
  };

  const begin = (c: Context): Caller | Response => {
    const caller = c.get("caller") as Caller;
    return isHumanSession(caller) ? caller : sessionOnly(c);
  };
  const json = async (c: Context): Promise<Record<string, unknown> | null> => {
    const body = await c.req.json().catch(() => null);
    return body !== null && typeof body === "object" && !Array.isArray(body) ? body as Record<string, unknown> : null;
  };
  const otpOk = (otp: unknown) => fieldOk(otp, TOTP_CODE_INPUT_MAX);

  /** The credential again, locked (FOR SHARE), with the record the request verified: gone, or the password changed meanwhile. */
  const heldAccount = async (q: pg.PoolClient, caller: Caller, verified: string): Promise<Account | "gone" | "password_changed"> => {
    const now = await accountOf(q, app, caller.person!.id, true);
    return !now ? "gone" : now.record !== verified ? "password_changed" : now;
  };
  /** The calling session, alive and locked until the transaction ends (its source), or null — it ended meanwhile. */
  const heldSession = async (q: pg.PoolClient, caller: Caller): Promise<string | null> =>
    ((await q.query(
      `SELECT source FROM user_sessions WHERE id = $1 AND instance_id = $2 AND person_id = $3 AND ended_at IS NULL AND expires_at > now() FOR UPDATE`,
      [caller.keyId, app.instanceId, caller.person!.id])).rows[0]?.source as string | undefined) ?? null;
  const ownOrigin = (caller: Caller, record: string): Extract<SetupOrigin, { flow: "own" }> => ({ flow: "own", record, session: caller.keyId });
  // the password changed after the request verified it: the password given is not the current one (not counted)
  const passwordChanged = (c: Context) => c.json({ code: "current_password_wrong", message: localLoginMessage("factor_wrong_password") }, 400);
  const sessionEnded = (c: Context) => c.json({ code: "unauthorized", message: AUTH_FAILED_TEXT }, 401);

  // The OpenAPI validator reads route literals.
  r.get("/api/v1/me/local-factor" satisfies typeof LOCAL_FACTOR_PATH, async (c) => {
    const caller = begin(c);
    if (caller instanceof Response) return caller;
    const person = caller.person!;
    const account = await accountOf(app.db.control, app, person.id);
    if (!account) return c.json({ available: false, enrolled: false, pending: false, required: false, recovery_left: 0, activated_at: null }, 200);
    const st = await factorState(app.db.control, app, person.id);
    return c.json({
      available: true, enrolled: st.status === "active", pending: st.pendingLive || st.replacementLive,
      required: workplaceFactorRequired(app.settings) || st.requiredByReset, recovery_left: st.recoveryLeft, activated_at: st.activatedAt,
    }, 200);
  });

  r.post("/api/v1/me/local-factor/setup", async (c) => {
    const caller = begin(c);
    if (caller instanceof Response) return caller;
    const person = caller.person!;
    const body = await json(c);
    if (!body) return badRequest(c);
    const account = await passwordStep(c, caller, "setup", body.password);
    if (account instanceof Response) return account;
    try {
      const out = await tx(app.db.control, async (q) => {
        const held = await heldAccount(q, caller, account.record);
        if (typeof held === "string") return held;
        await lockWorkplaceFactor(q, app, person.id);
        if ((await factorState(q, app, person.id, { lock: true })).status === "active") return "active" as const;
        if ((await heldSession(q, caller)) === null) return "session_ended" as const;
        const shown = await startPending(q, app, person.id, account.login, ownOrigin(caller, account.record));
        // a setup begun at sign-in ends with its ticket or handle: the pending setup is this one now
        if (shown) await dropGrants(q, app, person.id);
        return shown;
      });
      if (out === "gone" || out === null) return noAccount(c);
      if (out === "password_changed") return passwordChanged(c);
      if (out === "session_ended") return sessionEnded(c);
      if (out === "active") return conflict(c, "factor_already_active", "factor_active");
      await audit(app, caller, { event_type: "admin", details: { op: "local_factor_setup_started", person: person.id, at: "own", session_id: caller.keyId } });
      c.header("Cache-Control", "no-store");
      return c.json(out, 200);
    } catch (error) { return internal(c, "setup", person.id, error); }
  });

  r.post("/api/v1/me/local-factor/replace", async (c) => {
    const caller = begin(c);
    if (caller instanceof Response) return caller;
    const person = caller.person!;
    const body = await json(c);
    if (!body || !otpOk(body.otp)) return badRequest(c);
    const account = await passwordStep(c, caller, "replace", body.password);
    if (account instanceof Response) return account;
    try {
      const out = await tx(app.db.control, async (q) => {
        const held = await heldAccount(q, caller, account.record);
        if (typeof held === "string") return { held };
        await lockWorkplaceFactor(q, app, person.id);
        if ((await heldSession(q, caller)) === null) return { held: "session_ended" as const };
        const refused = await codeStep(c, q, caller, "replace", body.otp, () => strictAudit(caller, "local_factor_replace_started"));
        if (refused) return { refused };
        return { shown: await startReplacement(q, app, person.id, account.login, ownOrigin(caller, account.record)) };
      });
      if ("held" in out) return out.held === "gone" ? noAccount(c) : out.held === "password_changed" ? passwordChanged(c) : sessionEnded(c);
      if ("refused" in out) return out.refused;
      if (!out.shown) return conflict(c, "factor_not_active", "factor_not_active");
      c.header("Cache-Control", "no-store");
      return c.json(out.shown, 200);
    } catch (error) { return internal(c, "replace", person.id, error); }
  });

  r.post("/api/v1/me/local-factor/confirm", async (c) => {
    const caller = begin(c);
    if (caller instanceof Response) return caller;
    const person = caller.person!;
    const body = await json(c);
    if (!body || !otpOk(body.code)) return badRequest(c);
    try {
      const out = await tx(app.db.control, async (q) => {
        await q.query("SELECT pg_advisory_xact_lock_shared(hashtextextended($1,0))", [loginPolicyLock(app)]);
        const account = await accountOf(q, app, person.id, true);
        if (!account) return { changed: true as const };
        await lockWorkplaceFactor(q, app, person.id);
        // the session that began the setup, alive and held: without it nothing is activated and no codes are shown
        const source = await heldSession(q, caller);
        if (source === null) return { sessionGone: true as const };
        const st = await factorState(q, app, person.id, { lock: true });
        const replacement = st.status === "active";
        if (replacement ? !st.replacementLive : !st.pendingLive) return { nothing: true as const };
        // only a setup begun on this page, by this session, with the current password record (one begun at sign-in, or
        // before a password change, is not this one: nothing pending, nothing counted)
        const done = await confirmPending(q, app, person.id, body.code, ownOrigin(caller, account.record), {
          nowMs: now(), replacement,
          beforeWrite: () => strictAudit(caller, replacement ? "local_factor_replaced" : "local_factor_enrolled", { at: "own" }),
        });
        if ("error" in done) return { error: done.error, ended: done.ended === true };
        // every local session of the person ends; the caller's own, if it was one, is replaced by a session with the proof
        const ended = (await q.query(
          `UPDATE user_sessions SET ended_at = now(), ended_reason = 'end_all'
            WHERE person_id = $1 AND instance_id = $2 AND source = 'local' AND ended_at IS NULL`, [person.id, app.instanceId])).rowCount ?? 0;
        const session = source === "local"
          ? await createSession(app, person.id, "local", { ip: caller.ip, userAgent: c.req.header("x-memory-client-ua") ?? null, q, authTime: "now", secondFactor: "totp" })
          : null;
        return { codes: done.recovery_codes, ended, session };
      });
      if ("changed" in out) return noAccount(c);
      if ("sessionGone" in out) return sessionEnded(c);
      if ("nothing" in out) return conflict(c, "factor_nothing_pending", "nothing_pending");
      if ("error" in out) {
        if (out.error === "code_expired") return conflict(c, "factor_nothing_pending", "nothing_pending");
        await audit(app, caller, { event_type: "auth_failure", details: { reason: "local_factor", op: "confirm", result: out.ended ? "setup_ended" : "bad_code", person: person.id } });
        return out.ended
          ? c.json({ code: "unauthorized", reason: "setup_ended", message: localLoginMessage("factor_nothing_pending") }, 401)
          : c.json({ code: "unauthorized", reason: "bad_code", message: localLoginMessage("bad_code"), server_time: new Date().toISOString() }, 401);
      }
      c.header("Cache-Control", "no-store");
      return c.json({
        recovery_codes: out.codes, ended_sessions: out.ended,
        ...(out.session ? { token: out.session.token, session: { id: out.session.id, expires_at: out.session.expires_at, source: out.session.source } } : {}),
      }, 200);
    } catch (error) { return internal(c, "confirm", person.id, error); }
  });

  r.post("/api/v1/me/local-factor/recovery-codes", async (c) => {
    const caller = begin(c);
    if (caller instanceof Response) return caller;
    const person = caller.person!;
    const body = await json(c);
    if (!body || !otpOk(body.otp)) return badRequest(c);
    const account = await passwordStep(c, caller, "recovery_codes", body.password);
    if (account instanceof Response) return account;
    try {
      const out = await tx(app.db.control, async (q) => {
        const held = await heldAccount(q, caller, account.record);
        if (typeof held === "string") return { held };
        await lockWorkplaceFactor(q, app, person.id);
        if ((await heldSession(q, caller)) === null) return { held: "session_ended" as const };
        const refused = await codeStep(c, q, caller, "recovery_codes", body.otp, () => strictAudit(caller, "local_factor_recovery_renewed"));
        if (refused) return { refused };
        return { codes: await renewRecoveryCodes(q, app, person.id) };
      });
      if ("held" in out) return out.held === "gone" ? noAccount(c) : out.held === "password_changed" ? passwordChanged(c) : sessionEnded(c);
      if ("refused" in out) return out.refused;
      if (!out.codes) return conflict(c, "factor_not_active", "factor_not_active");
      c.header("Cache-Control", "no-store");
      return c.json({ recovery_codes: out.codes }, 200);
    } catch (error) { return internal(c, "recovery_codes", person.id, error); }
  });

  r.post("/api/v1/me/local-factor/disable", async (c) => {
    const caller = begin(c);
    if (caller instanceof Response) return caller;
    const person = caller.person!;
    const body = await json(c);
    if (!body || !otpOk(body.otp)) return badRequest(c);
    if (workplaceFactorRequired(app.settings)) return conflict(c, "factor_required_on", "factor_required");
    const account = await passwordStep(c, caller, "disable", body.password);
    if (account instanceof Response) return account;
    try {
      const out = await tx(app.db.control, async (q) => {
        // the setting is read again under the login policy lock: a save that turns it on waits for this, or this for it
        await q.query("SELECT pg_advisory_xact_lock_shared(hashtextextended($1,0))", [loginPolicyLock(app)]);
        const settings = app.settings.withDatabase(q);
        await settings.load(true);
        if (workplaceFactorRequired(settings)) return { required: true as const };
        const held = await heldAccount(q, caller, account.record);
        if (typeof held === "string") return { held };
        await lockWorkplaceFactor(q, app, person.id);
        if ((await heldSession(q, caller)) === null) return { held: "session_ended" as const };
        const refused = await codeStep(c, q, caller, "disable", body.otp, () => strictAudit(caller, "local_factor_disabled"));
        if (refused) return { refused };
        await removeFactor(q, app, person.id);
        const ended = (await q.query(
          `UPDATE user_sessions SET ended_at = now(), ended_reason = 'end_all'
            WHERE person_id = $1 AND instance_id = $2 AND source = 'local' AND ended_at IS NULL`, [person.id, app.instanceId])).rowCount ?? 0;
        return { ended };
      });
      if ("required" in out) return conflict(c, "factor_required_on", "factor_required");
      if ("held" in out) return out.held === "gone" ? noAccount(c) : out.held === "password_changed" ? passwordChanged(c) : sessionEnded(c);
      if ("refused" in out) return out.refused;
      return c.json({ ok: true, ended_sessions: out.ended }, 200);
    } catch (error) { return internal(c, "disable", person.id, error); }
  });
}
