// Default company links (contracts/edge/links.md, "Default links"): while sign-in from outside is on, the product makes
// one company link (a team link marked staff_visible, no source networks) for every client kind the panel offers, once
// per kind and installation. A kind whose clients look for sign-in under the link (discovery "path") is made in every
// pass; a kind that looks for it only at the top of the host (discovery "root": its address makes the root answer, at
// the cost contracts/edge/links.md 5.2 describes) only in a pass where the second-factor mode in force is "required",
// as the database's mfa_policy(instance) answers it. In any other pass such a kind is skipped: no link and no mark, so
// it is made in the first pass after the mode becomes "required"; when the mode is known and is not "required" the kind
// is named in `waiting`. A failed read of the mode skips the root kinds alone. It is built from the
// panel's own parts: the code is drawn and hashed here, sealed with the settings keyring (sealLinkCode), and the
// database function login_link_team_create makes the link through the admin plane, issued_by DEFAULT_LINK_ISSUER. The
// clear code never leaves this process: not in a statement, a log line or an event.
//
// Per kind, in order:
//   * the kind's mark exists (maintenance_state, key default_link:<kind>) → nothing;
//   * a link of the kind is or ever was a company link (live, blocked or removed: staff_visible stays on a removed row)
//     → the mark only (this also heals a run that stopped between the link and its mark);
//   * otherwise the link, then the mark {link_id, at}.
// A second run racing for the same kind is refused by the database (one live company link per kind) and leaves the
// kind to the run that made the link. Nothing at all happens — no link, no mark — while sign-in from outside is off,
// the anchors give no MCP resource, the admin plane is not configured or the settings keyring is missing. The gateway
// calls this at start, after a save that turned sign-in on or changed edge.mfa_mode, and every DEFAULT_LINKS_PERIOD_MS;
// it never throws.
import { tr, trInstance } from "@memory/i18n/context";
import { log, type CrossCheckContext, type SettingProblem } from "@memory/shared";
import { adminDb, AdminPlaneNotConfigured } from "./admin-plane/db.ts";
import { audit } from "./audit.ts";
import { connectorKeyring } from "./connectors/keyring.ts";
import type { App } from "./context.ts";
import { underControlLock, type LockClient } from "./control-lock.ts";
import { disabledClients, drawLinkCode, linkAnchors, linkUrl, offeredKinds, sealLinkCode, type ClientKindEntry } from "./login-links.ts";
import { EDGEA } from "./messages/edge-admin.ts";

/** issued_by of a link the product made (the panel shows it as it is; contracts/edge/links.md, section 14). */
export const DEFAULT_LINK_ISSUER = "product:default";
/** The key of a kind's once-per-installation mark in maintenance_state. */
export const defaultLinkMark = (kind: string): string => `default_link:${kind}`;
/** The slow repeating check of the gateway. */
export const DEFAULT_LINKS_PERIOD_MS = 15 * 60_000;

/** The names of the kinds that are products: the same in every language. */
const PRODUCT_NAMES: Readonly<Record<string, string>> = {
  claude_code: "Claude Code", codex: "Codex", cursor: "Cursor", vscode: "VS Code", claude_desktop: "Claude", chatgpt: "ChatGPT",
};
const NAME_MAX = 100;

/** The kind's title in the installation language: a product's name, a described kind from the catalogue, else the anchors title. */
export function defaultLinkTitle(k: Pick<ClientKindEntry, "kind" | "title">): string {
  const t = PRODUCT_NAMES[k.kind] ?? (k.kind === "cloud_other" ? trInstance(EDGEA.defaultLinkCloudOther)
                                    : k.kind === "local_other" ? trInstance(EDGEA.defaultLinkLocalOther) : k.title);
  const clean = t.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  return (clean || k.kind).slice(0, NAME_MAX);
}

