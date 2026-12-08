// Writing from outside opens together with sign-in from outside (contracts/edge/calls.md 12.1, 12.2), once per
// installation and only where nobody has decided about writing yet. PUT /api/v1/admin/settings asks writingCompanion
// before its guard: when a person in a personal session sends a batch that turns edge.login_enabled on, names no writing
// key (WRITING_KEYS), and writing was never set up (the actions empty, the switch not on, no mark), the product adds the
// items of writing to the batch — edge.c2_actions = C2_DEFAULT_ACTIONS, edge.quota_mode = "enforce" when it is
// "observe", edge.c2_enabled = true, in this order (the trigger settings_c2_close reads the rows as they are written).
// The added items then pass the same guard as the sent ones: the person rule, the gate, the profile, the second
// signature, the audit. Before adding them the conditions the save applies to a batch that opens writing are asked
// (settings-guard c2OpeningProblems): one unmet — nothing is added and the answer says why (writing_not_opened). Saved
// with the batch — the mark (maintenance_state, WRITING_DEFAULT_MARK, by "product") in the same transaction.
// A person's own decision is remembered the same way: a saved batch that opens sign-in and names a writing key, or any
// saved batch that names edge.c2_enabled or edge.c2_actions, writes the mark (by "person") and adds nothing. An
// installation that already has sign-in on when this version first starts gets the mark at that start (by "existing",
// markWritingAtFirstStart) and no setting changes. After the mark the product never opens writing by itself again. The
// gateway cannot delete the mark. One later chance, for the installer on the server only (POST /cli/edge, edge-open.ts,
// option installer): while sign-in is on and writing is still untouched, its run adds the same items without opening
// sign-in, under the same conditions, and writes the mark by "product" in the same way. A person's save never does: it
// adds writing only to a batch that turns sign-in on.
import type { Context } from "hono";
import type pg from "pg";
import { C2_DEFAULT_ACTIONS, isHumanSession, log, type Category, type SecurityMode, type Settings } from "@memory/shared";
import { tr } from "@memory/i18n/context";
import type { App, Caller } from "../context.ts";
import { ADMIN_REQUEST } from "../messages/admin-requests.ts";
import { approvedConditionsOf } from "./approvals.ts";
import { c2OpeningProblems } from "./settings-guard.ts";

/** The key of the once-per-installation mark in maintenance_state. */
export const WRITING_DEFAULT_MARK = "writing_default";
/** The key written at the first start of this version (markWritingAtFirstStart): the start-time check runs once. */
export const WRITING_FIRST_START_MARK = "writing_default_first_start";
/** Keys a batch that opens sign-in may name to decide about writing itself: the product then adds nothing. */
export const WRITING_KEYS: readonly string[] = Object.freeze(["edge.c2_enabled", "edge.c2_actions", "edge.c2_pause", "edge.quota_mode"]);
/** Keys whose save, in any batch, is a person's decision about writing. */
const WRITING_SWITCH_KEYS: readonly string[] = Object.freeze(["edge.c2_enabled", "edge.c2_actions"]);
/** Who wrote the mark: the product with its own items, a person's batch that decided, or the first start of an open installation. */
export type WritingMarkBy = "product" | "person" | "existing";
/** The condition sealed with a second-signature request that carries the added items: its execution may add them again. */
export const WRITING_DEFAULT_APPROVAL = "writing_default";

export interface WritingItem { category: Category; key: string; value: unknown }
/** keys: only for the installer on the server (POST /cli/edge) — the setting keys behind a gate condition or a profile confirmation. */
export interface WritingNotOpened { code: string; title: string; keys?: readonly string[] }
export interface WritingCompanion {
  /** the items to append to the batch, in order; empty when the product adds nothing */
  items: WritingItem[];
  /** why writing does not open with this batch; empty when there is nothing to say */
  notOpened: WritingNotOpened[];
  /** the batch itself decides about writing: when it is saved, the mark is written by "person" (items is then empty) */
  personDecides: boolean;
}

