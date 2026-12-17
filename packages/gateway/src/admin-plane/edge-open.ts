// POST /cli/edge: the installer on the server switches on the export of open records and
// sign-in from outside — and, with sign-in, writing from outside the way a person's save does (writing-default.ts) —
// without a personal session, only in the basic mode, through the same guard as the admin panel. The gateway builds
// the batch itself: the switches that are not on yet, and with sign-in the items of writing — also on a later run while
// sign-in is on and nobody has decided about writing (the batch may then be the items of writing alone). Nothing else
// can be asked: the body is exactly {state: "on"} or {state: "on", dry_run: true}. The readiness gate is never
// re-implemented here: a switch the gate or the profile confirmation keeps closed is named in the answer with its
// reasons in plain words (edge-open-reasons.ts), and the rest is checked again without it. After the commit, with
// sign-in on, the default company links are made (default-links.ts); the answer counts them and carries no link code,
// address or id. The run leaves the usual setting_change events (via "cli") and one event edge_open; a switch opened
// raises the high alert edge_opened_by_installer in the installation's language. Setup mode is not consulted.
import type { Context } from "hono";
import { currentAnchors, edgePasswordSource, effectiveMode, ldapConfig, MemoryError, raiseAlert, settingsPolicy, SettingsTypeError, type Category, type Settings } from "@memory/shared";
import { tr, trInstance } from "@memory/i18n/context";
import type { App } from "../context.ts";
import { audit } from "../audit.ts";
import { settingsWriteSettled } from "../admin.ts";
import { defaultLinkTitles, ensureDefaultLinks } from "../default-links.ts";
import { externalState, writingOn } from "../external-access.ts";
import { withSettingsTx } from "../login-policy.ts";
import { ALERT } from "../messages/alerts.ts";
import { EDGE_OPEN } from "../messages/edge-open.ts";
import { CLI_ACTOR, secondSignatureOn } from "./approvals.ts";
import { AdminPlaneNotConfigured, adminPlaneConfigured } from "./db.ts";
import { reasonText } from "./edge-open-reasons.ts";
import { contourCheck, externalContourLock, GUARD_TEXT, saveAdviceOf, securityModeInTx, settingAuditDetails, settingsSaved, SM_TEXT, weakenedBy, type SettingChange } from "./settings-guard.ts";
import { clearAutomationWrites } from "./setup-mode.ts";
import { markWritingDefault, writingCompanion, writingCompanionHolds, type WritingCompanion, type WritingNotOpened } from "./writing-default.ts";

export type EdgeSwitch = "export" | "sign_in" | "writing";
export interface EdgeOpenReason { code: string; text: string; detail: string; keys?: string[] }
export interface EdgeOpenAnswer {
  dry_run: boolean;
  state: Record<EdgeSwitch, boolean>;
  opened: EdgeSwitch[];
  not_opened: Array<{ switch: EdgeSwitch; reasons: EdgeOpenReason[] }>;
  directory: boolean;
  /** waiting: the titles of the kinds whose address is made only once the second factor is required (default-links.ts) */
  links: { created: number; total: number; waiting?: string[] };
  /** what opened although weaker than the product recommends (advice of the basic mode, calls.md 12.2); absent — none */
  advice?: EdgeOpenAdvice[];
}
/** An advice-kind reason the run opened with: its code, the sentence (what is weaker, what that means, where to change it), the settings. */
export interface EdgeOpenAdvice { code: string; text: string; keys: string[] }
export interface EdgeOpenRefusal { status: 400 | 409; code: string; message: string }
export type EdgeOpenResult = { ok: true; answer: EdgeOpenAnswer; changes: SettingChange[] } | { ok: false; refusal: EdgeOpenRefusal };

/** A reason before it is put into words: the gate's code, its own title and the keys behind it. */
interface RawReason { code: string; title: string; keys?: readonly string[] }

