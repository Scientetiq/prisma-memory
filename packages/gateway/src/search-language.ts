// A change of the keyword search language of an installation: its estimate, its preview, its start (startFtsRebuild) and
// the routes of the administrator API. A start saves the preference and writes the request, with their events, in one
// transaction; the worker carries the change out. What the stored facts mean and the status reading are in
// search-language-status.ts.
import type { Context, Hono } from "hono";
import type pg from "pg";
import { tr } from "@memory/i18n/context";
import {
  FTS_ADMISSION_LOCK_SQL, FTS_ADMISSION_LOCK_TIMEOUT_MS, FTS_CLOCK_SQL, FTS_CONFIGS_SETTING, FTS_REBUILD_REQUEST_KEY,
  FTS_RECONCILE_LOCK, FTS_RECONCILE_LOCK_SQL, MemoryError, SCOPE_SYSTEM, SettingsTypeError, currentAnchors,
  effectiveMode, ftsConfigsSettingProblem, ftsListValid, ftsListsSame, ftsLockTimeoutSql, ftsMeasureSizes,
  ftsProgressStart, ftsReadBoth, ftsReadRequestAndProgress, ftsRequestOpen, ftsWrittenAtSql, headroom, invalid, newId,
  readDiskReport, rebuildDiskMode, settingsPolicy, type DataClass, type FtsOpenRebuildRequest, type FtsQueryable,
  type FtsReadings, type FtsSizes, type SecurityMode, type Settings,
} from "@memory/shared";
import { CLI_ACTOR, wouldRequireApproval } from "./admin-plane/approvals.ts";
import {
  GUARD_TEXT, SECURITY_MODE_CHANGED, check as checkSettings, contourCheck, externalContourLock, securityModeInTx,
  settingAuditDetails, settingsSaved, weakenedBy, type GuardResult, type SettingChange,
} from "./admin-plane/settings-guard.ts";
import { clearAutomationWrites, isAutomationCaller, noteAutomationWrites } from "./admin-plane/setup-mode.ts";
import { settingsWriteSettled } from "./admin.ts";
import { auditInTx, type AuditEvent } from "./audit.ts";
import type { AdminCaller, App, Caller } from "./context.ts";
import { withSettingsTx } from "./login-policy.ts";
import { ADMIN_REQUEST } from "./messages/admin-requests.ts";
import { SEARCH_LANGUAGE as SL } from "./messages/search-language.ts";
import {
  CLASSES, FTS_PRODUCT_PATH_SQL, catalogueText, defectOf, endReading, ftsClassify, ftsRebuildStatus, readTogether,
  recordsReaders, type FtsClassified, type StatusApp,
} from "./search-language-status.ts";

// ---------------------------------------------------------------- what a wanted list would need

/**
 * Passages a second for the time shown before a rebuild. The real rate depends on the disks and on the size of the
 * passages; the number is low on purpose, so that the time shown is too long rather than too short.
 */
export const FTS_ESTIMATE_PASSAGES_PER_SECOND = 400;

/** The seconds `passages` take at `rate` passages a second; null — either is unknown. */
export const ftsEstimateSeconds = (passages: number | null, rate: number | null): number | null =>
  (passages === null || rate === null ? null : Math.ceil(passages / rate));

/** Passages and bytes of the databases that do not apply the list yet; `passages` null — one of them has no count. */
export interface FtsEstimate { passages: number | null; bytes: number; seconds: number | null }
/** The answer of the free-space rule, its text in the language of the caller. */
export interface FtsSpace { ok: boolean; id: string; args: Record<string, string | number>; text: string }

function estimateOf(target: readonly string[], dbs: FtsReadings["dbs"], sizes: Record<DataClass, FtsSizes>,
): FtsEstimate {
  const out: FtsEstimate = { passages: 0, bytes: 0, seconds: null };
  for (const cls of CLASSES) {
    if (ftsListsSame(dbs[cls].row?.fts_configs, target)) continue;
    const { passages, bytes } = sizes[cls];
    if (bytes === null) throw new Error("search language: the size of a records database cannot be measured");
    out.bytes += bytes;
    out.passages = out.passages === null || passages === null ? null : out.passages + passages;
  }
  return { ...out, seconds: ftsEstimateSeconds(out.passages, FTS_ESTIMATE_PASSAGES_PER_SECOND) };
}

