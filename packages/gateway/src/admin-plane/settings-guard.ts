import { summaryEn } from "./approval-summary.ts";
import { raiseSsoLoginStateAlert, type SsoChange } from "./sso-login-watch.ts";
import type { Context } from "hono";
import { alertRecipients, renderMail, approvalsRequired, edgePasswordSource, authcheckReadinessKey, C2_DEFAULT_ACTIONS, canonicalJson, coreChanges, currentAnchors, deliverableRecipients, effectiveMode, log, sendMail, smtpConfig, SmtpFailure, SMTP_TRANSPORT_RE, EXTERNAL_GATE_WOULD_BREAK, externalGate, gateWouldBreak,
         isHumanSession, isWeakening, LDAP_CHANNEL_KEYS, ldapChannelOf, LOGIN_FLAGS, modeOf, openingFlags, pinMatches, policyOf, raiseAlert,
         mfaModeFloorProblems, deployProfile, internalNetworksDefault, securityModeFloor, settingFingerprint, settingsPolicy, stricterMode, type ExternalFlag, type PolicyClass, type PolicyKey, type SecurityMode,
         type Settings, logText, gateAdvice, gateBreakAdvice, PROFILE_UNCONFIRMED, profileAdviceTitle, profileKeyKind, registerCrossCheck } from "@memory/shared";
import { rootLinksModeProblems } from "../default-links.ts";
import { tierOfSetting, type SettingTier } from "@memory/shared/settings-tier";
import type { AdminCaller, App, Caller } from "../context.ts";
import { actorText, adminAppOf, approvalIdOf, externalWeakened, HUMAN_SESSION_REQUIRED, RECOVERY_ACTOR, requireApproval, secondSignatureOn, wouldRequireApproval } from "./approvals.ts";
import { adminPlaneConfigured } from "./db.ts";
import { revokeFactorlessLocalSessions } from "./session.ts";
import { WORKPLACE_FACTOR_SETTING } from "../workplace-factor.ts";
import { edgePrepared, externalContourLock } from "./edge-prepared.ts";
import { humanSessionsHere } from "./human-only.ts";
import { gateFacts, unconfirmedProfile, type UnconfirmedKey } from "./external-gate.ts";
import { READINESS_FAILED, readinessChecks, type ReadinessCheck } from "./readiness.ts";
import { webauthnRpChangeProblem } from "./webauthn-routes.ts";
import { setupModeLifts, setupModeUntil } from "./setup-mode.ts";
import { instanceLocale, trInstance } from "@memory/i18n/context";
import { ALERT } from "../messages/alerts.ts";
import { PERSONAL_ADMIN } from "../messages/personal-admins.ts";
import { tr } from "@memory/i18n/context";
import { R } from "../messages/readiness.ts";
import { ADMIN_REQUEST } from "../messages/admin-requests.ts";

// every door that saves settings runs the cross checks of Settings.assertBatch: the root addresses' hold on the mode joins them
registerCrossCheck(rootLinksModeProblems);

export interface SettingChange { category: string; key: string; value: unknown }
export type GuardResult =
  | { ok: true; wouldRequireApproval?: boolean; approvalId?: string | null }
  | { ok: false; status: 400 | 403 | 409; code: string; message: string; keys: string[]; details?: Record<string, unknown> }
  | { ok: "approval"; response: Response };

export const GUARD_TEXT = {
  setting_not_whitelisted: "This setting cannot be changed in the panel: it is not in the settings policy file",
  setting_immutable: "This setting is set once during installation and cannot be changed through the API or admin panel",
  setting_anchored: "This setting is pinned by the trust anchors: it changes only with a new signed anchor file",
  policy_mismatch: "The settings policy file does not match the trust anchors: settings cannot be changed until the anchors are signed again",
} as const;

export function weakenRuleOf(p: PolicyKey, inForce: boolean): string | null {
  if (p.class === "anchored" && !inForce) return p.weaken && p.weaken !== "any" ? p.weaken : "any";
  return p.weaken;
}

const effectiveIn = (s: Pick<Settings, "meta">, path: string, v: unknown): unknown =>
  (v === null || v === undefined ? (path === "access.internal_networks" ? [...internalNetworksDefault(deployProfile())] : s.meta(path).defaultValue) : v);
const effective = (app: App, path: string, v: unknown): unknown => effectiveIn(app.settings, path, v);

const beforeIn = (s: Settings, path: string): unknown => effectiveIn(s, path, s.meta(path).secret ? s.rawValue(path) : s.get<unknown>(path, null));
const beforeOf = (app: App, path: string): unknown => beforeIn(app.settings, path);

export { externalContourLock };

export async function securityModeInTx(app: Pick<App, "instanceId">, q: Pick<App["db"]["control"], "query">): Promise<SecurityMode> {
  await q.query("SELECT pg_advisory_xact_lock_shared(hashtext('security_mode'), hashtext($1))", [app.instanceId]);
  const has = (await q.query("SELECT to_regprocedure('security_mode(text)') IS NOT NULL AS ok")).rows[0]?.ok === true;
  const m = has ? (await q.query("SELECT security_mode($1) AS m", [app.instanceId])).rows[0]?.m : null;
  return stricterMode(modeOf(m ?? null), securityModeFloor());
}

export const SECURITY_MODE_CHANGED = {
  code: "conflict", reason: "security_mode_changed",
  get message() { return tr(ADMIN_REQUEST.security_mode_changed_settings); },
} as const;

export function equalsPin(app: Pick<App, "appSecret">, path: string, value: unknown): boolean {
  const pin = currentAnchors().settingsPins?.[path];
  if (!pin) return false;
  return "hmac" in pin ? pinMatches(app.appSecret, path, value ?? null, pin.hmac) : canonicalJson(value ?? null) === canonicalJson(pin.value);
}

