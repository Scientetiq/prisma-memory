// Provisioning of settings an administrator never changed (deploy): `memory-admin provision apply <file|->`
// on the command-line socket only (cli.ts: MEMORY_CLI_LISTEN; the right to call it is the permission on the socket file — the
// same trust `recover set` has). It is how `setup` stores the storage address, buckets and key pairs before any
// administrator exists (secret settings are encrypted by the application, so SQL cannot do it), and how an optional profile
// (`deploy/compose/provision/*.json`, a company's own values that left the defaults) is applied.
//
// Rules:
//  * file `{"format": "prisma-provision/1", "items": [{category, key, value}, …]}`, 1–200 items, no repeated key, no null
//    value (provisioning writes values; a reset to the default is the panel's or `recover set`'s job);
//  * an item is written only when the key was never changed by an administrator: its stored value is NULL or equals the
//    row's default_value (a key with a non-NULL seed default is stored in every database, so "only unset" could not apply a
//    profile at all). Otherwise it is `kept` with the reason; an install upgraded from an older seed keeps its stored value
//    (it differs from the new default), so nothing of an existing install is overwritten;
//  * refused first, as an invalid value (400, nothing written): a change of a retired setting of the removed inside agent
//    sign-ins (retired-settings.ts); repeating its stored value is `same_value`, as for any key;
//  * refused (the whole file, nothing written): unknown keys, immutable keys, keys pinned by trust anchors in force,
//    `security.*` and the keys whose panel save runs steps this route does not (PANEL_ONLY: lock-out readiness, the
//    second-factor floor);
//  * the whole file is checked before anything is written (dry run and real run alike): the panel's checks over every item to
//    be written (Settings.validate, the section rules of ldap, oidc and smtp on the future state of the section — the group
//    "always" included —, the secret that follows its anchor counting the file's own secret, open_check values, the
//    semantic-search model rule), the rules recoverSettings() applies to the group "always" on the state that group leaves
//    alone (recoveryRuleProblems: step 1 writes it before the other keys), and the batch cross-checks of the group "always"
//    alone and of the whole file. A file of a complete sign-in section (servers or issuer, account, secret, groups, enabled)
//    applies in one call;
//  * keys of the group "always" (recoveryKeys(): network trust, sign-in, alert transport) are not written here: they are handed
//    to recoverSettings() with all its guards, locks, session endings, audit and alerts, which checks the never-changed
//    condition again under its locks (a key an administrator set meanwhile is kept). They go first, so its refusal leaves
//    nothing written;
//  * the other keys then take the panel's checks again (and the external-contour check, also before step 1) in one
//    transaction under the contour lock, with the security mode read from the database; secrets are encrypted by
//    Settings.setMany; one audit event `admin` with `op: provision`, `via: cli` and key names only, written only when a key
//    was written — values are never logged or answered. Only a change made by somebody else between the two steps can still
//    refuse step 2 after step 1 wrote; the answer then lists what was written (`details.written`);
//  * basic mode only; `dry_run: true` answers with the same lists (`written`, `kept`, `refused`) and writes nothing (the
//    external-contour check is not run then: its refusal raises an alert);
//  * while setup mode is open (setup-mode.ts) provisioning is an automation caller: the PANEL_ONLY keys are accepted, with
//    the steps the panel save runs for them (the lock-out readiness — judged for the administrators, as no caller exists —,
//    the relying-party name, the second-factor floor); the core
//    keys that need a person in a session are accepted; and a key whose last writer was provisioning or the system key
//    (setup_mode_writes: the stored value still has the fingerprint written then) is written again. The answer lists these
//    keys in `setup_mode`, the log event carries `setup_mode: true`. Setup mode is read again inside the write transaction:
//    closed meanwhile — 409 setup_mode_closed, nothing more is written. With setup mode closed nothing of this applies.
import { canonicalJson, currentAnchors, effectiveMode, ldapConfig, ldapProblems, log, MemoryError, oidcConfig, oidcProblems, openCheckSettingProblems, retiredRefusals, settingsPolicy,
         SettingsTypeError, smtpConfig, smtpProblems, type Category, type Settings, logText } from "@memory/shared";