/** The free-space rule of a rebuild for a growth of `needBytes`; `settings` as loaded for this answer. */
async function spaceFor(needBytes: number, q: FtsQueryable, instanceId: string, settings: Pick<Settings, "get">,
): Promise<FtsSpace> {
  const report = await readDiskReport(q, instanceId);
  const { ok, detail, msg } = headroom({ needBytes, report, mode: rebuildDiskMode(settings), now: Date.now() });
  return { ok, id: msg.id, args: msg.args, text: detail };
}

// ---------------------------------------------------------------- the start of a change

export type FtsStartAnswer =
  | {
    result: "running"; recovering: boolean;
    request: Pick<FtsOpenRebuildRequest, "id" | "state" | "target" | "via" | "accepted_at"> | null;
  }
  | { result: "nothing_to_rebuild"; target: string[]; check: boolean; preference_saved: boolean }
  | {
    result: "rebuild_needed"; target: string[]; check: boolean; started: boolean; preference_saved: boolean;
    /**
     * Only with `started`; `woken` false — the wake was not confirmed; the worker finds the request when it next looks
     * for work.
     */
    request_id?: string; woken?: boolean;
    estimate: FtsEstimate; space: FtsSpace;
  };
/** A refusal with its answer: the kind is `details.reason`. The settings guard and the save have their own. */
export interface FtsStartRefusal {
  status: 400 | 403 | 409;
  body: { code: string; message: string; reason?: string; details?: Record<string, unknown>; retry_after?: number };
}
/** `approval` — the settings guard answered itself: the save waits for a second signature. */
export type FtsStartResult =
  | { ok: true; answer: FtsStartAnswer }
  | { ok: false; refusal: FtsStartRefusal }
  | { ok: "approval"; response: Response };
export interface FtsStartOptions {
  /** The limit of the waits for a lock from the admission lock on, and of the wait for a records client. */
  lockTimeoutMs?: number;
  /** Test hooks: `betweenReadings` — of the preview after both databases; `underLocks` — of a start, all locks held. */
  hooks?: { betweenReadings?: (attempt: number) => Promise<void>; underLocks?: () => Promise<void> };
}
/**
 * Who asks: an administrator through the administrator API (`actor` — how a settings save names them), or the server's
 * command line (`sshFrom` — the address its session came from).
 */
export type FtsStartVia =
  | { kind: "panel"; c: Context<any>; actor: string }
  | { kind: "cli"; sshFrom: string | null };

const invalidStart = (reason: string, message: string, more: Record<string, unknown> = {}): FtsStartRefusal =>
  ({ status: 400, body: { code: "invalid_argument", message, details: { reason, ...more } } });
const conflictStart = (reason: string, message: string, more: Record<string, unknown> = {}): FtsStartRefusal =>
  ({ status: 409, body: { code: "conflict", message, details: { reason, ...more } } });
const busyStart = (): FtsStartRefusal =>
  ({ status: 409, body: { code: "in_progress", message: tr(SL.busy), retry_after: 5 } });

const runningAnswer = (request: FtsOpenRebuildRequest | null): FtsStartAnswer => ({
  result: "running", recovering: request === null,
  request: request && {
    id: request.id, state: request.state, target: request.target, via: request.via, accepted_at: request.accepted_at,
  },
});

/** What a finding refuses; null — it refuses nothing. `configs` — the wanted list as asked. */
function refusalOf(found: FtsClassified, r: FtsReadings, configs: unknown): FtsStartRefusal | null {
  switch (found.kind) {
    case "list": return listRefusal(configs);
    case "defect": {
      const { id, args, text } = defectOf(found.defect, ftsRequestOpen(r.request) ? r.request : null)!;
      return conflictStart("defect", text, { defect: { id, args } });
    }
    case "row_missing":
      return conflictStart("row_missing", catalogueText("fts_row_missing", { cls: found.cls })!, { cls: found.cls });
    case "unknown_config":
      return invalidStart("unknown_config",
        catalogueText("fts_unknown_config", { configs: found.configs.join(", ") })!, { configs: found.configs });
    default: return null;
  }
}

/** The refusal of a value that is no list of 1 to 3 names. An empty list, valid as a saved preference, is none here. */
const listRefusal = (configs: unknown): FtsStartRefusal =>
  invalidStart("list", ftsConfigsSettingProblem(configs) ?? ftsConfigsSettingProblem(undefined)!);