export function weakenedBy(app: App, changes: readonly SettingChange[]): { keys: string[]; always: boolean } {
  const inForce = currentAnchors().inForce;
  const keys: string[] = [];
  let always = false;
  for (const ch of changes) {
    const path = `${ch.category}.${ch.key}`;
    const p = policyOf(path);
    if (!p || (inForce && p.class === "anchored")) continue;
    const before = beforeOf(app, path);
    if (isWeakening(weakenRuleOf(p, inForce), before, effective(app, path, ch.value))) {
      keys.push(path);
      if (p.always) always = true;
    }
  }
  return { keys, always };
}

export interface ReadinessNeed {
  key: string;
  ok: string[];
  notFail: string[];
  anyOk?: string[];
  okWhileNotFail?: Record<string, string[]>;
}
export function readinessNeeded(app: App, changes: readonly SettingChange[]): ReadinessNeed[] {
  const out: ReadinessNeed[] = [];
  for (const ch of changes) {
    const path = `${ch.category}.${ch.key}`, v = effective(app, path, ch.value), now = app.settings.get<unknown>(path, null);
    if (path === "admin.webauthn_required" && v === true && now !== true) out.push({ key: path, ok: ["sso", "directory", "admin_keys", "breakglass"], notFail: [] });
    if (path === "admin.second_signature" && v === "on" && now !== "on") out.push({ key: path, ok: ["conditional"], notFail: ["listeners", "signers"] });
    if (path === "admin.local_login" && v !== "open" && now === "open") out.push({
      key: path, ok: [], notFail: ["listeners"], anyOk: ["sso", "breakglass"], okWhileNotFail: { sso: ["admins"] },
    });
    // a required second factor only when every enabled local administrator has one (or local sign-in is off)
    if (path === "admin.local_totp_required" && v === true && now !== true) out.push({ key: path, ok: ["local_admin_factor"], notFail: [] });
  }
  return out;
}

export function unmetReadiness(checks: readonly ReadinessCheck[], needs: readonly ReadinessNeed[]): ReadinessCheck[] {
  const byId = new Map(checks.map((x) => [x.id, x]));
  const failed = new Map<string, ReadinessCheck>();
  const miss = (id: string): ReadinessCheck => byId.get(id) ?? { id, status: "fail", title: tr(R.checkDidNotPass, { id }) };
  for (const n of needs) {
    for (const id of n.ok) { const x = miss(id); if (x.status !== "ok") failed.set(id, { ...x, status: "fail" }); }
    for (const id of n.notFail) { const x = miss(id); if (x.status === "fail") failed.set(id, x); }
    if (n.anyOk) {
      const blockers = new Map(Object.entries(n.okWhileNotFail ?? {}));
      const failuresByAlternative = n.anyOk.map((id): ReadinessCheck[] => {
        const x = miss(id);
        if (x.status !== "ok") return [{ ...x, status: "fail" }];
        return (blockers.get(id) ?? []).map(miss).filter((check) => check.status === "fail");
      });
      if (failuresByAlternative.every((rows) => rows.length > 0)) {
        for (const x of failuresByAlternative.flat()) failed.set(x.id, x);
      }
    }
  }
  return [...failed.values()];
}

const brief = (v: unknown): string => { const j = canonicalJson(v ?? null); return j.length > 40 ? `${j.slice(0, 39)}…` : j; };

export function weakenSummary(app: App, changes: readonly SettingChange[], keys: readonly string[]): string {
  const parts: string[] = [];
  for (const path of keys) {
    const ch = changes.find((x) => `${x.category}.${x.key}` === path);
    if (!ch) continue;
    const before = beforeOf(app, path), after = effective(app, path, ch.value);
    const mode = auditMode(path);
    if (mode === "keys_only") parts.push(summaryEn("weaken_changed", { path }));
    else if (mode === "fingerprint" || app.settings.meta(path).secret)
      parts.push(summaryEn("weaken_fingerprint", { path, before: settingFingerprint(app.appSecret, before).slice(0, 8), after: settingFingerprint(app.appSecret, after).slice(0, 8) }));
    else parts.push(`${path}: ${brief(before)} → ${brief(after)}`);
  }
  const out = summaryEn("weaken", { parts: parts.join("; ") });
  return out.length > 300 ? `${out.slice(0, 299)}…` : out;
}

export async function check(c: Context, changes: readonly SettingChange[], app0?: App,
                            o: { /** sealed with a second-signature request this batch makes (approvals.ts approvedConditionsOf) */ approvalConditions?: readonly string[] } = {}): Promise<GuardResult> {
  const app = app0 ?? adminAppOf(c);
  if (!app) throw new Error("settingsGuard.check: the request is not bound to an application. Pass app on the main listener");
  const policy = settingsPolicy();
  const anchors = currentAnchors();
  const paths = changes.map((ch) => `${ch.category}.${ch.key}`);
  const unknown = paths.filter((p) => !policy.keys[p]);
  if (unknown.length) return { ok: false, status: 403, code: "setting_not_whitelisted", message: GUARD_TEXT.setting_not_whitelisted, keys: unknown, details: { keys: unknown } };
  const immutable = paths.filter((p) => policy.keys[p]!.class === "immutable");
  if (immutable.length) return { ok: false, status: 403, code: "setting_not_whitelisted", message: GUARD_TEXT.setting_immutable, keys: immutable, details: { keys: immutable } };
  if (anchors.inForce && anchors.settingsPolicySha256 !== policy.sha256)
    return { ok: false, status: 403, code: "policy_mismatch", message: GUARD_TEXT.policy_mismatch, keys: paths, details: { keys: paths } };
  const anchored = changes.filter((ch) => policy.keys[`${ch.category}.${ch.key}`]!.class === "anchored" && !equalsPin(app, `${ch.category}.${ch.key}`, ch.value))
    .map((ch) => `${ch.category}.${ch.key}`);
  if (anchors.inForce && anchored.length)
    return { ok: false, status: 403, code: "setting_anchored", message: GUARD_TEXT.setting_anchored, keys: anchored, details: { keys: anchored } };

  const own = await ownStepsRefusal(app, (c.get("caller") as Caller | undefined) ?? null, changes, { lifted: () => noteReadinessLift(changes) });
  if (own) return own;

  const contour = await contourCheck(c, app, changes);
  if (contour) return contour;

  const floor = await mfaFloorRefusal(app, changes);
  if (floor) return floor;

  const approvalId = approvalIdOf(c);
  if (approvalId) return { ok: true, approvalId };
  const weak = weakenedBy(app, changes);
  if (!weak.keys.length) return { ok: true };
  const subject = changes.some((ch) => ch.category === "edge" && ch.key === "mfa_mode") ? "edge.mfa_mode" : undefined;
  const res = await requireApproval(c, "settings_weaken", () => weakenSummary(app, changes, weak.keys), { app, always: weak.always, ...(subject ? { subject } : {}),
                                                                                                         ...(o.approvalConditions?.length ? { conditions: o.approvalConditions } : {}) });
  if (res) return { ok: "approval", response: res };
  return { ok: true, wouldRequireApproval: wouldRequireApproval(c) };
}