/** The title, or the title with the first free number when a live team link already has that name. */
export function freeName(title: string, taken: ReadonlySet<string>): string {
  if (!taken.has(title)) return title;
  for (let n = 2; ; n++) {
    const tail = ` ${n}`;
    const name = `${title.slice(0, NAME_MAX - tail.length)}${tail}`;
    if (!taken.has(name)) return name;
  }
}

export interface DefaultLinksResult {
  /** why nothing was looked at; null when the kinds were gone through */
  skipped: "login_off" | "no_resource" | "no_admin_plane" | "no_keyring" | "running" | "failed" | null;
  /** kinds that got a link now */
  created: Array<{ kind: string; link_id: string }>;
  /** kinds that got the mark alone now */
  marked: string[];
  /** root kinds left without a link in this pass because the second-factor mode in force is not "required" (not those
   *  already marked or with a company link of their own) */
  waiting: string[];
}

const running = new WeakMap<object, Promise<DefaultLinksResult>>();
const none = (skipped: DefaultLinksResult["skipped"]): DefaultLinksResult => ({ skipped, created: [], marked: [], waiting: [] });

/** The second-factor mode in force, as the database answers it (mfa_policy: the setting raised to the anchors floor),
 *  or null when the function is missing or the read fails. The one place the product decides a root kind by the mode. */
export async function mfaModeInForce(app: App): Promise<string | null> {
  return modeOn(app.db.control, app.instanceId);
}
async function modeOn(q: LockClient, instanceId: string): Promise<string | null> {
  try {
    const has = (await q.query<{ ok: boolean }>("SELECT to_regprocedure('mfa_policy(text)') IS NOT NULL AS ok")).rows[0]?.ok === true;
    if (!has) return null;
    const mode = (await q.query<{ mode: string | null }>("SELECT mode FROM mfa_policy($1)", [instanceId])).rows[0]?.mode;
    return typeof mode === "string" ? mode : null;
  } catch (e) {
    log.warn("default_links_mfa_read_failed", errClass(e));
    return null;
  }
}

/**
 * The advisory lock of the root addresses (contracts/edge/links.md, section 17). Taken by the product when it makes the
 * address of a root kind, and by a settings save that lowers the mode in force (rootLinksModeProblems, held to the end
 * of the save's transaction); each reads what it decides by under the lock. So a pass that read "required" either makes
 * its address before the save reads the links (and the save is refused), or reads the lowered mode after the save's
 * commit (and makes nothing): the two never pass each other.
 */
export const rootLinksLock = (instanceId: string): string => `root-links-mode:${instanceId}`;

/** fn under rootLinksLock, with the mode in force read under it (null: not readable). No lock in time — in_progress. */
export async function underRootLinksLock<T>(app: App, fn: (mode: string | null) => Promise<T>): Promise<T> {
  return underControlLock(app, rootLinksLock(app.instanceId), async (q) => fn(await modeOn(q, app.instanceId)));
}
/** A database error as a class for the log: its SQLSTATE and hint, never its text (a statement's values can reach it). */
const errClass = (e: unknown): Record<string, string> => {
  const x = e as { code?: unknown; hint?: unknown; name?: unknown };
  return { error: typeof x.code === "string" ? x.code : typeof x.name === "string" ? x.name : "error", ...(typeof x.hint === "string" ? { hint: x.hint.slice(0, 60) } : {}) };
};
/** The kind already has a live company link (login_link_staff_free, or the unique index behind it in a race). */
const staffTaken = (e: unknown): boolean => {
  const x = e as { code?: string; hint?: string; constraint?: string };
  return x.code === "23505" && (x.hint === "team_link_staff_exists" || x.constraint === "login_links_staff_live_idx");
};

/** Make the default company links that are due (module comment). One run per App at a time; never throws. */
export function ensureDefaultLinks(app: App): Promise<DefaultLinksResult> {
  const busy = running.get(app);
  if (busy) return busy.then(() => none("running"));
  const run = pass(app).catch((e) => { log.warn("default_links_failed", errClass(e)); return none("failed"); })
                       .finally(() => running.delete(app));
  running.set(app, run);
  return run;
}

