// Password step without a directory (anchors password_source "agents"); it follows its own order of checks below. The
// password is the person's password for agents (packages/shared/src/agent-password.ts), never a directory or workplace
// password; nothing here reaches a directory. password.ts runs step 1 (the person by link or login) and hands over:
//   2. NO verified active directory identity (people.ts accountKey), else the uniform refusal source_conflict; the key
//      for locks and budgets is the derived outside key (never the person id);
//   3. decoys: none in this release; 4. outside access on, live; 5. the administrators' rule (v9.ts) — unchanged;
//   6. the code ticket (mfa-steps.ts passwordGate): the mode is always required here (mfaModeNow), so a step without
//      a ticket is refused and noneAllowed never lets one by;
//   7. hygiene: the input is normalised at the comparison; anything that is not 20 symbols of the alphabet is a wrong
//      password and is counted like one (no early answer that would tell a malformed input from a wrong one);
//   8. closed-on-unknown (closed.ts, profile-aware: no lockout, PDC or channel reasons; source_mismatch);
//   9. sign-in pause — retry to all; 10. common limit (edge.global_binds_per_min, one slot per verifier read) — retry to
//      all; 11. account lock under the derived key, then strictly one by one; budget pre-check by the settings alone:
//      run < edge.password_failures_per_window within edge.password_window_min, day < edge.password_failures_per_day
//      (no lockout arithmetic of ad/policy.ts); 12–14 (PDC, directory read, lockout policy): absent;
//  15–16. closed again and the budget settings unchanged since the lock (else retry this request), the code ticket spent;
//  17. one attempt reserved (committed), THEN one call of authcheck_agent_verifier and a constant-time comparison. No row,
//      a wrong password, a refusal by the function: one answer, counted the same. Nothing is read before the ticket and
//      the budgets: a stranger with a company address and an e-mail causes no verifier read;
//  18–20. wrong — counted (reserve kept), the link failure counted (password_bad); right — the series cleared, the day's
//      reserve returned; the account-purpose branch as with a directory;
//  21. the belt: sessions older than rotated_at of the verifier are revoked (edge_revoke_person 'agent_password_changed'),
//      once per rotation — agent_password_set already revoked them in its transaction, this is the net under it;
//  22–23. session, ad_checked_at/ad_ok, the event login, the day-budget mail — as with a directory. The transaction that
//      writes the session (or, for the account purpose, the ok) first takes the person's password lock shared and reads
//      the password in force again (passwordMoved): a renewal committed since the verifier was read makes the answer a
//      wrong password (counted as one, nothing written); a renewal still running waits for this transaction and then
//      ends the session (agent_password_set). The series is settled only after that.
import type pg from "pg";
import { commitOrThrow } from "@memory/shared/db-pool";   // a COMMIT answered with ROLLBACK is an error
import { agentPasswordMatches } from "@memory/shared/agent-password";
import type { MfaLevel } from "@memory/wire/common";
import type { LoginRequestPayload } from "@memory/wire/login-inner";
import { budgetAllows, readBudget, reserveAttempt, settleOk, utcDay } from "../budget/budget.ts";
import { GLOBAL_CAP_RETRY_MS } from "../budget/global.ts";
import { LockTimeout, withAccountLock } from "../budget/lock.ts";
import { livePauseUntil } from "../budget/spray.ts";
import type { Core } from "../core.ts";
import { acctTag } from "../log.ts";
import { notify } from "../notify.ts";
import type { RequestLink } from "../links.ts";
import { accessOn, accountKey, externalAccess, type PersonRow } from "../people.ts";
import { createLoginSession } from "../sessions.ts";
import { adminWithoutWebauthn } from "../v9.ts";
import { FAIL, retryAll, retryOne, type Answer } from "./answer.ts";
import { lockModeShared, noneAllowed, passwordGate, takeTicket, type HeldTicket } from "./mfa-steps.ts";
import { pauseLeftMs, pauseRetry } from "./pause.ts";

const TEN_MIN = 600_000, MINUTE = 60_000;

