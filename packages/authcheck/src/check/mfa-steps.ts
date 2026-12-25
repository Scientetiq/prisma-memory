// Second factor on the sign-in steps (contracts/edge/login-check.md): the order mail → code → password.
//
// Mode inside: mfaModeNow, the stricter of mfa_policy(instance).mode (setting edge.mfa_mode bounded by the
// applied anchors anchors_applied) and mfa_mode_min of anchors the service checked itself; none — required. The mode
// is read from the DB on every request: a mode change in the panel acts at once, no wait for a settings reread.
// The service's anchor floor is stricter than the DB mode: the service already checked the edge document, but
// the gateway has not written the edge row of anchors_applied yet (applyEdgeFloor): inside the strict one rules, while edge
// and exporter go by the written one; no mode switch (revoke of no-factor sessions) yet. Held 10+ min: high alert
// mfa_floor_unrecorded hourly (the request path checks the floor: floorUnrecorded on every request; mfaFloorWatch
// performs the check without a request and has no periodic caller in this release: while sign-in is closed or nobody
// signs in, nothing counts).
//
// Step code (codeStep) never goes to the directory: a wrong code spends no AD lockout attempts.
//   1. closed-on-unknown and the inside sign-in switch (core.staticClosed: anchors, keys, edge.login_enabled, protection
//      lists, AD threshold and window, PDC, directory channel): common refusal and alert ad_closed, as at the password
//      step: no password is checked anyway; a code may not spend budget, lock factors, give tickets when closed;
//   2. outside sign-in paused — retry to all; 3. factor core not wired (no keys) — common refusal (inside, the code
//      step reaches only those with outside access on; the edge refuses the rest itself, and a retry to this request
//      would tell whose mail it is; a live service without a factor core gets no code step). Steps 1–3 precede lookup;
//   4. login → card (active, not demo) → AD link → GUID; decoy — alert decoy_attempt {step: code};
//      outside access on, live; the v9.ts rule; an active factor (hasActiveFactor). Else common refusal.
//      Without a directory (anchors say agents; people.ts accountKey): instead of the AD link — NO verified active
//      directory identity (else source_conflict), the key is the derived outside key; no decoys; besides the row on, the
//      account state confirmed (ad_ok) not longer ago than edge.ad_state_max_age_hours (the local sweep confirms it);
//   5. under the account lock (withAccountLock): code check by the edge.mfa_provider method on the same connection —
//      code budget (lockout, event factor_locked, mail) inside the method; outcome answerVerdict. The lock and the
//      budget row get one short wait CODE_STEP_WAIT_MS: only a person with outside access and a factor waits for them,
//      a long wait would betray them by answer time through the floor (and a lock longer than the edge timeout, also by
//      the try-later screen). Term out — the same common refusal;
//   6. right: a ticket of 32 random bytes (base64url); login_tickets keeps its SHA-256 (loginSecretHash), the tx_id,
//      person, level (totp or recovery), 5-minute term; answer {verdict: ok, next: password, ticket} — no person_id.
//   Every code-step refusal gives one answer {verdict: fail, retry_after_ms} (CODE_FAIL), also when the method does
//   not work now (no factor key version, budget row busy), the account lock timeout and any exception
//   (DB failure, no rights after a partial rollout, a break — codeStep catches them itself, not the common request
//   handler with its retry): only people with outside access reach this, and a retry would tell whose mail it is.
//   Reason: in the service log (code_failed, with SQLSTATE, no login or code). A code-step retry is only retry_scope
//   "all" (sign-in pause): the edge then counts the check unhealthy and answers try later to all.
//
// Password step (passwordGate, called once in password.ts, before hygiene and directory):
//   step password_ticket (any mode): the account (password.ts found it), then the ticket, looked up unspent (peekTicket):
//     no live ticket of this request — fail, no bind; another person's ticket — it is spent (login_ticket_take), fail, no
//     bind and the high alert mfa_ticket_person; own — on. The ticket is spent by login_ticket_take only right before
//     bind (takeTicket, step 11 of password.ts): a try-later before bind (pause, common limit, directory down, lock
//     busy) spends no ticket or code; the edge stays on the password screen;
//   step password or password_unenrolled:
//     off      — password check, no-factor session;
//     optional — person has an active factor: fail, no bind; none: password check, no-factor session;
//     required — fail, no bind, and event mfa_step_mismatch {step, reason: mode_required}: the edge missed the mode change
//                or is spoofed. A refusal, not a retry (departing from the step table): only people with outside access
//                would get retry (the edge cuts the rest), and the screen would show whose mail.
// Event mfa_step_mismatch only when the mismatch holds over 5 minutes (modeMismatch): an honest edge
// learns a new mode in 1–4 min (the exporter runs every minute); until then only a service log line. An episode ends
// after 15 min with no mismatch (a code step does not end it: an edge at optional, required inside, sends both a code
// and not-set-up). Then at most once a minute per step: a captured edge may send them.
import { AsyncLocalStorage } from "node:async_hooks";
import { randomBytes } from "node:crypto";
import type pg from "pg";
import { noticeNetwork } from "@memory/shared/external-notices";
import { loginSecretHash, MFA_LEVELS, type MfaLevel } from "@memory/wire/common";
import { isNormalizedLogin, type LoginRequestPayload } from "@memory/wire/login-inner";
import { LockTimeout, withAccountLock } from "../budget/lock.ts";
import { livePauseUntil } from "../budget/spray.ts";
import { strongerMfa, type Core } from "../core.ts";
import { factorsOf } from "../factor/enroll-api.ts";
import { factorEvent } from "../factor/events.ts";
import { hasActiveFactor } from "../factor/registry.ts";
import { answerVerdict } from "../factor/types.ts";
import { acctTag } from "../log.ts";
import { linkFailure, type RequestLink } from "../links.ts";
import { accessOn, accountKey, externalAccess, isAgents, personById, personByLogin } from "../people.ts";
import type { MfaMode } from "../settings.ts";
import { adminWithoutWebauthn } from "../v9.ts";
import { FAIL, RETRY_ONE_MS, type Answer } from "./answer.ts";
import { decoyCheck } from "./decoy.ts";
import { pauseLeftMs, pauseRetry } from "./pause.ts";

