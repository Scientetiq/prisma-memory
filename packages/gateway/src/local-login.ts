import type { Context, Hono } from "hono";
import type pg from "pg";
import { log, newId, notFound, tx } from "@memory/shared";
import { TOTP_CODE_INPUT_MAX } from "@memory/shared/factor";
import { audit } from "./audit.ts";
import { personCols, workplaceClientAddress } from "./auth.ts";
import type { App, PersonRow } from "./context.ts";
import { ADDRESS_IN_FLIGHT_MAX, FailureWindow, IN_FLIGHT_RETRY_SEC, signInRefusals } from "./failure-window.ts";
import { healthState } from "./health.ts";
import { sessionCallerOf, sockAddr } from "./ldap-login.ts";
import { findForSignIn, LocalAccountsBusy, PASSWORD_MAX, verifyLocalPassword } from "./local-accounts.ts";
import { localLoginLimited, localLoginMessage } from "./local-login.messages.ts";
import { loginPolicyLock } from "./login-policy.ts";
import type { SessionFactor } from "./session.ts";
import { checkFactorRow, otpForm, WORKPLACE_FACTOR_TABLE, type OtpForm } from "./totp-factor.ts";
import { createSession } from "./user-sessions.ts";
import { fromWorkplace } from "./workplace.ts";
import { confirmPending, dropGrants, factorState, findGrant, grantShapeOk, holdGrant, issueGrant, lockWorkplaceFactor, spendGrant, startPending,
         workplaceBinding, workplaceFactorRequired } from "./workplace-factor.ts";

export const LOCAL_LOGIN_PATH = "/api/v1/auth/local";
export const LOCAL_FACTOR_START_PATH = "/api/v1/auth/local/factor/start";
export const LOCAL_FACTOR_CONFIRM_PATH = "/api/v1/auth/local/factor/confirm";
/** The body limit of every route under SIGN_IN_PREFIX: sign-in, its set-up steps, setting a password by link, OIDC, sign-out. */
export const SIGN_IN_BODY_MAX = 64 * 1024;
export const SIGN_IN_PREFIX = "/api/v1/auth/";
export const LOCAL_ADDRESS_IN_FLIGHT = 4, LOCAL_LOGIN_NAME_MAX = 10, LOCAL_LOGIN_ADDRESS_MAX = 20;   // in flight; failures per name, per address
export const localLoginFailures = new FailureWindow(15 * 60_000);
/** Failed setup steps (a dead ticket or handle, a wrong first code) per address in the window. */
export const LOCAL_SETUP_ADDRESS_MAX = 20;

const LOGIN_MAX = 200;

export async function localAccountsUsable(app: App): Promise<boolean> {
  try {
    const { rows } = await app.db.control.query<{ usable: boolean }>(
      `SELECT EXISTS (SELECT 1 FROM local_credentials WHERE instance_id = $1 AND disabled_at IS NULL) AS usable`,
      [app.instanceId],
    );
    return rows[0]?.usable === true;
  } catch {
    return false;
  }
}

function withinLimit(value: string, limit: number): boolean {
  return value.length > 0 && value.length <= 2 * limit && [...value].length <= limit;
}

/**
 * What the sign-in of a person with the right password leads to: a session as before (plain), a code of the active factor
 * (factor), or a setup ticket because the setting or an administrator's reset asks for a factor and none is active (setup).
 */
type Plan = "plain" | "factor" | "setup";

async function planOf(q: Pick<pg.PoolClient, "query">, app: App, personId: string, required: boolean, lock: boolean): Promise<Plan> {
  const st = await factorState(q, app, personId, { lock });
  return st.status === "active" ? "factor" : required || st.requiredByReset ? "setup" : "plain";
}

class AuditDown extends Error {}

/** The answers of a sign-in turned away by the second factor: the codes and fields of the panel's sign-in. */
function factorRefusal(c: Context, why: "otp_required" | "bad_code" | "locked", retryAfter?: number): Response {
  if (why === "otp_required") return c.json({ code: "unauthorized", reason: "otp_required", message: localLoginMessage("otp_required") }, 401);
  if (why === "bad_code") return c.json({ code: "unauthorized", reason: "bad_code", message: localLoginMessage("bad_code"), server_time: new Date().toISOString() }, 401);
  const wait = Math.max(1, retryAfter ?? 900);
  c.header("Retry-After", String(wait));
  return c.json({ code: "rate_limited", reason: "factor_locked", message: localLoginMessage("factor_locked"), retry_after: wait }, 429);
}

