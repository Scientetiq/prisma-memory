// Sign-in links (contracts/edge/links.md, section 13): a person's own link in the workplace, the team links of the
// administrator panel. The code is drawn and hashed here; the database functions receive only the hash, never the
// code (a statement parameter can reach the database log). The clear link goes back once, in the answer of the call
// that drew it, with Cache-Control: no-store; it is never written to a log line, an audit event or a database. The one
// exception is a company link (a team link marked staff_visible): its code is sealed here with the settings keyring
// and only the sealed value reaches the database, so that the workplace can show the address to employees
// (company-links.ts opens it with openLinkCode; the panel list only says whether it opens).
import { createHash, randomBytes } from "node:crypto";
import { decryptWithKey, encryptWithKey, type EncryptedValue } from "@memory/shared/crypto";
import type { Context, Hono } from "hono";
import { instanceProductNameOf, invalid, isHumanSession, log, logText, readEdgeDocument } from "@memory/shared";
import { tr } from "@memory/i18n/context";
import { DEFAULT_PRODUCT } from "@memory/i18n";
import { HUMAN_SESSION_REQUIRED } from "./admin-plane/approvals.ts";
import { adminDb, AdminPlaneNotConfigured } from "./admin-plane/db.ts";
import { audit } from "./audit.ts";
import { codeMessage } from "./code-message.ts";
import { connectorKeyring } from "./connectors/keyring.ts";
import type { App, Caller } from "./context.ts";
// default-links.ts imports this module too: the one use below runs at request time, never while the modules load
import { DEFAULT_LINK_ISSUER, defaultLinksWaiting, rootAddressAction } from "./default-links.ts";
import { adminLoginOf } from "./edge-admin.ts";
import { jsonObjectBody, rejectUnknownFields } from "./key-kind.ts";
import { EDGEA } from "./messages/edge-admin.ts";
import { isUuidParam } from "./paging.ts";
import { requireHuman } from "./workplace.ts";

type AdminAudit = (c: Context<any>, op: string, details?: Record<string, unknown>) => Promise<void>;

export const LINK_ERRORS = {
  link_exists: 409, link_not_found: 404, link_state: 409, link_client_kind: 400, link_networks: 400, link_name: 400, external_unavailable: 503,
  team_link_staff_exists: 409, personal_links_off: 403, mfa_needed_for_root_links: 409,
} as const;
export type LinkErrorCode = keyof typeof LINK_ERRORS;

const refuse = (c: Context, code: LinkErrorCode): Response => c.json({ code, message: codeMessage(code) }, LINK_ERRORS[code]);
const iso = (v: Date | string | null | undefined): string | null => (v ? new Date(v).toISOString() : null);
const where = { path: "/external", section: "External access" };

/** A new code: 32 bytes of the system random source, base64url without padding (43 characters), and its hash. */
export function drawLinkCode(): { code: string; hash: Buffer } {
  const code = randomBytes(32).toString("base64url");
  return { code, hash: linkCodeHash(code) };
}

const CODE_RE = /^[A-Za-z0-9_-]{43}$/;

/** SHA-256 of the 43 ASCII characters of the code: what is stored and exported (the rule of loginSecretHash). */
export function linkCodeHash(code: string): Buffer {
  if (!CODE_RE.test(code)) throw new Error("a sign-in link code is 43 base64url characters");
  return createHash("sha256").update(code, "ascii").digest();
}

/** The MCP address of a link: https://<mcp host>/k/<code>/mcp or /t/<code>/mcp, the host of the anchors' MCP resource. */
export function linkUrl(resource: string, kind: "personal" | "team", code: string): string | null {
  let u: URL;
  try { u = new URL(resource); } catch { return null; }
  if (u.protocol !== "https:" || u.username || u.password || u.search || u.hash) return null;
  return `${u.origin}/${kind === "personal" ? "k" : "t"}/${code}/mcp`;
}

// ---------------------------------------------------------------- anchors: the MCP resource and the client kinds

