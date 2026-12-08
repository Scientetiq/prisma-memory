// Password step — everything decided without the directory comes before it; a password goes to AD at most once
// per request, only with a budget reserve. The sign-in link is checked before (dispatch.ts, links.ts); the session is
// bound to it, and a refusal the caller's input caused is counted on it (links.ts linkFailure). The order:
//   1. personal link: the link's person; team link: login → card; then (active, not demo) → confirmed AD link → GUID;
//      none — fail;
//   2. decoy (edge.decoy_guids) — fail and high alert; outside access on, live; the v9.ts rule;
//   3. second factor (mfa-steps.ts passwordGate): request step vs the mode inside — a code-step ticket
//      (password_ticket: found, not spent yet), not-set-up at optional with no factor, or one screen at off; else
//      answer at once;
//   4. hygiene: an empty password or over 256 chars — fail;
//   5. closed-on-unknown (closed.ts) — fail and alert ad_closed (at most once per 10 min);
//   7. sign-in pause — retry to all until it ends;
//   6. common limit of directory calls — retry to all in 10 s (pause is checked before the limit: requests in a pause
//      take no minute slots);
//   8. account lock (budget/lock.ts) — then strictly one by one;
//   9. budget: series ≥ B or day ≥ limit — fail (budget_exhausted; mail — once a day);
//  10. directory on PDC: edge.ad_pdc is one of ldap.servers (passwords go only there, else fail and
//      ad_closed pdc_untrusted before any directory call); it holds the PDC emulator role (else its badPwdCount
//      is low) — role on another: fail and ad_closed pdc_not_emulator; role not visible — fail too, ad_closed
//      pdc_role_unknown (closed-on-unknown), before reading the account, the reserve and bind. State
//      (readAccountState): no record, disabled, expired, locked, not in access groups, in deny groups,
//      adminCount — fail; membership unknown (group not found, ambiguous, members not visible) — fail and ad_closed
//      groups_unreadable; must-change-password (pwdLastSet = 0) — revoke the issued, fail, no bind; counter, PSO or
//      lockout sign unreadable — fail and counter_unreadable; threshold ≤ 3 — fail; small AD lockout margin — fail and
//      ad_counter; PDC down — retry to all;
//  11. closed again (settings may change while the request waits for the lock); directory settings as at the PDC choice
//      (snapshot directoryFingerprint; reread mid-step — retry to this request without reserve and bind,
//      no password goes to the old address); without a ticket — the mode again (mfa-steps.ts
//      noneAllowed on the lock connection; now required, or the person got a factor at optional — fail mfa_mode_changed
//      no reserve or bind); the code-step ticket goes (mfa-steps.ts
//      takeTicket: spent by a parallel request or expired — fail, no bind; earlier refusals and retries spend no ticket),
//      reserve (committed before bind), bind on the same PDC: ok clears the series; bad (any subcode) counts, subcode
//      only in the service log; unknown (break, timeout, referral) — counted, no repeat, retry this request;
//  12. success: the last check is in the answer's transaction: without a factor — under the shared mode switch lock
//      (mfa-steps.ts lockModeShared) mode again; with a factor — an active factor exists (FOR SHARE: a support
//      reset cannot slip by); not allowed — fail mfa_mode_changed (or factor_gone), no session; purpose account —
//      only person_id; else a sign-in session, AD check of outside access, event login;
//  13. failure: event login (verdict fail) at most once a minute per account.
// Without a directory (anchors password_source "agents") steps 2–13 are those of password-agents.ts: the
// dispatch is right after step 1, the person found the same way.
// Budget checked twice: before the directory, by the settings threshold (no needless PDC reads); after, by the actual
// policy (PSO, domain). Step 10 refusals spend no budget: the reserve is set only before bind (departing from the order
// reserve-before-AD, see README.md; no password ever goes to the directory without a reserve).
import { AsyncLocalStorage } from "node:async_hooks";
import { commitOrThrow } from "@memory/shared/db-pool";   // a COMMIT answered with ROLLBACK is an error
import type pg from "pg";
import { noticeNetwork } from "@memory/shared/external-notices";
import { LdapFailure } from "@memory/shared/ldap";
import type { MfaLevel } from "@memory/wire/common";
import { isNormalizedLogin, type LoginRequestPayload } from "@memory/wire/login-inner";
import { directoryFingerprint, PdcUntrusted, pdcTrusted } from "../ad/directory.ts";
import { budgetShape, counterAllows, effectiveBadPwd, effectivePolicy } from "../ad/policy.ts";
import { budgetAllows, readBudget, reserveAttempt, settleOk, utcDay } from "../budget/budget.ts";
import { GLOBAL_CAP_RETRY_MS } from "../budget/global.ts";
import { LockTimeout, withAccountLock } from "../budget/lock.ts";
import { livePauseUntil } from "../budget/spray.ts";
import type { Core } from "../core.ts";
import { acctTag } from "../log.ts";
import { notify } from "../notify.ts";
import { linkFailure, linkUsed, type RequestLink } from "../links.ts";
import { accessOn, adGuidOf, externalAccess, isAgents, personById, personByLogin, type AccessRow } from "../people.ts";
import { revokeOnPasswordChange } from "../pwd-change.ts";
import { createLoginSession } from "../sessions.ts";
import { adminWithoutWebauthn } from "../v9.ts";
import { FAIL, RETRY_DIRECTORY_MS, retryAll, retryOne, type Answer } from "./answer.ts";
import { decoyCheck } from "./decoy.ts";
import { lockModeShared, noneAllowed, passwordGate, takeTicket, type HeldTicket } from "./mfa-steps.ts";
import { pauseLeftMs, pauseRetry } from "./pause.ts";
import { agentsPasswordRun, type RefusalSink } from "./password-agents.ts";

