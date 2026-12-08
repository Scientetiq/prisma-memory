// Second factor via the service socket (contracts/edge/authcheck-socket.yaml): setup
// from inside — state, setup start, phone change, confirmation by the first code, new recovery codes — and reset
// by support. Only the gateway calls; person_id is from the workspace session (reset: the panel request), not
// the person's call. Rules:
//   - fresh sign-in: session_auth_time within edge.mfa_fresh_login_min (gateway clock may be a minute fast);
//   - first setup (no factor yet, or after a support reset) — by the opt-in rule (edge.optin_first_confirm):
//     office_or_support — office network or support confirmation (gateway decides; passes network, support_confirmed),
//     none — no condition; an unknown value — as office_or_support (the strict side);
//   - change and new codes — only with an active factor and a right code (proof), no opt-in rule (that is a first-setup
//     rule; a code of the current factor proves more than office network). It is checked with the workspace budget
//     (scope inside, per person), not the outside sign-in budget;
//   - setup or change start and the confirmation of one person go in turn (the service queue per person): the check
//     no-factor-yet and the pending factor write cannot race another pending one's confirmation — without the current
//     phone's code no active factor changes;
//   - setup is open in any mode, off included;
//   - without a directory (anchors say agents) the opt-in rule is NOT applied: there is no office network to
//     name and the only administrator could not confirm themselves. Instead three traces nobody can skip on a first
//     set-up: the alert factor_enrolled_no_directory (an audit row of type edge_alert, medium, naming the person), the mail
//     factor_enrolled (as always, when mail is set up) and the service log line;
//   - mails of kind security (factor_enrolled or factor_replaced — by replaced, recovery_reissued, factor_reset) — no
//     links, texts in contracts/edge/security-mails.json. A mail fault does not undo the setup (a log line).
// Reset: approval_consume spends the request (advanced: approved by another person; basic: decision basic_auto,
// taken only in basic), a mfa_factor_resets row (a repeat of the same request fails), factor and codes off,
// code locks cleared, sign-in sessions revoked (mfa_reset_revoke_sessions, connections untouched), mail and event
// factor_reset — in one transaction, under the AD account lock: running code and password steps of this person
// end before the reset, which revokes the ticket and session they issued; lock not freed in RESET_LOCK_WAIT_MS — 503
// factor_unavailable, request unspent. The event's reset kind follows the request's decision (approval_reset_decision):
// second_signature — a second signature, basic_auto — one admin (the mode at reset time is only in the
// service log: the event allow list has no mode key).
// Mail sent or not (mailed) is in the answer: the panel tells the admin when to inform the employee. Secrets and
// codes go only in the answer; the service log gets no code, secret, login.
//
// The factor core (keys, method by settings) is built at start (index.ts: factorKit, attachFactors); without it
// calls answer 503 factor_unavailable. Call registration — one line in api.ts.
import { commitOrThrow } from "@memory/shared/db-pool";   // a COMMIT answered with ROLLBACK is an error
import { createHash } from "node:crypto";
import type { Context, Hono } from "hono";
import type pg from "pg";
import { noticeTime } from "@memory/shared/external-notices";
import { queueSecurityMail, type EnrollableProvider, type SecurityMailTemplate } from "@memory/shared/factor";
import { LockTimeout, withAccountLock } from "../budget/lock.ts";
import type { Core } from "../core.ts";
import { accountKey, isAgents, outsideKey, personById } from "../people.ts";
import { clearCodeBudgets, codeLockedUntil } from "./budget.ts";
import { factorConfig, outOfRangeWarner, type FactorConfig } from "./config.ts";
import { canonicalUuid, type MfaKeys } from "./keys.ts";
import { recoveryLeft } from "./recovery.ts";
import { FactorRegistry, hasActiveFactor } from "./registry.ts";
import { enrollConfirmAnswer, FactorError, factorErrorAnswer, type CheckingProvider, type SocketAnswer } from "./types.ts";

const BODY_MAX = 4096;
const CLOCK_SKEW_MS = 60_000;
const CODE = /^[0-9]{6}$/;
const PROOF = /^[0-9A-Za-z-]{6,32}$/;
/** Reset request action, one name in settings-policy.json, admin-routes.json and approval_consume. */
export const RESET_ACTION = "mfa.factor_reset";

/** The service factor core: method by edge.mfa_provider and the factor settings for now. */
export interface FactorKit {
  registry: FactorRegistry;
  config: () => FactorConfig;
}