interface EdgeDoc {
  hosts?: Array<{ resource?: string; roles?: string[] }>;
  clients?: Array<{ client_id: string; enabled: boolean; kind?: string; title?: string; discovery?: string }>;
}
/** One kind of enabled anchors client: the title of the first such client, the discovery of the kind ("root" when any
 *  of its enabled clients finds sign-in only at the root of the host, as the anchors schema defines a root kind), and
 *  the client ids of all of them in anchors order (the person who adds an organisation connector enters one where the
 *  vendor's form asks). */
export interface ClientKindEntry { kind: string; title: string; discovery: "path" | "root"; client_ids: string[] }
/** `unreadable` — the edge document could not be read or verified (absent, broken, a failed read): nothing in it is
 *  known, so a rule that must not open by a kind it cannot see (default-links.ts rootKindsOrUnknown) takes every kind. */
export interface LinkAnchors { resource: string | null; clientKinds: ClientKindEntry[]; unreadable?: true }

/** What the link pages need from an edge anchors document: the MCP resource and one entry per kind of enabled client. */
export function linkAnchorsOf(doc: EdgeDoc | null | undefined): LinkAnchors {
  if (!doc) return { resource: null, clientKinds: [] };
  const resource = (doc.hosts ?? []).find((h) => typeof h.resource === "string" && (h.roles ?? []).includes("mcp"))?.resource ?? null;
  const seen = new Map<string, ClientKindEntry>();
  for (const x of doc.clients ?? []) {
    if (!x.enabled) continue;
    const kind = x.kind ?? "local_other";
    const had = seen.get(kind);
    if (had) { had.client_ids.push(x.client_id); if (x.discovery === "root") had.discovery = "root"; continue; }
    seen.set(kind, { kind, title: (x.title ?? x.client_id).slice(0, 40), discovery: x.discovery === "root" ? "root" : "path", client_ids: [x.client_id] });
  }
  return { resource, clientKinds: [...seen.values()] };
}

let cache: { tag: string; value: LinkAnchors } | null = null;
let override: LinkAnchors | null = null;
export function setLinkAnchorsForTests(v: LinkAnchors | null): void { override = v; cache = null; }

/**
 * The edge document comes from readEdgeDocument (shared/anchors.ts): its own folder (MEMORY_EDGE_LINK_ANCHORS_DIR) or
 * /etc/memory/edge-anchors, verified with the edge signers; it does not need the inner anchors in force.
 */
export async function linkAnchors(): Promise<LinkAnchors> {
  if (override) return override;
  let read: Awaited<ReturnType<typeof readEdgeDocument>>;
  try { read = await readEdgeDocument(); } catch (e) {
    log.warn("login_links_anchors_failed", { error: (logText(e, "message") ?? "").slice(0, 160) });
    return { resource: null, clientKinds: [], unreadable: true };
  }
  if (read.status !== "ok") return { resource: null, clientKinds: [], unreadable: true };
  const tag = `${read.serial}:${read.sha256}`;
  if (cache?.tag === tag) return cache.value;
  const value = linkAnchorsOf(read.anchors as EdgeDoc);
  cache = { tag, value };
  return value;
}

// ---------------------------------------------------------------- workplace: the person's own link

interface OwnRow { id: string; state: string; issued_at: Date; frozen_at: Date | null; last_used_at: Date | null; last_client_kind: string | null }
const ownView = (r: OwnRow) => ({ id: r.id, state: r.state, issued_at: iso(r.issued_at), frozen_at: iso(r.frozen_at), last_used_at: iso(r.last_used_at),
                                  last_client_kind: r.last_client_kind });