type Queryable = Pick<pg.Pool, "query">;

/** Code-step ticket term (login-check.md). */
export const TICKET_TTL_MS = 5 * 60_000;
/** mfa_step_mismatch and mfa_ticket_person: at most one per this many ms per step. */
export const MISMATCH_EVERY_MS = 60_000;
/** Event mfa_step_mismatch only if the step-mode mismatch holds longer than this (over 5 min). */
export const MISMATCH_ALERT_AFTER_MS = 5 * 60_000;
/** This long with no mismatch ends the episode: the next mismatch starts a new count. */
export const MISMATCH_QUIET_MS = 15 * 60_000;
const MINUTE = 60_000, TEN_MIN = 600_000;

/**
 * Common wait term of the code step, ms: the account lock and the code budget row together. The sign-in step floor
 * (edge.login_step_floor_ms) must be at least the check's p99 plus this term — then the wait is not visible through it.
 */
export const CODE_STEP_WAIT_MS = 300;

/** Code-step refusal: one answer for any reason (wrong code, other's mail, no factor, locked, closed). */
export const CODE_FAIL: Answer = Object.freeze({ verdict: "fail", retry_after_ms: RETRY_ONE_MS }) as Answer;

const MODES: readonly MfaMode[] = ["off", "optional", "required"];
const modeOr = (v: unknown, fallback: MfaMode): MfaMode => (MODES as readonly unknown[]).includes(v) ? (v as MfaMode) : fallback;

/**
 * The factor mode inside, now (see the header). A value outside the enum — required. Without a directory (anchors say
 * agents) — required whatever the setting and the floor (password-agents.ts, step 6): noneAllowed never lets a sign-in by.
 */