export function registerLocalLogin(r: Hono<any>, app: App, remoteOf: (c: Context) => string | null,
                                   seam?: { beforeIssue?: (personId: string) => Promise<void>; now?: () => number }): void {
  r.post("/api/v1/auth/local", async (c) => {
    const sock = sockAddr(remoteOf(c));
    if (!(await fromWorkplace(app, sock))) return c.json({ code: "forbidden", message: localLoginMessage("workplace_only") }, 403);
    if ((await healthState(app)).status === "fail_closed") return c.json({ code: "internal", message: localLoginMessage("internal") }, 503);
    if (!(await localAccountsUsable(app))) throw notFound();

    const ip = await workplaceClientAddress(app, (header) => c.req.header(header), sock);
    const body = await c.req.json().catch(() => null);
    const name = typeof body?.login === "string" ? body.login.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    if (!withinLimit(name, LOGIN_MAX) || !withinLimit(password, PASSWORD_MAX)) {
      return c.json({ code: "invalid_argument", message: localLoginMessage("bad_request") }, 400);
    }
    // the shape of `otp` is judged only after the right password: a wrong password gets the one answer whatever `otp` is,
    // and with the right one a malformed code (not a string, too long, neither six digits nor a recovery code) is a wrong code
    const form: OtpForm = otpForm(body?.otp);

    const loginKey = `ll:${name}`;
    const addressKey = `la:${ip ?? "?"}`;
    const queueKey = `lq:${ip ?? "?"}`;
    const details = { reason: "local_login", login: name };
    const limit = async (wait: number, reason?: "in_flight" | "busy") => {
      const extra = reason ? { reason } : {};
      // an overflow row stands for many addresses and names: it carries neither (ip null, as for an unknown address)
      for (const x of signInRefusals.take("local_login", ip, reason ?? "count")) await audit(app, null, { event_type: "rate_limited",
        details: { ...(x.overflow ? { reason: details.reason } : details), ...(reason ? { [reason]: true } : {}), ...x }, ip: x.overflow ? null : ip });
      c.header("Retry-After", String(wait));
      return c.json({
        code: "rate_limited", message: reason ? localLoginMessage(reason) : localLoginLimited(Math.ceil(wait / 60)), retry_after: wait, ...extra,
      }, 429);
    };
    // the reservation stands until the code step is over; the count of the name is cleared only by a session.
    // The limits count recorded failures: sign-ins already in progress when the twentieth failure of the address is
    // recorded may still add theirs (at most four at a time, lq:), and the next request is refused with a wait.
    const reservation = localLoginFailures.reserve([
      [loginKey, LOCAL_LOGIN_NAME_MAX], [addressKey, LOCAL_LOGIN_ADDRESS_MAX, ADDRESS_IN_FLIGHT_MAX], [queueKey, LOCAL_ADDRESS_IN_FLIGHT],
    ]);
    if ("wait" in reservation) return limit(reservation.wait, reservation.inFlight ? "in_flight" : undefined);

    const failed = (result: string, extra: Record<string, unknown> = {}) =>
      audit(app, null, { event_type: "auth_failure", details: { ...details, result, ...extra }, ip });
    const reject = async (status: 401 | 503, code: string, message: string, result: string, extra: Record<string, unknown> = {}) => {
      await failed(result, extra);
      return c.json({ code, message }, status);
    };
    let stage = "lookup";
    let sessionId: string | undefined;
    try {
      const account = await findForSignIn(app.db.control, app.instanceId, name);
      stage = "verify";
      const verified = await verifyLocalPassword(password, account?.record ?? null);
      if (!account || account.disabled || !account.active || account.record === null || !verified) {
        const result = !account ? "unknown_login"
          : account.disabled ? "disabled"
          : !account.active ? "person_inactive"
          : account.record === null ? "no_password" : "wrong_password";
        localLoginFailures.record([loginKey, addressKey]);
        reservation.release();
        return await reject(401, "unauthorized", localLoginMessage("invalid"), result);
      }

      stage = "person";
      const { rows: [person] } = await app.db.control.query<PersonRow>(
        `SELECT ${personCols()} FROM people WHERE id = $1 AND instance_id = $2`,
        [account.personId, app.instanceId],
      );
      if (!person) throw new Error();

      // what the right password leads to, read without locks; the issuing transaction reads it again under the locks
      stage = "factor";
      const plan = await planOf(app.db.control, app, person.id, workplaceFactorRequired(app.settings), false);

      const id = newId();
      const caller = sessionCallerOf(person, id, ip, new Date().toISOString());
      const loginAudit = (factor: SessionFactor | null) => audit(app, caller, {
        event_type: "admin", details: { op: "login", source: "local", session_id: id, ...(factor ? { second_factor: factor } : {}) }, ip }, { strict: true });
      if (plan === "plain") {
        sessionId = id;
        stage = "audit";
        try {
          await loginAudit(null);
        } catch {
          return c.json({ code: "internal", message: localLoginMessage("audit_down") }, 503);
        }
      }

      stage = "issue";
      if (plan !== "setup") await seam?.beforeIssue?.(person.id);
      // one transaction: the login policy held in shared mode (a save of access.local_totp_required waits for it, and
      // it for the save), the credential and the person held with the password record verified, the factor locked
      const out = await tx(app.db.control, async (q) => {
        await q.query("SELECT pg_advisory_xact_lock_shared(hashtextextended($1,0))", [loginPolicyLock(app)]);
        const settings = app.settings.withDatabase(q);
        await settings.load(true);
        const { rows: [current] } = await q.query<PersonRow>(
          `SELECT ${personCols("p")}
           FROM people p
           JOIN local_credentials c ON c.person_id = p.id AND c.instance_id = p.instance_id
           WHERE p.id = $1 AND p.instance_id = $2 AND p.active
             AND c.disabled_at IS NULL AND c.password_hash = $3
           FOR SHARE OF c, p`,
          [person.id, app.instanceId, account.record],
        );
        if (!current) return { kind: "changed" as const };
        await lockWorkplaceFactor(q, app, person.id);
        if ((await planOf(q, app, person.id, workplaceFactorRequired(settings), true)) !== plan) return { kind: "changed" as const };
        if (plan === "setup") return { kind: "setup" as const, ticket: await issueGrant(q, app, person.id, "setup_ticket", account.record!) };
        let factor: SessionFactor | null = null;
        if (plan === "factor") {
          const checked = await checkFactorRow(app, q, WORKPLACE_FACTOR_TABLE, workplaceBinding(person.id), form, seam?.now?.() ?? Date.now(), {
            // the strict record of the sign-in goes before the code is spent: no record — nothing spent, no session
            beforeSpend: async (f) => { sessionId = id; try { await loginAudit(f); } catch { throw new AuditDown(); } },
          });
          if (!checked) return { kind: "changed" as const };
          if (!checked.ok) return { kind: "refused" as const, why: checked.why, retryAfter: checked.retryAfter };
          factor = checked.factor;
        }
        const session = await createSession(app, person.id, "local", {
          id, ip, userAgent: c.req.header("x-memory-client-ua") ?? null, q, authTime: "now", secondFactor: factor,
        });
        return { kind: "session" as const, session, login: current.login };
      });

      if (out.kind === "changed") {
        await app.settings.load(true).catch(() => undefined);
        return await reject(503, "login_policy_changed", localLoginMessage("changed"), "changed", sessionId ? { session_id: sessionId } : {});
      }
      if (out.kind === "setup") {
        await failed("setup_required");
        c.header("Cache-Control", "no-store");
        return c.json({ code: "forbidden", reason: "totp_setup_required", message: localLoginMessage("setup_required"),
                        setup_ticket: out.ticket.value, expires_at: out.ticket.expires_at }, 403);
      }
      if (out.kind === "refused") {
        // a wrong code counts against the name and the address as a wrong password does; asking for the code is not a failure
        if (out.why === "bad_code") localLoginFailures.record([loginKey, addressKey]);
        if (out.why !== "otp_required") await failed(out.why === "locked" ? "factor_locked" : "bad_code");
        return factorRefusal(c, out.why, out.retryAfter);
      }
      localLoginFailures.clear([loginKey]);
      const { session } = out;
      c.header("Cache-Control", "no-store");
      return c.json({
        token: session.token, session: { id: session.id, expires_at: session.expires_at, source: session.source },
        person: { id: person.id, login: out.login, created: false },
      }, 201);
    } catch (error) {
      reservation.release();
      if (stage === "verify" && error instanceof LocalAccountsBusy) return limit(IN_FLIGHT_RETRY_SEC, "busy");
      if (error instanceof AuditDown) return c.json({ code: "internal", message: localLoginMessage("audit_down") }, 503);
      const extra = { stage, ...(sessionId ? { session_id: sessionId } : {}) };
      log.error("local_login_internal", { login: name, ...extra });
      return reject(503, "internal", localLoginMessage("internal"), "internal", extra);
    } finally {
      reservation.release();
    }
  });
}