const NONE: WritingCompanion = Object.freeze({ items: [], notOpened: [], personDecides: false }) as WritingCompanion;
const PERSON: WritingCompanion = Object.freeze({ items: [], notOpened: [], personDecides: true }) as WritingCompanion;
const pathOf = (it: { category: string; key: string }): string => `${it.category}.${it.key}`;
const nonEmptyList = (v: unknown): boolean => Array.isArray(v) && v.length > 0;

/** Writing was never set up: the actions are empty, the switch is not on and the mark is absent. */
async function untouched(q: Pick<App["db"]["control"], "query">, app: Pick<App, "instanceId">, s: Pick<Settings, "effective">): Promise<boolean> {
  if (nonEmptyList(s.effective("edge.c2_actions")) || s.effective("edge.c2_enabled") === true) return false;
  const mark = await q.query("SELECT 1 FROM maintenance_state WHERE instance_id = $1 AND key = $2", [app.instanceId, WRITING_DEFAULT_MARK]);
  return (mark.rowCount ?? 0) === 0;
}

/**
 * What the product adds to this batch of PUT /settings, or why it adds nothing (module comment). `installer`: the
 * installer on the server (POST /cli/edge, edge-open.ts) opens sign-in without a caller: it stands in for the person
 * here, as contourCheck lets it switch on exactly these items; its answer also names the keys of an unmet condition. For
 * it alone the items are also added when the batch does not open sign-in but sign-in is already on (the later chance).
 */
export async function writingCompanion(c: Context, app: App, items: ReadonlyArray<{ category: string; key: string; value?: unknown }>,
                                       mode: SecurityMode, o: { installer?: boolean } = {}): Promise<WritingCompanion> {
  const login = items.find((it) => pathOf(it) === "edge.login_enabled");
  const opens = !!login && login.value === true && app.settings.effective("edge.login_enabled") !== true;
  // the person decides about writing in this batch: the product adds nothing, the saved batch writes the mark
  if (items.some((it) => WRITING_SWITCH_KEYS.includes(pathOf(it))) || (opens && items.some((it) => WRITING_KEYS.includes(pathOf(it))))) return PERSON;
  const installer = o.installer === true;
  // the installer's later chance: sign-in is on already and the batch does not open it (writingCompanionHolds, signInOn)
  const later = installer && !opens && app.settings.effective("edge.login_enabled") === true;
  if (!opens && !later) return NONE;
  if (!(await untouched(app.db.control, app, app.settings))) return NONE;
  // the person who opens sign-in opens writing; another caller is refused or opens sign-in alone
  if (!installer && !isHumanSession((c.get("caller") as Caller | undefined)?.admin ?? null))
    return { items: [], notOpened: [{ code: "human_session_required", title: tr(ADMIN_REQUEST.human_session_required) }], personDecides: false };
  // an approved execution adds writing only when the approval was asked with it
  const sealed = installer ? null : approvedConditionsOf(c);
  if (sealed && !sealed.includes(WRITING_DEFAULT_APPROVAL))
    return { items: [], notOpened: [{ code: "second_signature", title: tr(ADMIN_REQUEST.writing_second_signature) }], personDecides: false };
  const added: WritingItem[] = [
    { category: "edge" as Category, key: "c2_actions", value: [...C2_DEFAULT_ACTIONS] },
    ...(app.settings.effective("edge.quota_mode") === "observe" ? [{ category: "edge" as Category, key: "quota_mode", value: "enforce" }] : []),
    { category: "edge" as Category, key: "c2_enabled", value: true },
  ];
  // what refuses in the mode keeps writing closed (in basic only the needed kind: the unconfirmed profile and the
  // advice-kind conditions come as advice, and writing opens with them: the save says them, saveAdviceOf)
  const { failed, unconfirmed } = await c2OpeningProblems(app, [...items.map((it) => ({ category: it.category, key: it.key, value: it.value ?? null })), ...added], mode);
  const notOpened: WritingNotOpened[] = [];
  for (const f of failed) if (!notOpened.some((n) => n.code === f.reason))
    notOpened.push({ code: f.reason, title: f.title, ...(installer && f.keys?.length ? { keys: [...f.keys] } : {}) });
  if (unconfirmed.length) notOpened.push({ code: "external_profile_unconfirmed", title: tr(ADMIN_REQUEST.writing_profile_unconfirmed),
                                           ...(installer ? { keys: unconfirmed.map((u) => u.key) } : {}) });
  return notOpened.length ? { items: [], notOpened, personDecides: false } : { items: added, notOpened: [], personDecides: false };
}