export async function mfaModeNow(core: Core, db: Queryable = core.db): Promise<MfaMode> {
  if (isAgents(core)) return "required";
  const { rows } = await db.query("SELECT mode FROM mfa_policy($1)", [core.instanceId]);
  const policy = modeOr(rows[0]?.mode, "required");
  // floor vs written mode count, no waiting: the request does not wait for the alert write (and holds no locks under it)
  void floorUnrecorded(core, policy).catch(() => undefined);
  return strongerMfa(policy, modeOr(core.anchors?.mfa_mode_min, "required"));
}

/** mfa_floor_unrecorded: anchor floor stricter than the written mode for longer than this (see the header). */
export const FLOOR_UNRECORDED_AFTER_MS = 10 * MINUTE;
/** mfa_floor_unrecorded: at most once in this many ms. */
export const FLOOR_UNRECORDED_EVERY_MS = 60 * MINUTE;
/** Since when the anchor floor and the written mode differ (none — they match or there is nothing to compare). */
const floorSince = new WeakMap<Core, number>();

/**
 * The anchor floor (mfa_mode_min of the edge document the service checked) stricter than the mfa_policy mode (see
 * the header): the count starts or goes on; over FLOOR_UNRECORDED_AFTER_MS — alert mfa_floor_unrecorded once per
 * FLOOR_UNRECORDED_EVERY_MS, details are allow-list keys: from — the DB mode, to — the service's anchor floor, ms — how long
 * it holds. Equal (floor not stricter): count anew. No anchors or a floor not in the
 * enum: nothing to compare; mfaModeNow's fallback required is no anchor floor. true — the alert was written now.
 */
export async function floorUnrecorded(core: Core, policy: MfaMode): Promise<boolean> {
  const raw: unknown = core.anchors?.mfa_mode_min;
  const own = (MODES as readonly unknown[]).includes(raw) ? (raw as MfaMode) : null;
  if (!own || MODES.indexOf(own) <= MODES.indexOf(policy)) { floorSince.delete(core); return false; }
  const now = core.now();
  const since = floorSince.get(core) ?? now;
  floorSince.set(core, since);
  const lasting = now - since;
  if (lasting < FLOOR_UNRECORDED_AFTER_MS) return false;
  core.log?.warn?.("mfa_floor_unrecorded_seen", { own, policy, lasting_ms: lasting });
  return core.alerts.alert("mfa_floor_unrecorded", { from: policy, to: own, ms: lasting },
                           { every: FLOOR_UNRECORDED_EVERY_MS, key: "mfa_floor_unrecorded" }).catch(() => false);
}

/**
 * The same count without a request (it has no periodic caller in this release): the mode from mfa_policy and
 * floorUnrecorded. Mode not read —
 * nothing to compare, false (no log line here: a DB failure shows in the heartbeat anyway).
 */
export async function mfaFloorWatch(core: Core): Promise<boolean> {
  const rows = await core.db.query("SELECT mode FROM mfa_policy($1)", [core.instanceId]).then((r) => r.rows, () => null);
  if (!rows) return false;
  return floorUnrecorded(core, modeOr(rows[0]?.mode, "required"));
}

/** Why no-factor sign-in is barred now: mode required, or optional for a person with an active factor. */
export type NoneRefusal = { mode: MfaMode; reason: "mode_required" | "mfa_enrolled" };

/**
 * May the person personId sign in without a factor now: required — no; optional — only without an active
 * factor; off — yes. null — allowed. One rule for the password step (before the directory, before bind, at session
 * creation) and for authorize (no-factor session). db is the caller's connection (under locks, the same connection).
 */
export async function noneAllowed(core: Core, db: Queryable, personId: string): Promise<NoneRefusal | null> {
  const mode = await mfaModeNow(core, db);
  if (mode === "required") return { mode, reason: "mode_required" };
  if (mode === "optional" && (await hasActiveFactor(db, personId))) return { mode, reason: "mfa_enrolled" };
  return null;
}

/**
 * Shared lock of the mode switch — in the caller's open transaction, before the last check
 * noneAllowed and before the session is made. mfa_mode_apply and the anchors trigger take this key exclusively:
 * a running switch the check awaits and sees; one begun after it awaits this transaction and ends the new session by its
 * no-factor session revoke.
 */