/** What a change to `target` would do now. No lock is taken and nothing is written. */
async function previewFtsRebuild(app: StatusApp, target: string[], hooks: FtsStartOptions["hooks"],
): Promise<FtsStartResult> {
  const records = recordsReaders(app);
  const seen = await readTogether(app, { records, names: target, hooks },
    (r) => ({ r, found: ftsClassify(target, r) }));
  if (seen.kind === "changing") {
    const { request } = seen.control;
    return ftsRequestOpen(request) ? { ok: true, answer: runningAnswer(request) } : { ok: false, refusal: busyStart() };
  }
  const { r, found } = seen.value;
  const refusal = refusalOf(found, r, target);
  if (refusal) return { ok: false, refusal };
  if (found.kind === "running") return { ok: true, answer: runningAnswer(found.request) };
  const answer = { target, check: true, preference_saved: false };
  if (found.kind === "nothing_to_rebuild") return { ok: true, answer: { result: "nothing_to_rebuild", ...answer } };

  const sizes = { open: await ftsMeasureSizes(records.open), closed: await ftsMeasureSizes(records.closed) };
  const estimate = estimateOf(target, r.dbs, sizes);
  const settings = app.settings.withDatabase(app.db.control);
  await settings.load(true);
  const space = await spaceFor(estimate.bytes, app.db.control, app.instanceId, settings);
  return { ok: true, answer: { result: "rebuild_needed", ...answer, started: false, estimate, space } };
}

/** Ends the transaction of a start with a refusal: returning would commit what was written before it. */
class StartRefused extends Error {
  constructor(readonly refusal: FtsStartRefusal) { super("search language: the start is refused"); }
}

/** A wait for one of the three locks; past its limit the start is refused as busy. */
async function inTime(lock: Promise<unknown>): Promise<void> {
  try { await lock; } catch (e) {
    if ((e as { code?: unknown } | null)?.code === "55P03") throw new StartRefused(busyStart());
    throw e;
  }
}

/** A records client within the limit of the locks; past it the start is busy, and a client that is late goes back. */
async function connectInTime(pool: { connect(): Promise<pg.PoolClient> }, ms: number): Promise<pg.PoolClient> {
  const asked = pool.connect();
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<never>((_, no) => { timer = setTimeout(() => no(new StartRefused(busyStart())), ms); });
  try { return await Promise.race([asked, late]); }
  catch (e) { void asked.then((c) => c.release(), () => undefined); throw e; } finally { clearTimeout(timer); }
}

/** The save of the wanted list: the same array for the guard, the save and what follows it. */
const changesTo = (target: string[]): SettingChange[] => [{ category: "search", key: "fts_configs", value: target }];
const holds = (stored: unknown, target: readonly string[]): boolean =>
  Array.isArray(stored) && ftsListsSame(stored, target);
const adminOf = (via: FtsStartVia): AdminCaller | undefined =>
  (via.kind === "panel" ? (via.c.get("caller") as Caller | undefined)?.admin : undefined);
const guardRefusal = (g: Extract<GuardResult, { ok: false }>): FtsStartRefusal =>
  ({ status: g.status, body: { code: g.code, message: g.message, details: g.details ?? { keys: g.keys } } });
const panelOnly = (): FtsStartRefusal => conflictStart("panel_only", tr(SL.usePanel));

/** What the transaction of a start goes on with: decided before it, outside any lock. */
interface StartPlan {
  target: string[];
  via: FtsStartVia;
  changes: SettingChange[];
  /** The security mode before the transaction. */
  mode: SecurityMode;
  /** What the settings guard allowed the panel; null — it was not asked. */
  guard: Extract<GuardResult, { ok: true }> | null;
}
/** The preference as stored: SQL NULL (`was_set` false) apart from every JSON value. */
interface StoredPreference { was_set: boolean; value: unknown }

/** An event of the start, into the outbox with the change it tells of; refused there, it ends the start. */
async function record(app: App, q: pg.PoolClient, via: FtsStartVia, e: AuditEvent): Promise<void> {
  const spooled = await auditInTx(app, q, via.kind === "panel" ? via.c.get("caller") as Caller : null,
    { ...e, ...(via.kind === "cli" ? { ip: via.sshFrom } : {}) });
  if (!spooled) throw new StartRefused(conflictStart("not_recorded", tr(SL.notRecorded)));
}

