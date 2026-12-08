// The workplace server (access.workplace_peers): addresses, CIDR and host names (in a Docker installation the workplace is the container
// admin, its address from the compose network DNS). The gateway accepts a workplace
// session only from here (auth.ts), and "people only" actions — open a class, restore from the trash, delete forever,
// issue and revoke a key — only by a session. The address is the socket's (caller.ip; X-Forwarded-For — from a trusted proxy).
import { AsyncLocalStorage } from "node:async_hooks";
import { BlockList, isIP } from "node:net";
import { lookup } from "node:dns/promises";
import { log, MemoryError } from "@memory/shared";
import type { App, Caller } from "./context.ts";
import { currentListener, processTopology } from "./admin-plane/listeners.ts";
import { tr } from "@memory/i18n/context";
import { WORKPLACE_WHERE } from "./messages/workplace-where.ts";

/** The workplace on its own socket (MEMORY_WORKPLACE_LISTEN). A layout error — the gateway start has already failed. */
const workplaceSeparate = (): boolean => { try { return processTopology().workplaceSeparate; } catch { return false; } };

const DEFAULT_PEERS = ["127.0.0.1/32", "::1/128"];
const HOST_TTL_MS = 60_000;
const hosts = new Map<string, { at: number; ips: string[] }>();

async function resolveHost(host: string): Promise<string[]> {
  const hit = hosts.get(host);
  if (hit && Date.now() - hit.at < HOST_TTL_MS) return hit.ips;
  const ips = await lookup(host, { all: true }).then((xs) => xs.map((x) => x.address), () => [] as string[]);
  if (hosts.size > 100) hosts.clear();
  hosts.set(host, { at: Date.now(), ips });
  return ips;
}

const family = (ip: string): "ipv4" | "ipv6" => (isIP(ip) === 6 ? "ipv6" : "ipv4");

/**
 * The request came from the workplace server (access.workplace_peers). An unreadable list element is skipped with
 * a warning. Listeners: a request on the workplace socket and on the unix socket of the admin listener (its
 * client is the panel, admitted by the OS) — always "from the workplace server"; an admin listener on TCP (a test installation, a setup
 * error) — only from an address in access.workplace_peers; with a separate workplace
 * (MEMORY_WORKPLACE_LISTEN) the main listener — never, even from an address in access.workplace_peers. In legacy — by
 * address, as before.
 */
export async function fromWorkplace(app: App, ip: string | null): Promise<boolean> {
  const l = currentListener();
  if (l?.kind === "workplace" || (l?.kind === "admin" && l.unix)) return true;
  if (l?.kind !== "admin" && workplaceSeparate()) return false;
  if (!ip || !isIP(ip)) return false;
  const peers = app.settings.get<unknown>("access.workplace_peers", DEFAULT_PEERS);
  const list = new BlockList();
  for (const raw of Array.isArray(peers) ? peers : []) {
    const p = String(raw ?? "").trim();
    if (!p) continue;
    const [addr = "", bits] = p.split("/");
    try {
      if (!isIP(addr)) { for (const a of await resolveHost(p)) list.addAddress(a, family(a)); continue; }
      if (bits === undefined) list.addAddress(addr, family(addr));
      else list.addSubnet(addr, Number(bits), family(addr));
    } catch {
      log.warn("workplace_peer_invalid", { peer: p.slice(0, 80) });
    }
  }
  return list.check(ip, family(ip));
}

const withoutAddresses = new AsyncLocalStorage<true>();

/**
 * The answer to a call from outside is built inside this scope (edge-calls, contracts/edge/calls.md 10): no workplace,
 * trash or panel address goes into it — every text and field that would print one takes its "no workplace address" form.
 * Mail queued during the call keeps its links (workplaceUrlForMail).
 */
export function withoutWorkplaceAddresses<T>(fn: () => T): T {
  return withoutAddresses.run(true, fn);
}

/** The workplace section address for links in answers to agents (access.workplace_url); empty, or an answer to a call from outside — null. */
export function workplaceUrl(app: App, path = ""): string | null {
  return withoutAddresses.getStore() ? null : workplaceUrlForMail(app, path);
}

/** The workplace address for a letter to a person: the same setting, whoever's call queued the letter. */
export function workplaceUrlForMail(app: Pick<App, "settings">, path = ""): string | null {
  const base = String(app.settings.get<string>("access.workplace_url", "") ?? "").trim().replace(/\/+$/, "");
  return base ? `${base}${path}` : null;
}

/**
 * The workplace page of a record as a valid absolute URI — an internationalised host in its ASCII (punycode) form, other
 * characters percent-encoded: the one link an answer to a call from outside may carry (contracts/edge/calls.md 11), checked
 * there as `format: uri`. null without a workplace address or with one that is not an http(s) address.
 */
export function recordPageLink(app: Pick<App, "settings">, id: string): string | null {
  const raw = workplaceUrlForMail(app, `/records/${id}`);
  if (!raw) return null;
  try {
    const u = new URL(raw);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch { return null; }
}

/**
 * A link to a panel page (path from /admin) for administrators' mail: on the panel's own address when the installer runs
 * the panel on its own port (MEMORY_PANEL_URL, an http(s) origin), else under the workplace address; neither set — null.
 */
export function panelUrl(app: App, path: string, raw: string | undefined = process.env.MEMORY_PANEL_URL): string | null {
  const v = (raw ?? "").trim();
  if (v) {
    try {
      const u = new URL(v);
      if ((u.protocol === "http:" || u.protocol === "https:") && u.hostname && !u.username && !u.password) return `${u.origin}${path}`;
    } catch { /* not an origin: the workplace address below */ }
  }
  return workplaceUrlForMail(app, path);
}

/** Where the person will do it: a link to the section if the workplace address is set, otherwise the section name. */
export function workplaceWhere(app: App, path: string, section: string): string {
  const url = workplaceUrl(app, path);
  return url ?? `in the workspace, under “${section}”`;
}

/** workplaceWhere for an answer rendered in the reader's language: the fallback and the section name come from a table. */
export function workplaceWhereShown(app: App, path: string, section: "trash" | "record"): string {
  return workplaceUrl(app, path) ?? tr(WORKPLACE_WHERE.in_section, { section: tr(section === "trash" ? WORKPLACE_WHERE.section_trash : WORKPLACE_WHERE.section_record) });
}

/**
 * A "people only" action (open a class, restore, delete forever, issue and revoke a key): a workplace
 * session — not a key, not "on behalf of", not a panel preview. The address was already checked on accepting the session
 * (auth.ts): a key from the workplace address does not become a person. Otherwise forbidden with a link to the needed section —
 * the agent passes it to the person.
 */
/** A person in the workplace: a session, not a key, not "on behalf of", not a panel preview (the requireHuman condition). */
export const isHumanSession = (caller: Pick<Caller, "keyKind" | "principalType" | "person" | "onBehalfOf" | "preview">): boolean =>
  caller.keyKind === "session" && caller.principalType === "person" && !!caller.person && !caller.onBehalfOf && !caller.preview;

export async function requireHuman(app: App, caller: Caller, what: string, where: { path: string; section: string } = { path: "/trash", section: "Trash" }): Promise<void> {
  if (isHumanSession(caller)) return;
  throw new MemoryError("forbidden", `Only a person can perform this action in the workspace: ${what}. Workspace: ${workplaceWhere(app, where.path, where.section)}`,
    { hint: "Send the person the workspace link" });
}