export async function lockModeShared(core: Core, c: Queryable): Promise<void> {
  await c.query("SELECT pg_advisory_xact_lock_shared(hashtext('mfa_mode'), hashtext($1))", [core.instanceId]);
}

/** Episode of a step-mode mismatch: start, the last mismatch, the last event per step. */
interface Episode { first: number; last: number; eventAt: Map<string, number> }
const episodes = new WeakMap<Core, Episode>();
const ticketEventAt = new WeakMap<Core, number>();

/** Step mismatch with mode required (see the header): a log line always, an event if it holds over 5 minutes. */
export async function modeMismatch(core: Core, step: string, db?: Queryable): Promise<void> {
  const now = core.now();
  let ep = episodes.get(core);
  if (!ep || now - ep.last > MISMATCH_QUIET_MS) {
    ep = { first: now, last: now, eventAt: new Map() };
    episodes.set(core, ep);
  }
  ep.last = now;
  const lasting = now - ep.first;
  core.log.warn("mfa_step_mismatch_seen", { step, reason: "mode_required", lasting_ms: lasting });
  if (lasting < MISMATCH_ALERT_AFTER_MS) return;
  const prev = ep.eventAt.get(step);
  if (prev !== undefined && now - prev < MISMATCH_EVERY_MS) return;
  ep.eventAt.set(step, now);
  await factorEvent(db ?? core.db, core.instanceId, core.log, "mfa_step_mismatch", { step, reason: "mode_required" });
}

/** Another person's code-step ticket (own code, other's password): an honest edge never does so; high alert now. */
async function ticketPerson(core: Core, personId: string, db?: Queryable): Promise<void> {
  const now = core.now(), prev = ticketEventAt.get(core);
  core.log.warn("mfa_ticket_person_seen", { person_id: personId });
  if (prev !== undefined && now - prev < MISMATCH_EVERY_MS) return;
  ticketEventAt.set(core, now);
  await factorEvent(db ?? core.db, core.instanceId, core.log, "mfa_ticket_person", { person_id: personId });
}

/** Code-step ticket found unspent: its hash and request, to spend right before bind (takeTicket). */
export interface HeldTicket { hash: Buffer; txId: string }

/** Second-factor outcome for the password step: check the password (session level, ticket to spend) or answer now. */
export type PasswordGate = { go: true; mfaLevel: MfaLevel; ticket?: HeldTicket } | { go: false; answer: Answer };

/** Second-factor step before the password check (see header). personId: the account found by the request's login. */
export async function passwordGate(core: Core, req: LoginRequestPayload, personId: string): Promise<PasswordGate> {
  const step = req.step ?? "password";
  if (step === "password_ticket") return peekTicket(core, req, personId);
  const no = await noneAllowed(core, core.db, personId);
  if (no?.reason === "mode_required") {
    await modeMismatch(core, step);
    core.log.info("password_refused", { reason: "mfa_step", step, mode: no.mode, person_id: personId });
    return { go: false, answer: FAIL };
  }
  if (no) {
    core.log.info("password_refused", { reason: "mfa_enrolled", step, person_id: personId });
    return { go: false, answer: FAIL };
  }
  return { go: true, mfaLevel: "none" };
}

const gateFail = (core: Core, reason: string, personId: string): PasswordGate => {
  core.log.info("password_refused", { reason, person_id: personId });
  return { go: false, answer: FAIL };
};