import type { Context } from "hono";
import type pg from "pg";
import type { App } from "../context.ts";
import { audit } from "../audit.ts";
import { closesPasswordForm, embeddingsModelProblem, endIdentitySessions, requiredClears, secretAnchorProblems, settingsWriteSettled } from "../admin.ts";
import { llmSettingsSaved } from "../llm-gate-admin.ts";
import { WORKPLACE_FACTOR_SETTING } from "../workplace-factor.ts";
import { loginPolicyLocksFor, withSettingsTx } from "../login-policy.ts";
import { recoverSettings, recoveryKeys, recoveryRuleProblems } from "./recovery.ts";
import { breakAdviceOf, contourCheck, equalsPin, externalContourLock, externalSideOn, externalSignInKey, mfaFloorRefusal, ownStepsRefusal, securityModeInTx, settingsSaved, workplaceFactorOffRefusal, type SettingChange } from "./settings-guard.ts";
import { edgePrepared } from "./edge-prepared.ts";
import { automationWritten, noteAutomationWrites, setupModeUntil } from "./setup-mode.ts";
import { HUMAN_SESSION_REQUIRED, PROVISION_ACTOR } from "./approvals.ts";
import { parseObjects, PROVISION_FORMAT_2, provisionObjects, type ObjectReport } from "./provision-objects.ts";

/** Format name of a provisioning file. */
export const PROVISION_FORMAT = "prisma-provision/1";
/** At most this many items in one file. */
export const PROVISION_MAX_ITEMS = 200;
/** Who acted — for the alerts that settingsSaved raises. */
export { PROVISION_ACTOR };

/**
 * Keys whose panel save runs steps of its own: the readiness checks that protect administrators from locking themselves
 * out (they need the caller), the relying-party name of the admin security keys, the second-factor floor of the anchors.
 * With setup mode closed they are changed in the panel only; while it is open this route accepts them and runs those steps
 * itself.
 */
const PANEL_ONLY = new Set(["admin.webauthn_required", "admin.second_signature", "admin.local_login", "admin.local_totp_required", "admin.webauthn_rp_id", "edge.mfa_mode"]);
const panelOnly = (path: string): boolean => PANEL_ONLY.has(path);

// A complete model profile (including setup's demo profile) changes the connection, names and admission lists (the name
// list and the pairs of the data policy) together. If any member is configured, keeping the whole group preserves the
// installation's working model gate.
const MODEL_PROFILE_KEYS = ["models.gateway_base_url", "models.gateway_api_key", "models.llm_model", "models.t0_aliases",
                            "models.allow_closed", "retrieval.embeddings_model", "retrieval.rerank_model"];

export type KeptReason = "changed" | "same_value";
export type RefusedReason = "unknown" | "immutable" | "anchored" | "security_mode" | "panel_only";
export interface ProvisionReport {
  format: typeof PROVISION_FORMAT | typeof PROVISION_FORMAT_2;
  dry_run: boolean;
  /** Keys written (dry run: keys that would be written), in file order. */
  written: string[];
  /** The part of `written` that went through recoverSettings() (the group "always"). */
  through_recovery: string[];
  kept: Array<{ key: string; reason: KeptReason }>;
  refused: Array<{ key: string; reason: RefusedReason }>;
  /** The part of `written` accepted only because setup mode was open; absent when there is none. */
  setup_mode?: string[];
  /** Format prisma-provision/2: one row per object of the file, in file order (provision-objects.ts). */
  objects?: ObjectReport[];
}
export interface ProvisionRefusal { status: 400 | 403 | 404 | 409; code: string; message: string; details?: Record<string, unknown> }
export type ProvisionResult = { ok: true; report: ProvisionReport } | { ok: false; refusal: ProvisionRefusal };

const REFUSED_TEXT: Record<RefusedReason, string> = {
  unknown: "no such setting",
  immutable: "set once at installation, never through the API",
  anchored: "pinned by the trust anchors in force: changed only by a new signed anchors file",
  security_mode: "the security mode is changed only in the panel",
  panel_only: "changed only in the panel: its save runs checks this command does not",
};

interface Item { category: string; key: string; value: unknown }
const pathOf = (it: { category: string; key: string }): string => `${it.category}.${it.key}`;
const KEY_PART = /^[a-z0-9_]{1,64}$/;
/** contourCheck without a caller: no session, so the core keys that need a person in a session are refused. */
const noCaller = { get: () => undefined } as unknown as Context;