/** Passwords longer than this (chars) never reach the directory: AD has none so long; bind is costly. */
export const PASSWORD_MAX_CHARS = 256;
const TEN_MIN = 600_000, HOUR = 3_600_000, MINUTE = 60_000;

interface Ctx {
  core: Core; personId: string; guid: string; acct: string; purpose: "login" | "account"; ipPrefix: string | null;
  /** session factor level (step 3): none — no factor, else the code-step ticket's level */
  mfaLevel: MfaLevel;
  /** code-step ticket (step 3): spent before bind (step 11) */
  ticket?: HeldTicket;
  /** the sign-in link of the request (dispatch.ts) */
  link: RequestLink;
}

/** The refusal reason of the running step, for counting on the link (links.ts). */
const lastRefusal = new AsyncLocalStorage<{ reason: string | null }>();

function refuse(core: Core, reason: string, f: Record<string, unknown> = {}): Answer {
  core.log.info("password_refused", { reason, ...f });
  const t = lastRefusal.getStore();
  if (t) t.reason = reason;
  return FAIL;
}

/** The agents branch records its refusals here: the same log line and the same reason counted on the link. */
const AGENTS_SINK: RefusalSink = {
  refuse,
  mark(reason: string): void { const t = lastRefusal.getStore(); if (t) t.reason = reason; },
};

/** Event login with a refusal — at most once a minute per account. */
async function failEvent(x: Ctx, db?: pg.PoolClient): Promise<void> {
  await x.core.alerts.login({ person_id: x.personId, kind: "password", purpose: x.purpose, verdict: "fail", mfa_level: x.mfaLevel, ip_prefix: x.ipPrefix },
    { every: MINUTE, key: x.guid, db });
}

export async function passwordStep(core: Core, req: LoginRequestPayload, link: RequestLink): Promise<Answer> {
  const trace = { reason: null as string | null };
  const answer = await lastRefusal.run(trace, () => passwordRun(core, req, link));
  if (answer.verdict === "fail" && trace.reason) await linkFailure(core, link, trace.reason);
  if (answer.verdict === "ok") await linkUsed(core, link, req.client_id);
  return answer;
}