export function registerLoginLinks(r: Hono<any>, app: App): void {
  const human = async (c: Context, what: string, bucket: "me_keys" | "me_keys_view"): Promise<{ caller: Caller; personId: string }> => {
    const caller = c.get("caller") as Caller;
    await requireHuman(app, caller, what, where);
    app.limiter.check(caller, bucket);
    return { caller, personId: caller.person!.id };
  };
  const own = async (personId: string, id?: string): Promise<OwnRow | undefined> =>
    (await app.db.control.query<OwnRow>(
      `SELECT id, state, issued_at, frozen_at, last_used_at, last_client_kind FROM login_links
        WHERE person_id = $1 AND instance_id = $2 AND revoked_at IS NULL ${id ? "AND id = $3" : ""}`,
      id ? [personId, app.instanceId, id] : [personId, app.instanceId])).rows[0];
  const noBody = async (c: Context) => {
    const raw = await c.req.text();
    if (raw.trim()) rejectUnknownFields(jsonObjectBody(safeJson(raw), "{}"), []);
  };

  // personal links are an option of the installation (edge.personal_links, off by default): while it is off no personal
  // link is issued or reissued; links issued earlier keep working until they end by their own rules or are revoked
  const personalLinksOn = (): boolean => app.settings.get<boolean>("edge.personal_links", false) === true;

  r.get("/api/v1/me/external/link", async (c) => {
    const { personId } = await human(c, "View the sign-in link", "me_keys_view");
    const row = await own(personId);
    return c.json({ link: row ? ownView(row) : null });
  });

  r.post("/api/v1/me/external/link", async (c) => {
    const { caller, personId } = await human(c, "Issue a sign-in link", "me_keys");
    await noBody(c);
    if (!personalLinksOn()) return refuse(c, "personal_links_off");
    const { resource } = await linkAnchors();
    if (!resource) return refuse(c, "external_unavailable");
    const { code, hash } = drawLinkCode();
    const url = linkUrl(resource, "personal", code);
    if (!url) return refuse(c, "external_unavailable");
    const id = (await app.db.control.query<{ id: string | null }>("SELECT login_link_issue($1, $2, 'self') AS id", [personId, hash])).rows[0]?.id ?? null;
    if (!id) return refuse(c, "link_exists");
    await audit(app, caller, { event_type: "external", details: { op: "link_issued", link_id: id } });
    c.header("Cache-Control", "no-store");
    return c.json({ link: ownView((await own(personId, id))!), url });
  });

  r.post("/api/v1/me/external/link/reissue", async (c) => {
    const { caller, personId } = await human(c, "Reissue the sign-in link", "me_keys");
    await noBody(c);
    if (!personalLinksOn()) return refuse(c, "personal_links_off");
    const { resource } = await linkAnchors();
    if (!resource) return refuse(c, "external_unavailable");
    const { code, hash } = drawLinkCode();
    const url = linkUrl(resource, "personal", code);
    if (!url) return refuse(c, "external_unavailable");
    const row = (await app.db.control.query<{ link_id: string; revoked_connections: number }>(
      "SELECT link_id, revoked_connections FROM login_link_reissue($1, $2, 'self')", [personId, hash])).rows[0];
    if (!row) return refuse(c, "link_not_found");
    await audit(app, caller, { event_type: "external", details: { op: "link_reissued", link_id: row.link_id, revoked_connections: row.revoked_connections } });
    c.header("Cache-Control", "no-store");
    return c.json({ link: ownView((await own(personId, row.link_id))!), url, revoked_connections: Number(row.revoked_connections) });
  });
}

// ---------------------------------------------------------------- panel: team links

interface TeamRow {
  id: string; name: string; client_kind: string; source_networks: string[]; state: string; issued_at: Date; issued_by: string; frozen_at: Date | null;
  frozen_by: string | null; last_used_at: Date | null; failures_hour: number; failures_day: number; connections_active: number;
  paused_until: Date | null; staff_visible: boolean;
}
const TEAM_SELECT = `
  SELECT l.id, l.name, l.client_kind, ARRAY(SELECT n::text FROM unnest(l.source_networks) WITH ORDINALITY AS u(n, i) ORDER BY i) AS source_networks,
         l.state, l.issued_at, l.issued_by, l.frozen_at, l.frozen_by, l.last_used_at, l.paused_until, l.staff_visible,
         CASE WHEN l.fail_hour = date_trunc('hour', now()) THEN l.fail_hour_count ELSE 0 END AS failures_hour,
         CASE WHEN l.fail_day = (now() AT TIME ZONE 'UTC')::date THEN l.fail_day_count ELSE 0 END AS failures_day,
         (SELECT count(*)::int FROM oauth_connections oc JOIN api_keys k ON k.id = oc.id
           WHERE oc.link_id = l.id AND oc.origin = 'edge' AND k.revoked_at IS NULL AND k.expires_at > now()) AS connections_active
    FROM login_links l
   WHERE l.instance_id = $1 AND l.kind = 'team' AND l.revoked_at IS NULL`;