/**
 * Saves the wanted list as the setting search.fts_configs, with the parts of an ordinary settings save, its mark and
 * its events among them, in the transaction of the start; answers the version of the write.
 */
async function savePreference(app: App, q: pg.PoolClient, settings: Settings, plan: StartPlan, mode: SecurityMode,
  before: StoredPreference): Promise<string> {
  const { via, changes, guard } = plan;
  const admin = adminOf(via);
  if (via.kind === "panel") {
    // the list in force became another one after the guard was found needless
    if (!guard) throw new StartRefused(busyStart());
  } else {
    const anchors = currentAnchors();
    if (anchors.inForce && anchors.settingsPolicySha256 !== settingsPolicy().sha256)
      throw new StartRefused({ status: 409, body: { code: "policy_mismatch", message: GUARD_TEXT.policy_mismatch } });
  }
  try { settings.validate("search", "fts_configs", plan.target); } catch (e) {
    if (e instanceof SettingsTypeError) throw invalid(tr(ADMIN_REQUEST.nothing_was_saved, { message: e.message }));
    throw e;
  }
  await settings.assertBatch(changes, { db: q, instanceId: app.instanceId });
  const noCaller = { get: () => undefined } as unknown as Context;
  const refusal = await contourCheck(via.kind === "panel" ? via.c : noCaller, app, changes, { settings, q, mode });
  if (refusal?.ok === false) throw new StartRefused(guardRefusal(refusal));
  await settings.setMany([{ category: "search", key: "fts_configs", value: plan.target }],
    { updatedBy: admin?.personId ?? null, approvalId: guard?.approvalId ?? null });
  // a key that anyone but automation wrote is not one provisioning may write again; the save does not stand without it
  try {
    if (!isAutomationCaller(admin)) await clearAutomationWrites(q, app.instanceId, changes, [before.value], true);
    if (admin?.authMethod === "system_key") await noteAutomationWrites(app, "system_key", changes, q);
  } catch (e) {
    throw new StartRefused((e as { code?: unknown } | null)?.code === "55P03" ? busyStart()
      : conflictStart("not_recorded", tr(SL.notRecorded)));
  }
  const event = settingAuditDetails(app, FTS_CONFIGS_SETTING, before.value, plan.target, {
    secret: settings.meta(FTS_CONFIGS_SETTING).secret,
    wouldRequireApproval: guard ? guard.wouldRequireApproval === true : weakenedBy(app, changes).keys.length > 0,
  });
  const more = via.kind === "cli" ? { via: "cli" }
    : wouldRequireApproval(via.c) ? { would_require_approval: true } : {};
  if (via.kind === "panel")
    await record(app, q, via,
      { event_type: "admin", details: { op: "settings_update", keys: [FTS_CONFIGS_SETTING], ...more } });
  await record(app, q, via, { event_type: "admin", details: { ...event, ...more } });
  const { rows } = await q.query(
    `SELECT ${ftsWrittenAtSql("updated_at")} AS written_at FROM settings
      WHERE instance_id = $1 AND category = 'search' AND key = 'fts_configs'`, [app.instanceId]);
  return rows[0].written_at;
}

/**
 * The request, its progress row and its start event, in the transaction of the start; answers the id. The event
 * travels through the outbox alone, under the id the request holds.
 */