/** Parse the body: the item list or a 400 refusal. Item values are never echoed. */
function parseBody(body: unknown): { items: Item[]; dryRun: boolean } | ProvisionRefusal {
  const bad = (message: string): ProvisionRefusal => ({ status: 400, code: "invalid_argument", message });
  if (!body || typeof body !== "object" || Array.isArray(body)) return bad(`The body is {"format": "${PROVISION_FORMAT}", "items": [{category, key, value}], "dry_run"?: true}`);
  const b = body as Record<string, unknown>;
  if (b.format !== PROVISION_FORMAT) return bad(`format must be "${PROVISION_FORMAT}"`);
  if (b.dry_run !== undefined && typeof b.dry_run !== "boolean") return bad("dry_run is true or false");
  if (!Array.isArray(b.items) || b.items.length < 1 || b.items.length > PROVISION_MAX_ITEMS)
    return bad(`items is a list of 1 to ${PROVISION_MAX_ITEMS} settings {category, key, value}: nothing was written`);
  const items: Item[] = [];
  for (const [n, raw] of b.items.entries()) {
    const it = raw as Record<string, unknown> | null;
    if (!it || typeof it !== "object" || Array.isArray(it) || typeof it.category !== "string" || typeof it.key !== "string" || !Object.hasOwn(it, "value")
        || Object.keys(it).some((k) => k !== "category" && k !== "key" && k !== "value"))
      return bad(`Item ${n + 1} is not {category, key, value}: nothing was written`);
    if (!KEY_PART.test(it.category) || !KEY_PART.test(it.key)) return bad(`Item ${n + 1}: category and key are lower-case names (a-z, 0-9, _): nothing was written`);
    if (it.value === null) return bad(`${it.category}.${it.key}: value null — provisioning writes values; a reset to the default is done in the panel: nothing was written`);
    items.push({ category: it.category, key: it.key, value: it.value });
  }
  const paths = items.map(pathOf);
  const dup = [...new Set(paths.filter((p, n) => paths.indexOf(p) !== n))];
  if (dup.length) return bad(`Repeated setting ${dup.join(", ")}: nothing was written`);
  return { items, dryRun: b.dry_run === true };
}

/** Why an item is refused, or null. */
function refusedReason(settings: Settings, path: string, value: unknown, app: App, always: ReadonlySet<string>, setupOpen: boolean, signInHeld: boolean): RefusedReason | null {
  const policy = settingsPolicy().keys[path];
  if (!policy || !settings.meta(path).exists) return "unknown";
  if (path === "security.mode" || path.startsWith("security.")) return "security_mode";
  if (policy.class === "immutable") return "immutable";
  if (currentAnchors().inForce && policy.class === "anchored" && !equalsPin(app, path, value)) return "anchored";
  // setup mode lifts no key the external sign-in reads while it is prepared (EXTERNAL_SIGN_IN_KEYS)
  if ((!setupOpen || (signInHeld && externalSignInKey(path))) && !always.has(path) && panelOnly(path)) return "panel_only";
  return null;
}

/**
 * Kept or to be written: the same value already in force — `same_value`; a stored value other than NULL and the row's default
 * (an administrator, or an older seed, set it; also a secret that cannot be decrypted) — `changed`; otherwise null (write).
 */
function keptReason(settings: Settings, path: string, value: unknown, rewritable?: (path: string, stored: unknown) => boolean): KeptReason | null {
  const meta = settings.meta(path);
  if (settings.undecryptable().includes(path)) return "changed";
  const stored = settings.rawValue(path);
  const inForce = stored ?? meta.defaultValue ?? null;
  if (canonicalJson(inForce) === canonicalJson(value)) return "same_value";
  // rewritable — setup mode is open and the last writer of the stored value was provisioning or the system key
  if (stored !== null && canonicalJson(stored) !== canonicalJson(meta.defaultValue ?? null)) return rewritable?.(path, stored) ? null : "changed";
  return null;
}

type KeptOf = (settings: Settings, it: Item) => KeptReason | null;

/** The complete model-profile group is kept if any member differs from both the file and its seed default. */
function keptModelProfile(settings: Settings, items: readonly Item[], keptOf: KeptOf): ReadonlySet<string> {
  const group = items.filter((it) => MODEL_PROFILE_KEYS.includes(pathOf(it)));
  return group.length === MODEL_PROFILE_KEYS.length && group.some((it) => keptOf(settings, it) === "changed")
    ? new Set(MODEL_PROFILE_KEYS) : new Set();
}