/**
 * The steps of a settings save that belong to single keys: the relying-party name of the administrators' security keys and
 * the readiness checks that keep administrators from locking themselves out. The directory check is made with the
 * caller's own directory link; a caller without one fails it. While setup mode is open, for the system key (and for
 * provisioning: `automation`) it is made for the administrators instead: it passes when at least one memory
 * administrator is found in the directory — the lock-out protection stays, only the who-restriction goes.
 */
export async function ownStepsRefusal(app: App, caller: Caller | null, changes: readonly SettingChange[],
                                      o: { automation?: boolean; lifted?: (keys: string[]) => void } = {}): Promise<GuardResult | null> {
  const rp = changes.find((ch) => ch.category === "admin" && ch.key === "webauthn_rp_id");
  if (rp && adminPlaneConfigured(app)) {
    const problem = await webauthnRpChangeProblem(app, effective(app, "admin.webauthn_rp_id", rp.value));
    if (problem !== null) return { ok: false, status: 409, code: "conflict", message: problem, keys: ["admin.webauthn_rp_id"], details: { keys: ["admin.webauthn_rp_id"] } };
  }
  const needs = readinessNeeded(app, changes);
  if (!needs.length) return null;
  const overlay = new Map(changes.map((ch) => [`${ch.category}.${ch.key}`, effective(app, `${ch.category}.${ch.key}`, ch.value)] as const));
  let failed = unmetReadiness(await readinessChecks(app, caller, { overlay }), needs);
  const signIn = needs.some((n) => externalSignInKey(n.key)) && (externalSideOn(app) || await edgePrepared(app.db.control, app.instanceId));
  if (failed.some((f) => f.id === "directory") && !caller?.admin?.personId && !signIn && (o.automation === true || await setupModeLifts(app, caller?.admin))) {
    failed = unmetReadiness(await readinessChecks(app, caller, { overlay, anyAdministrator: true }), needs);
    if (!failed.length) o.lifted?.(needs.map((n) => n.key));
  }
  if (!failed.length) return null;
  const body = READINESS_FAILED(failed);
  return { ok: false, status: 409, code: body.code, message: body.message, keys: needs.map((n) => n.key), details: body.details };
}

const readinessLifted = new WeakSet<readonly SettingChange[]>();
/** The readiness check of this batch passed only because setup mode was open (check → ownStepsRefusal). */
export function noteReadinessLift(changes: readonly SettingChange[]): void { readinessLifted.add(changes); }

/**
 * Inside the save transaction: a batch whose readiness check passed only because setup mode was open is accepted only
 * while setup mode is still open under the shared lock; otherwise the check runs again without the lift (`rerun`) and
 * its refusal is the answer. A batch that needed no lift reads nothing.
 */
export async function readinessLiftRecheck(app: Pick<App, "db" | "instanceId">, changes: readonly SettingChange[], q: Pick<App["db"]["control"], "query">,
                                           rerun: () => Promise<GuardResult | null>): Promise<GuardResult | null> {
  if (!readinessLifted.has(changes)) return null;
  readinessLifted.delete(changes);
  if (await setupModeUntil(app, q)) return null;
  return rerun();
}

export async function mfaFloorRefusal(app: App, changes: readonly SettingChange[]): Promise<GuardResult | null> {
  const mfa = changes.find((ch) => ch.category === "edge" && ch.key === "mfa_mode");
  if (!mfa) return null;
  const want = effective(app, "edge.mfa_mode", mfa.value);
  // a name of its own: the short context name of this file is kept for the alert pools of raiseAlert alone
  // (alert-pool-guard, audit-pool-boundary)
  const modeCheck = { db: app.db.control, instanceId: app.instanceId, changed: new Set(["edge.mfa_mode"]),
    future: (path: string) => (path === "edge.mfa_mode" ? want : effective(app, path, app.settings.get<unknown>(path, null))),
    current: (path: string) => effective(app, path, app.settings.get<unknown>(path, null)) };
  // the floor of the anchors, then the product's live root addresses (default-links.ts); Settings.assertBatch checks
  // both again under the lock, where they are registered as cross checks
  const problems = [...await mfaModeFloorProblems(modeCheck), ...await rootLinksModeProblems(modeCheck)];
  if (!problems.length) return null;
  return { ok: false, status: 400, code: "invalid_argument", message: tr(ADMIN_REQUEST.settings_not_saved_list, { problems: problems.map((p) => `${p.key} — ${p.message}`).join("; ") }),
           keys: ["edge.mfa_mode"], details: { problems: problems.map(({ key, code, message }) => ({ key, code, message })) } };
}

/** A GET /settings item with its informational profile tier and policy metadata (OpenAPI SettingItem). */
export interface Annotated { tier: SettingTier; class?: PolicyClass; pinned?: boolean; db_differs?: boolean; weaken_needs_approval?: boolean }

