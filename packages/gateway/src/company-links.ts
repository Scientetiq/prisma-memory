// The company link in the workplace (contracts/edge/links.md, section 13): what an employee whose external access is on
// may connect from outside, and the ready addresses of the company links (team links an administrator marked
// staff_visible). GET /api/v1/me/external lists the agents (no address, no code, no link id); the addresses come only from
// GET /api/v1/me/external/agent-addresses, for a person's workplace session, with Cache-Control: no-store; the answer is
// never logged, audited or cached here. A kept code is opened with the settings keyring (login-links.ts openLinkCode) in
// those two answers only — in the list of agents just to say whether an address can be given (has_address), never to
// show it. A client listed in edge.disabled_clients is offered to nobody (the sign-in check refuses it): the kind takes
// its next enabled client, and a kind with none left is not offered.
import type { Context, Hono } from "hono";
import type { EncryptedValue } from "@memory/shared/crypto";
import { log } from "@memory/shared";
import { codeMessage } from "./code-message.ts";
import type { App, Caller } from "./context.ts";
import type { ExternalProgram } from "./external-access.ts";
import { disabledClients, linkAnchors, linkUrl, openLinkCode } from "./login-links.ts";
import { requireHuman } from "./workplace.ts";

/** One kind of agent an employee may connect from outside: a client kind with a live team link (active or paused). */
export interface CompanyAgent {
  kind: string;
  title: string;
  discovery: "path" | "root";
  /** names of the organisation connectors of this kind (team links that are not staff_visible) */
  organisation_connectors: string[];
  /** agent-addresses gives an address of this kind: a company link (staff_visible) whose code opens with the keys held */
  has_address: boolean;
}

interface LiveTeamRow {
  id: string; client_kind: string; name: string; staff_visible: boolean; code_sealed: EncryptedValue | null; code_sealed_kid: string | null;
}

/** The live team links that serve sign-in (active or paused; frozen and removed do not), oldest first. */
async function liveTeamLinks(app: App): Promise<LiveTeamRow[]> {
  return (await app.db.control.query<LiveTeamRow>(
    `SELECT id, client_kind, name, staff_visible, code_sealed, code_sealed_kid FROM login_links
      WHERE instance_id = $1 AND kind = 'team' AND state IN ('active', 'paused') ORDER BY issued_at, id`, [app.instanceId])).rows;
}

/** The first program of each kind that edge.disabled_clients does not list, in the order of programs[]. */
function kindsOf(app: App, programs: readonly ExternalProgram[]): Map<string, ExternalProgram> {
  const disabled = disabledClients(app);
  const out = new Map<string, ExternalProgram>();
  for (const p of programs) if (!disabled.has(p.client_id) && !out.has(p.kind)) out.set(p.kind, p);
  return out;
}

/** The address of a company link, or why there is none: its code does not open (unopened), or it opened and the
 *  address could not be built from the anchors' MCP resource (no_address). */
function addressOf(app: App, r: LiveTeamRow, resource: string | null): { url: string } | { why: "unopened" | "no_address" } {
  const code = openLinkCode(app, r.code_sealed, r.code_sealed_kid);
  if (!code) return { why: "unopened" };
  const url = resource ? linkUrl(resource, "team", code) : null;
  return url ? { url } : { why: "no_address" };
}

/** The warning for a company link that gives no address: the link id and the key id only, never the value. */
function warnNoAddress(r: LiveTeamRow, why: "unopened" | "no_address"): void {
  log.warn(why === "unopened" ? "company_link_unopened" : "company_link_no_address", { link_id: r.id, kid: r.code_sealed_kid });
}

/** agents[] of GET /api/v1/me/external: one entry per offered kind of programs[] that has a live team link, in that order.
 *  has_address is true only when agent-addresses gives the kind an address; a company link that gives none is warned
 *  about here too (once per link in this answer), as the page reads the addresses only when some kind has one. */
export async function companyAgents(app: App, programs: readonly ExternalProgram[]): Promise<CompanyAgent[]> {
  const kinds = kindsOf(app, programs);
  if (!kinds.size) return [];
  const [rows, { resource }] = await Promise.all([liveTeamLinks(app), linkAnchors()]);
  const out: CompanyAgent[] = [];
  for (const [kind, p] of kinds) {
    const mine = rows.filter((r) => r.client_kind === kind);
    if (!mine.length) continue;
    const company = mine.find((r) => r.staff_visible);
    const a = company ? addressOf(app, company, resource) : null;
    if (company && a && "why" in a) warnNoAddress(company, a.why);
    out.push({ kind, title: p.title, discovery: p.discovery, organisation_connectors: mine.filter((r) => !r.staff_visible).map((r) => r.name),
               has_address: !!a && "url" in a });
  }
  return out;
}

/** items of agent-addresses: one per offered kind with a company link whose address can be given, in the order of
 *  programs[]; a kind whose code does not open, or whose address cannot be built, is left out with a warning. */
export async function companyAddresses(app: App, programs: readonly ExternalProgram[]): Promise<Array<{ kind: string; client_id: string; url: string }>> {
  const kinds = kindsOf(app, programs);
  const { resource } = await linkAnchors();
  if (!kinds.size || !resource) return [];
  const rows = (await liveTeamLinks(app)).filter((r) => r.staff_visible);
  const out: Array<{ kind: string; client_id: string; url: string }> = [];
  for (const [kind, p] of kinds) {
    const r = rows.find((x) => x.client_kind === kind);
    if (!r) continue;
    const a = addressOf(app, r, resource);
    if ("why" in a) {
      warnNoAddress(r, a.why);
      continue;
    }
    out.push({ kind, client_id: p.client_id, url: a.url });
  }
  return out;
}

interface AccessRow { enabled_at: Date | null; disabled_at: Date | null; disabled_code: string | null; disabled_by: string | null }

export function registerCompanyLinks(r: Hono<any>, app: App, deps: {
  programs: () => Promise<ExternalProgram[]>;
  isOn: (row: AccessRow | undefined) => boolean;
  refusal: (row: AccessRow | undefined) => string;
}): void {
  r.get("/api/v1/me/external/agent-addresses", async (c: Context) => {
    const caller = c.get("caller") as Caller;
    await requireHuman(app, caller, "View the addresses of agents", { path: "/external", section: "External access" });
    app.limiter.check(caller, "me_keys_view");
    c.header("Cache-Control", "no-store");
    const row = (await app.db.control.query<AccessRow>("SELECT enabled_at, disabled_at, disabled_code, disabled_by FROM external_access WHERE person_id = $1 AND instance_id = $2",
                                                       [caller.person!.id, app.instanceId])).rows[0];
    if (!deps.isOn(row))
      return c.json({ code: "external_not_allowed", message: codeMessage("external_not_allowed"), details: { reasons: [deps.refusal(row)] } }, 403);
    return c.json({ items: await companyAddresses(app, await deps.programs()) });
  });
}
