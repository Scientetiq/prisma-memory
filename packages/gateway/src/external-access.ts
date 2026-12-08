import type { Context, Hono } from "hono";
import { currentLocale } from "@memory/i18n/context";
import { codeMessage } from "./code-message.ts";
import { cidrContains, edgePasswordSource, invalid, log, readEdgeDocument, SKILL_BUNDLE, tx, logText } from "@memory/shared";
import { noticeNetwork, noticeText, noticeTime, queueExternalNotice, sweepOff, WORKPLACE_HIDDEN_NOTICE_KINDS, workplaceShowsNotice } from "@memory/shared/external-notices";
import { agentPasswordSummary, registerAgentPassword } from "./agent-password.ts";
import { audit } from "./audit.ts";
import { companyAgents, registerCompanyLinks } from "./company-links.ts";
import { bareAddress, forwardedAddress, inNetworks, trustedProxies } from "./channel.ts";
import type { App, Caller } from "./context.ts";
import { jsonObjectBody, rejectUnknownFields } from "./key-kind.ts";
import { requireHuman } from "./workplace.ts";
import { REQUEST_ANSWER } from "./messages/request-answers.ts";
import { tr } from "@memory/i18n/context";

/** The MCP server name in generated agent configurations: the product name, read from the skill bundle description. */
const MCP_SERVER_NAME = SKILL_BUNDLE.name;

// Who may sign in from outside is decided by the access group: the directory sweep of memory-authcheck makes the rows.
// The person can switch own access off, and on again only after switching it off personally; an «off» by an
// administrator, support or the directory is not undone here.
export const EXTERNAL_ERRORS = {
  external_not_allowed: { http: 403, get text() { return codeMessage("external_not_allowed"); } },
} as const;
export type ExternalErrorCode = keyof typeof EXTERNAL_ERRORS;

export const CONFIRM_TTL_HOURS = 24;

const refuse = (c: Context, code: ExternalErrorCode, details?: Record<string, unknown>): Response =>
  c.json({ code, message: EXTERNAL_ERRORS[code].text, ...(details ? { details } : {}) }, EXTERNAL_ERRORS[code].http);

const where = { path: "/external", section: "External access" };

export function inOfficeNetworks(address: string | null | undefined, networks: readonly unknown[] | null | undefined): boolean {
  const ip = address?.trim().replace(/^::ffff:(?=\d+\.\d+\.\d+\.\d+$)/i, "");
  if (!ip || !Array.isArray(networks)) return false;
  return networks.some((n) => typeof n === "string" && (() => { try { return cidrContains(n, ip); } catch { return false; } })());
}

/** discovery: how the program finds the sign-in (anchors clients[].discovery; absent there — path). */
export interface ExternalProgram { client_id: string; kind: string; title: string; command: string | null; discovery: "path" | "root" }

const q1 = (v: string): string => `'${v.replaceAll("'", "'\"'\"'")}'`;