export function annotate<T extends { category: string; key: string }>(list: T[], app?: Pick<App, "settings">): Array<T & Annotated> {
  const policy = settingsPolicy();
  const inForce = currentAnchors().inForce;
  const on = app ? secondSignatureOn(app) : false;
  return list.map((row) => {
    const tier = tierOfSetting(row.category, row.key);
    const p = policy.keys[`${row.category}.${row.key}`];
    if (!p) return { ...row, tier };
    const rule = weakenRuleOf(p, inForce);
    return { ...row, tier, class: p.class, weaken_needs_approval: rule !== null && p.class !== "immutable" && on };
  });
}

export function auditMode(key: string): "legacy" | "fingerprint" | "value" | "keys_only" {
  return policyOf(key)?.audit ?? "legacy";
}

export function settingAuditDetails(app: Pick<App, "appSecret">, key: string, before: unknown, after: unknown,
                                    o: { secret?: boolean; wouldRequireApproval?: boolean } = {}): Record<string, unknown> {
  const mode = auditMode(key);
  const base: Record<string, unknown> = { op: "setting_change", key, ...(o.wouldRequireApproval ? { would_require_approval: true } : {}) };
  if (mode === "keys_only") return base;
  if (mode === "fingerprint" || o.secret) return { ...base, fingerprint: settingFingerprint(app.appSecret, after) };
  if (mode === "value") return { ...base, old: before ?? null, new: after ?? null };
  return base;
}

interface LdapPlainAfter { keys: string[]; flags: string[] }
interface AfterSave { weakened: string[]; auth: string | null; recipientsBefore: string[]; openCheckWeakened: string[]; mode: SecurityMode | null; ldapPlain: LdapPlainAfter | null;
                     /** ldap.enabled goes from true to false: from then on a personal administrator is confirmed on the server */
                     directoryOff: boolean;
                     /** basic: the advice-kind reasons this batch was saved with (contourCheck) */
                     advice: SaveAdvice[] }
const afterSave = new WeakMap<readonly SettingChange[], AfterSave>();

/**
 * A reason of the advice kind a save in basic went through with: its code (the gate's reason, or
 * external_profile_unconfirmed), what is weaker in one sentence, the settings behind it. problems: the unconfirmed profile
 * as the refusal of advanced gives it (keys, shown values, the default; a secret only as set or not).
 */
export interface SaveAdvice { code: string; title: string; keys: string[]; problems?: readonly UnconfirmedKey[] }
const addAdvice = (list: SaveAdvice[], a: SaveAdvice): void => {
  const same = list.find((x) => x.code === a.code);
  if (!same) { list.push(a); return; }
  for (const k of a.keys) if (!same.keys.includes(k)) same.keys.push(k);
};
/** The advice the last check of this batch found (empty when none); read before settingsSaved, which forgets the batch. */
export const saveAdviceOf = (changes: readonly SettingChange[]): readonly SaveAdvice[] => afterSave.get(changes)?.advice ?? [];

export const SM_TEXT = {
  external_gate_closed: "The external perimeter gates are not green, so the perimeter cannot open yet",
  external_profile_unconfirmed: "The external perimeter core keys are weaker than the baseline. Confirm them explicitly in the “Readiness” confirmations before opening the perimeter",
} as const;

const isChannelKey = (path: string): boolean => path.startsWith("smtp.") || path === "admin.alert_recipients";

const HIGH_ANCHORED = (path: string): boolean =>
  /^(ldap|oidc|smtp|admin)\./.test(path) || path === "access.trusted_proxies" || path === "access.system_key_networks" || path === "access.internal_networks";

async function gateRefused(app: App, a: AdminCaller | undefined, problems: ReadonlyArray<{ key: string; flag: string; condition: string }>): Promise<void> {
  await raiseAlert({ control: app.db.control, audit: app.db.audit }, { instanceId: app.instanceId, level: "high", code: "external_gate_refused",
    summary: trInstance(ALERT.gateBatchRefused, { keys: [...new Set(problems.map((p) => p.key))].slice(0, 6).join(", "), who: a?.login ? trInstance(ALERT.ldapPlainWho, { who: a.login }) : "" }).slice(0, 300),
    details: { keys: [...new Set(problems.map((p) => p.key))], ...(a?.login ? { admin_login: a.login } : {}), ...(a?.authMethod ? { auth: a.authMethod } : {}) } });
}

/**
 * What the external sign-in reads to decide who signs in from outside: the view `v_authcheck_settings` of the sign-in
 * check service — every `ldap.*` row, every `edge.*` row, `admin.webauthn_required` and `admin.webauthn_min_keys` (its
 * two other keys decide nothing about who signs in: `access.test_sessions` is a stand switch, `locale.language` the
 * language of the e-mails the service queues). While the external sign-in is prepared (`edge_prepared`,
 * the state the group "after edge" turns on) setup mode lifts none of them; before that, on a first installation, the
 * directory keys stay lifted. The identity provider (`oidc.*`, `admin.oidc_*`) is not read by the external sign-in.
 */
export const EXTERNAL_SIGN_IN_KEYS: readonly (string | RegExp)[] = [/^ldap\./, /^edge\./, "admin.webauthn_required", "admin.webauthn_min_keys"];
export const externalSignInKey = (path: string): boolean => EXTERNAL_SIGN_IN_KEYS.some((k) => (typeof k === "string" ? k === path : k.test(path)));
/**
 * The external sign-in counts as prepared for EXTERNAL_SIGN_IN_KEYS when the host's mark (`edge_prepared`) is there OR
 * the external side is switched on (`edge.login_enabled`, `edge.export_enabled`): the mark comes from a periodic host
 * check, and there is no window between a person switching the external side on and these keys being held.
 */