async function passwordRun(core: Core, req: LoginRequestPayload, link: RequestLink): Promise<Answer> {
  const edge = core.settings.edge(), other = core.settings.other();
  const purpose = req.purpose === "account" ? "account" : "login";
  const ipPrefix = noticeNetwork(req.ip) || null;
  const now = core.now();

  // 1. Card and AD account: a personal link fixes the person, a team link takes the login
  let person;
  if (link.kind === "personal") {
    if (req.login !== undefined) return refuse(core, "login_form");
    person = link.personId ? await personById(core.db, core.instanceId, link.personId) : null;
  } else {
    const login = req.login ?? "";
    if (!isNormalizedLogin(login)) return refuse(core, "login_form");
    person = await personByLogin(core.db, core.instanceId, login);
  }
  if (!person || !person.active || person.demo) return refuse(core, "no_person");
  if (isAgents(core)) return agentsPasswordRun(core, req, link, person, { purpose, ipPrefix, sink: AGENTS_SINK });
  const guid = await adGuidOf(core.db, person.id);
  if (!guid) return refuse(core, "no_ad_link", { person_id: person.id });
  const x: Ctx = { core, personId: person.id, guid, acct: acctTag(guid), purpose, ipPrefix, mfaLevel: "none", link };

  // 2. Decoy, outside access, v9
  { const decoy = await decoyCheck(core, "password", guid, ipPrefix);                              // decoy (decoy.ts)
    if (decoy) { const t = lastRefusal.getStore(); if (t) t.reason = "decoy"; return decoy; } }
  const access = await externalAccess(core.db, person.id);
  if (!accessOn(access)) return refuse(core, "access_off", { person_id: person.id, acct: x.acct });
  if (await adminWithoutWebauthn(core.db, person.id, other)) {
    await failEvent(x);
    return refuse(core, "admin_no_webauthn", { person_id: person.id, acct: x.acct });
  }

  // 3. Second factor: a code-step ticket or a step without code, if the mode allows it
  const gate = await passwordGate(core, req, person.id);
  if (!gate.go) return gate.answer;
  x.mfaLevel = gate.mfaLevel;
  if (gate.ticket) x.ticket = gate.ticket;

  // 4. Hygiene
  const password = req.secret ?? "";
  if (password.length === 0 || [...password].length > PASSWORD_MAX_CHARS) {
    await failEvent(x);
    return refuse(core, "password_hygiene", { person_id: person.id, acct: x.acct });
  }

  // 5. Closed on unknown
  const closed = core.staticClosed();
  if (closed) {
    await core.alerts.alert("ad_closed", { reason: closed }, { every: TEN_MIN, key: closed });
    return refuse(core, "closed", { closed, acct: x.acct });
  }

  // 7. Pause; 6. common limit
  const pauseUntil = await livePauseUntil(core.db, core.instanceId, now);
  if (pauseUntil !== null) {
    core.log.info("password_paused", { acct: x.acct, until_ms: pauseLeftMs(pauseUntil, now) });
    return pauseRetry(pauseUntil, now);
  }
  if (!core.globalCap.take(now, edge.global_binds_per_min)) {
    await core.alerts.alert("global_binds_cap", { per_min: edge.global_binds_per_min }, { every: TEN_MIN });
    return retryAll(GLOBAL_CAP_RETRY_MS);
  }

  // 8–13. Under the account lock
  try {
    return await withAccountLock(core.db, core.mutex, guid, (c) => underLock(x, c, password, access!));
  } catch (e) {
    if (e instanceof LockTimeout) {
      core.log.warn("account_lock_timeout", { acct: x.acct });
      return retryOne();
    }
    throw e;
  }
}