/**
 * The panel's checks of a batch that need no write transaction: value rules, section rules on the future state of the whole
 * section (run when any item of the file touches the section — the group "always" included, so the dry run refuses what
 * recoverSettings() would), open_check values, the secret that follows its anchor, the semantic-search model. A refusal or
 * null.
 * write — the items written by this step; all — every item of the file that is or will be written; reentered — the items the
 * secret-follows-anchor rule counts as "in the batch": `all` plus the file's items already in force with the same value (a
 * secret in the file equal to the stored one is entered again; a secret an administrator changed is not — it is `kept`).
 */
async function panelChecks(app: App, settings: Settings, q: Pick<pg.PoolClient, "query">, write: readonly Item[], all: readonly Item[], reentered: readonly Item[]): Promise<ProvisionRefusal | null> {
  const bad = (message: string, problems?: Array<{ key: string; message: string }>): ProvisionRefusal =>
    ({ status: 400, code: "invalid_argument", message: message.slice(0, 900), ...(problems ? { details: { problems } } : {}) });
  const next = new Map(all.map((it) => [pathOf(it), it.value] as const));
  const future = { get: <T,>(path: string, def: T): T => (next.has(path) ? next.get(path) as T : settings.get<T>(path, def)) };
  for (const it of write) {
    try { settings.validate(it.category as Category, it.key, it.value); }
    catch (e) { if (e instanceof SettingsTypeError) return bad(`${e.message}: nothing was written`); throw e; }
  }
  const problems = [
    ...(all.some((c) => c.category === "ldap") ? ldapProblems(ldapConfig(future)).map((p) => ({ key: `ldap.${p.key}`, message: p.message })) : []),
    ...(all.some((c) => c.category === "oidc") ? oidcProblems(oidcConfig(future)).map((p) => ({ key: `oidc.${p.key}`, message: p.message })) : []),
    ...(all.some((c) => c.category === "smtp") ? smtpProblems(smtpConfig(future)).map((p) => ({ key: `smtp.${p.key}`, message: p.message })) : []),
    ...write.filter((i) => i.category === "open_check").flatMap((i) => openCheckSettingProblems(i.key, i.value).map((message) => ({ key: pathOf(i), message }))),
    ...secretAnchorProblems(settings, reentered),
  ];
  const emb = write.find((i) => pathOf(i) === "retrieval.embeddings_model");
  if (emb) { const p = await embeddingsModelProblem(app, settings.str("retrieval.embeddings_model"), emb.value, q); if (p !== null) problems.push({ key: "retrieval.embeddings_model", message: p }); }
  if (problems.length) return bad(`Settings not written: ${problems.map((p) => `${p.key} — ${p.message}`).join("; ")}`, problems);
  const cleared = requiredClears(settings, [...write]);
  if (cleared.length) return bad(`${cleared.join(", ")}: an empty value of a required setting stops the memory for everybody — set it in the panel: nothing was written`);
  return null;
}

/** Refusal of a MemoryError or SettingsTypeError thrown by the batch checks — the same answer as the panel's. */
function thrownRefusal(e: unknown): ProvisionRefusal | null {
  if (e instanceof MemoryError) return { status: e.status === 400 ? 400 : 409, code: e.code, message: e.message.slice(0, 300), ...((e.extra as { details?: Record<string, unknown> })?.details ? { details: (e.extra as { details: Record<string, unknown> }).details } : {}) };
  if (e instanceof SettingsTypeError) return { status: 400, code: "invalid_argument", message: e.message.slice(0, 300) };
  return null;
}

/**
 * Apply a provisioning file (POST /cli/provision). ssh — the SSH address the command line reports, for the audit log only.
 * The answer carries key names and reasons, never values.
 */