/** Unspent request ticket (see header): live, this request's; another's is spent now. */
async function peekTicket(core: Core, req: LoginRequestPayload, personId: string): Promise<PasswordGate> {
  let hash: Buffer;
  try {
    hash = loginSecretHash(req.ticket ?? "");
  } catch {
    return gateFail(core, "ticket_form", personId);
  }
  const { rows } = await core.db.query(
    "SELECT person_id, mfa_level FROM login_tickets WHERE ticket_hash = $1 AND tx_id = $2 AND used_at IS NULL AND expires_at > now()",
    [hash, req.tx_id]);
  const row = rows[0] as { person_id: string; mfa_level: string } | undefined;
  if (!row) return gateFail(core, "ticket_none", personId);
  if (row.person_id !== personId) {
    await takeTicket(core, core.db, { hash, txId: req.tx_id }, personId);   // others' too (other_person alerts there)
    return gateFail(core, "ticket_person", personId);
  }
  if (!(MFA_LEVELS as readonly unknown[]).includes(row.mfa_level) || row.mfa_level === "none") return gateFail(core, "ticket_none", personId);
  return { go: true, mfaLevel: row.mfa_level as MfaLevel, ticket: { hash, txId: req.tx_id } };
}

/**
 * Spend the code-step ticket by login_ticket_take right before bind (step 11 of password.ts, on the lock connection). Level
 * of the checked code; null: no ticket (expired, spent by a parallel request) or another's; the caller answers fail
 * with no bind.
 */
export async function takeTicket(core: Core, db: Queryable, t: HeldTicket, personId: string): Promise<MfaLevel | null> {
  const { rows } = await db.query("SELECT status, mfa_level FROM login_ticket_take($1, $2, $3)", [t.hash, t.txId, personId]);
  const status = rows[0]?.status, level = rows[0]?.mfa_level;
  if (status === "other_person") {
    await ticketPerson(core, personId, db);
    core.log.info("password_refused", { reason: "ticket_person", person_id: personId });
    return null;
  }
  if (status !== "ok" || !(MFA_LEVELS as readonly unknown[]).includes(level) || level === "none") {
    core.log.info("password_refused", { reason: "ticket_none", person_id: personId });
    return null;
  }
  return level as MfaLevel;
}

/** The refusal reason of the running code step, for counting on a team link (links.ts). */
const codeRefusal = new AsyncLocalStorage<{ reason: string | null }>();
/** The method's refusals under the names links.ts counts on a team link. */
const CODE_REASON: Record<string, string> = { bad: "code_bad", locked: "code_locked" };

function codeRefuse(core: Core, reason: string, f: Record<string, unknown> = {}): Answer {
  core.log.info("code_refused", { reason, ...f });
  const t = codeRefusal.getStore();
  if (t) t.reason = reason;
  return CODE_FAIL;
}

/** Step code (see header): any exception — the common refusal CODE_FAIL and a code_failed line. The sign-in link was
 * checked before (dispatch.ts): a personal link fixes the person; a refusal the caller's input caused is counted on a
 * team link (links.ts). */
export async function codeStep(core: Core, req: LoginRequestPayload, link: RequestLink): Promise<Answer> {
  const trace = { reason: null as string | null };
  let answer: Answer;
  try {
    answer = await codeRefusal.run(trace, () => codeStepInner(core, req, link));
  } catch (e) {
    core.log.error("code_failed", { sqlstate: (e as { code?: string })?.code ?? null, error: (e as Error)?.name ?? "error" });
    return CODE_FAIL;
  }
  if (answer.verdict === "fail" && trace.reason) await linkFailure(core, link, trace.reason);
  return answer;
}