export const externalSignInHeld = (prepared: boolean, login: unknown, exported: unknown): boolean => prepared || login === true || exported === true;
/** The same, with the switches as the process holds them (the mark is read only when they are off). */
export const externalSideOn = (app: Pick<App, "settings">): boolean =>
  externalSignInHeld(false, app.settings.get<unknown>("edge.login_enabled", false), app.settings.get<unknown>("edge.export_enabled", false));

/**
 * The transitions the installer on the server may make without a person (POST /cli/edge, edge-open.ts): the export
 * and sign-in from outside switched from not-on to on, and — only in a batch that switches sign-in on, or while sign-in
 * is on (`signInOn`: as contourCheck reads it under the lock, never taken from the batch; the installer's later chance,
 * writing-default.ts) — the items the product itself adds to such a batch: edge.c2_actions from an empty list to exactly
 * C2_DEFAULT_ACTIONS, edge.quota_mode from observe to enforce, edge.c2_enabled from not-on to on next to those actions. Compared by value; a
 * key that is named but moves another way is not on the list. The paths of `list` that are allowed.
 */
export function installerTransitions(list: ReadonlyArray<{ path: string; before: unknown; after: unknown }>, o: { signInOn?: boolean } = {}): Set<string> {
  const allowed = new Set<string>();
  const on = (x: { before: unknown; after: unknown }) => x.before !== true && x.after === true;
  const rows: Partial<Record<string, { before: unknown; after: unknown }>> = Object.fromEntries(list.map((x) => [x.path, x]));
  for (const flag of ["edge.export_enabled", "edge.login_enabled"]) { const x = rows[flag]; if (x && on(x)) allowed.add(flag); }
  // sign-in named in the batch must itself be allowed (switched on); sign-in already on counts only when the batch leaves it alone
  const signIn = rows["edge.login_enabled"];
  if (!allowed.has("edge.login_enabled") && !(o.signInOn === true && !signIn)) return allowed;
  const { "edge.c2_actions": actions, "edge.quota_mode": quota, "edge.c2_enabled": c2 } = rows;
  // the actions only over an empty list (absent, null or []): never over a list a person set
  const emptyBefore = (v: unknown): boolean => v === undefined || v === null || (Array.isArray(v) && v.length === 0);
  if (actions && emptyBefore(actions.before) && canonicalJson(actions.after ?? null) === canonicalJson([...C2_DEFAULT_ACTIONS])) allowed.add("edge.c2_actions");
  if (quota && quota.before === "observe" && quota.after === "enforce") allowed.add("edge.quota_mode");
  if (c2 && on(c2) && allowed.has("edge.c2_actions")) allowed.add("edge.c2_enabled");
  return allowed;
}

/**
 * The advice-kind conditions of an open flag a batch would break (basic; gateBreakAdvice over the batch as contourCheck
 * reads it): pure — no alert, nothing written. The provisioning dry run asks it so that it answers as the real run would
 * (403 human_session_required for a caller that is not a person); empty outside basic.
 */
export async function breakAdviceOf(s: Settings, changes: readonly SettingChange[], mode: SecurityMode): Promise<Array<{ key: string; flag: string; condition: string }>> {
  const current = (p: string): unknown => s.effective(p);
  const next = new Map(changes.map((ch) => { const path = `${ch.category}.${ch.key}`; return [path, effectiveIn(s, path, ch.value)] as const; }));
  const future = (p: string): unknown => (next.has(p) ? next.get(p) : current(p));
  return gateBreakAdvice(future, current, new Set(next.keys()), mode, await edgePasswordSource());
}

/**
 * The second factor of the workplace sign-in by e-mail and password: switching the requirement off is a personal
 * administrator's decision on every writer (the panel, the provisioning file and its dry run, the command line), in every
 * mode; setup mode lifts nothing here. Switching it on is an ordinary change. In advanced the second signature stays (a
 * weakening). `a` — the administrator calling (none for provisioning), `s` — the settings the batch is judged against.
 */
export function workplaceFactorOffRefusal(a: AdminCaller | undefined, s: Settings, changes: readonly SettingChange[]): GuardResult | null {
  if (isHumanSession(a)) return null;
  const off = changes.some((ch) => `${ch.category}.${ch.key}` === WORKPLACE_FACTOR_SETTING
    && beforeIn(s, WORKPLACE_FACTOR_SETTING) === true && effectiveIn(s, WORKPLACE_FACTOR_SETTING, ch.value) !== true);
  return off
    ? { ok: false, status: 403, code: "human_session_required", message: HUMAN_SESSION_REQUIRED.message, keys: [WORKPLACE_FACTOR_SETTING],
        details: { keys: [WORKPLACE_FACTOR_SETTING] } }
    : null;
}