export function externalCommand(kind: string, clientId: string, resource: string): string | null {
  if (/[\s'"\\]/.test(clientId) || /[\s'"\\]/.test(resource)) return null;
  if (kind === "claude_code") return `claude mcp add --transport http --scope user --client-id ${q1(clientId)} ${MCP_SERVER_NAME} ${q1(resource)}\nclaude mcp login ${MCP_SERVER_NAME}`;
  if (kind === "codex") return `codex mcp add ${MCP_SERVER_NAME} --url ${q1(resource)} --oauth-client-id ${q1(clientId)}\ncodex mcp login ${MCP_SERVER_NAME}`;
  return null;
}

interface EdgeDoc { hosts?: Array<{ resource?: string; roles?: string[] }>; clients?: Array<{ client_id: string; enabled: boolean; kind?: string; title?: string; discovery?: string }> }

export function programsOf(doc: EdgeDoc | null | undefined): ExternalProgram[] {
  if (!doc) return [];
  const resource = (doc.hosts ?? []).find((h) => typeof h.resource === "string" && (h.roles ?? []).includes("mcp"))?.resource ?? null;
  return (doc.clients ?? []).filter((x) => x.enabled).slice(0, 32).map((x) => {
    const kind = x.kind ?? "local_other";
    return { client_id: x.client_id, kind, title: (x.title ?? x.client_id).slice(0, 40), command: resource ? externalCommand(kind, x.client_id, resource) : null,
             discovery: x.discovery === "root" ? "root" : "path" };
  });
}

let programsCache: { tag: string; items: ExternalProgram[] } | null = null;
let programsOverride: ExternalProgram[] | null = null;
export function setExternalProgramsForTests(items: ExternalProgram[] | null): void { programsOverride = items; programsCache = null; }

async function edgePrograms(): Promise<ExternalProgram[]> {
  if (programsOverride) return programsOverride;
  // the edge document from readEdgeDocument (shared/anchors.ts): no dependence on the inner anchors being in force
  let read: Awaited<ReturnType<typeof readEdgeDocument>>;
  try { read = await readEdgeDocument(); } catch (e) {
    log.warn("external_programs_failed", { error: (logText(e, "message") ?? "").slice(0, 160) });
    return [];
  }
  if (read.status !== "ok") return [];
  const tag = `${read.serial}:${read.sha256}`;
  if (programsCache?.tag === tag) return programsCache.items;
  const items = programsOf(read.anchors as EdgeDoc);
  programsCache = { tag, items };
  return items;
}

/** The title of an edge program by its client id (the applied anchors), or null: unknown or no anchors in force. */
export async function externalProgramTitle(clientId: string | null | undefined): Promise<string | null> {
  if (!clientId) return null;
  return (await edgePrograms()).find((p) => p.client_id === clientId)?.title ?? null;
}

/** external of GET /api/v1/me/external: a property of the installation, the same for every caller. "on" — sign-in from
 *  outside is open; "off" — it is not, and the installation is linked to an external part (edge.bridge_url set);
 *  "none" — neither. */
export type ExternalState = "none" | "off" | "on";
export function externalState(s: Pick<App["settings"], "get">): ExternalState {
  if (s.get<unknown>("edge.login_enabled", false) === true) return "on";
  const bridge = s.get<unknown>("edge.bridge_url", "");
  return typeof bridge === "string" && bridge.length > 0 ? "off" : "none";
}
/** writing of GET /api/v1/me/external: the switches of writing from outside are on (not the health of its service). */
export function writingOn(s: Pick<App["settings"], "get">, external: ExternalState): boolean {
  const actions = s.get<unknown>("edge.c2_actions", []);
  return external === "on" && s.get<unknown>("edge.c2_enabled", false) === true && Array.isArray(actions) && actions.length > 0;
}

interface AccessRow { enabled_at: Date | null; disabled_at: Date | null; disabled_code: string | null; disabled_by: string | null }
const isOn = (r: AccessRow | undefined): boolean => !!r?.enabled_at && !r.disabled_at;
/** An off by an administrator or support (by its code; the author is in disabled_by): only an administrator allows it
 *  again (panel, edge-admin.ts). */
export const adminOff = (r: AccessRow | undefined): boolean => !!r?.disabled_at && (r.disabled_code === "admin" || r.disabled_code === "support");
/** The person may switch access off: while it is on, and while it is off only for a sweep reason — their own off is
 *  then recorded over it, so the sweep does not switch them on again when the directory reason is gone. */
export const canSwitchOff = (r: AccessRow | undefined): boolean => isOn(r) || sweepOff(r);
/** The person may switch access on again only after their own off, and after the card was linked to another directory
 *  account (the person knows of it; the sweep keeps checking the new account and does not undo that code itself). An
 *  administrator's or support's off is undone only by an administrator; a sweep off by the sweep itself; a compromise by
 *  nobody here. */
export const canSwitchOn = (r: AccessRow | undefined): boolean =>
  !!r?.disabled_at && ((r.disabled_code === "self" && r.disabled_by === "self") || (r.disabled_code === "ad_link_changed" && r.disabled_by === "auto"));
/** Why the person cannot switch access on: no row (not in the group), an administrator's off, or another off. */
export const switchOnRefusal = (r: AccessRow | undefined): "not_in_group" | "admin_off" | "switched_off" =>
  !r ? "not_in_group" : adminOff(r) ? "admin_off" : "switched_off";

const iso = (v: Date | string | null | undefined): string | null => (v ? new Date(v).toISOString() : null);

export function officeCandidateAddress(app: Pick<App, "settings">, header: (name: string) => string | undefined): string | null {
  const peer = bareAddress(header("x-memory-client-peer") ?? "");            // the panel's socket stamp: the socket rule
  if (!peer) return null;
  const chain = (header("x-memory-client-forwarded") ?? "").trim();
  const addr = forwardedAddress(app, chain || null, peer);
  if (!addr || (chain && addr === peer)) return null;
  const peers = app.settings.get<unknown>("access.workplace_peers", []);
  if (inNetworks(addr, trustedProxies(app)) || inNetworks(addr, Array.isArray(peers) ? peers.filter((x): x is string => typeof x === "string") : [])) return null;
  return addr;
}

export function registerExternalAccess(r: Hono<any>, app: App, remoteOf: (c: Context) => string | null): void {
  const human = async (c: Context, what: string, bucket: "me_keys" | "me_keys_view"): Promise<{ caller: Caller; personId: string }> => {
    const caller = c.get("caller") as Caller;
    await requireHuman(app, caller, what, where);
    app.limiter.check(caller, bucket);
    return { caller, personId: caller.person!.id };
  };

  r.get("/api/v1/me/external", async (c) => {
    const { caller, personId } = await human(c, "View External access", "me_keys_view");
    const [row, programs, unseen, source] = await Promise.all([
      app.db.control.query<AccessRow>("SELECT enabled_at, disabled_at, disabled_code, disabled_by FROM external_access WHERE person_id = $1 AND instance_id = $2",
                                      [personId, app.instanceId]).then((r) => r.rows[0]),
      edgePrograms(),
      app.db.control.query<{ n: number }>("SELECT count(*)::int AS n FROM external_notices WHERE person_id = $1 AND instance_id = $2 AND seen_at IS NULL AND kind <> ALL($3::text[])",
                                          [personId, app.instanceId, [...WORKPLACE_HIDDEN_NOTICE_KINDS]]),
      edgePasswordSource(),
    ]);
    const external = externalState(app.settings);
    return c.json({
      enabled: isOn(row), enabled_at: isOn(row) ? iso(row!.enabled_at) : null, disabled_at: iso(row?.disabled_at), disabled_code: row?.disabled_code ?? null,
      can_enable: canSwitchOn(row), can_disable: canSwitchOff(row),
      fresh_ok: true, first_confirm: { needed: false, status: "not_needed" },
      login_enabled: app.settings.get<boolean>("edge.login_enabled", false) === true,
      programs, unseen_notices: Number(unseen.rows[0]?.n ?? 0),
      // personal links are an option of the installation (edge.personal_links); the agents come from the team links
      personal_links: app.settings.get<boolean>("edge.personal_links", false) === true,
      agents: isOn(row) ? await companyAgents(app, programs) : [],
      external, writing: writingOn(app.settings, external),
      // where the outside password is checked (the signed edge anchors); the password for agents only in "agents"
      password_source: source,
      ...(source === "agents" ? { agent_password: await agentPasswordSummary(app, personId, caller.person!.login) } : {}),
    });
  });

  // the addresses of the company links, for a person whose external access is on (company-links.ts)
  registerCompanyLinks(r, app, { programs: edgePrograms, isOn, refusal: switchOnRefusal });
  // the password for agents: shown and made anew by the person (agents installations only; agent-password.ts)
  registerAgentPassword(r, app, { isOn, refusal: switchOnRefusal });

  r.post("/api/v1/me/external/enable", async (c) => {
    const { caller, personId } = await human(c, "Enable external access", "me_keys");
    const raw = await c.req.text();
    if (raw.trim()) rejectUnknownFields(jsonObjectBody(safeJson(raw), "{}"), []);
    const out = await tx(app.db.control, async (q) => {
      await q.query("SELECT 1 FROM people WHERE id = $1 AND instance_id = $2 FOR UPDATE", [personId, app.instanceId]);
      const cur = (await q.query<AccessRow>("SELECT enabled_at, disabled_at, disabled_code, disabled_by FROM external_access WHERE person_id = $1 AND instance_id = $2",
                                            [personId, app.instanceId])).rows[0];
      if (isOn(cur)) return "already" as const;
      if (!canSwitchOn(cur)) return switchOnRefusal(cur);
      await q.query("SELECT external_access_switch_on($1::uuid, $2, ARRAY[$3::text], $4, $5::uuid)",
                    [personId, app.instanceId, cur!.disabled_code, cur!.disabled_by, caller.keyId]);
      await queueExternalNotice(q, personId, "optin_enabled", { time: noticeTime(new Date()) });
      return "on" as const;
    });
    if (out === "already") return c.json({ enabled: true, first_confirm: null });
    if (out !== "on") return refuse(c, "external_not_allowed", { reasons: [out] });
    await audit(app, caller, { event_type: "external", details: { op: "optin_enabled", first_confirm: null, first: false } });
    return c.json({ enabled: true, first_confirm: null });
  });

  r.post("/api/v1/me/external/disable", async (c) => {
    const { caller, personId } = await human(c, "Disable external access", "me_keys");
    const off = await tx(app.db.control, async (q) => {
      const done = (await q.query<{ ok: boolean }>("SELECT external_access_disable($1::uuid, 'self', 'self') AS ok", [personId])).rows[0]?.ok === true;
      if (done) await queueExternalNotice(q, personId, "optin_disabled", { time: noticeTime(new Date()) });
      return done;
    });
    if (off) await audit(app, caller, { event_type: "external", details: { op: "optin_disabled", by: "self" } });
    return c.json({ disabled: off });
  });

  r.post("/api/v1/me/external/revoke-all", async (c) => {
    const { caller, personId } = await human(c, "Disconnect all external connections", "me_keys");
    const n = Number((await app.db.control.query<{ n: number }>("SELECT edge_revoke_person($1::uuid, 'self_all') AS n", [personId])).rows[0]?.n ?? 0);
    await audit(app, caller, { event_type: "external", details: { op: "revoke_all", revoked: n } });
    return c.json({ revoked: n });
  });

  r.get("/api/v1/me/external/notices", async (c) => {
    const { personId } = await human(c, "View External access notices", "me_keys_view");
    const unseen = c.req.query("unseen");
    if (unseen !== undefined && unseen !== "true" && unseen !== "false") throw invalid(tr(REQUEST_ANSWER.unseen_true_or_false));
    const rows = (await app.db.control.query<{ id: string; kind: string; data: Record<string, string>; created_at: Date; seen_at: Date | null }>(
      `SELECT id, kind, data, created_at, seen_at FROM external_notices WHERE person_id = $1 AND instance_id = $2 ${unseen === "false" ? "" : "AND seen_at IS NULL"}
        AND kind <> ALL($3::text[]) ORDER BY created_at DESC, id DESC LIMIT 50`, [personId, app.instanceId, [...WORKPLACE_HIDDEN_NOTICE_KINDS]])).rows;
    const items = rows.flatMap((n) => {
      if (!workplaceShowsNotice(n.kind)) return [];
      const b = noticeText(n.kind, { program: n.data?.program, time: n.data?.time, network: n.data?.network }, currentLocale()).banner;
      return b ? [{ id: n.id, kind: n.kind, title: b.title.slice(0, 200), text: b.text.slice(0, 2000), created_at: iso(n.created_at)!, seen_at: iso(n.seen_at) }] : [];
    });
    return c.json({ items });
  });

  r.post("/api/v1/me/external/notices/seen", async (c) => {
    const { personId } = await human(c, "Mark External access notices as seen", "me_keys");
    const b = jsonObjectBody(safeJson(await c.req.text()), "{ids}");
    rejectUnknownFields(b, ["ids"]);
    const ids = b.ids;
    if (!Array.isArray(ids) || ids.length < 1 || ids.length > 50 || new Set(ids).size !== ids.length
        || !ids.every((x) => typeof x === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x)))
      throw invalid(tr(REQUEST_ANSWER.ids_1_to_50_distinct));
    const r2 = await app.db.control.query("UPDATE external_notices SET seen_at = now() WHERE person_id = $1 AND instance_id = $2 AND id = ANY($3::uuid[]) AND seen_at IS NULL",
                                          [personId, app.instanceId, ids]);
    return c.json({ seen: r2.rowCount ?? 0 });
  });
}

function safeJson(raw: string): unknown {
  try { return JSON.parse(raw); } catch { return null; }
}

export async function externalAdLinkChanged(q: { query(sql: string, params?: unknown[]): Promise<{ rows: Array<Record<string, unknown>> }> }, personId: string): Promise<boolean> {
  const off = (await q.query("SELECT external_access_disable($1::uuid, 'auto', 'ad_link_changed') AS ok", [personId])).rows[0]?.ok === true;
  if (off) await queueExternalNotice(q, personId, "optin_disabled", { time: noticeTime(new Date()) });
  await q.query("UPDATE external_access SET first_enabled_at = NULL, first_confirm = NULL, updated_at = now() WHERE person_id = $1 AND first_enabled_at IS NOT NULL", [personId]);
  await q.query("UPDATE external_access_confirmations SET expires_at = now() WHERE person_id = $1 AND used_at IS NULL AND confirmed_at IS NOT NULL AND expires_at > now()", [personId]);
  return off;
}

export async function externalAccessInstalled(q: { query(sql: string, params?: unknown[]): Promise<{ rows: Array<Record<string, unknown>> }> }): Promise<boolean> {
  return (await q.query("SELECT to_regprocedure('external_access_disable(uuid,text,text)') IS NOT NULL AS ok")).rows[0]?.ok === true;
}

export const networkOf = (ip: string | null | undefined): string | null => (ip ? noticeNetwork(ip) || null : null);