const kits = new WeakMap<Core, FactorKit>();

/**
 * The outside account key of a person for code budgets, code locks and the account lock of a reset (status file
 * «Directory assumptions»): people.ts accountKey; without a directory never null — a person with a directory identity
 * cannot sign in from outside there anyway, and the key is still never the person id (the workplace's budget key).
 */
export async function outsideAccountKey(core: Core, q: Pick<pg.Pool, "query">, personId: string): Promise<string | null> {
  return (await accountKey(core, personId, q)) ?? (isAgents(core) ? outsideKey(core.instanceId, personId) : null);
}

/** Attach the factor core (index.ts at start; tests use their own core). */
export function attachFactors(core: Core, kit: FactorKit): void { kits.set(core, kit); }
export function factorsOf(core: Core): FactorKit | null { return kits.get(core) ?? null; }

/**
 * Factor core from the credentials directory keys: FactorRegistry with no stubs (radius_otp cannot be set as method),
 * the service's shared code budget queue, settings from the same view as the rest of the service.
 */
export function factorKit(core: Core, keys: MfaKeys): FactorKit {
  const warn = outOfRangeWarner(core.log);
  const config = () => factorConfig(core.settings, warn);
  const registry = new FactorRegistry({ db: core.db, instanceId: core.instanceId, keys, log: core.log, mutex: core.mutex, config, random: core.random,
                                        accountKey: (q, personId) => outsideAccountKey(core, q, personId) });
  return { registry, config };
}

/** Binding of a reset request to the person: sha256('mfa.factor_reset' ‖ '\n' ‖ person_id). */
export const resetSubjectHash = (personId: string): Buffer => createHash("sha256").update(`${RESET_ACTION}\n${personId}`).digest();

/** Fresh sign-in: the workspace session auth time is at most freshMin minutes old (and at most a minute ahead). */
export function freshEnough(authTime: string, freshMin: number, now: number): boolean {
  const at = Date.parse(authTime);
  return Number.isFinite(at) && at <= now + CLOCK_SKEW_MS && now - at <= freshMin * 60_000;
}

/** Queue of one person's setup steps (Core.mutex; key differs from the code budget queue). */
const enrollQueueKey = (personId: string): string => `factor_enroll:${personId}`;

/** Event reset kind by the request's decision: a second signature or one admin (basic); else unknown. */
export function resetKind(decision: unknown): "second_signature" | "basic_auto" | "unknown" {
  return decision === "approved" ? "second_signature" : decision === "basic_auto" ? "basic_auto" : "unknown";
}

/** First setup, opt-in rule: none — no condition; else (office_or_support, unknown) office network or confirmation. */
export function firstConfirmOk(mode: unknown, network: "office" | "other", supportConfirmed: boolean): boolean {
  if (mode === "none") return true;
  return network === "office" || supportConfirmed;
}

// ---------------------------------------------------------------- request body

type Body = Record<string, unknown>;

async function jsonBody(c: Context): Promise<Body | null> {
  const len = Number(c.req.header("content-length") ?? "0");
  if (len > BODY_MAX) return null;
  const text = await c.req.text();
  if (text.length > BODY_MAX) return null;
  try {
    const v = JSON.parse(text || "null") as unknown;
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Body) : null;
  } catch {
    return null;
  }
}

/** Only listed fields; required ones present. */
const shape = (b: Body, required: readonly string[], optional: readonly string[] = []): boolean =>
  required.every((k) => Object.hasOwn(b, k)) && Object.keys(b).every((k) => required.includes(k) || optional.includes(k));

const isDateTime = (v: unknown): v is string => typeof v === "string" && v.length <= 40 && Number.isFinite(Date.parse(v));
const isLabel = (v: unknown): boolean => v === undefined || (typeof v === "string" && v.length >= 1 && v.length <= 40);
const proofCode = (v: unknown): string | null => {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const p = v as Body;
  return Object.keys(p).length === 1 && typeof p.code === "string" && PROOF.test(p.code) ? p.code : null;
};

const answer = (c: Context, a: SocketAnswer | { status: 400 | 404 | 409 | 429 | 503; body: Record<string, unknown> }): Response =>
  c.json(a.body, a.status as 200);
const refuse = (c: Context, status: 400 | 404 | 409 | 429 | 503, code: string): Response => c.json({ code }, status);
const UNAVAILABLE = { status: 503, body: { code: "factor_unavailable" } } as const;