export async function contourCheck(c: Context, app: App, changes: readonly SettingChange[],
                                   o: { settings?: Settings; q?: Pick<App["db"]["control"], "query">; mode?: SecurityMode; recovery?: boolean;
                                        /** Provisioning (no caller): whether setup mode is open for it, read by the caller under the same transaction. */
                                        automation?: boolean; lifted?: (keys: string[]) => void;
                                        /** The installer on the server (no caller): only installerTransitions leave the personal-session
                                         *  requirement; every other item of the batch needs a person, setup mode is not read, and outside
                                         *  basic nothing is taken out. */
                                        installer?: boolean } = {}): Promise<GuardResult | null> {
  const a = (c.get("caller") as { admin?: AdminCaller } | undefined)?.admin;
  const s = o.settings ?? app.settings;
  const current = (p: string): unknown => s.effective(p);
  const list = changes.map((ch) => { const path = `${ch.category}.${ch.key}`; return { path, before: beforeIn(s, path), after: effectiveIn(s, path, ch.value) }; });
  const next = new Map(list.map((x) => [x.path, x.after] as const));
  const future = (p: string): unknown => (next.has(p) ? next.get(p) : current(p));
  const changed = new Set(list.map((x) => x.path));
  const mode: SecurityMode = o.mode ?? effectiveMode(app.settings);

  // the variant of the outside password (the verified edge document): without a directory no gate condition or group
  // entry names a directory key
  const variant = await edgePasswordSource();
  const broken = gateWouldBreak(future, current, changed, mode, variant);
  if (broken.length) {
    await gateRefused(app, a, broken);
    const keys = [...new Set(broken.map((b) => b.key))];
    return { ok: false, status: 409, code: EXTERNAL_GATE_WOULD_BREAK, message: tr(ADMIN_REQUEST.external_gate_would_break), keys,
             details: { keys, problems: broken.map((b) => ({ key: b.key, flag: b.flag, condition: b.condition })) } };
  }
  // basic: a change that breaks an advice-kind condition of an open flag is saved with the advice — when a person in their
  // own session makes it. Such a change was refused to everyone at BASE (external_gate_would_break): nobody else may make
  // it, and setup mode lifts nothing here (the order: needed, then the person, then the advice)
  const advice: SaveAdvice[] = [];
  const breakAdvice = gateBreakAdvice(future, current, changed, mode, variant);
  if (breakAdvice.length && !isHumanSession(a)) {
    // the high alert of a refused weakening of an open gate, as at BASE (there this was external_gate_would_break)
    await gateRefused(app, a, breakAdvice);
    const keys = [...new Set(breakAdvice.map((b) => b.key))];
    return { ok: false, status: 403, code: "human_session_required", message: HUMAN_SESSION_REQUIRED.message, keys, details: { keys, groups: ["1b"] } };
  }
  for (const b of breakAdvice)
    for (const w of gateAdvice(future, b.flag, mode, variant)) if (w.id === `setting_${b.condition}`) addAdvice(advice, { code: w.id, title: w.title, keys: [...(w.keys ?? [])] });

  const factorOff = workplaceFactorOffRefusal(a, s, changes);
  if (factorOff) return factorOff;

  const basic = mode === "basic";
  const prepared = await edgePrepared(o.q ?? app.db.control, app.instanceId, { inTx: !!o.q });
  const core = coreChanges(list, current, { edgePrepared: prepared, humanSessions: humanSessionsHere(), passwordSource: variant });
  const installer = o.installer === true;
  if (installer && !basic)
    return { ok: false, status: 403, code: "human_session_required", message: tr(ADMIN_REQUEST.human_session_required), keys: list.map((x) => x.path),
             details: { keys: list.map((x) => x.path), groups: ["1"] } };
  // the installer: what is not on its closed list needs a person, a core key or not
  const allowed = installer ? installerTransitions(list, { signInOn: current("edge.login_enabled") === true }) : null;
  const needHuman = o.recovery ? core.filter((x) => x.group === "1")
    : allowed ? list.filter((x) => !allowed.has(x.path)).map((x) => core.find((k) => k.key === x.path) ?? { key: x.path, group: "1" as const, before: x.before, after: x.after })
    : core;
  if (basic && needHuman.length && !isHumanSession(a)) {
    // setup mode: the rule gives way for the system key and for provisioning, and for nobody else — and only for the keys
    // of the group "always". The external perimeter (group 1: opening it, widening who signs in from outside; group 1b:
    // weakening its protections while it is open) always needs a person.
    // while the external sign-in is prepared, also what decides who signs in from outside (EXTERNAL_SIGN_IN_KEYS)
    // the switches of this transaction's settings; turning them on in the same batch needs a person anyway (group 1)
    const held = externalSignInHeld(prepared, current("edge.login_enabled"), current("edge.export_enabled"));
    const perimeter = needHuman.some((x) => x.group !== "always" || (held && externalSignInKey(x.key)));
    const lifted = !installer && !perimeter && (o.automation !== undefined ? o.automation : await setupModeLifts(app, a, o.q));
    if (!lifted)
      return { ok: false, status: 403, code: "human_session_required", message: HUMAN_SESSION_REQUIRED.message, keys: needHuman.map((x) => x.key),
               details: { keys: needHuman.map((x) => x.key), groups: [...new Set(needHuman.map((x) => x.group))] } };
    o.lifted?.(needHuman.map((x) => x.key));
  }

  const opening = new Set<ExternalFlag>(openingFlags(list));
  if (core.some((x) => x.group === "1" && !x.key.endsWith("_enabled"))) for (const f of LOGIN_FLAGS) if (current(f) === true) opening.add(f);
  if (opening.size) {
    const pending = list.filter((x) => authcheckReadinessKey(x.path) && canonicalJson(x.before ?? null) !== canonicalJson(x.after ?? null)).map((x) => x.path);
    const facts = { ...(await gateFacts(app, { get: future })), ...(pending.length ? { authcheckSettingsPending: pending } : {}) };
    const failed = [...opening].flatMap((flag) => externalGate(future, facts, flag, mode));
    if (failed.length)
      return { ok: false, status: 409, code: "external_gate_closed", message: `${SM_TEXT.external_gate_closed}: ${failed[0]!.title}`.slice(0, 500), keys: [...opening],
               details: { reason: failed[0]!.reason, failed: failed.map((f) => ({ flag: f.flag, reason: f.reason, title: f.title, ...(f.keys ? { keys: [...f.keys] } : {}) })) } };
    const unconfirmed = await unconfirmedProfile(app, [...opening], future, s, o.q ?? app.db.control);
    // refused as at BASE (the whole profile) when one of its keys is needed in the mode: every key in advanced, the second
    // factor in basic too (PROFILE_NEEDED_KEYS)
    if (unconfirmed.some((u) => profileKeyKind(u.key, mode) === "needed"))
      return { ok: false, status: 409, code: "external_profile_unconfirmed", message: SM_TEXT.external_profile_unconfirmed, keys: unconfirmed.map((u) => u.key),
               details: { keys: unconfirmed.map((u) => u.key), problems: unconfirmed } };
    // basic: what only advice keeps closed opens; the advice is said (the answer, the audit record) — the profile with its data
    for (const flag of opening)
      for (const w of gateAdvice(future, flag, mode, facts.passwordSource ?? variant)) addAdvice(advice, { code: w.id, title: w.title, keys: [...(w.keys ?? [])] });
    if (unconfirmed.length)
      addAdvice(advice, { code: PROFILE_UNCONFIRMED, title: profileAdviceTitle(unconfirmed.map((u) => u.key)), keys: unconfirmed.map((u) => u.key), problems: unconfirmed });
  }

  const recipients = current("admin.alert_recipients");
  const ocWeak = list.filter((x) => x.path.startsWith("open_check.") && isWeakening(policyOf(x.path)?.weaken ?? null, x.before, x.after)).map((x) => x.path);
  const inForce = currentAnchors().inForce;
  const always = list.filter((x) => {
    const p = policyOf(x.path);
    return !!p && p.always === true && !(inForce && p.class === "anchored") && isWeakening(weakenRuleOf(p, inForce), x.before, x.after);
  }).map((x) => x.path);
  const prev = afterSave.get(changes);
  const union = (a: readonly string[] | undefined, b: readonly string[]): string[] => [...new Set([...(a ?? []), ...b])];
  afterSave.set(changes, { weakened: union(prev?.weakened, [...core.map((x) => x.key), ...always]), auth: a?.authMethod ?? prev?.auth ?? null,
                           openCheckWeakened: union(prev?.openCheckWeakened, ocWeak),
                           recipientsBefore: union(prev?.recipientsBefore, Array.isArray(recipients) ? recipients.map(String).filter(Boolean) : []),
                           mode: o.mode ?? prev?.mode ?? null,
                           ldapPlain: ldapPlainAfter(list, future, mode),
                           // the advice of this check (the last one asked for the batch is the one that holds)
                           advice,
                           directoryOff: prev?.directoryOff === true || list.some((x) => x.path === "ldap.enabled" && x.before === true && x.after !== true) });
  return null;
}