const FLAG: Readonly<Record<"export" | "sign_in", string>> = { export: "edge.export_enabled", sign_in: "edge.login_enabled" };
const SWITCH_OF: Readonly<Record<string, EdgeSwitch>> = {
  "edge.export_enabled": "export", "edge.login_enabled": "sign_in", "edge.c2_enabled": "writing", "edge.c2_actions": "writing", "edge.quota_mode": "writing",
};
const ORDER: readonly EdgeSwitch[] = ["export", "sign_in", "writing"];
const noCaller = { get: () => undefined } as unknown as Context;
const needsPerson = (): EdgeOpenRefusal => ({ status: 409, code: "edge_open_needs_person", message: tr(EDGE_OPEN.needsPerson) });
/** The guard asked for a person although the mode is basic: only a setting changed between the check before the lock and the lock. */
const needsPersonRace = (): EdgeOpenRefusal => ({ status: 409, code: "edge_open_needs_person", message: tr(EDGE_OPEN.needsPersonRace) });

/** The body: exactly {state: "on"} or {state: "on", dry_run: true}; {state: "off"} alone is
 * reported as `off`, which the command line answers with 501 not implemented. */
export function parseEdgeOpenBody(b: unknown): { ok: true; dryRun: boolean } | { ok: false; off: true } | { ok: false; off?: undefined; refusal: EdgeOpenRefusal } {
  const bad = { ok: false as const, refusal: { status: 400 as const, code: "invalid_argument", message: tr(EDGE_OPEN.badBody) } };
  if (!b || typeof b !== "object" || Array.isArray(b)) return bad;
  const keys = Object.keys(b);
  if (keys.some((k) => k !== "state" && k !== "dry_run")) return bad;
  const { state, dry_run: dry } = b as { state?: unknown; dry_run?: unknown };
  if (Object.hasOwn(b, "dry_run") && dry !== true) return bad;
  if (state === "off" && keys.length === 1) return { ok: false, off: true };
  if (state !== "on") return bad;
  return { ok: true, dryRun: dry === true };
}

/** The run was a dry one: the transaction is rolled back with what it found. */
class DryRun extends Error { constructor(readonly found: unknown) { super("dry run"); } }

const itemOf = (path: string, value: unknown): { category: Category; key: string; value: unknown } =>
  ({ category: path.slice(0, path.indexOf(".")) as Category, key: path.slice(path.indexOf(".") + 1), value });
const switchState = (s: Pick<Settings, "get" | "effective">): Record<EdgeSwitch, boolean> =>
  ({ export: s.effective("edge.export_enabled") === true, sign_in: s.effective("edge.login_enabled") === true, writing: writingOn(s, externalState(s)) });

/** The stored value of a key of the batch before the write (the batch has only these keys). */
function storedBefore(s: Pick<Settings, "get">, path: string): unknown {
  switch (path) {
    case "edge.export_enabled": return s.get<unknown>("edge.export_enabled", null);
    case "edge.login_enabled": return s.get<unknown>("edge.login_enabled", null);
    case "edge.c2_actions": return s.get<unknown>("edge.c2_actions", null);
    case "edge.quota_mode": return s.get<unknown>("edge.quota_mode", null);
    case "edge.c2_enabled": return s.get<unknown>("edge.c2_enabled", null);
    default: return null;
  }
}

/** The live company links of the installation (team links marked staff_visible, active or paused). */
async function companyLinksTotal(app: App): Promise<number> {
  const r = await app.db.control.query<{ n: string }>(
    "SELECT count(*) AS n FROM login_links WHERE instance_id = $1 AND kind = 'team' AND staff_visible AND state IN ('active', 'paused')", [app.instanceId]);
  return Number(r.rows[0]?.n ?? 0);
}

/** A reason of writing that the product's own check (writingCompanion) gave, as the answer names it. */
const writingReason = (n: WritingNotOpened): RawReason =>
  n.code === "external_profile_unconfirmed" ? { code: "profile_unconfirmed", title: SM_TEXT.external_profile_unconfirmed, ...(n.keys ? { keys: n.keys } : {}) }
                                            : { code: n.code, title: n.title, ...(n.keys ? { keys: n.keys } : {}) };