// ---------------------------------------------------------------- helpers

/** The method a person sets up alone (now an app with codes). A stub — unavailable. */
function enrollable(p: CheckingProvider): (CheckingProvider & EnrollableProvider) | null {
  const x = p as Partial<EnrollableProvider>;
  return typeof x.enrollStart === "function" && typeof x.enrollConfirm === "function" ? (p as CheckingProvider & EnrollableProvider) : null;
}

/** Person exists and is active; else null (answer 404, no card). */
async function livePerson(core: Core, personId: unknown): Promise<string | null> {
  const pid = canonicalUuid(personId);
  if (!pid) return null;
  const p = await personById(core.db, core.instanceId, pid);
  return p && p.active ? p.id : null;
}

/**
 * Proof by a code of the current factor or a recovery code (workspace budget). null — right; else a refusal:
 * wrong code or no factor — 409 proof_required; budget spent — 429 factor_locked; method not working — 503.
 */
async function proofProblem(core: Core, p: CheckingProvider, personId: string, code: string, now: number): Promise<{ status: 409 | 429 | 503; code: string } | null> {
  const r = await p.check(personId, { code }, { txId: "inside", nowMs: now, scope: "inside" });
  if (r.ok) return null;
  if (r.reason === "locked") return { status: 429, code: "factor_locked" };
  if (r.reason === "unavailable") return { status: 503, code: "factor_unavailable" };
  core.log.info("factor_proof_refused", { person_id: personId, reason: r.reason });
  return { status: 409, code: "proof_required" };
}

/** Security mail; a fault is a log line, not a refusal (setup is already done). */
async function mail(core: Core, q: Pick<pg.Pool, "query">, personId: string, template: SecurityMailTemplate, now: number, dedupe: string): Promise<void> {
  try {
    await queueSecurityMail(q as never, personId, template, { time: noticeTime(new Date(now)) }, dedupe);
  } catch (e) {
    core.log.warn("security_mail_failed", { template, person_id: personId, sqlstate: (e as { code?: string }).code ?? null });
  }
}

/** DB or key failure — 503 factor_unavailable (FactorError — by its code), a log line without values. */
function failure(core: Core, c: Context, what: string, e: unknown): Response {
  if (e instanceof FactorError) return answer(c, factorErrorAnswer(e));
  core.log.error("factor_api_failed", { call: what, sqlstate: (e as { code?: string }).code ?? null, error: (e as Error)?.name ?? "Error" });
  return answer(c, UNAVAILABLE);
}

// ---------------------------------------------------------------- calls

/** A person's factor state (schema FactorStatus). null — no card. */
export async function factorStatus(core: Core, kit: FactorKit, personId: string): Promise<Record<string, unknown> | null> {
  const pid = await livePerson(core, personId);
  if (!pid) return null;
  const now = core.now();
  const cfg = kit.config();
  const provider = await kit.registry.providerFor();
  const [{ rows: policy }, { rows: active }] = await Promise.all([
    core.db.query("SELECT mode FROM mfa_policy($1)", [core.instanceId]),
    core.db.query(
      `SELECT label, activated_at FROM mfa_factors WHERE person_id = $1 AND activated_at IS NOT NULL AND disabled_at IS NULL
        ORDER BY activated_at DESC LIMIT 1`, [pid]),
  ]);
  const enrolled = active.length > 0;
  const left = enrolled ? await recoveryLeft(core.db, pid) : 0;
  const guid = await outsideAccountKey(core, core.db, pid);
  const locks = await Promise.all([codeLockedUntil(core.db, pid, now), guid ? codeLockedUntil(core.db, guid, now) : Promise.resolve(null)]);
  const locked = locks.filter((x): x is number => x !== null);
  const mode = String(policy[0]?.mode ?? "required");
  const row = active[0];
  return {
    mode: mode === "off" || mode === "optional" ? mode : "required",
    provider: provider.kind,
    enrolled,
    ...(row?.label ? { label: String(row.label).slice(0, 40) } : {}),
    ...(row?.activated_at ? { activated_at: new Date(row.activated_at).toISOString() } : {}),
    recovery_left: Math.max(0, Math.min(10, left)),
    recovery_low: enrolled && left <= cfg.recoveryLowThreshold,
    ...(locked.length ? { locked_until: new Date(Math.max(...locked)).toISOString() } : {}),
  };
}