/**
 * What the save applies to a batch that opens writing from outside (edge.c2_enabled), as contourCheck does, without its
 * alert and without the person rule: the gate of the flag on the settings after the batch (the services, the anchors, the
 * conditions of sign-in and of writing, the executor of calls and its listener) and the profile of the flag. The product
 * asks it before it adds writing to a batch that opens sign-in (writing-default.ts): a batch it would refuse gets nothing.
 * failed and unconfirmed: what refuses in the mode; advice: in basic, what the save would go through with (the advice of
 * the flag, and the unconfirmed profile when none of its keys is needed in basic — it is then not in unconfirmed).
 */
export async function c2OpeningProblems(app: App, changes: readonly SettingChange[], mode: SecurityMode):
    Promise<{ failed: ReturnType<typeof externalGate>; unconfirmed: Awaited<ReturnType<typeof unconfirmedProfile>>; advice: SaveAdvice[] }> {
  const s = app.settings;
  const list = changes.map((ch) => { const path = `${ch.category}.${ch.key}`; return { path, before: beforeIn(s, path), after: effectiveIn(s, path, ch.value) }; });
  const next = new Map(list.map((x) => [x.path, x.after] as const));
  const current = (p: string): unknown => s.effective(p);
  const future = (p: string): unknown => (next.has(p) ? next.get(p) : current(p));
  const pending = list.filter((x) => authcheckReadinessKey(x.path) && canonicalJson(x.before ?? null) !== canonicalJson(x.after ?? null)).map((x) => x.path);
  const facts = { ...(await gateFacts(app, { get: future })), ...(pending.length ? { authcheckSettingsPending: pending } : {}) };
  const failed = externalGate(future, facts, "edge.c2_enabled", mode);
  const unconfirmed = await unconfirmedProfile(app, ["edge.c2_enabled"], future);
  const advice: SaveAdvice[] = gateAdvice(future, "edge.c2_enabled", mode, facts.passwordSource ?? await edgePasswordSource())
    .map((w) => ({ code: w.id, title: w.title, keys: [...(w.keys ?? [])] }));
  // advice only when no key of it is needed in the mode (the second factor stays needed in basic: PROFILE_NEEDED_KEYS)
  if (unconfirmed.length && !unconfirmed.some((u) => profileKeyKind(u.key, mode) === "needed")) {
    advice.push({ code: PROFILE_UNCONFIRMED, title: profileAdviceTitle(unconfirmed.map((u) => u.key)), keys: unconfirmed.map((u) => u.key), problems: unconfirmed });
    return { failed, unconfirmed: [], advice };
  }
  return { failed, unconfirmed, advice };
}

export function ldapPlainAfter(list: ReadonlyArray<{ path: string; before: unknown; after: unknown }>, future: (p: string) => unknown, mode: SecurityMode): LdapPlainAfter | null {
  const flags = LOGIN_FLAGS.filter((f) => future(f) === true);
  if (!flags.length || ldapChannelOf(future, mode).channel !== "plain") return null;
  const keys = list.filter((x) => (LOGIN_FLAGS as readonly string[]).includes(x.path) ? x.before !== true && x.after === true
    : (LDAP_CHANNEL_KEYS as readonly string[]).includes(x.path) && canonicalJson(x.before ?? null) !== canonicalJson(x.after ?? null))
    .map((x) => x.path);
  return keys.length ? { keys, flags: [...flags] } : null;
}