/**
 * Open what can be opened (module comment). The caller renders the answer in its language (the route: English); the
 * texts are put into words here, from the codes.
 */
export async function edgeOpen(app: App, dryRun: boolean, ssh: string | null): Promise<EdgeOpenResult> {
  const res = await openOnce(app, dryRun, ssh);
  // one event per call whose body was accepted: what opened, what stayed closed (switches and codes only), the links made
  const answer = res.ok ? res.answer : null;
  await audit(app, null, { event_type: "admin", ip: ssh, details: {
    op: "edge_open", via: "cli", dry_run: dryRun, opened: answer?.opened ?? [],
    not_opened: (answer?.not_opened ?? []).map((n) => ({ switch: n.switch, codes: n.reasons.map((r) => r.code) })),
    // the advice it opened with: codes and keys only
    ...(answer?.advice?.length ? { advice: answer.advice.map((a) => ({ code: a.code, keys: a.keys })) } : {}),
    links_created: answer?.links.created ?? 0, ...(res.ok ? {} : { refused: res.refusal.code }) } });
  if (answer && !dryRun && answer.opened.length)
    await raiseAlert({ control: app.db.control, audit: app.db.audit }, { instanceId: app.instanceId, level: "high", code: "edge_opened_by_installer",
      summary: trInstance(ALERT.edgeOpenedByInstaller, { switches: answer.opened.join(", ") }).slice(0, 300),
      details: { opened: answer.opened, via: "cli", ...(ssh ? { ssh_from: ssh } : {}) } });
  return res;
}