/** Reset wait for the account lock, ms: the gateway waits 5 s for the service (gateway authcheck-client.ts). */
export const RESET_LOCK_WAIT_MS = 3_000;

type ResetAnswer = SocketAnswer | { status: 409; body: Record<string, unknown> };

/**
 * Factor reset by request (one transaction). Outcome — the socket answer. Under the AD account lock (the one of
 * budget/lock.ts, as code and password steps use): the reset awaits running code (check → ticket) and password
 * (ticket → bind → session) steps, then revokes their ticket and session. Lock busy past RESET_LOCK_WAIT_MS (or
 * the factor row past the remaining term) — 503 factor_unavailable before approval_consume: request unspent, retry works.
 * No AD link: no outside sign-in, so no lock is needed.
 */
export async function factorReset(core: Core, personId: string, approvalId: string, requestedBy: string): Promise<ResetAnswer> {
  const pid = canonicalUuid(personId), aid = canonicalUuid(approvalId), by = canonicalUuid(requestedBy);
  if (!pid || !aid || !by) return { status: 409, body: { code: "reset_approval_invalid" } };
  const person = await personById(core.db, core.instanceId, pid);
  if (!person) return { status: 404, body: { code: "not_found" } };
  const guid = await outsideAccountKey(core, core.db, pid);
  try {
    if (guid) return await withAccountLock(core.db, core.mutex, guid, (c) => resetTx(core, c, pid, aid, by), RESET_LOCK_WAIT_MS);
    const c = await core.db.connect();
    let broken: Error | undefined;
    try {
      return await resetTx(core, c, pid, aid, by, (e) => { broken = e; });
    } finally {
      c.release(broken);
    }
  } catch (e) {
    if (!(e instanceof LockTimeout) && (e as { code?: string })?.code !== "55P03") throw e;
    core.log.warn("factor_reset_busy", { person_id: pid });
    return UNAVAILABLE;
  }
}

/** Reset transaction on connection c (under the account lock — its connection). onBroken — rollback failed. */
async function resetTx(core: Core, c: pg.PoolClient, pid: string, aid: string, by: string, onBroken?: (e: Error) => void): Promise<ResetAnswer> {
  const now = core.now();
  await c.query("BEGIN");
  try {
    const ok = (await c.query("SELECT approval_consume($1, $2, $3) AS ok", [aid, RESET_ACTION, resetSubjectHash(pid)])).rows[0]?.ok === true;
    if (!ok) {
      await c.query("ROLLBACK");
      core.log.warn("factor_reset_refused", { person_id: pid, reason: "approval_invalid" });
      return { status: 409, body: { code: "reset_approval_invalid" } };
    }
    const ins = await c.query(
      "INSERT INTO mfa_factor_resets (instance_id, person_id, approval_id, at, by) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (approval_id) DO NOTHING",
      [core.instanceId, pid, aid, new Date(now), by]);
    if (!ins.rowCount) {
      await c.query("ROLLBACK");
      return { status: 409, body: { code: "reset_approval_invalid" } };
    }
    const off = await c.query("UPDATE mfa_factors SET disabled_at = $2, disabled_reason = 'support_reset' WHERE person_id = $1 AND disabled_at IS NULL",
      [pid, new Date(now)]);
    const codes = await c.query("DELETE FROM mfa_recovery_codes WHERE person_id = $1", [pid]);
    await clearCodeBudgets(c, pid, await outsideAccountKey(core, c, pid));
    const revoked = Number((await c.query("SELECT mfa_reset_revoke_sessions($1, $2) AS n", [core.instanceId, pid])).rows[0]?.n ?? 0);
    // reset kind — by the spent request's decision (not by the mode now: a request signed in advanced may be executed
    // in basic); the mode at reset goes to the service log. No functions (rolled back) — unknown and basic.
    const has = (await c.query<{ decision: boolean; mode: boolean }>(
      "SELECT to_regprocedure('approval_reset_decision(uuid)') IS NOT NULL AS decision, to_regprocedure('security_mode(text)') IS NOT NULL AS mode")).rows[0];
    const kind = resetKind(has?.decision ? (await c.query("SELECT approval_reset_decision($1) AS d", [aid])).rows[0]?.d : null);
    const mode = has?.mode && (await c.query("SELECT security_mode($1) AS m", [core.instanceId])).rows[0]?.m === "advanced" ? "advanced" : "basic";
    // the event — in the same transaction: no reset without a high alert
    await c.query("INSERT INTO audit_spool (instance_id, event_type, details) VALUES ($1, 'factor', $2::jsonb)",
      [core.instanceId, JSON.stringify({ code: "factor_reset", level: "high", person_id: pid, kind })]);
    // mail past a savepoint: its fault does not undo the reset; not sent (person inactive, login not an email, fault) —
    // mailed false in answer
    let mailed = false;
    await c.query("SAVEPOINT reset_mail");
    try {
      mailed = await queueSecurityMail(c as never, pid, "factor_reset", { time: noticeTime(new Date(now)) }, `factor_reset:${aid}`);
      await c.query("RELEASE SAVEPOINT reset_mail");
    } catch (e) {
      await c.query("ROLLBACK TO SAVEPOINT reset_mail");
      core.log.warn("security_mail_failed", { template: "factor_reset", person_id: pid, sqlstate: (e as { code?: string }).code ?? null });
    }
    await commitOrThrow(c);
    core.log.warn("factor_reset", { person_id: pid, factors_off: off.rowCount ?? 0, codes_removed: codes.rowCount ?? 0, sessions_revoked: revoked, kind, mode, mailed, alert_level: "high" });
    return { status: 200, body: { reset: true, sessions_revoked: Math.max(0, revoked), mailed } };
  } catch (e) {
    try { await c.query("ROLLBACK"); } catch (e2) { onBroken?.(e2 as Error); }
    throw e;
  }
}