export async function settingsSaved(app: App, changes: readonly SettingChange[], who: string | null, ssoChange?: SsoChange): Promise<void> {
  if (ssoChange?.before === true && ssoChange.after !== true && ssoChange.state) await raiseSsoLoginStateAlert(app, ssoChange.state);
  const memo = afterSave.get(changes);
  afterSave.delete(changes);
  const ctx = { control: app.db.control, audit: app.db.audit };
  // a required second factor ends the local sessions issued without one (also when the value is saved again)
  if (changes.some((ch) => ch.category === "admin" && ch.key === "local_totp_required" && effective(app, "admin.local_totp_required", ch.value) === true))
    await revokeFactorlessLocalSessions(app);
  const basic = memo?.mode ? memo.mode === "basic" : !approvalsRequired(app);
  const paths = changes.map((ch) => `${ch.category}.${ch.key}`);
  const pre = takePreMail(changes);
  if (basic && memo?.weakened.length) await externalWeakened(app, { keys: memo.weakened, admin_login: who, auth: memo.auth, ...(pre ? { old_transport_mail: pre } : {}) });
  if (memo?.ldapPlain)
    await raiseAlert(ctx, { instanceId: app.instanceId, level: "high", code: "external_login_ldap_plain",
      summary: trInstance(ALERT.ldapPlainOpen, { flags: memo.ldapPlain.flags.join(", "), who: who ? trInstance(ALERT.ldapPlainWho, { who: actorText(who) }) : "", keys: memo.ldapPlain.keys.join(", ") }).slice(0, 300),
      details: { keys: memo.ldapPlain.keys, flags: memo.ldapPlain.flags, channel: "plain", ...(who ? { admin_login: who } : {}), ...(memo.auth ? { auth: memo.auth } : {}) } });
  // the directory switched off (every save path of the gateway; a direct UPDATE by a database role is not seen here)
  if (memo?.directoryOff)
    await raiseAlert(ctx, { instanceId: app.instanceId, level: "high", code: "directory_switched_off",
      summary: trInstance(PERSONAL_ADMIN.directoryOff, { who: who ? trInstance(ALERT.byWho, { who: actorText(who) }) : "" }).slice(0, 300),
      details: { key: "ldap.enabled", ...(who ? { admin_login: who } : {}) } });
  const channel = paths.filter(isChannelKey);
  const recipients = channel.length ? { recipients_before: memo?.recipientsBefore ?? [] } : {};
  const anchored = currentAnchors().inForce ? [] : paths.filter((p) => policyOf(p)?.class === "anchored");
  if (anchored.length) {
    const high = !basic || anchored.some(HIGH_ANCHORED) || (memo?.openCheckWeakened.length ?? 0) > 0;
    await raiseAlert(ctx, { instanceId: app.instanceId, level: high ? "high" : "medium", code: "settings_anchored_changed",
      summary: trInstance(ALERT.anchoredChanged, { who: who ? trInstance(who === RECOVERY_ACTOR ? ALERT.byWho : ALERT.anchoredWho, { who: actorText(who) }) : "", keys: anchored.slice(0, 8).join(", ") }).slice(0, 300),
      details: { keys: anchored, ...recipients, ...(who ? { admin_login: who } : {}) } });
  }
  const rest = channel.filter((p) => !anchored.includes(p));
  if (rest.length)
    await raiseAlert(ctx, { instanceId: app.instanceId, level: "high", code: "alert_channel_changed",
      summary: trInstance(ALERT.channelChanged, { who: who ? trInstance(ALERT.byWho, { who: actorText(who) }) : "", keys: rest.slice(0, 8).join(", ") }).slice(0, 300),
      details: { keys: rest, ...recipients, ...(who ? { admin_login: who } : {}) } });
}

export const PRE_MAIL_DEADLINE_MS = 8_000;
const PRE_MAIL_ATTEMPT_SEC = 4;

async function preMailOnce(cfg: ReturnType<typeof smtpConfig>, m: { to: string; subject: string; text: string }, left: number): Promise<"sent" | "rejected" | "down"> {
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<"down">((resolve) => { timer = setTimeout(() => resolve("down"), Math.max(left, 1)); timer.unref?.(); });
  const send = sendMail(cfg, m).then(() => "sent" as const,
    (e: unknown) => { log.warn("transport_pre_mail_failed", { error: (logText(e, "message") ?? "").slice(0, 160) });
                      return e instanceof SmtpFailure && e.permanent ? "rejected" as const : "down" as const; });
  try { return await Promise.race([send, late]); } finally { clearTimeout(timer); }
}

export async function transportPreMail(app: App, settings: Settings, changes: readonly SettingChange[], who: string | null,
                                       o: { deadlineMs?: number } = {}): Promise<"sent" | "failed" | "skipped"> {
  const keys = changes.map((ch) => `${ch.category}.${ch.key}`).filter((p) => SMTP_TRANSPORT_RE.test(p))
    .filter((p) => { const ch = changes.find((x) => `${x.category}.${x.key}` === p)!; return canonicalJson(beforeIn(settings, p) ?? null) !== canonicalJson(effectiveIn(settings, p, ch.value) ?? null); });
  if (!keys.length || settings.get<unknown>("smtp.enabled", false) !== true) return "skipped";
  const to = deliverableRecipients(alertRecipients(settings));
  if (!to.length) return "skipped";
  const base = smtpConfig(settings);
  const cfg = { ...base, timeout_sec: Math.min(base.timeout_sec, PRE_MAIL_ATTEMPT_SEC) };
  const deadline = Date.now() + (o.deadlineMs ?? PRE_MAIL_DEADLINE_MS);
  // an e-mail: the installation language, the catalogue text of every alert mail (renderMail)
  const { subject, text } = renderMail("alert.transportChange", instanceLocale(), { keys, who });
  let sent = 0;
  for (const addr of to.slice(0, 20)) {
    const left = deadline - Date.now();
    if (left <= 0) break;
    const r = await preMailOnce(cfg, { to: addr, subject, text }, left);
    if (r === "sent") sent++;
    if (r === "down") break;
  }
  return sent > 0 ? "sent" : "failed";
}

const preMail = new WeakMap<readonly SettingChange[], "sent" | "failed">();
export function notePreMail(changes: readonly SettingChange[], r: "sent" | "failed" | "skipped"): void { if (r !== "skipped") preMail.set(changes, r); }
export function takePreMail(changes: readonly SettingChange[]): "sent" | "failed" | undefined { const r = preMail.get(changes); preMail.delete(changes); return r; }

export type { PolicyClass };