/** How password.ts lets this branch record its refusal (log line and the reason counted on the link). */
export interface RefusalSink {
  refuse(core: Core, reason: string, f?: Record<string, unknown>): Answer;
  /** the reason of a refusal answered without refuse (a wrong password: no log line beyond its own) */
  mark(reason: string): void;
}

interface Ctx {
  core: Core; personId: string; key: string; acct: string; purpose: "login" | "account"; ipPrefix: string | null;
  mfaLevel: MfaLevel; ticket?: HeldTicket; link: RequestLink; sink: RefusalSink;
}

/** The budget of the agents variant: the settings alone (status file «Directory assumptions»). */
export function agentsBudget(edge: ReturnType<Core["settings"]["edge"]>): { budget: number; windowEffMin: number; dayCap: number } {
  return { budget: edge.password_failures_per_window, windowEffMin: edge.password_window_min, dayCap: edge.password_failures_per_day };
}

const budgetPrint = (b: ReturnType<typeof agentsBudget>): string => `${b.budget}:${b.windowEffMin}:${b.dayCap}`;

async function failEvent(x: Ctx, db?: pg.PoolClient): Promise<void> {
  await x.core.alerts.login({ person_id: x.personId, kind: "password", purpose: x.purpose, verdict: "fail", mfa_level: x.mfaLevel, ip_prefix: x.ipPrefix },
    { every: MINUTE, key: x.key, db });
}

/** Steps 2–23 for a person found by step 1 (active, not demo). */
export async function agentsPasswordRun(core: Core, req: LoginRequestPayload, link: RequestLink, person: PersonRow,
                                        o: { purpose: "login" | "account"; ipPrefix: string | null; sink: RefusalSink }): Promise<Answer> {
  const { sink } = o;
  const edge = core.settings.edge(), other = core.settings.other();
  const now = core.now();

  // 2. No directory identity; the derived outside key
  const key = await accountKey(core, person.id);
  if (!key) return sink.refuse(core, "source_conflict", { person_id: person.id });
  const x: Ctx = { core, personId: person.id, key, acct: acctTag(key), purpose: o.purpose, ipPrefix: o.ipPrefix, mfaLevel: "none", link, sink };

  // 4. Outside access; 5. the administrators' rule
  const access = await externalAccess(core.db, person.id);
  if (!accessOn(access)) return sink.refuse(core, "access_off", { person_id: person.id, acct: x.acct });
  if (await adminWithoutWebauthn(core.db, person.id, other)) {
    await failEvent(x);
    return sink.refuse(core, "admin_no_webauthn", { person_id: person.id, acct: x.acct });
  }

  // 6. The code ticket (the mode is required here)
  const gate = await passwordGate(core, req, person.id);
  if (!gate.go) return gate.answer;
  x.mfaLevel = gate.mfaLevel;
  if (gate.ticket) x.ticket = gate.ticket;

  // 8. Closed on unknown
  const closed = core.staticClosed();
  if (closed) {
    await core.alerts.alert("ad_closed", { reason: closed }, { every: TEN_MIN, key: closed });
    return sink.refuse(core, "closed", { closed, acct: x.acct });
  }

  // 9. Pause; 10. common limit
  const pauseUntil = await livePauseUntil(core.db, core.instanceId, now);
  if (pauseUntil !== null) {
    core.log.info("password_paused", { acct: x.acct, until_ms: pauseLeftMs(pauseUntil, now) });
    return pauseRetry(pauseUntil, now);
  }
  if (!core.globalCap.take(now, edge.global_binds_per_min)) {
    await core.alerts.alert("global_binds_cap", { per_min: edge.global_binds_per_min }, { every: TEN_MIN });
    return retryAll(GLOBAL_CAP_RETRY_MS);
  }

  // 11–23. Under the account lock of the derived key
  try {
    return await withAccountLock(core.db, core.mutex, key, (c) => underLock(x, c, req.secret ?? ""));
  } catch (e) {
    if (e instanceof LockTimeout) {
      core.log.warn("account_lock_timeout", { acct: x.acct });
      return retryOne();
    }
    throw e;
  }
}