const teamView = (x: TeamRow) => ({
  id: x.id, name: x.name, client_kind: x.client_kind, source_networks: x.source_networks ?? [], state: x.state, issued_at: iso(x.issued_at),
  issued_by: x.issued_by, frozen_at: iso(x.frozen_at), frozen_by: x.frozen_by, paused_until: iso(x.paused_until), last_used_at: iso(x.last_used_at),
  failures_hour: Number(x.failures_hour), failures_day: Number(x.failures_day), connections_active: Number(x.connections_active),
  staff_visible: x.staff_visible === true,
});

const NAME_MAX = 100;
const validName = (v: unknown): v is string => typeof v === "string" && v.trim().length >= 1 && v.length <= NAME_MAX && !/[\u0000-\u001f\u007f]/.test(v);
/** The name of a new team link when the call gives none (absent, null, empty or only spaces): the system's name
 *  (locale.product_name, else the software's name). A given name is kept as typed; an invalid one is refused. */
export function newTeamLinkName(app: Pick<App, "settings">, given: unknown): unknown {
  if (given !== undefined && given !== null && !(typeof given === "string" && given.trim() === "")) return given;
  const own = instanceProductNameOf(app.settings);
  return validName(own) ? own : DEFAULT_PRODUCT;
}
/** The network pattern of contracts/edge/link.schema.json ($defs.network): the bridge refuses any other text. */
export const NETWORK_PATTERN = "^([0-9]{1,3}(\\.[0-9]{1,3}){3}/([89]|[12][0-9]|3[0-2])|[0-9a-f:]{2,39}/(1[6-9]|[2-9][0-9]|1[01][0-9]|12[0-8]))$";
const NETWORK_RE = new RegExp(NETWORK_PATTERN);
const validNetworks = (v: unknown): v is string[] =>
  Array.isArray(v) && v.length <= 64 && v.every((x) => typeof x === "string" && x.length <= 49 && NETWORK_RE.test(x));
/** The database refused the network list (login_link_networks: HINT link_networks). */
const networksRefused = (e: unknown): boolean => (e as { code?: string; hint?: string }).code === "22023" && (e as { hint?: string }).hint === "link_networks";
/** The client kind already has a live company link (login_link_staff_free, or the unique index behind it in a race). */
const staffTaken = (e: unknown): boolean => {
  const x = e as { code?: string; hint?: string; constraint?: string };
  return x.code === "23505" && (x.hint === "team_link_staff_exists" || x.constraint === "login_links_staff_live_idx");
};
/** The new link would be a company link and no sealed code came with the call (login_link_sealed_ok: HINT link_sealed):
 *  a reissue that kept "as the link is now" while the link became a company link in between. */
const sealedMissing = (e: unknown): boolean => (e as { code?: string; hint?: string }).code === "22023" && (e as { hint?: string }).hint === "link_sealed";
/** A database refusal of a team-link call that has a code of its own; anything else is thrown on. */
const teamRefusal = (e: unknown): LinkErrorCode | null =>
  (networksRefused(e) ? "link_networks" : staffTaken(e) ? "team_link_staff_exists" : sealedMissing(e) ? "link_state" : null);
/** staff_visible of a body: absent — undefined; otherwise a boolean, or the request is malformed. */
function staffField(b: Record<string, unknown>): boolean | undefined {
  if (!("staff_visible" in b)) return undefined;
  if (typeof b.staff_visible !== "boolean") throw invalid(tr(EDGEA.staffVisibleTrueOrFalse));
  return b.staff_visible;
}

/** A sealed company-link code holds this one key: no other value sealed with the settings keyring (a secret setting of the
 *  same shape as a code, a connector secret) opens as the code of a link. */
const SEALED_CODE_KEY = "login_link_code";