async function codeStepInner(core: Core, req: LoginRequestPayload, link: RequestLink): Promise<Answer> {
  const edge = core.settings.edge(), other = core.settings.other();
  const ipPrefix = noticeNetwork(req.ip) || null;
  const now = core.now();

  // 1–3. Before the account lookup — the same for any login
  const closed = core.staticClosed();
  if (closed) {
    await core.alerts.alert("ad_closed", { reason: closed }, { every: TEN_MIN, key: closed });
    return codeRefuse(core, "closed", { closed });
  }
  const pauseUntil = await livePauseUntil(core.db, core.instanceId, now);
  if (pauseUntil !== null) {
    core.log.info("code_paused", { until_ms: pauseLeftMs(pauseUntil, now) });
    return pauseRetry(pauseUntil, now);
  }
  const kit = factorsOf(core);
  if (!kit) {
    core.warnEvery("code_factor_unavailable", 3_600_000);
    return CODE_FAIL;
  }

  // 4. The account, no bind
  let person;
  if (link.kind === "personal") {
    if (req.login !== undefined) return codeRefuse(core, "login_form");
    person = link.personId ? await personById(core.db, core.instanceId, link.personId) : null;
  } else {
    const login = req.login ?? "";
    if (!isNormalizedLogin(login)) return codeRefuse(core, "login_form");
    person = await personByLogin(core.db, core.instanceId, login);
  }
  if (!person || !person.active || person.demo) return codeRefuse(core, "no_person");
  const agents = isAgents(core);
  const guid = await accountKey(core, person.id);
  if (!guid) return codeRefuse(core, agents ? "source_conflict" : "no_ad_link", { person_id: person.id });
  const acct = acctTag(guid);
  if (!agents && await decoyCheck(core, "code", guid, ipPrefix)) {       // decoy on the code step (decoy.ts); none in agents
    const t = codeRefusal.getStore();
    if (t) t.reason = "decoy";
    return CODE_FAIL;
  }
  const access = await externalAccess(core.db, person.id);
  if (!accessOn(access)) return codeRefuse(core, "access_off", { person_id: person.id, acct });
  if (agents && (!access!.adOk || access!.adCheckedAt === null || now - access!.adCheckedAt > edge.ad_state_max_age_hours * 3_600_000))
    return codeRefuse(core, "state_stale", { person_id: person.id, acct });
  const failEvent = (db?: pg.PoolClient) => core.alerts.login(
    { person_id: person.id, kind: "code", verdict: "fail", mfa_level: "none", ip_prefix: ipPrefix }, { every: MINUTE, key: `code:${guid}`, db });
  if (await adminWithoutWebauthn(core.db, person.id, other)) {
    await failEvent();
    return codeRefuse(core, "admin_no_webauthn", { person_id: person.id, acct });
  }
  if (!(await hasActiveFactor(core.db, person.id))) return codeRefuse(core, "not_enrolled", { person_id: person.id, acct });

  // 5–6. Under the account lock: code, then ticket; the lock and the budget row share one short term
  const deadline = Date.now() + CODE_STEP_WAIT_MS;
  try {
    return await withAccountLock(core.db, core.mutex, guid, async (c) => {
      const provider = await kit.registry.providerFor();
      const lockWaitMs = Math.max(1, Math.ceil(deadline - Date.now()));
      const r = await provider.check(person.id, { code: req.secret ?? "" },
        { txId: req.tx_id, nowMs: core.now(), accountGuid: guid, scope: "edge", lockWaitMs, ...(ipPrefix ? { ipPrefix } : {}) }, c);
      const verdict = answerVerdict(r);
      if (verdict === "retry") {
        // method not working now (no key version, budget row busy) — not counted, but the answer is common
        core.log.warn("code_unavailable", { person_id: person.id, acct });
        return codeRefuse(core, "unavailable", { person_id: person.id, acct });
      }
      if (!r.ok || verdict !== "ok") {
        await failEvent(c);
        return codeRefuse(core, r.ok ? "verdict" : CODE_REASON[r.reason] ?? r.reason, { person_id: person.id, acct });
      }
      const at = core.now();
      const ticket = (core.random ?? randomBytes)(32).toString("base64url");
      await c.query(
        `INSERT INTO login_tickets (ticket_hash, person_id, instance_id, tx_id, mfa_level, created_at, expires_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [loginSecretHash(ticket), person.id, core.instanceId, req.tx_id, r.level, new Date(at), new Date(at + TICKET_TTL_MS)]);
      await core.alerts.login({ person_id: person.id, kind: "code", verdict: "ok", mfa_level: r.level, ip_prefix: ipPrefix }, { db: c });
      core.log.info("code_ok", { person_id: person.id, acct, level: r.level });
      return { verdict: "ok", next: "password", ticket };
    }, CODE_STEP_WAIT_MS);
  } catch (e) {
    if (e instanceof LockTimeout) {
      core.log.warn("account_lock_timeout", { acct, step: "code" });
      return codeRefuse(core, "lock_timeout", { person_id: person.id, acct });
    }
    throw e;
  }
}