/**
 * Inside the save transaction, under the external-contour lock: sign-in is still closed and writing still untouched.
 * `signInOn` (the installer's later chance, writingCompanion): sign-in is still on and writing still untouched.
 */
export async function writingCompanionHolds(q: Pick<App["db"]["control"], "query">, app: Pick<App, "instanceId">, s: Pick<Settings, "effective">,
                                            o: { signInOn?: boolean } = {}): Promise<boolean> {
  if ((s.effective("edge.login_enabled") === true) !== (o.signInOn === true)) return false;
  return untouched(q, app, s);
}

/** The answer when the transaction found the state changed: nothing added. */
export const writingStateChanged = (): WritingNotOpened => ({ code: "writing_state_changed", title: tr(ADMIN_REQUEST.writing_state_changed) });

/** The mark, in the save transaction, just before the settings are written; a mark already there is kept as it is. */
export async function markWritingDefault(q: Pick<App["db"]["control"], "query">, app: Pick<App, "instanceId">, by: WritingMarkBy, person: string | null): Promise<void> {
  await q.query(`INSERT INTO maintenance_state (instance_id, key, value, updated_at) VALUES ($1, $2, $3::jsonb, now()) ON CONFLICT (instance_id, key) DO NOTHING`,
                [app.instanceId, WRITING_DEFAULT_MARK, JSON.stringify({ at: new Date().toISOString(), by, person })]);
}

/**
 * At the first start of this version on an installation (no WRITING_FIRST_START_MARK yet): sign-in from outside already
 * on and no mark — an installation upgraded with sign-in open — gets the mark by "existing". No setting is read for
 * writing or changed. Later starts do nothing, so an opening whose conditions were unmet (no mark, 12.1) keeps its
 * chance at the next opening. One transaction; concurrent starts write each row once. Never throws.
 */
export async function markWritingAtFirstStart(app: Pick<App, "instanceId" | "db">): Promise<"marked" | "open_marked_before" | "closed" | "not_first" | "failed"> {
  let c: pg.PoolClient | undefined;
  try {
    c = await app.db.control.connect();
    await c.query("BEGIN");
    const first = await c.query(`INSERT INTO maintenance_state (instance_id, key, value, updated_at) VALUES ($1, $2, $3::jsonb, now()) ON CONFLICT (instance_id, key) DO NOTHING RETURNING 1`,
                                [app.instanceId, WRITING_FIRST_START_MARK, JSON.stringify({ at: new Date().toISOString() })]);
    if ((first.rowCount ?? 0) === 0) { await c.query("COMMIT"); return "not_first"; }
    const login = await c.query("SELECT COALESCE(value, default_value) AS v FROM settings WHERE instance_id = $1 AND category = 'edge' AND key = 'login_enabled'", [app.instanceId]);
    if (login.rows[0]?.v !== true) { await c.query("COMMIT"); return "closed"; }
    const mark = await c.query(`INSERT INTO maintenance_state (instance_id, key, value, updated_at) VALUES ($1, $2, $3::jsonb, now()) ON CONFLICT (instance_id, key) DO NOTHING RETURNING 1`,
                               [app.instanceId, WRITING_DEFAULT_MARK, JSON.stringify({ at: new Date().toISOString(), by: "existing", person: null })]);
    await c.query("COMMIT");
    if ((mark.rowCount ?? 0) === 0) return "open_marked_before";
    log.info("writing_default_marked_existing");
    return "marked";
  } catch (e) {
    if (c) await c.query("ROLLBACK").catch(() => undefined);
    const err = e as { code?: unknown };
    log.warn("writing_default_first_start_failed", { sqlstate: typeof err?.code === "string" ? err.code : null });
    return "failed";
  } finally { c?.release(); }
}