export async function provisionSettings(app: App, body: unknown, ssh: string | null): Promise<ProvisionResult> {
  const parsed = parseBody(body);
  if ("status" in parsed) return { ok: false, refusal: parsed };
  const { items, dryRun } = parsed;
  await app.settings.load(true);
  if (effectiveMode(app.settings) !== "basic")
    return { ok: false, refusal: { status: 409, code: "provision_advanced", message: "Advanced mode: the server command line provisions nothing — protected keys change by a new 2-of-3 anchors document, the rest in the panel" } };
  const policy = settingsPolicy(), anchors = currentAnchors();
  if (anchors.inForce && anchors.settingsPolicySha256 !== policy.sha256)
    return { ok: false, refusal: { status: 403, code: "policy_mismatch", message: "The settings policy file does not match the trust anchors: settings are closed for changes until the anchors are signed again" } };
  const always = new Set(recoveryKeys());
  // the retired settings of the removed inside agent sign-ins: a change is refused first, as an invalid value is below
  const retired = retiredRefusals(app.settings, items);
  if (retired.length) return { ok: false, refusal: { status: 400, code: "invalid_argument", message: `${retired.join(" ")} Nothing was written.`.slice(0, 600) } };
  const report: ProvisionReport = { format: PROVISION_FORMAT, dry_run: dryRun, written: [], through_recovery: [], kept: [], refused: [] };
  // setup mode: read now for the checks before the write, and again inside the write transaction
  const setupOpen = (await setupModeUntil(app)) !== null;
  const rewritable = setupOpen ? await automationWritten(app) : null;
  /** The external sign-in is prepared: setup mode lifts none of the keys it reads. */
  const signInHeld = setupOpen && (externalSideOn(app) || await edgePrepared(app.db.control, app.instanceId));
  /** The latest reading of setup mode: the write transactions read it again under their locks. */
  let setupNow = setupOpen;
  /** Keys of the file accepted only because setup mode is open. */
  const lifted = new Set<string>();
  const lift = (keys: readonly string[]): void => { for (const k of keys) lifted.add(k); };
  // kept or written; while setup mode is open, a key whose last writer was provisioning or the system key is written again
  const keptOf: KeptOf = (settings, it) => keptReason(settings, pathOf(it), it.value, !rewritable || !setupNow ? undefined : (path, stored) => {
    if (!rewritable(path, stored) || (signInHeld && externalSignInKey(path))) return false;
    lifted.add(path);
    return true;
  });
  for (const it of items) {
    const reason = refusedReason(app.settings, pathOf(it), it.value, app, always, setupOpen, signInHeld);
    if (reason) report.refused.push({ key: pathOf(it), reason });
    else if (!always.has(pathOf(it)) && panelOnly(pathOf(it))) lifted.add(pathOf(it));
  }
  if (report.refused.length)
    return { ok: false, refusal: { status: 403, code: "provision_refused", message: `Not provisioned: ${report.refused.slice(0, 8).map((r) => `${r.key} — ${REFUSED_TEXT[r.reason]}`).join("; ")}. Nothing was written`.slice(0, 900),
                                   details: { refused: report.refused } } };
  // every value is checked, also of the items that will be kept: a broken file is refused whole, as a panel batch is
  for (const it of items) {
    try { app.settings.validate(it.category as Category, it.key, it.value); }
    catch (e) { if (e instanceof SettingsTypeError) return { ok: false, refusal: { status: 400, code: "invalid_argument", message: `${e.message}: nothing was written`.slice(0, 300) } }; throw e; }
  }
  const toWrite: Item[] = [];
  const keptModels = keptModelProfile(app.settings, items, keptOf);
  for (const it of items) {
    const kept = keptModels.has(pathOf(it)) ? "changed" : keptOf(app.settings, it);
    if (kept) report.kept.push({ key: pathOf(it), reason: kept });
    else toWrite.push(it);
  }
  const viaRecovery = toWrite.filter((it) => always.has(pathOf(it)));
  const plain = toWrite.filter((it) => !always.has(pathOf(it)));

  // the items the secret-follows-anchor rule counts as entered: everything but the keys an administrator changed
  const changedByAdmin = new Set(report.kept.filter((k) => k.reason === "changed").map((k) => k.key));
  const reentered = items.filter((it) => !changedByAdmin.has(pathOf(it)));
  const refuse = (r: ProvisionRefusal): ProvisionResult => ({ ok: false, refusal: { ...r, details: { ...(r.details ?? {}), written: [] } } });

  // The whole file is checked before anything is written, in the dry run and in the real run alike: the panel's checks over
  // every item that would be written (the section rules of the group "always" included), the rules recoverSettings()
  // applies to the group "always" on the stored settings plus that group alone (it is written before the other keys),
  // and the batch cross-checks of the group "always" alone (what recoverSettings() runs first) and of the whole file (the
  // state after both steps). So a refusal never leaves the group "always" written, and the dry run refuses what the real
  // run would.
  if (toWrite.length) {
    const pre = await panelChecks(app, app.settings, app.db.control, toWrite, toWrite, reentered).catch((e: unknown) => { const r = thrownRefusal(e); if (r) return r; throw e; });
    if (pre) return refuse(pre);
    if (viaRecovery.length) {
      const first: SettingChange[] = viaRecovery.map((it) => ({ category: it.category, key: it.key, value: it.value }));
      const firstEntered = items.filter((it) => app.settings.meta(pathOf(it)).secret && keptReason(app.settings, pathOf(it), it.value) === "same_value");
      let problems: Array<{ key: string; message: string }>;
      try { problems = await recoveryRuleProblems(app, app.db.control, app.settings, first, firstEntered); }
      catch (e) { const r = thrownRefusal(e); if (r) return refuse(r); throw e; }
      if (problems.length)
        return refuse({ status: 400, code: "invalid_argument", details: { problems },
                        message: `Nothing was written: the group "always" of this file is written first, alone, and is refused on its own. If the keys it needs are in this file, provision them first in a file of their own, then this file. ${problems.map((p) => `${p.key} — ${p.message}`).join("; ")}`.slice(0, 900) });
    }
    try {
      if (viaRecovery.length) await app.settings.assertBatch(viaRecovery, { db: app.db.control, instanceId: app.instanceId });
      await app.settings.assertBatch(toWrite, { db: app.db.control, instanceId: app.instanceId });
    } catch (e) { const r = thrownRefusal(e); if (r) return refuse(r); throw e; }
  }
  // the steps the panel save runs for single keys (reached only while setup mode is open): the relying-party name, the
  // lock-out readiness judged for the administrators, the second-factor floor
  const guardRefusal = (g: Awaited<ReturnType<typeof ownStepsRefusal>>): ProvisionRefusal | null =>
    (g && g.ok === false ? { status: g.status, code: g.code, message: g.message, details: g.details ?? { keys: g.keys } } : null);
  if (plain.some((it) => panelOnly(pathOf(it)))) {
    const changes: SettingChange[] = plain.map((it) => ({ category: it.category, key: it.key, value: it.value }));
    const own = guardRefusal(await ownStepsRefusal(app, null, changes, { automation: setupOpen, lifted: lift })) ?? guardRefusal(await mfaFloorRefusal(app, changes));
    if (own) return refuse(own);
  }
  const liftedOf = (keys: readonly string[]): string[] => keys.filter((k) => lifted.has(k));
  if (dryRun) {
    // basic: a batch that breaks an advice-kind condition of an open flag is a person's choice only, and provisioning is no
    // person — the real run refuses it in contourCheck (403 human_session_required); the dry run says the same, from the
    // pure check (no alert: the dry run writes nothing)
    if (plain.length) {
      const breaks = await breakAdviceOf(app.settings, plain.map((it) => ({ category: it.category, key: it.key, value: it.value })), effectiveMode(app.settings));
      if (breaks.length) {
        const keys = [...new Set(breaks.map((b) => b.key))];
        return refuse({ status: 403, code: HUMAN_SESSION_REQUIRED.code, message: HUMAN_SESSION_REQUIRED.message, details: { keys, groups: ["1b"] } });
      }
      // switching the second factor of the workplace sign-in off: the real run refuses it in contourCheck, setup mode open
      // or not; the dry run says the same
      const factorOff = guardRefusal(workplaceFactorOffRefusal(undefined, app.settings, plain.map((it) => ({ category: it.category, key: it.key, value: it.value }))));
      if (factorOff) return refuse(factorOff);
    }
    report.written = toWrite.map(pathOf);
    report.through_recovery = viaRecovery.map(pathOf);
    if (liftedOf(report.written).length) report.setup_mode = liftedOf(report.written);
    return { ok: true, report };
  }
  // the external-contour check of the other keys, before the group "always" is written (it is repeated under the lock in
  // step 2). Not in the dry run: a refusal here raises the alert external_gate_refused, and the dry run writes nothing.
  if (plain.length) {
    const contour = await contourCheck(noCaller, app, plain.map((it) => ({ category: it.category, key: it.key, value: it.value })), { mode: effectiveMode(app.settings), automation: setupOpen });
    if (contour && contour.ok === false) return refuse({ status: contour.status, code: contour.code, message: contour.message, details: contour.details ?? { keys: contour.keys } });
  }

  // 1. the group "always": recoverSettings() with its guards, locks, audit and alerts — first, so its refusal writes nothing.
  //    The never-changed condition is checked again under its locks: a key an administrator set meanwhile is kept, not written.
  if (viaRecovery.length) {
    const res = await recoverSettings(app, viaRecovery, ssh, {
      inTx: async (q) => { if (rewritable) setupNow = (await setupModeUntil(app, q)) !== null; },
      setupModeKeys: () => lifted,
      skip: (s) => viaRecovery.filter((it) => keptOf(s, it) !== null).map(pathOf),
      reenteredSecrets: (s) => items.filter((it) => s.meta(pathOf(it)).secret && keptReason(s, pathOf(it), it.value) === "same_value"),
    });
    if (!res.ok) return refuse(res.refusal);
    report.through_recovery = res.keys;
    for (const key of res.skipped ?? []) {
      const it = viaRecovery.find((i) => pathOf(i) === key)!;
      report.kept.push({ key, reason: keptReason(app.settings, key, it.value) ?? "changed" });
    }
  }
  const recovered = viaRecovery.filter((it) => report.through_recovery.includes(pathOf(it)));

  // 2. the other keys: one transaction under the contour lock, the never-changed condition read again inside it
  let refusal: ProvisionRefusal | null = null;
  let changes: SettingChange[] = [];
  // the e-mail-and-password sessions without a second factor that switching access.local_totp_required on ended
  let localEnded = 0;
  if (plain.length) {
    const locks = [...loginPolicyLocksFor(app, plain), externalContourLock(app)];
    try {
      await withSettingsTx(app, locks, async (q, settings: Settings) => {
        const mode = await securityModeInTx(app, q);
        if (mode !== "basic") { refusal = { status: 409, code: "provision_advanced", message: "The security mode changed to advanced: nothing more was written" }; return; }
        await settings.load(true);
        // setup mode again, now held until this transaction ends: what was accepted because it was open is not written
        // once it is closed
        const openNow = setupOpen && (await setupModeUntil(app, q)) !== null;
        setupNow = openNow;
        const now: Item[] = [];
        const keptModelsNow = keptModelProfile(settings, items, keptOf);
        for (const it of plain) {
          const kept = keptModelsNow.has(pathOf(it)) ? "changed" : keptOf(settings, it);
          if (kept) report.kept.push({ key: pathOf(it), reason: kept }); else now.push(it);
        }
        if (!now.length) return;
        if (!openNow && now.some((it) => lifted.has(pathOf(it)))) {
          refusal = { status: 409, code: "setup_mode_closed", message: "Setup mode closed while the file was being applied: nothing more was written",
                      details: { keys: liftedOf(now.map(pathOf)) } };
          return;
        }
        // the secret-follows-anchor rule counts the file's secret that step 1 wrote or that was already in force (same value)
        const entered = items.filter((it) => now.includes(it) || keptReason(settings, pathOf(it), it.value) === "same_value");
        refusal = await panelChecks(app, settings, q, now, [...now, ...recovered], entered);
        if (refusal) return;
        await settings.assertBatch(now, { db: q, instanceId: app.instanceId });
        changes = now.map((it) => ({ category: it.category, key: it.key, value: it.value }));
        const contour = await contourCheck(noCaller, app, changes, { settings, q, mode, automation: openNow, lifted: lift });
        if (contour && contour.ok === false) { refusal = { status: contour.status, code: contour.code, message: contour.message, details: contour.details ?? { keys: contour.keys } }; changes = []; return; }
        const closesForm = closesPasswordForm(settings, changes);
        await settings.setMany(changes.map((ch) => ({ ...ch, category: ch.category as Category })), { updatedBy: null });
        const ended = await endIdentitySessions({ ...app, db: { ...app.db, control: q } } as unknown as App, changes, { closesPasswordForm: closesForm });
        localEnded = ended.local;
      });
    } catch (e) {
      const r = thrownRefusal(e);
      if (!r) throw e;
      refusal = r;
      changes = [];
    }
  }
  const written = [...report.through_recovery, ...changes.map(pathOf)];
  report.written = toWrite.map(pathOf).filter((p) => written.includes(p));
  if (liftedOf(report.written).length) report.setup_mode = liftedOf(report.written);
  // what provisioning wrote it may write again while setup mode is open
  await noteAutomationWrites(app, "provision", toWrite.filter((it) => written.includes(pathOf(it))));
  if (changes.length) {
    settingsWriteSettled(changes);
    await llmSettingsSaved(app, changes).catch((e: unknown) => log.warn("llm_settings_reaction_failed", { error: (logText(e, "message") ?? "").slice(0, 160) }));
  }
  if (report.written.length)
    await audit(app, null, { event_type: "admin", ip: ssh, details: { op: "provision", via: "cli", keys: report.written,
                                                                       ...(report.through_recovery.length ? { through_recovery: report.through_recovery } : {}),
                                                                       ...(report.kept.length ? { kept: report.kept.map((k) => k.key) } : {}),
                                                                       ...(report.setup_mode ? { setup_mode: true, setup_mode_keys: report.setup_mode } : {}),
                                                                       // as the panel's save: the count when the file wrote the factor requirement
                                                                       ...(changes.some((ch) => pathOf(ch) === WORKPLACE_FACTOR_SETTING) ? { local_sessions_ended: localEnded } : {}) } });
  if (changes.length) await settingsSaved(app, changes, PROVISION_ACTOR);
  const failed = refusal as ProvisionRefusal | null;
  if (failed) return { ok: false, refusal: { ...failed, details: { ...(failed.details ?? {}), written: report.written } } };
  return { ok: true, report };
}