async function pass(app: App): Promise<DefaultLinksResult> {
  if (app.settings.effective("edge.login_enabled") !== true) return none("login_off");
  const anchors = await linkAnchors();
  if (!anchors.resource || !linkUrl(anchors.resource, "team", "A".repeat(43))) return none("no_resource");
  let db: ReturnType<typeof adminDb>;
  try { db = adminDb(app); } catch (e) { if (e instanceof AdminPlaneNotConfigured) return none("no_admin_plane"); throw e; }
  try { connectorKeyring(app).current; } catch { return none("no_keyring"); }

  const out: DefaultLinksResult = { skipped: null, created: [], marked: [], waiting: [] };
  const offered = offeredKinds(anchors.clientKinds, disabledClients(app));
  // the mode in force is read once per pass, and only when a root kind is offered
  const mode = offered.some((k) => k.discovery === "root") ? await mfaModeInForce(app) : null;
  for (const k of offered) {
    try {
      if (k.discovery === "root" && mode !== "required") {
        if (mode !== null && await due(app, k.kind)) out.waiting.push(k.kind);
        continue;
      }
      // a root kind is made under the lock of the root addresses, with the mode read again under it: a save that lowered
      // the mode since the read above has committed by then
      const done = k.discovery !== "root" ? await oneKind(app, db, k)
        : await underRootLinksLock(app, async (now) => {
          if (now === "required") return oneKind(app, db, k);
          if (now !== null && await due(app, k.kind)) out.waiting.push(k.kind);
          return null;
        });
      if (done?.link_id && done.created) out.created.push({ kind: k.kind, link_id: done.link_id });
      else if (done) out.marked.push(k.kind);
    } catch (e) {
      log.warn("default_link_failed", { client_kind: k.kind, ...errClass(e) });
    }
  }
  return out;
}

const mark = (app: App, kind: string, linkId: string | null) =>
  app.db.control.query(`INSERT INTO maintenance_state (instance_id, key, value, updated_at) VALUES ($1, $2, $3::jsonb, now()) ON CONFLICT (instance_id, key) DO NOTHING`,
                       [app.instanceId, defaultLinkMark(kind), JSON.stringify({ link_id: linkId, at: new Date().toISOString() })]);

/** The code of a save refused because it would take the mode in force below required under live root addresses. */
export const MFA_NEEDED_FOR_ROOT_LINKS = "mfa_needed_for_root_links";
const MODE_RANK: Readonly<Record<string, number>> = { off: 0, optional: 1, required: 2 };
/** A value that is not a known mode counts as the strictest (mfa_mode_floor_without does the same with the floor). */
const modeRank = (m: unknown): number => (typeof m === "string" && Object.hasOwn(MODE_RANK, m) ? MODE_RANK[m]! : 2);

/**
 * The settings cross check of the root addresses (contracts/edge/links.md, section 17): a batch that changes edge.mfa_mode
 * so that the mode in force (the value raised to the anchors floor, mfa_mode_floor) drops below required while a live
 * team link of a root kind made by the product exists (issued_by DEFAULT_LINK_ISSUER, which a reissue keeps; active or
 * paused, not removed; a company link or one turned into an organisation connector alike) is refused, naming those
 * links. While the anchors cannot be read, every live team link the product made holds the mode (with its own reason):
 * no kind is known not to be a root kind. Blocked or removed links and an administrator's own links do not hold the
 * mode (an unblock waits for a required mode: rootAddressAction); a batch that does not lower the mode in force is
 * never refused by this rule. Registered in
 * settings-guard.ts, so every door that saves settings through Settings.assertBatch (the panel, provisioning, recovery,
 * the installer's opening) runs it; a function declaration, so that registering it at module load meets no import cycle.
 */