async function underLock(x: Ctx, c: pg.PoolClient, typed: string): Promise<Answer> {
  const { core, sink } = x;
  const edge = core.settings.edge();
  const now = core.now();
  const b = agentsBudget(edge);
  const fp = budgetPrint(b);

  // 11. Budget by the settings alone
  const row = await readBudget(c, x.key, "password");
  const v = budgetAllows(row, now, b);
  if (!v.ok) return exhausted(x, c, v.scope);

  // 15–16. Closed again, the same budget settings, the ticket spent
  const closed = core.staticClosed();
  if (closed) return sink.refuse(core, "closed", { closed, acct: x.acct });
  if (budgetPrint(agentsBudget(core.settings.edge())) !== fp) {
    core.log.info("password_settings_changed", { acct: x.acct });
    return retryOne();
  }
  if (x.ticket) {
    const level = await takeTicket(core, c, x.ticket, x.personId);
    if (!level) return FAIL;
    x.mfaLevel = level;
  } else if (await noneAllowed(core, c, x.personId)) {
    return sink.refuse(core, "mfa_mode_changed", { person_id: x.personId, acct: x.acct });
  }

  // 17. Reserve, THEN one verifier read and the comparison
  await reserveAttempt(c, x.key, "password", now, b.windowEffMin);
  const { rows } = await c.query("SELECT verifier, rotated_at, rotated_at::text AS rotated_text FROM authcheck_agent_verifier($1, $2)", [x.personId, core.instanceId]);
  const found = rows[0] as { verifier?: unknown; rotated_at?: unknown; rotated_text?: unknown } | undefined;
  const right = agentPasswordMatches(x.personId, typed, typeof found?.verifier === "string" ? found.verifier : null);
  if (!right) return wrong(x, c);
  const readAt = typeof found?.rotated_text === "string" ? found.rotated_text : null;

  // 18–20. Right
  const at = core.now();
  if (x.purpose === "account") {
    await c.query("BEGIN");
    try {
      if (await passwordMoved(x, c, readAt)) {
        await c.query("ROLLBACK");
        return wrong(x, c);
      }
      const gone = await levelGone(x, c);
      if (gone) await c.query("ROLLBACK"); else await commitOrThrow(c);
      if (gone) return sink.refuse(core, gone, { person_id: x.personId, acct: x.acct });
    } catch (e) {
      await c.query("ROLLBACK").catch(() => undefined);
      throw e;
    }
    await settleOk(c, x.key, "password", at);
    await core.alerts.login({ person_id: x.personId, kind: "password", purpose: "account", verdict: "ok", mfa_level: x.mfaLevel, ip_prefix: x.ipPrefix }, { db: c });
    return { verdict: "ok", person_id: x.personId };
  }

  // 21. The belt: what was issued before the password in force was made is revoked (once per rotation)
  const rotated = found?.rotated_at ? new Date(found.rotated_at as string | Date).getTime() : null;
  if (rotated !== null && Number.isFinite(rotated) && core.pwdRevoked.get(x.personId) !== rotated) {
    await c.query("SELECT edge_revoke_person($1, 'agent_password_changed', $2)", [x.personId, new Date(rotated)]);
    core.pwdRevoked.set(x.personId, rotated);
    if (core.pwdRevoked.size > 100_000) core.pwdRevoked.clear();
  }

  // 22–23. Session, account state confirmed, event
  let session;
  await c.query("BEGIN");
  try {
    if (await passwordMoved(x, c, readAt)) {
      await c.query("ROLLBACK");
      return wrong(x, c);
    }
    const gone = await levelGone(x, c);
    if (gone) {
      await c.query("ROLLBACK");
      return sink.refuse(core, gone, { person_id: x.personId, acct: x.acct });
    }
    const hours = x.mfaLevel === "none" ? edge.login_session_hours_no_mfa : edge.login_session_hours;
    session = await createLoginSession(c, { instanceId: core.instanceId, personId: x.personId, mfaLevel: x.mfaLevel, now: at, hours, random: core.random,
                                            linkId: x.link.id });
    await c.query("UPDATE external_access SET last_external_login_at = $2, ad_checked_at = $2, ad_ok = true, updated_at = $2 WHERE person_id = $1",
      [x.personId, new Date(at)]);
    await commitOrThrow(c);
  } catch (e) {
    await c.query("ROLLBACK").catch(() => undefined);
    throw e;
  }
  await settleOk(c, x.key, "password", at);
  await core.alerts.login({ person_id: x.personId, kind: "password", purpose: "login", verdict: "ok", mfa_level: x.mfaLevel, ip_prefix: x.ipPrefix }, { db: c });
  core.log.info("password_ok", { person_id: x.personId, acct: x.acct, mfa_level: x.mfaLevel });
  return {
    verdict: "ok", person_id: x.personId, mfa_level: x.mfaLevel, next: "consent",
    session: { secret: session.secret, expires_at: new Date(session.expiresAt).toISOString(), mfa_level: x.mfaLevel, auth_time: new Date(session.authTime).toISOString() },
  };
}