/**
 * Apply a provisioning file of either format (POST /cli/provision). prisma-provision/1 — settings only, as before.
 * prisma-provision/2 — settings (`items`, optional) and then objects (`objects`, provision-objects.ts): the settings are
 * applied by the same rules as format 1; a refusal there stops before any object.
 */
export async function provisionApply(app: App, body: unknown, ssh: string | null): Promise<ProvisionResult> {
  const b = body as Record<string, unknown> | null;
  const bad = (message: string): ProvisionResult => ({ ok: false, refusal: { status: 400, code: "invalid_argument", message } });
  if (!b || typeof b !== "object" || Array.isArray(b) || b.format !== PROVISION_FORMAT_2) {
    // objects in a file of the settings-only format would be dropped without a word: refused instead
    if (b && typeof b === "object" && !Array.isArray(b) && b.objects !== undefined) return bad(`objects need the format "${PROVISION_FORMAT_2}": nothing was done`);
    return provisionSettings(app, body, ssh);
  }
  const unknown = Object.keys(b).filter((k) => !["format", "items", "objects", "dry_run"].includes(k));
  if (unknown.length) return bad(`Unknown field ${unknown.slice(0, 5).join(", ")}: the body is {"format": "${PROVISION_FORMAT_2}", "items"?: […], "objects"?: […], "dry_run"?: true}`);
  if (b.dry_run !== undefined && typeof b.dry_run !== "boolean") return bad("dry_run is true or false");
  if (b.items !== undefined && !Array.isArray(b.items)) return bad("items is a list of settings {category, key, value}: nothing was done");
  const objects = parseObjects(b.objects);
  if (!Array.isArray(objects)) return { ok: false, refusal: objects };
  const items = (b.items as unknown[] | undefined) ?? [];
  if (!items.length && !objects.length) return bad("A provisioning file declares settings (items), objects, or both: nothing was done");
  const dryRun = b.dry_run === true;
  let report: ProvisionReport = { format: PROVISION_FORMAT_2, dry_run: dryRun, written: [], through_recovery: [], kept: [], refused: [] };
  if (items.length) {
    const res = await provisionSettings(app, { format: PROVISION_FORMAT, items, ...(dryRun ? { dry_run: true } : {}) }, ssh);
    if (!res.ok) return res;
    report = { ...res.report, format: PROVISION_FORMAT_2 };
  } else {
    await app.settings.load(true);
  }
  const out = await provisionObjects(app, objects, { dryRun, ssh });
  report.objects = out.reports;
  const created = out.reports.filter((r) => r.result === "created");
  if (created.length)
    await audit(app, null, { event_type: "admin", ip: ssh, details: { op: "provision", via: "cli", objects: created.map((r) => `${r.object}:${r.key}`.slice(0, 200)),
                                                                       ...(created.some((r) => r.setup_mode) ? { setup_mode: true } : {}) } });
  if (out.refusal) return { ok: false, refusal: { ...out.refusal, details: { ...(out.refusal.details ?? {}), written: report.written } } };
  return { ok: true, report };
}