export async function rootLinksModeProblems(ctx: CrossCheckContext): Promise<SettingProblem[]> {
  if (!ctx.changed.has("edge.mfa_mode")) return [];
  const { rows: [t] } = await ctx.db.query(
    `SELECT to_regprocedure('mfa_mode_floor(text)') IS NOT NULL
            AND has_function_privilege(to_regprocedure('mfa_mode_floor(text)'), 'EXECUTE') AS ok`);
  const floor = (t as { ok?: boolean } | undefined)?.ok
    ? modeRank((await ctx.db.query("SELECT mfa_mode_floor($1) AS f", [ctx.instanceId])).rows[0]?.f ?? "off") : 0;
  const after = Math.max(modeRank(ctx.future("edge.mfa_mode")), floor);
  const before = Math.max(modeRank(ctx.current("edge.mfa_mode")), floor);
  if (after >= MODE_RANK.required! || after >= before) return [];
  // the lock of the root addresses, held to the end of the save's transaction: a pass making a root address under the
  // mode read before this save has committed it by now, and a later pass reads the mode this save writes
  await ctx.db.query("SELECT pg_advisory_xact_lock(hashtext($1))", [rootLinksLock(ctx.instanceId)]);
  // anchors that cannot be read name no kind: then every live address the product made holds the mode (fail closed)
  const roots = await rootKindsOrUnknown();
  if (roots && !roots.length) return [];
  const { rows } = await ctx.db.query(
    `SELECT name FROM login_links
      WHERE instance_id = $1 AND kind = 'team' AND issued_by = $2 AND revoked_at IS NULL AND state IN ('active', 'paused')
        ${roots ? "AND client_kind = ANY($3::text[])" : ""}
      ORDER BY issued_at, id`, roots ? [ctx.instanceId, DEFAULT_LINK_ISSUER, roots] : [ctx.instanceId, DEFAULT_LINK_ISSUER]);
  const names = (rows as Array<{ name: string }>).map((r) => r.name);
  if (!names.length) return [];
  return [{ key: "edge.mfa_mode", code: MFA_NEEDED_FOR_ROOT_LINKS,
            message: tr(roots ? EDGEA.mfaNeededForRootLinks : EDGEA.mfaNeededAnchorsUnreadable, { names: names.join(", ") }) }];
}

/**
 * A panel action that would make a live team link the product made (issued_by DEFAULT_LINK_ISSUER) of a root kind —
 * an unblock, a reissue, a change of its kind to a root kind — runs only while the mode in force is "required": fn under
 * the lock of the root addresses, with the mode read under it; otherwise "refused" (fn not called). `link.client_kind`
 * is the kind the link has after the action. A link the product did not make, or of a kind the readable anchors do not
 * name a root kind, runs fn as it is. So no path makes a product-made root address live under a lower mode, and a save
 * that lowers the mode never passes such an action (contracts/edge/links.md, section 17).
 */
export async function rootAddressAction<T>(app: App, link: { issued_by: string | null; client_kind: string }, fn: () => Promise<T>): Promise<T | "refused"> {
  if (link.issued_by !== DEFAULT_LINK_ISSUER) return fn();
  const roots = await rootKindsOrUnknown();
  if (roots && !roots.includes(link.client_kind)) return fn();
  return underRootLinksLock(app, async (mode) => (mode === "required" ? fn() : "refused" as const));
}

/** The root kinds of the anchors in force (any enabled client of the kind finds sign-in only at the root), or null when
 *  the anchors cannot be read: then no kind is known not to be one, and a rule that guards the root takes every kind. */
export async function rootKindsOrUnknown(): Promise<string[] | null> {
  const a = await linkAnchors();
  return a.unreadable ? null : a.clientKinds.filter((k) => k.discovery === "root").map((k) => k.kind);
}

/** The titles of the given kinds of the anchors, in anchors order (a kind no longer offered is left out). */
export async function defaultLinkTitles(app: App, kinds: readonly string[]): Promise<string[]> {
  if (!kinds.length) return [];
  const offered = offeredKinds((await linkAnchors()).clientKinds, disabledClients(app));
  return offered.filter((k) => kinds.includes(k.kind)).map(defaultLinkTitle);
}