/** Calls /v1/factor/* and /v1/recovery/issue in the socket app (api.ts). */
export function registerFactorApi(app: Hono, core: Core): void {
  const kitOr503 = (c: Context): FactorKit | Response => factorsOf(core) ?? answer(c, UNAVAILABLE);

  app.post("/v1/factor/status", async (c) => {
    const b = await jsonBody(c);
    if (!b || !shape(b, ["person_id"]) || !canonicalUuid(b.person_id)) return refuse(c, 400, "bad_request");
    const kit = kitOr503(c);
    if (kit instanceof Response) return kit;
    try {
      const s = await factorStatus(core, kit, String(b.person_id));
      return s ? c.json(s) : refuse(c, 404, "not_found");
    } catch (e) { return failure(core, c, "status", e); }
  });

  // setup start and change: shared steps; first setup — the opt-in rule and refusal already_enrolled, change — proof
  // by code (no opt-in rule). The gateway sends network and support_confirmed in both (one contract); change ignores them.
  const start = async (c: Context, replace: boolean): Promise<Response> => {
    const b = await jsonBody(c);
    const req = ["person_id", "session_auth_time", "network", "support_confirmed", ...(replace ? ["proof"] : [])];
    if (!b || !shape(b, req, ["label"]) || !canonicalUuid(b.person_id) || !isDateTime(b.session_auth_time)
        || (b.network !== "office" && b.network !== "other") || typeof b.support_confirmed !== "boolean" || !isLabel(b.label))
      return refuse(c, 400, "bad_request");
    const proof = replace ? proofCode(b.proof) : null;
    if (replace && !proof) return refuse(c, 400, "bad_request");
    const kit = kitOr503(c);
    if (kit instanceof Response) return kit;
    try {
      const pid = await livePerson(core, b.person_id);
      if (!pid) return refuse(c, 404, "not_found");
      const now = core.now();
      const cfg = kit.config();
      if (!freshEnough(String(b.session_auth_time), cfg.freshLoginMin, now)) return refuse(c, 409, "factor_fresh_login_required");
      const provider = await kit.registry.providerFor();
      const p = enrollable(provider);
      if (!p) return answer(c, UNAVAILABLE);
      // no-factor check (or current code) and the pending write — in the person's queue along with the confirmation
      return await core.mutex.run(enrollQueueKey(pid), async () => {
        if (replace) {
          const bad = await proofProblem(core, provider, pid, proof!, now);
          if (bad) return refuse(c, bad.status, bad.code);
        } else {
          if (await hasActiveFactor(core.db, pid)) return refuse(c, 409, "already_enrolled");
          if (!isAgents(core) && !firstConfirmOk(core.settings.get<unknown>("edge.optin_first_confirm", "office_or_support"), b.network as "office" | "other", b.support_confirmed === true))
            return refuse(c, 409, "factor_first_confirm_required");
        }
        const s = await p.enrollStart(pid, typeof b.label === "string" ? b.label : null, now);
        core.log.info("factor_enroll_started", { person_id: pid, replace, network: b.network as string, support_confirmed: b.support_confirmed === true });
        return c.json({ pending_id: s.pendingId, otpauth_uri: s.otpauthUri, secret_text: s.secretText, expires_at: s.expiresAt });
      });
    } catch (e) { return failure(core, c, replace ? "replace_start" : "enroll_start", e); }
  };
  app.post("/v1/factor/enroll/start", (c) => start(c, false));
  app.post("/v1/factor/replace/start", (c) => start(c, true));

  app.post("/v1/factor/enroll/confirm", async (c) => {
    const b = await jsonBody(c);
    if (!b || !shape(b, ["person_id", "pending_id", "code"]) || !canonicalUuid(b.person_id) || !canonicalUuid(b.pending_id)
        || typeof b.code !== "string" || !CODE.test(b.code))
      return refuse(c, 400, "bad_request");
    const kit = kitOr503(c);
    if (kit instanceof Response) return kit;
    try {
      const p = enrollable(await kit.registry.providerFor());
      if (!p) return answer(c, UNAVAILABLE);
      const pid = canonicalUuid(b.person_id)!, pending = canonicalUuid(b.pending_id)!;
      const now = core.now();
      const r = await core.mutex.run(enrollQueueKey(pid), () => p.enrollConfirm(pid, pending, String(b.code), now));
      if (r.ok) {
        const template: SecurityMailTemplate = r.replaced ? "factor_replaced" : "factor_enrolled";
        await mail(core, core.db, pid, template, now, `${template}:${pending}`);
        // the set-up is committed: a failed alert write is logged (no value) and does not turn it into an error answer
        if (!r.replaced && isAgents(core))
          await core.alerts.alert("factor_enrolled_no_directory", { person_id: pid }).catch((e: unknown) => {
            core.log.warn("factor_alert_failed", { alert: "factor_enrolled_no_directory", person_id: pid, sqlstate: (e as { code?: string })?.code ?? null,
              error: (e as Error)?.name ?? "Error" });
          });
        core.log.info("factor_enrolled", { person_id: pid, replaced: r.replaced });
      } else {
        core.log.info("factor_confirm_refused", { person_id: pid, reason: r.reason });
      }
      return answer(c, enrollConfirmAnswer(r));
    } catch (e) { return failure(core, c, "enroll_confirm", e); }
  });

  app.post("/v1/recovery/issue", async (c) => {
    const b = await jsonBody(c);
    if (!b || !shape(b, ["person_id", "session_auth_time", "proof"]) || !canonicalUuid(b.person_id) || !isDateTime(b.session_auth_time))
      return refuse(c, 400, "bad_request");
    const proof = proofCode(b.proof);
    if (!proof) return refuse(c, 400, "bad_request");
    const kit = kitOr503(c);
    if (kit instanceof Response) return kit;
    try {
      const pid = await livePerson(core, b.person_id);
      if (!pid) return refuse(c, 404, "not_found");
      const now = core.now();
      if (!freshEnough(String(b.session_auth_time), kit.config().freshLoginMin, now)) return refuse(c, 409, "factor_fresh_login_required");
      const provider = await kit.registry.providerFor();
      const p = enrollable(provider) as (EnrollableProvider & { reissueRecovery?: (personId: string, nowMs: number) => Promise<string[] | null> }) | null;
      if (!p || typeof p.reissueRecovery !== "function") return answer(c, UNAVAILABLE);
      const bad = await proofProblem(core, provider, pid, proof, now);
      if (bad) return refuse(c, bad.status, bad.code);
      const codes = await p.reissueRecovery(pid, now);
      if (!codes) return refuse(c, 409, "proof_required");
      await mail(core, core.db, pid, "recovery_reissued", now, `recovery_reissued:${pid}:${now}`);
      core.log.info("recovery_reissued", { person_id: pid });
      return c.json({ recovery_codes: codes });
    } catch (e) { return failure(core, c, "recovery_issue", e); }
  });

  app.post("/v1/factor/reset", async (c) => {
    const b = await jsonBody(c);
    if (!b || !shape(b, ["person_id", "approval_id", "requested_by"]) || !canonicalUuid(b.person_id) || !canonicalUuid(b.approval_id) || !canonicalUuid(b.requested_by))
      return refuse(c, 400, "bad_request");
    try {
      return answer(c, await factorReset(core, String(b.person_id), String(b.approval_id), String(b.requested_by)));
    } catch (e) { return failure(core, c, "reset", e); }
  });
}