/** The code of a company link sealed with the current key of the settings keyring: {ct, iv} (as JSON text) and its key id.
 *  What is sealed is the tagged value {login_link_code: <code>}, never the bare code. */
export function sealLinkCode(app: App, code: string): { sealed: string; kid: string } {
  if (!CODE_RE.test(code)) throw new Error("a sign-in link code is 43 base64url characters");
  const { kid, key } = connectorKeyring(app).current;
  return { sealed: JSON.stringify(encryptWithKey(key, { [SEALED_CODE_KEY]: code })), kid };
}

/** The clear code of a company link from its sealed value, or null: no key for its kid, a value that does not open, or
 *  anything but a plain object with exactly the one key login_link_code holding a code. Never logged. */
export function openLinkCode(app: App, sealed: EncryptedValue | null | undefined, kid: string | null | undefined): string | null {
  if (!sealed || !kid) return null;
  const key = connectorKeyring(app).byKid(kid);
  if (!key) return null;
  let v: unknown;
  try { v = decryptWithKey(key, sealed); } catch { return null; }
  if (v === null || typeof v !== "object" || Array.isArray(v) || Object.getPrototypeOf(v) !== Object.prototype) return null;
  const keys = Object.keys(v);
  if (keys.length !== 1 || keys[0] !== SEALED_CODE_KEY) return null;
  const code = (v as Record<string, unknown>)[SEALED_CODE_KEY];
  return typeof code === "string" && CODE_RE.test(code) ? code : null;
}

/** edge.disabled_clients: the client ids the sign-in check refuses (authcheck clientAllowed). They are offered to nobody:
 *  not in the panel's client kinds, not in the workplace's agents or addresses. */
export function disabledClients(app: App): Set<string> {
  const v = app.settings.get<unknown>("edge.disabled_clients", []);
  return new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
}

/** The thresholds of the pause of a team link in force, as the sign-in check applies them (login_link_team_limits);
 *  people — the colleagues with access from outside counted, null when neither number is counted. */
export interface TeamLinkLimits { per_hour: number; per_day: number; pause_min: number; people: number | null;
                                  per_hour_counted: boolean; per_day_counted: boolean }

/** The thresholds in force for the list of team links; undefined (and one warning) when they cannot be read. */
export async function teamLinkLimits(app: App): Promise<TeamLinkLimits | undefined> {
  try {
    const r = (await app.db.control.query<{ per_hour: number; per_day: number; pause_min: number; people: number | null; hour_counted: boolean; day_counted: boolean }>(
      "SELECT per_hour, per_day, pause_min, people, hour_counted, day_counted FROM login_link_team_limits($1)", [app.instanceId])).rows[0];
    if (!r) throw new Error("no row");
    return { per_hour: r.per_hour, per_day: r.per_day, pause_min: r.pause_min, people: r.people,
             per_hour_counted: r.hour_counted, per_day_counted: r.day_counted };
  } catch (e) {
    log.warn("team_link_limits_failed", { error: (logText(e, "message") ?? "").slice(0, 160) });
    return undefined;
  }
}

/** The client kinds of the anchors without the disabled clients; a kind with none left is not offered. */
export function offeredKinds(kinds: readonly ClientKindEntry[], disabled: ReadonlySet<string>): ClientKindEntry[] {
  return kinds.flatMap((k) => {
    const ids = k.client_ids.filter((id) => !disabled.has(id));
    return ids.length ? [{ ...k, client_ids: ids }] : [];
  });
}