async function writeRequest(app: App, q: pg.PoolClient, plan: StartPlan, dbs: FtsReadings["dbs"],
  sizes: Record<DataClass, FtsSizes>, preference: (StoredPreference & { written_at: string }) | null): Promise<string> {
  const { target, via } = plan;
  const id = newId();
  const event_ids = { start: newId(), switch: newId(), done: newId() };
  const admin = adminOf(via);
  const value = {
    id, state: "accepted", target, before: { open: dbs.open.row!.fts_configs, closed: dbs.closed.row!.fts_configs },
    via: via.kind, actor: {
      person_id: admin?.personId ?? null, login: via.kind === "panel" ? via.actor : null,
      auth_method: admin?.authMethod ?? null, ssh_from: via.kind === "cli" ? via.sshFrom : null,
    },
    preference, event_ids, sizes, seen: {}, cancelled: {}, switched_at: null, done_at: null, outcome: null,
    reason: null, preference_put_back: null,
  };
  // the row that stands is done or cannot be read: an open one was answered, and the admission lock keeps others away
  await q.query(
    `INSERT INTO maintenance_state (instance_id, key, value, updated_at)
     VALUES ($1, $2, $3::jsonb || jsonb_build_object('accepted_at', ${FTS_CLOCK_SQL}), now())
     ON CONFLICT (instance_id, key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [app.instanceId, FTS_REBUILD_REQUEST_KEY, JSON.stringify(value)]);
  const progress = ftsProgressStart({ instanceId: app.instanceId, request_id: id });
  await q.query(progress.text, progress.values);
  await record(app, q, via, {
    id: event_ids.start, event_type: "admin",
    details: { op: "fts_rebuild_start", request_id: id, target, via: via.kind },
  });
  return id;
}

/**
 * The transaction of a start on the control client `q`, which holds the lock of settings saves. It takes the admission
 * lock, then the reconcile lock of open and of closed, and decides from what it reads behind them. All a start writes
 * is written on `q`. The records clients go into `held`; withSettingsTx ends them right behind this transaction.
 */
async function startUnderLocks(app: App, q: pg.PoolClient, settings: Settings, plan: StartPlan, o: FtsStartOptions,
  held: pg.PoolClient[]): Promise<FtsStartAnswer> {
  const { target, via } = plan;
  const mode = await securityModeInTx(app, q);
  if (via.kind === "cli" && mode !== "basic") throw new StartRefused(panelOnly());
  if (via.kind === "panel" && plan.mode === "basic" && mode === "advanced" && !plan.guard?.approvalId)
    throw new StartRefused({ status: 409, body: { ...SECURITY_MODE_CHANGED } });

  const ms = o.lockTimeoutMs ?? FTS_ADMISSION_LOCK_TIMEOUT_MS;
  const limit = ftsLockTimeoutSql(ms);
  await q.query(limit);
  await inTime(q.query(FTS_ADMISSION_LOCK_SQL, [app.instanceId]));
  const lockedRecords = async (cls: DataClass): Promise<pg.PoolClient> => {
    const client = await connectInTime(app.db.records(cls, SCOPE_SYSTEM), ms);
    held.push(client);
    await client.query("BEGIN");
    await client.query(FTS_PRODUCT_PATH_SQL);
    await client.query(limit);
    await inTime(client.query(FTS_RECONCILE_LOCK_SQL, [FTS_RECONCILE_LOCK]));
    return client;
  };
  const records = { open: await lockedRecords("open"), closed: await lockedRecords("closed") };

  await settings.load(true);   // an ending puts the preference back under the admission lock
  const before = (await q.query(
    `SELECT value IS NOT NULL AS was_set, value FROM settings
      WHERE instance_id = $1 AND category = 'search' AND key = 'fts_configs'`, [app.instanceId]))
    .rows[0] as StoredPreference;
  const control = await ftsReadRequestAndProgress(q, app.instanceId);
  const readings: FtsReadings = {
    request: control.request, progress: control.progress, dbs: await ftsReadBoth(records, control.request, target),
  };
  await o.hooks?.underLocks?.();

  const found = ftsClassify(target, readings);
  const refusal = refusalOf(found, readings, target);
  if (refusal) throw new StartRefused(refusal);
  if (found.kind === "running") return runningAnswer(found.request);

  const written_at = holds(before.value, target) ? null : await savePreference(app, q, settings, plan, mode, before);
  const answer = { target, check: false, preference_saved: written_at !== null };
  if (found.kind === "nothing_to_rebuild") return { result: "nothing_to_rebuild", ...answer };

  const sizes = { open: await ftsMeasureSizes(records.open), closed: await ftsMeasureSizes(records.closed) };
  const estimate = estimateOf(target, readings.dbs, sizes);
  const space = await spaceFor(estimate.bytes, q, app.instanceId, settings);
  if (!space.ok) throw new StartRefused(conflictStart("no_space", space.text, { space }));
  const request_id = await writeRequest(app, q, plan, readings.dbs, sizes,
    written_at === null ? null : { written_at, was_set: before.was_set, value: before.value });
  return { result: "rebuild_needed", ...answer, started: true, request_id, estimate, space };
}

/**
 * A change of the search language to the list `configs`, for an administrator. `check: true` — the preview: what a
 * start would find now, with the estimate and the free space; it takes no lock and writes nothing. Else the start: it
 * finds the same under the locks of a change, saves the list as the setting where another one is stored, and where a
 * rebuild is needed writes the one request the worker carries out. A refusal leaves nothing written. The command line
 * starts in the basic mode only; the saves of the panel pass the settings guard first.
 */
export async function startFtsRebuild(app: App, { configs, check }: { configs: unknown; check: boolean },
  via: FtsStartVia, o: FtsStartOptions = {}): Promise<FtsStartResult> {
  if (!ftsListValid(configs)) return { ok: false, refusal: listRefusal(configs) };
  if (check) return previewFtsRebuild(app, configs, o.hooks);

  await app.settings.load(true);
  const plan: StartPlan = {
    target: configs, via, changes: changesTo(configs), mode: effectiveMode(app.settings), guard: null,
  };
  if (via.kind === "cli") {
    if (plan.mode !== "basic") return { ok: false, refusal: panelOnly() };
  } else if (!holds(app.settings.get<unknown>(FTS_CONFIGS_SETTING, null), configs)) {
    const guard = await checkSettings(via.c, plan.changes, app);
    if (guard.ok === "approval") return guard;
    if (!guard.ok) return { ok: false, refusal: guardRefusal(guard) };
    plan.guard = guard;
  }

  const held: pg.PoolClient[] = [];
  let answer: FtsStartAnswer;
  try {
    answer = await withSettingsTx(app, [externalContourLock(app)],
      (q, settings) => startUnderLocks(app, q, settings, plan, o, held),
      async () => { for (const client of held) await endReading(client); });
  } catch (e) {
    if (e instanceof StartRefused) return { ok: false, refusal: e.refusal };
    if (e instanceof MemoryError)
      return { ok: false, refusal: { status: e.status as FtsStartRefusal["status"], body: e.body() } };
    throw e;
  }

  if (answer.result !== "running" && answer.preference_saved) {
    settingsWriteSettled(plan.changes);
    await settingsSaved(app, plan.changes, via.kind === "cli" ? CLI_ACTOR : via.actor);
  }
  if (answer.result === "rebuild_needed")
    answer.woken = await app.queue.wake("fts_rebuild").catch(() => false);
  return { ok: true, answer };
}

// ---------------------------------------------------------------- the routes

const START_FIELDS = ["configs", "check"];

/** What is wrong with the body of a start; null — it is an object of the two fields, `check` a boolean if given. */
function startBodyProblem(body: unknown): string | null {
  if (body === undefined) return "The request body is not JSON";
  if (!body || typeof body !== "object" || Array.isArray(body)) return ftsConfigsSettingProblem(undefined);
  const extra = Object.entries(body).filter(([name, value]) => !START_FIELDS.includes(name)
    || (name === "check" && typeof value !== "boolean")).map(([name]) => name);
  return extra.length ? `Unexpected fields: ${extra.join(", ")}. Allowed fields: ${START_FIELDS.join(", ")}` : null;
}

/** Answers a request of the panel or of the command line that starts or checks a change of the search language. */
export async function answerFtsStart(app: App, c: Context<any>, via: FtsStartVia): Promise<Response> {
  const refuse = ({ status, body }: FtsStartRefusal): Response =>
    c.json(body, status, body.retry_after ? { "Retry-After": String(body.retry_after) } : {});
  const body: unknown = await c.req.json().catch(() => undefined);
  const problem = startBodyProblem(body);
  if (problem !== null) return refuse(invalidStart("body", problem));
  const { configs, check = false } = body as { configs?: unknown; check?: boolean };
  const out = await startFtsRebuild(app, { configs, check }, via);
  if (out.ok === "approval") return out.response;
  return out.ok ? c.json(out.answer) : refuse(out.refusal);
}

/**
 * The administrator API, in the language of the reader: `/api/v1/admin/search-language`, the status reading, and
 * `/api/v1/admin/search-language/rebuild`, the preview and the start. Only a save and a start write events.
 */
export function registerSearchLanguageAdmin(r: Hono<any>, app: App, actorOf: (c: Context<any>) => string): void {
  r.get("/search-language", async (c) => c.json(await ftsRebuildStatus(app)));
  r.post("/search-language/rebuild", (c) => answerFtsStart(app, c, { kind: "panel", c, actor: actorOf(c) }));
}