/** No row, a wrong or malformed password, a refusal by the function, a password renewed meanwhile: one answer, one count
 *  (the reserve stays). */
async function wrong(x: Ctx, c: pg.PoolClient): Promise<Answer> {
  x.core.log.info("password_bad", { person_id: x.personId, acct: x.acct });
  x.sink.mark("password_bad");
  await failEvent(x, c);
  return FAIL;
}

/** In the caller's open transaction: the person's password lock shared (agent_password_set holds it exclusively for its
 *  whole transaction), then whether the password in force is still the one whose verifier was read (`readAt`: its
 *  rotated_at as the database wrote it). True — renewed (or gone) since: the typed password is not the one in force. */
async function passwordMoved(x: Ctx, c: pg.PoolClient, readAt: string | null): Promise<boolean> {
  await c.query("SELECT pg_advisory_xact_lock_shared(hashtextextended('agent-password:' || $1::uuid::text, 0))", [x.personId]);
  const r = await c.query("SELECT (s.rotated_at IS NOT DISTINCT FROM $3::timestamptz) AS same FROM authcheck_agents_state($1, $2) s",
    [x.personId, x.core.instanceId, readAt]);
  if (r.rows[0]?.same === true && readAt !== null) return false;
  x.core.log.info("password_renewed_meanwhile", { person_id: x.personId, acct: x.acct });
  return true;
}

/** The last level check before the ok answer, as password.ts levelGone (in the caller's open transaction). */
async function levelGone(x: Ctx, c: pg.PoolClient): Promise<"mfa_mode_changed" | "factor_gone" | null> {
  if (x.mfaLevel === "none") {
    await lockModeShared(x.core, c);
    return (await noneAllowed(x.core, c, x.personId)) ? "mfa_mode_changed" : null;
  }
  const r = await c.query("SELECT 1 FROM mfa_factors WHERE person_id = $1 AND activated_at IS NOT NULL AND disabled_at IS NULL FOR SHARE", [x.personId]);
  return (r.rowCount ?? 0) > 0 ? null : "factor_gone";
}

/** Budget spent: fail, no verifier read; alert (once per 10 min per account); the day's mail — once a day. */
async function exhausted(x: Ctx, c: pg.PoolClient, scope: "window" | "day"): Promise<Answer> {
  const { core } = x;
  const now = core.now();
  await core.alerts.alert("budget_exhausted", { person_id: x.personId, kind: "password", scope }, { every: TEN_MIN, key: `${x.key}:${scope}`, db: c });
  if (scope === "day") {
    const day = utcDay(now);
    if (core.budgetNoticeDay.get(x.personId) !== day) {
      core.budgetNoticeDay.set(x.personId, day);
      await notify(c, core.log, x.personId, "budget_exhausted", now, { dedupeKey: `budget_exhausted:${x.personId}:${day}` });
    }
  }
  await failEvent(x, c);
  return x.sink.refuse(core, "budget_exhausted", { person_id: x.personId, acct: x.acct, scope });
}