export function registerTeamLinksAdmin(r: Hono<any>, app: App, adminAudit: AdminAudit): void {
  /** A changing call: an administrator in a personal session (not a tool, not emergency access) and the admin plane. */
  const plane = (c: Context): { db: ReturnType<typeof adminDb> } | { res: Response } => {
    const a = (c.get("caller") as { admin?: Parameters<typeof isHumanSession>[0] } | undefined)?.admin ?? null;
    if (!isHumanSession(a)) return { res: c.json(HUMAN_SESSION_REQUIRED, 403) };
    try {
      return { db: adminDb(app) };
    } catch (e) {
      if (!(e instanceof AdminPlaneNotConfigured)) throw e;
      return { res: c.json({ code: "admin_plane_required", message: tr(EDGEA.thisRequiresTheAdminPlaneWhich) }, 503) };
    }
  };
  const by = (c: Context) => `admin:${adminLoginOf(c)}`;
  const one = async (id: string): Promise<TeamRow | undefined> =>
    (await app.db.control.query<TeamRow>(`${TEAM_SELECT} AND l.id = $2`, [app.instanceId, id])).rows[0];
  /** A kind the panel offers: of an enabled anchors client that edge.disabled_clients does not list. */
  const kindOk = (kinds: ClientKindEntry[], v: unknown): v is string =>
    typeof v === "string" && offeredKinds(kinds, disabledClients(app)).some((k) => k.kind === v);
  /** Who made a live team link and its kind (the issuer never changes), for the rule of the product's root addresses. */
  const origin = async (id: string): Promise<{ issued_by: string | null; client_kind: string } | undefined> =>
    (await app.db.control.query<{ issued_by: string | null; client_kind: string }>(
      "SELECT issued_by, client_kind FROM login_links WHERE id = $1 AND instance_id = $2 AND kind = 'team' AND revoked_at IS NULL", [id, app.instanceId])).rows[0];

  r.get("/external/team-links", async (c) => {
    const [rows, sealed, anchors] = await Promise.all([
      app.db.control.query<TeamRow>(`${TEAM_SELECT} ORDER BY l.issued_at DESC, l.id DESC LIMIT 500`, [app.instanceId]),
      // the sealed codes of the live company links, only to say whether each still opens with the keys the gateway holds
      app.db.control.query<{ id: string; code_sealed: EncryptedValue | null; code_sealed_kid: string | null }>(
        `SELECT id, code_sealed, code_sealed_kid FROM login_links WHERE instance_id = $1 AND kind = 'team' AND staff_visible AND revoked_at IS NULL`,
        [app.instanceId]),
      linkAnchors()]);
    const opens = new Map(sealed.rows.map((x) => [x.id, openLinkCode(app, x.code_sealed, x.code_sealed_kid) !== null]));
    // address_available: for a company link only — false when its code does not open (a key that is gone, a broken value)
    const items = rows.rows.map((x) => (x.staff_visible ? { ...teamView(x), address_available: opens.get(x.id) === true } : teamView(x)));
    // the kinds whose address the product makes only under a required second factor (default-links.ts): the panel's line
    const waiting = await defaultLinksWaiting(app).catch(() => []);
    const limits = await teamLinkLimits(app);
    return c.json({ items, client_kinds: offeredKinds(anchors.clientKinds, disabledClients(app)), waiting, ...(limits ? { limits } : {}) });
  });

  r.post("/external/team-links", async (c) => {
    const p = plane(c);
    if ("res" in p) return p.res;
    const b = jsonObjectBody(await c.req.json().catch(() => null), "{name, client_kind, source_networks, staff_visible?}");
    rejectUnknownFields(b, ["name", "client_kind", "source_networks", "staff_visible"]);
    const staff = staffField(b) ?? false;
    const anchors = await linkAnchors();
    const name = newTeamLinkName(app, b.name);
    if (!validName(name)) return refuse(c, "link_name");
    if (!kindOk(anchors.clientKinds, b.client_kind)) return refuse(c, "link_client_kind");
    const nets = b.source_networks ?? [];
    if (!validNetworks(nets)) return refuse(c, "link_networks");
    if (!anchors.resource) return refuse(c, "external_unavailable");
    const { code, hash } = drawLinkCode();
    const url = linkUrl(anchors.resource, "team", code);
    if (!url) return refuse(c, "external_unavailable");
    const seal = staff ? sealLinkCode(app, code) : null;
    let id: string;
    try {
      id = (await p.db.query<{ id: string }>("SELECT login_link_team_create($1, $2, $3, $4::text[], $5, $6, $7, $8::jsonb, $9) AS id",
                                              [app.instanceId, name, b.client_kind, nets, hash, by(c), staff, seal?.sealed ?? null, seal?.kid ?? null])).rows[0]!.id;
    } catch (e) {
      const why = teamRefusal(e);
      if (why) return refuse(c, why);
      throw e;
    }
    await adminAudit(c, "team_link_create", { link_id: id, client_kind: b.client_kind, networks: nets.length, staff_visible: staff });
    c.header("Cache-Control", "no-store");
    return c.json({ ...teamView((await one(id))!), url }, 201);
  });

  r.patch("/external/team-links/:id", async (c) => {
    const id = c.req.param("id");
    if (!isUuidParam(id)) return refuse(c, "link_not_found");
    const p = plane(c);
    if ("res" in p) return p.res;
    const b = jsonObjectBody(await c.req.json().catch(() => null), "{name?, client_kind?, source_networks?, staff_visible?}");
    rejectUnknownFields(b, ["name", "client_kind", "source_networks", "staff_visible"]);
    const staff = staffField(b);
    // the code of a link is known only when it is drawn: a link becomes a company link at creation or reissue only
    if (staff === true) return c.json({ code: "link_state", message: tr(EDGEA.companyLinkNeedsReissue), details: { reissue_required: true } }, 409);
    if ("name" in b && !validName(b.name)) return refuse(c, "link_name");
    if ("client_kind" in b && !kindOk((await linkAnchors()).clientKinds, b.client_kind)) return refuse(c, "link_client_kind");
    if ("source_networks" in b && !validNetworks(b.source_networks)) return refuse(c, "link_networks");
    let changed: string[] | null;
    // a link the product made, turned to a root kind: only under a required second factor (rootAddressAction)
    const was = "client_kind" in b ? await origin(id) : undefined;
    const update = async () => (await p.db.query<{ changed: string[] | null }>("SELECT login_link_team_update($1, $2, $3, $4, $5::text[], $6, $7) AS changed",
      [id, app.instanceId, b.name ?? null, b.client_kind ?? null, "source_networks" in b ? b.source_networks : null, by(c), staff ?? null])).rows[0]?.changed ?? null;
    try {
      const out = was && b.client_kind !== was.client_kind
        ? await rootAddressAction(app, { issued_by: was.issued_by, client_kind: b.client_kind as string }, update) : await update();
      if (out === "refused") return refuse(c, "mfa_needed_for_root_links");
      changed = out;
    } catch (e) {
      const why = teamRefusal(e);
      if (why) return refuse(c, why);
      throw e;
    }
    if (changed === null) return refuse(c, "link_not_found");
    if (changed.length) await adminAudit(c, "team_link_update", { link_id: id, fields: changed });
    return c.json({ ...teamView((await one(id))!), changed });
  });

  r.post("/external/team-links/:id/reissue", async (c) => {
    const id = c.req.param("id");
    if (!isUuidParam(id)) return refuse(c, "link_not_found");
    const p = plane(c);
    if ("res" in p) return p.res;
    // the body is optional: {staff_visible?} — absent keeps what the link is now
    const raw = await c.req.text();
    const b = raw.trim() ? jsonObjectBody(safeJson(raw), "{staff_visible?}") : {};
    rejectUnknownFields(b, ["staff_visible"]);
    const staff = staffField(b);
    // the new code is sealed only when the new link is a company link: an organisation connector's code reaches the
    // database in no form. Absent — as the link is now, read first; should it become a company link before the call,
    // the database refuses the missing sealed code (link_sealed) and the answer is link_state.
    let company = staff;
    if (company === undefined) {
      const cur = (await app.db.control.query<{ staff_visible: boolean }>(
        "SELECT staff_visible FROM login_links WHERE id = $1 AND instance_id = $2 AND kind = 'team' AND revoked_at IS NULL", [id, app.instanceId])).rows[0];
      if (!cur) return refuse(c, "link_not_found");
      company = cur.staff_visible === true;
    }
    const from = await origin(id);
    if (!from) return refuse(c, "link_not_found");
    // a link the product made stays the product's after a reissue (issued_by kept; the administrator is in the event),
    // so a reissued root address still holds the second-factor mode (contracts/edge/links.md, section 17)
    const productMade = from.issued_by === DEFAULT_LINK_ISSUER;
    const { resource } = await linkAnchors();
    if (!resource) return refuse(c, "external_unavailable");
    const { code, hash } = drawLinkCode();
    const url = linkUrl(resource, "team", code);
    if (!url) return refuse(c, "external_unavailable");
    const seal = company ? sealLinkCode(app, code) : null;
    let row: { link_id: string; revoked_connections: number } | undefined;
    const reissue = async () => (await p.db.query<{ link_id: string; revoked_connections: number }>(
      "SELECT link_id, revoked_connections FROM login_link_team_reissue($1, $2, $3, $4, $5, $6::jsonb, $7)",
      [id, app.instanceId, hash, productMade ? DEFAULT_LINK_ISSUER : by(c), staff ?? null, seal?.sealed ?? null, seal?.kid ?? null])).rows[0];
    try {
      // the new link is live at once: a root address the product made only under a required second factor
      const out = await rootAddressAction(app, from, reissue);
      if (out === "refused") return refuse(c, "mfa_needed_for_root_links");
      row = out;
    } catch (e) {
      const why = teamRefusal(e);
      if (why) return refuse(c, why);
      throw e;
    }
    if (!row) return refuse(c, "link_not_found");
    const view = teamView((await one(row.link_id))!);
    await adminAudit(c, "team_link_reissue", { link_id: row.link_id, old_link_id: id, revoked_connections: Number(row.revoked_connections), staff_visible: view.staff_visible });
    c.header("Cache-Control", "no-store");
    return c.json({ ...view, url, revoked_connections: Number(row.revoked_connections) });
  });

  const setter = (action: "freeze" | "unfreeze" | "remove", op: string) => async (c: Context) => {
    const id = c.req.param("id");
    if (!id || !isUuidParam(id)) return refuse(c, "link_not_found");
    const p = plane(c);
    if ("res" in p) return p.res;
    const set = async () => (await p.db.query<{ r: string }>("SELECT login_link_team_set($1, $2, $3, $4) AS r", [id, app.instanceId, action, by(c)])).rows[0]?.r;
    // an unblock makes the link live: a root address the product made only under a required second factor
    const was = action === "unfreeze" ? await origin(id) : undefined;
    const out = was ? await rootAddressAction(app, was, set) : await set();
    if (out === "refused") return refuse(c, "mfa_needed_for_root_links");
    if (out === "not_found") return refuse(c, "link_not_found");
    if (out === "state") return refuse(c, "link_state");
    await adminAudit(c, op, { link_id: id });
    if (action === "remove") return c.json({ removed: true });
    return c.json(teamView((await one(id))!));
  };
  // a person's own link revoked by an administrator (a lost device, an unreachable person): the link and everything made
  // through it die; the person issues a new one in the workplace
  r.post("/external/people/:id/link/revoke", async (c) => {
    const id = c.req.param("id");
    if (!isUuidParam(id)) return refuse(c, "link_not_found");
    const p = plane(c);
    if ("res" in p) return p.res;
    const live = (await app.db.control.query<{ id: string }>("SELECT id FROM login_links WHERE person_id = $1 AND instance_id = $2 AND revoked_at IS NULL",
                                                             [id, app.instanceId])).rows[0];
    const n = (await p.db.query<{ n: number | null }>("SELECT login_link_person_revoke($1, $2, $3) AS n", [id, app.instanceId, by(c)])).rows[0]?.n;
    if (n === null || n === undefined) return refuse(c, "link_not_found");
    await adminAudit(c, "person_link_revoke", { person_id: id, link_id: live?.id ?? null, revoked_connections: Number(n) });
    return c.json({ revoked: true, revoked_connections: Number(n) });
  });

  r.post("/external/team-links/:id/freeze", setter("freeze", "team_link_freeze"));
  r.post("/external/team-links/:id/unfreeze", setter("unfreeze", "team_link_unfreeze"));
  r.delete("/external/team-links/:id", setter("remove", "team_link_remove"));
}

function safeJson(raw: string): unknown {
  try { return JSON.parse(raw); } catch { return null; }
}