/** The root kinds a pass would name in `waiting` now, with their titles, without making or marking anything: for the
 *  panel's list of company links. Empty while sign-in from outside is off, without an MCP resource, when the mode in
 *  force is "required" or cannot be read. */
export async function defaultLinksWaiting(app: App): Promise<Array<{ kind: string; title: string }>> {
  if (app.settings.effective("edge.login_enabled") !== true) return [];
  const anchors = await linkAnchors();
  if (!anchors.resource || !linkUrl(anchors.resource, "team", "A".repeat(43))) return [];
  const roots = offeredKinds(anchors.clientKinds, disabledClients(app)).filter((k) => k.discovery === "root");
  if (!roots.length) return [];
  const mode = await mfaModeInForce(app);
  if (mode === null || mode === "required") return [];
  const out: Array<{ kind: string; title: string }> = [];
  for (const k of roots) if (await due(app, k.kind)) out.push({ kind: k.kind, title: defaultLinkTitle(k) });
  return out;
}

/** A kind would get a link in a pass now: no mark and no company link of the kind (live, blocked or removed). */
async function due(app: App, kind: string): Promise<boolean> {
  const r = await app.db.control.query(
    `SELECT 1 FROM maintenance_state WHERE instance_id = $1 AND key = $2
     UNION ALL SELECT 1 FROM login_links WHERE instance_id = $1 AND kind = 'team' AND client_kind = $3 AND staff_visible LIMIT 1`,
    [app.instanceId, defaultLinkMark(kind), kind]);
  return (r.rowCount ?? 0) === 0;
}

/** One kind: null — nothing done (marked before, or another run is making its link); else what was done. */
async function oneKind(app: App, db: ReturnType<typeof adminDb>, k: ClientKindEntry): Promise<{ link_id: string | null; created: boolean } | null> {
  const marked = await app.db.control.query("SELECT 1 FROM maintenance_state WHERE instance_id = $1 AND key = $2", [app.instanceId, defaultLinkMark(k.kind)]);
  if ((marked.rowCount ?? 0) > 0) return null;
  const was = await app.db.control.query<{ id: string }>(
    `SELECT id FROM login_links WHERE instance_id = $1 AND kind = 'team' AND client_kind = $2 AND staff_visible ORDER BY issued_at DESC, id DESC LIMIT 1`,
    [app.instanceId, k.kind]);
  if (was.rows[0]) {
    await mark(app, k.kind, was.rows[0].id);
    return { link_id: was.rows[0].id, created: false };
  }
  const taken = new Set((await app.db.control.query<{ name: string }>(
    "SELECT name FROM login_links WHERE instance_id = $1 AND kind = 'team' AND revoked_at IS NULL", [app.instanceId])).rows.map((x) => x.name));
  const name = freeName(defaultLinkTitle(k), taken);
  const { code, hash } = drawLinkCode();
  const seal = sealLinkCode(app, code);
  let id: string;
  try {
    id = (await db.query<{ id: string }>("SELECT login_link_team_create($1, $2, $3, $4::text[], $5, $6, $7, $8::jsonb, $9) AS id",
                                         [app.instanceId, name, k.kind, [], hash, DEFAULT_LINK_ISSUER, true, seal.sealed, seal.kid])).rows[0]!.id;
  } catch (e) {
    if (staffTaken(e)) return null;   // another run, or an administrator, made the kind's company link just now
    throw e;
  }
  await mark(app, k.kind, id);
  await audit(app, null, { event_type: "admin", details: { op: "default_link_create", link_id: id, client_kind: k.kind, networks: 0, staff_visible: true } });
  log.info("default_link_created", { link_id: id, client_kind: k.kind });
  return { link_id: id, created: true };
}

/** The repeating check (index.ts): first at start, then every DEFAULT_LINKS_PERIOD_MS. */
export function startDefaultLinks(app: App): void {
  void ensureDefaultLinks(app);
  setInterval(() => void ensureDefaultLinks(app), DEFAULT_LINKS_PERIOD_MS).unref();
}