async function openOnce(app: App, dryRun: boolean, ssh: string | null): Promise<EdgeOpenResult> {
  if (!adminPlaneConfigured(app)) throw new AdminPlaneNotConfigured();
  await app.settings.load(true);
  // a second signature would park the save: this installation's rules ask for a person (approvals: advanced only)
  if (effectiveMode(app.settings) !== "basic" || secondSignatureOn(app)) return { ok: false, refusal: needsPerson() };
  // as the panel's save: anchors in force for another settings policy file refuse every batch
  const anchors = currentAnchors();
  if (anchors.inForce && anchors.settingsPolicySha256 !== settingsPolicy().sha256) return { ok: false, refusal: { status: 409, code: "policy_mismatch", message: GUARD_TEXT.policy_mismatch } };
  const startState = switchState(app.settings);
  // writing from outside opens together with sign-in, as on a person's save — or, while nobody has decided about writing,
  // on a later run with sign-in already on (writing-default.ts): what the product would add, asked before the lock
  const preTodo = (["export", "sign_in"] as const).filter((s) => !startState[s]);
  const companion: WritingCompanion | null = preTodo.includes("sign_in") || startState.sign_in
    ? await writingCompanion(noCaller, app, preTodo.map((s) => itemOf(FLAG[s], true)), "basic", { installer: true })
    : null;

  interface Found { before: Record<EdgeSwitch, boolean>; changes: SettingChange[]; beforeValues: unknown[]; secrets: boolean[];
                    refused: Map<EdgeSwitch, RawReason[]>; withWriting: boolean; signInOpening: boolean; wouldRequireApproval: boolean;
                    advice: EdgeOpenAdvice[] }
  let refusal: EdgeOpenRefusal | null = null;
  let found: Found | null = null;
  try {
    await withSettingsTx(app, [externalContourLock(app)], async (q, settings: Settings) => {
      const mode = await securityModeInTx(app, q);
      if (mode !== "basic") { refusal = needsPerson(); return; }
      const before = switchState(settings);
      let todo = (["export", "sign_in"] as const).filter((s) => !before[s]) as Array<"export" | "sign_in">;
      const signInOpening = todo.includes("sign_in");
      // sign-in opened by this run, or on already (the later chance): writing still untouched, as the companion found it
      let withWriting = (signInOpening || before.sign_in) && !!companion?.items.length
        && (await writingCompanionHolds(q, app, settings, { signInOn: !signInOpening }));
      const refused = new Map<EdgeSwitch, RawReason[]>();
      let changes: SettingChange[] = [];
      let advice: EdgeOpenAdvice[] = [];
      // the first check and at most two more: every refusal names at least one switch, which then leaves the batch
      for (let round = 0; round < 3 && (todo.length || withWriting); round++) {
        const items = [...todo.map((s) => itemOf(FLAG[s], true)), ...(withWriting ? companion!.items : [])];
        for (const it of items) settings.validate(it.category, it.key, it.value);
        changes = items.map((it) => ({ category: it.category, key: it.key, value: it.value }));
        await settings.assertBatch(changes, { db: q, instanceId: app.instanceId });
        const r = await contourCheck(noCaller, app, changes, { settings, q, mode, installer: true });
        // the batch passes: what it passes with in basic (advice), said in the answer and the audit
        if (!r || r.ok !== false) { advice = saveAdviceOf(changes).map((a) => ({ code: a.code, text: a.title, keys: [...a.keys] })); break; }
        const named = new Map<EdgeSwitch, RawReason[]>();
        const add = (sw: EdgeSwitch | undefined, reason: RawReason) => { if (sw) named.set(sw, [...(named.get(sw) ?? []), reason]); };
        const details = (r.details ?? {}) as { failed?: Array<{ flag: string; reason: string; title: string; keys?: string[] }>;
                                               problems?: Array<{ key: string; flag: string }> };
        if (r.code === "external_gate_closed")
          for (const f of details.failed ?? []) add(SWITCH_OF[f.flag], { code: f.reason, title: f.title, ...(f.keys?.length ? { keys: f.keys } : {}) });
        else if (r.code === "external_profile_unconfirmed") {
          const byFlag = new Map<EdgeSwitch, string[]>();
          for (const p of details.problems ?? []) { const sw = SWITCH_OF[p.flag]; if (sw) byFlag.set(sw, [...(byFlag.get(sw) ?? []), p.key]); }
          for (const [sw, keys] of byFlag) add(sw, { code: "profile_unconfirmed", title: SM_TEXT.external_profile_unconfirmed, keys });
        } else if (r.code === "human_session_required") { refusal = needsPersonRace(); return; }
        else { refusal = { status: r.status === 400 ? 400 : 409, code: r.code, message: r.message }; return; }
        if (!named.size) { refusal = { status: 409, code: r.code, message: r.message }; return; }
        for (const [named0, reasons] of named) {
          // a switch on already that the gate asks again for the items of writing (sign-in): what it names keeps writing closed
          const sw: EdgeSwitch = named0 === "writing" || (todo as EdgeSwitch[]).includes(named0) ? named0 : "writing";
          refused.set(sw, [...(refused.get(sw) ?? []), ...reasons]);
          if (sw === "writing" || sw === "sign_in") withWriting = false;
          if (sw !== "writing") todo = todo.filter((x) => x !== sw);
        }
        changes = [];
      }
      if (!todo.length && !withWriting) changes = [];
      if (!changes.length) advice = [];
      const beforeValues = changes.map((ch) => storedBefore(settings, `${ch.category}.${ch.key}`));
      const secrets = changes.map((ch) => settings.meta(`${ch.category}.${ch.key}`).secret);
      // what a panel save of this batch marks on its events: a second signature would be asked in advanced (never here)
      const wouldRequireApproval = changes.length > 0 && weakenedBy(app, changes).keys.length > 0;
      found = { before, changes, beforeValues, secrets, refused, withWriting: withWriting && changes.length > 0, signInOpening, wouldRequireApproval, advice };
      if (dryRun) throw new DryRun(found);
      if (!changes.length) return;
      // the once-per-installation mark, as a person's save that the product added writing to (by "product", no person)
      if (found.withWriting) await markWritingDefault(q, app, "product", null);
      await settings.setMany(changes.map((ch) => ({ ...ch, category: ch.category as Category })), { updatedBy: null });
      // a key the server's administrator wrote is not one provisioning may write again (as `recover set`)
      await clearAutomationWrites(q, app.instanceId, changes, beforeValues);
    });
  } catch (e) {
    if (e instanceof DryRun) found = e.found as Found;
    else if (e instanceof MemoryError) return { ok: false, refusal: { status: e.status === 400 ? 400 : 409, code: e.code, message: e.message.slice(0, 300) } };
    else if (e instanceof SettingsTypeError) return { ok: false, refusal: { status: 400, code: "invalid_argument", message: e.message.slice(0, 300) } };
    else throw e;
  }
  if (refusal) return { ok: false, refusal };
  const f = found as Found | null;
  if (!f) return { ok: false, refusal: needsPerson() };

  const opened = ORDER.filter((sw) => f.changes.some((ch) => SWITCH_OF[`${ch.category}.${ch.key}`] === sw && (sw !== "writing" || ch.key === "c2_enabled")));
  if (!dryRun && f.changes.length) {
    settingsWriteSettled(f.changes);
    for (const [n, ch] of f.changes.entries()) {
      const { op, ...details } = settingAuditDetails(app, `${ch.category}.${ch.key}`, f.beforeValues[n] ?? null, ch.value ?? null, { secret: f.secrets[n], wouldRequireApproval: f.wouldRequireApproval });
      await audit(app, null, { event_type: "admin", ip: ssh, details: { op, ...details, via: "cli" } });
    }
    await settingsSaved(app, f.changes, CLI_ACTOR);
  }

  // what kept writing closed: the gate of this run, else why the product did not add it
  const writingReasons = (): RawReason[] => {
    const own = f.refused.get("writing");
    if (own?.length) return own;
    if (f.refused.has("sign_in")) return [{ code: "setting_c2_login_export", title: tr(EDGE_OPEN.settingC2LoginExport) }];
    if ((f.signInOpening || f.before.sign_in) && companion?.notOpened.length) return companion.notOpened.map(writingReason);
    // only left when writing was decided or opened before on this installation: a mark, actions or the switch
    return [{ code: "writing_in_panel", title: tr(EDGE_OPEN.writingInPanelDetail) }];
  };
  const state: Record<EdgeSwitch, boolean> = dryRun
    ? { export: f.before.export || opened.includes("export"), sign_in: f.before.sign_in || opened.includes("sign_in"), writing: f.before.writing || opened.includes("writing") }
    : switchState(app.settings);
  const notOpened: Array<{ switch: EdgeSwitch; raw: RawReason[] }> = [];
  for (const sw of ["export", "sign_in"] as const) if (!state[sw]) notOpened.push({ switch: sw, raw: f.refused.get(sw) ?? [] });
  if (!state.writing) notOpened.push({ switch: "writing", raw: writingReasons() });

  let created = 0;
  let waiting: string[] = [];
  if (!dryRun && state.sign_in) {
    const made = await ensureDefaultLinks(app).catch(() => null);
    created = made?.created.length ?? 0;
    waiting = await defaultLinkTitles(app, made?.waiting ?? []).catch(() => []);
  }
  const directory = (() => { const l = ldapConfig(app.settings); return l.enabled && l.servers.length > 0; })();
  // the password source of the signed anchors decides the sentence of the sign-in check (agents: no directory needed)
  const source = notOpened.length ? await edgePasswordSource().catch(() => undefined) : undefined;
  const answer: EdgeOpenAnswer = {
    dry_run: dryRun, state, opened,
    not_opened: notOpened.map((n) => ({ switch: n.switch, reasons: n.raw.map((r) => ({
      code: r.code, text: reasonText(r.code, { directory, title: r.title, source }), detail: r.title, ...(r.keys?.length ? { keys: [...r.keys] } : {}) })) })),
    directory,
    links: { created, total: await companyLinksTotal(app).catch(() => 0), ...(waiting.length ? { waiting } : {}) },
    ...(f.advice.length ? { advice: f.advice } : {}),
  };
  return { ok: true, answer, changes: dryRun ? [] : f.changes };
}