/**
 * The first setup of the factor at sign-in, for a person whom the sign-in answered with a setup ticket: start spends the
 * ticket and shows a new secret once, with a confirmation handle; confirm takes the handle and the first code, makes the
 * factor active and issues the session in the same transaction, with the recovery codes shown once. Without a key, only
 * from the workplace server, limited per address — as the sign-in itself.
 */
export function registerLocalFactorSetup(r: Hono<any>, app: App, remoteOf: (c: Context) => string | null, seam?: { now?: () => number }): void {
  const guard = async (c: Context): Promise<{ ip: string | null } | Response> => {
    const sock = sockAddr(remoteOf(c));
    if (!(await fromWorkplace(app, sock))) return c.json({ code: "forbidden", message: localLoginMessage("workplace_only") }, 403);
    if ((await healthState(app)).status === "fail_closed") return c.json({ code: "internal", message: localLoginMessage("internal") }, 503);
    return { ip: await workplaceClientAddress(app, (header) => c.req.header(header), sock) };
  };
  const reserve = async (c: Context, ip: string | null) => {
    const key = `lf:${ip ?? "?"}`;
    const slot = localLoginFailures.reserve([[key, LOCAL_SETUP_ADDRESS_MAX, ADDRESS_IN_FLIGHT_MAX]]);
    if ("wait" in slot) {
      const xs = signInRefusals.take("local_factor_setup", ip, slot.inFlight ? "in_flight" : "count");
      for (const x of xs) await audit(app, null, { event_type: "rate_limited",
        details: { reason: "local_factor_setup", ...(slot.inFlight ? { in_flight: true } : {}), ...x }, ip: x.overflow ? null : ip });
      c.header("Retry-After", String(slot.wait));
      return { refused: c.json({ code: "rate_limited", message: slot.inFlight ? localLoginMessage("in_flight") : localLoginLimited(Math.ceil(slot.wait / 60)),
                                 retry_after: slot.wait, ...(slot.inFlight ? { reason: "in_flight" } : {}) }, 429) };
    }
    return { key, release: slot.release };
  };
  const refuseSetup = async (c: Context, ip: string | null, key: string, step: "start" | "confirm") => {
    localLoginFailures.record([key]);
    await audit(app, null, { event_type: "auth_failure", details: { reason: "local_factor_setup", step, result: "setup_invalid" }, ip });
    return c.json({ code: "unauthorized", reason: "setup_invalid", message: localLoginMessage("setup_invalid") }, 401);
  };

  r.post("/api/v1/auth/local/factor/start", async (c) => {
    const g = await guard(c);
    if (g instanceof Response) return g;
    const { ip } = g;
    const body = await c.req.json().catch(() => null);
    const ticket: unknown = body?.setup_ticket;
    if (typeof ticket !== "string" || ticket.length === 0 || ticket.length > 200) {
      return c.json({ code: "invalid_argument", message: localLoginMessage("setup_invalid") }, 400);
    }
    const slot = await reserve(c, ip);
    if ("refused" in slot) return slot.refused;
    try {
      if (!grantShapeOk("setup_ticket", ticket)) return await refuseSetup(c, ip, slot.key, "start");
      const out = await tx(app.db.control, async (q) => {
        const grant = await findGrant(q, app, "setup_ticket", ticket);
        if (!grant) return null;
        await lockWorkplaceFactor(q, app, grant.personId);
        // the ticket again, held under the factor lock: a parallel start with the same ticket that went first has spent
        // it, and this one changes nothing
        if (!(await holdGrant(q, app, grant.personId, "setup_ticket", ticket))) return null;
        if ((await factorState(q, app, grant.personId, { lock: true })).status === "active") { await dropGrants(q, app, grant.personId); return null; }
        const shown = await startPending(q, app, grant.personId, grant.login, { flow: "sign_in", record: grant.record });
        if (!shown) return null;
        if (!(await spendGrant(q, app, grant.personId, "setup_ticket", ticket))) throw new Error("ticket spent in parallel");
        const handle = await issueGrant(q, app, grant.personId, "confirm_handle", grant.record, new Date(shown.expires_at));
        return { personId: grant.personId, shown, handle };
      });
      if (!out) return await refuseSetup(c, ip, slot.key, "start");
      await audit(app, null, { event_type: "admin", details: { op: "local_factor_setup_started", person: out.personId, at: "sign_in" }, ip });
      c.header("Cache-Control", "no-store");
      return c.json({ ...out.shown, confirm_handle: out.handle.value }, 200);
    } catch {
      log.error("local_factor_start_internal", {});
      return c.json({ code: "internal", message: localLoginMessage("internal") }, 503);
    } finally {
      slot.release();
    }
  });

  r.post("/api/v1/auth/local/factor/confirm", async (c) => {
    const g = await guard(c);
    if (g instanceof Response) return g;
    const { ip } = g;
    const body = await c.req.json().catch(() => null);
    const handle: unknown = body?.confirm_handle, code: unknown = body?.code;
    if (typeof handle !== "string" || handle.length === 0 || handle.length > 200 || typeof code !== "string" || code.length === 0 || code.length > TOTP_CODE_INPUT_MAX) {
      return c.json({ code: "invalid_argument", message: localLoginMessage("setup_invalid") }, 400);
    }
    const slot = await reserve(c, ip);
    if ("refused" in slot) return slot.refused;
    // the session id is allocated inside the try: whatever fails from here on releases the slot and answers 503
    let logId: string | undefined;
    try {
      const id = newId();
      logId = id;
      if (!grantShapeOk("confirm_handle", handle)) return await refuseSetup(c, ip, slot.key, "confirm");
      const out = await tx(app.db.control, async (q) => {
        await q.query("SELECT pg_advisory_xact_lock_shared(hashtextextended($1,0))", [loginPolicyLock(app)]);
        const grant = await findGrant(q, app, "confirm_handle", handle);
        if (!grant) return { kind: "invalid" as const };
        await lockWorkplaceFactor(q, app, grant.personId);
        // the handle again, held under the factor lock: one replaced meanwhile (a new sign-in, a setup on the own page)
        // neither counts against the pending setup nor removes it
        if (!(await holdGrant(q, app, grant.personId, "confirm_handle", handle))) return { kind: "invalid" as const };
        const { rows: [person] } = await q.query<PersonRow>(`SELECT ${personCols()} FROM people WHERE id = $1 AND instance_id = $2`, [grant.personId, app.instanceId]);
        if (!person) return { kind: "invalid" as const };
        const caller = sessionCallerOf(person, id, ip, new Date().toISOString());
        // only the pending setup this flow began, with the password record the handle is bound to
        const done = await confirmPending(q, app, person.id, code, { flow: "sign_in", record: grant.record }, {
          nowMs: seam?.now?.() ?? Date.now(),
          // the strict records go before anything is written: the sign-in and the factor set up at it
          beforeWrite: async () => {
            try {
              await audit(app, caller, { event_type: "admin", details: { op: "login", source: "local", session_id: id, second_factor: "totp" }, ip }, { strict: true });
              await audit(app, caller, { event_type: "admin", details: { op: "local_factor_enrolled", person: person.id, at: "sign_in", session_id: id }, ip }, { strict: true });
            } catch { throw new AuditDown(); }
          },
        });
        if ("error" in done) {
          if (done.error === "code_expired") { await dropGrants(q, app, person.id); return { kind: "invalid" as const }; }
          return { kind: "bad_code" as const, ended: done.ended === true, person: person.id };
        }
        if (!(await spendGrant(q, app, person.id, "confirm_handle", handle))) throw new Error("handle spent in parallel");
        const session = await createSession(app, person.id, "local", {
          id, ip, userAgent: c.req.header("x-memory-client-ua") ?? null, q, authTime: "now", secondFactor: "totp",
        });
        return { kind: "session" as const, session, person, codes: done.recovery_codes };
      });
      if (out.kind === "invalid") return await refuseSetup(c, ip, slot.key, "confirm");
      if (out.kind === "bad_code") {
        // a wrong first code on a live handle counts on the pending setup only (the fifth ends it), not against the
        // address: one person's typing does not close the setup to the others behind the same address
        await audit(app, null, { event_type: "auth_failure", details: { reason: "local_factor_setup", step: "confirm", person: out.person,
                                                                          result: out.ended ? "setup_ended" : "bad_code" }, ip });
        return out.ended
          ? c.json({ code: "unauthorized", reason: "setup_ended", message: localLoginMessage("setup_ended") }, 401)
          : c.json({ code: "unauthorized", reason: "bad_code", message: localLoginMessage("bad_code"), server_time: new Date().toISOString() }, 401);
      }
      const { session, person, codes } = out;
      c.header("Cache-Control", "no-store");
      return c.json({
        token: session.token, session: { id: session.id, expires_at: session.expires_at, source: session.source },
        person: { id: person.id, login: person.login, created: false }, recovery_codes: codes,
      }, 201);
    } catch (error) {
      if (error instanceof AuditDown) return c.json({ code: "internal", message: localLoginMessage("audit_down") }, 503);
      log.error("local_factor_confirm_internal", logId ? { session_id: logId } : {});
      return c.json({ code: "internal", message: localLoginMessage("internal") }, 503);
    } finally {
      slot.release();
    }
  });
}