async function underLock(x: Ctx, c: pg.PoolClient, password: string, access: AccessRow): Promise<Answer> {
  const { core } = x;
  const edge = core.settings.edge();
  const ldap = core.settings.ldap();
  const fp = directoryFingerprint(ldap, edge);                               // snapshot: PDC and bind by the same settings
  const now = core.now();
  const dayCap = edge.password_failures_per_day;

  // 9. Budget before the directory by the settings threshold (≤ 3 there: policy decides after reading PSO)
  const row = await readBudget(c, x.guid, "password");
  const pre = budgetShape(edge.ad_lockout_threshold, edge.ad_lockout_window_min, edge);
  if (pre.ok) {
    const v = budgetAllows(row, now, { windowEffMin: pre.windowEffMin, budget: pre.budget, dayCap });
    if (!v.ok) return exhausted(x, c, v.scope);
  }

  // 10. Directory on PDC: only a controller from ldap.servers, only the PDC emulator (role not visible: no)
  const notPdc = async (reason: "pdc_untrusted" | "pdc_not_emulator" | "pdc_role_unknown"): Promise<Answer> => {
    core.directoryProblem = "pdc_not_emulator";
    await core.alerts.alert("ad_closed", { reason }, { every: TEN_MIN, key: reason, db: c });
    return refuse(core, reason, { acct: x.acct });
  };
  if (!pdcTrusted(ldap, edge.ad_pdc)) return notPdc("pdc_untrusted");
  let target;
  let state;
  try {
    target = await core.directory.target(ldap, edge.ad_pdc);
    const role = await core.pdcRole(ldap, target, edge.ad_pdc);
    if (role !== "yes") return notPdc(role === "no" ? "pdc_not_emulator" : "pdc_role_unknown");
    state = await core.directory.readAccount(ldap, target, x.guid,
      { groups: { allow: edge.login_groups, deny: edge.deny_groups }, lockout: true, now: () => core.now() });
  } catch (e) {
    if (e instanceof PdcUntrusted) return notPdc("pdc_untrusted");
    const reason = e instanceof LdapFailure ? (e.code === "ldap_unreachable" || e.code === "ldap_timeout" || e.code === "ldap_dns_failed" ? "pdc_unreachable" : e.code) : "directory_error";
    core.directoryProblem = "pdc_unreachable";
    await core.alerts.alert("ad_closed", { reason }, { every: TEN_MIN, key: reason, db: c });
    core.log.warn("password_directory_unavailable", { acct: x.acct, reason });
    return retryAll(RETRY_DIRECTORY_MS);
  }
  if (!state) {
    await failEvent(x, c);
    return refuse(core, "ad_deleted", { person_id: x.personId, acct: x.acct });
  }
  if (state.groupsProblem) {
    core.directoryProblem = "groups_unreadable";
    await core.alerts.alert("ad_closed", { reason: state.groupsProblem }, { every: TEN_MIN, key: state.groupsProblem, db: c });
    return refuse(core, "groups_unknown", { acct: x.acct, what: state.groupsProblem });
  }
  if (state.mustChangePassword) {
    const pc = await revokeOnPasswordChange(core, c, x.personId, state, access.adCheckedAt ?? access.enabledAt ?? 0, access.adOk);
    if (pc.revoked) await c.query("UPDATE external_access SET ad_ok = false, ad_checked_at = $2, updated_at = $2 WHERE person_id = $1", [x.personId, new Date(now)]);
    await failEvent(x, c);
    return refuse(core, "ad_must_change", { person_id: x.personId, acct: x.acct });
  }
  const unreadable = state.counters === null ? "counters" : state.pso && !state.pso.policy ? "pso" : state.locked === null ? "lockout_flag" : null;
  if (unreadable) {
    core.directoryProblem = unreadable === "pso" ? "pso_unreadable" : "counter_unreadable";
    await core.alerts.alert("counter_unreadable", { reason: unreadable }, { every: TEN_MIN, key: unreadable, db: c });
    return refuse(core, "counter_unreadable", { acct: x.acct, what: unreadable });
  }
  core.directoryProblem = null;
  const accountRefusal = state.disabled ? "ad_disabled" : state.expired ? "ad_expired" : state.locked ? "ad_locked"
    : !edge.login_groups.some((g) => state.groups.includes(g)) ? "not_in_login_groups"
    : edge.deny_groups.some((g) => state.groups.includes(g)) ? "in_deny_groups"
    : state.adminCount && edge.deny_admin_count ? "admin_count" : null;
  if (accountRefusal) {
    await failEvent(x, c);
    return refuse(core, accountRefusal, { person_id: x.personId, acct: x.acct });
  }
  const policy = effectivePolicy(edge, state.pso, state.domain);
  if (!policy.ok) return refuse(core, policy.reason, { acct: x.acct });
  for (const m of policy.mismatch)
    await core.alerts.alert("ad_policy_mismatch", { setting: m.setting, configured: m.configured, directory: m.directory }, { every: HOUR, key: m.setting, db: c });
  const shape = budgetShape(policy.threshold, policy.windowMin, edge);
  if (!shape.ok) {
    await failEvent(x, c);
    return refuse(core, shape.reason, { person_id: x.personId, acct: x.acct, threshold: policy.threshold });
  }
  const effective = effectiveBadPwd(state.counters!, policy.windowMin, now);
  if (!counterAllows(effective, shape)) {
    await core.alerts.alert("ad_counter", { person_id: x.personId, bad_pwd_count: effective, threshold: shape.threshold }, { every: TEN_MIN, key: x.guid, db: c });
    await failEvent(x, c);
    return refuse(core, "ad_counter", { person_id: x.personId, acct: x.acct });
  }
  const v = budgetAllows(row, now, { windowEffMin: shape.windowEffMin, budget: shape.budget, dayCap });
  if (!v.ok) return exhausted(x, c, v.scope);

  // 11. Closed again, same directory settings, the code-step ticket is spent, reserve (committed) and bind
  const closed = core.staticClosed();
  if (closed) return refuse(core, "closed", { closed, acct: x.acct });
  if (directoryFingerprint(core.settings.ldap(), core.settings.edge()) !== fp) {
    core.log.info("password_settings_changed", { acct: x.acct });
    return retryOne();
  }
  if (x.ticket) {
    const level = await takeTicket(core, c, x.ticket, x.personId);
    if (!level) return FAIL;
    x.mfaLevel = level;
  } else if (await noneAllowed(core, c, x.personId)) {
    return refuse(core, "mfa_mode_changed", { person_id: x.personId, acct: x.acct });   // mode changed while the request ran
  }
  await reserveAttempt(c, x.guid, "password", now, shape.windowEffMin);
  const r = await core.directory.bind(ldap, target, state.dn, password);
  if (r.outcome === "bad") {
    core.log.info("password_bad", { person_id: x.personId, acct: x.acct, subcode: r.subcode ?? "none" });
    const t = lastRefusal.getStore();
    if (t) t.reason = "password_bad";
    await failEvent(x, c);
    return FAIL;
  }
  if (r.outcome === "unknown") {
    core.log.warn("password_bind_unknown", { person_id: x.personId, acct: x.acct, reason: r.reason });
    return retryOne();
  }

  // 12. Done
  const at = core.now();
  await settleOk(c, x.guid, "password", at);
  if (x.purpose === "account") {
    await c.query("BEGIN");
    try {
      const gone = await levelGone(x, c);
      if (gone) await c.query("ROLLBACK"); else await commitOrThrow(c);
      if (gone) return refuse(core, gone, { person_id: x.personId, acct: x.acct });
    } catch (e) {
      await c.query("ROLLBACK").catch(() => undefined);
      throw e;
    }
    await core.alerts.login({ person_id: x.personId, kind: "password", purpose: "account", verdict: "ok", mfa_level: x.mfaLevel, ip_prefix: x.ipPrefix }, { db: c });
    return { verdict: "ok", person_id: x.personId };
  }
  // password changed since the last directory check: what was issued before is revoked (access stays on)
  await revokeOnPasswordChange(core, c, x.personId, state, access.adCheckedAt ?? access.enabledAt ?? 0, access.adOk);
  let session;
  await c.query("BEGIN");
  try {
    const gone = await levelGone(x, c);
    if (gone) {
      await c.query("ROLLBACK");
      return refuse(core, gone, { person_id: x.personId, acct: x.acct });
    }
    // session term: no factor — edge.login_session_hours_no_mfa, with a factor — edge.login_session_hours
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
  await core.alerts.login({ person_id: x.personId, kind: "password", purpose: "login", verdict: "ok", mfa_level: x.mfaLevel, ip_prefix: x.ipPrefix }, { db: c });
  core.log.info("password_ok", { person_id: x.personId, acct: x.acct, mfa_level: x.mfaLevel });
  return {
    verdict: "ok", person_id: x.personId, mfa_level: x.mfaLevel, next: "consent",
    session: { secret: session.secret, expires_at: new Date(session.expiresAt).toISOString(), mfa_level: x.mfaLevel, auth_time: new Date(session.authTime).toISOString() },
  };
}

/**
 * The last level check before the ok answer (step 12; in the caller's open transaction on the lock connection).
 * Without a factor — the shared mode switch lock, then noneAllowed: now required (or a factor at
 * optional) — mfa_mode_changed. With a factor — the active factor under FOR SHARE: a support reset (under the same
 * account lock) after it waits for this transaction and ends the new session; factor gone — factor_gone. null — allowed.
 */
async function levelGone(x: Ctx, c: pg.PoolClient): Promise<"mfa_mode_changed" | "factor_gone" | null> {
  if (x.mfaLevel === "none") {
    await lockModeShared(x.core, c);
    return (await noneAllowed(x.core, c, x.personId)) ? "mfa_mode_changed" : null;
  }
  const r = await c.query("SELECT 1 FROM mfa_factors WHERE person_id = $1 AND activated_at IS NOT NULL AND disabled_at IS NULL FOR SHARE", [x.personId]);
  return (r.rowCount ?? 0) > 0 ? null : "factor_gone";
}

/** Budget spent: fail, no directory; alert (at most once per 10 min per account); the day's mail — once a day. */
async function exhausted(x: Ctx, c: pg.PoolClient, scope: "window" | "day"): Promise<Answer> {
  const { core } = x;
  const now = core.now();
  await core.alerts.alert("budget_exhausted", { person_id: x.personId, kind: "password", scope }, { every: TEN_MIN, key: `${x.guid}:${scope}`, db: c });
  if (scope === "day") {
    const day = utcDay(now);
    if (core.budgetNoticeDay.get(x.personId) !== day) {
      core.budgetNoticeDay.set(x.personId, day);
      await notify(c, core.log, x.personId, "budget_exhausted", now, { dedupeKey: `budget_exhausted:${x.personId}:${day}` });
    }
  }
  await failEvent(x, c);
  return refuse(core, "budget_exhausted", { person_id: x.personId, acct: x.acct, scope });
}
