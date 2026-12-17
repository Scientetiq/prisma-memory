// Sign-in links on the edge (contracts/edge/links.md). Every external route lives under a secret link: /k/<code>/… for
// a personal link, /t/<code>/… for a team link, or with the prefix inserted after a well-known name
// (/.well-known/<name>/k/<code>…). The code is 43 characters of base64url; the edge holds only its SHA-256
// (edge_login_links, filled from inside). Here:
//   - parsing a path into its link form, its link segment and the inner path the route table knows;
//   - the resolver: hash of the code, exactly one indexed read (edge_link_resolve), the row or nothing;
//   - the source rule of a team link (empty list — no rule);
//   - the uniform refusal: one function per process returning the build 404, counting the reason in memory and reporting
//     the counts as the metric link_refused — never one row per refused request;
//   - masking of a link in any text taken from a request before it is written anywhere.
import { createHash } from "node:crypto";
import type { EdgeEvents } from "./log.ts";
import { inCidr, parseCidr, parseIp } from "./ip.ts";
import type { EdgeQueryable } from "./pools.ts";
import { build404, type EdgeProcessName } from "./routes.ts";

export type LinkKind = "personal" | "team";
/** paused — a team link that takes no new sign-in for a while; its connections keep working (links.md 3). */
export type LinkState = "active" | "paused" | "frozen" | "revoked";
/** The path letter of a kind: k — personal, t — team. */
export type LinkLetter = "k" | "t";
export const LETTER_OF: Readonly<Record<LinkKind, LinkLetter>> = { personal: "k", team: "t" };

/** A link as the edge holds it (no hash, no code). */
export interface EdgeLink {
  id: string;
  kind: LinkKind;
  state: LinkState;
  /** personal: the person the link signs in */
  personId: string | null;
  /** team: the anchors' client kind */
  clientKind: string | null;
  /** team: source networks in CIDR form; empty — no source rule */
  sourceNetworks: readonly string[];
}

/** The secret part of a link as it stands in a path: 32 bytes, base64url without padding. */
export const LINK_CODE = /^[A-Za-z0-9_-]{43}$/;

/** SHA-256 of the 43 ASCII characters of the code — what edge_login_links holds. */
export function linkCodeHash(code: string): Buffer {
  return createHash("sha256").update(code, "ascii").digest();
}

/**
 * How a path names a link:
 *   prefix — /<letter>/<segment><inner>, inner starting with "/";
 *   insert — /.well-known/<name>/<letter>/<segment><tail>, inner = /.well-known/<name><tail>;
 *   none   — no link in the path (the root form).
 */
export type LinkForm = "prefix" | "insert";
export interface LinkPath { form: LinkForm; letter: LinkLetter; segment: string; inner: string }

const PREFIX_PATH = /^\/([kt])\/([^/]*)(\/.*)$/;
const INSERT_PATH = /^(\/\.well-known\/[a-z][a-z0-9-]{0,63})\/([kt])\/([^/]*)(\/.*)?$/;

/** The link form of a path, or null when the path names no link. The segment is not checked here (LINK_CODE). */
export function parseLinkPath(path: string): LinkPath | null {
  const i = INSERT_PATH.exec(path);
  if (i) return { form: "insert", letter: i[2] as LinkLetter, segment: i[3]!, inner: i[1]! + (i[4] ?? "") };
  const p = PREFIX_PATH.exec(path);
  if (p) return { form: "prefix", letter: p[1] as LinkLetter, segment: p[2]!, inner: p[3]! };
  return null;
}

/** The path prefix of a link: /k/<code> or /t/<code>. */
export const linkPrefix = (letter: LinkLetter, code: string): string => `/${letter}/${code}`;

/** A link's MCP address on a host origin (https://host[:port]): origin + prefix + /mcp. */
export const linkResource = (origin: string, prefix: string): string => `${origin}${prefix}/mcp`;

/**
 * The letter and code of a link's MCP address on this origin (a resource parameter of the root fallback); anything else —
 * null. Byte for byte: no query, fragment, trailing slash or other path.
 */
export function linkOfResource(origin: string, resource: string | undefined | null): { letter: LinkLetter; code: string } | null {
  if (typeof resource !== "string" || !resource.startsWith(`${origin}/`)) return null;
  const m = /^\/([kt])\/([A-Za-z0-9_-]{43})\/mcp$/.exec(resource.slice(origin.length));
  return m ? { letter: m[1] as LinkLetter, code: m[2]! } : null;
}

/** Reads a link: by the hash of its code, by its id, the active team links of root-discovery kinds. */
export interface LinkResolver {
  byHash(hash: Buffer): Promise<EdgeLink | null>;
  byId(id: string): Promise<EdgeLink | null>;
  rootTeamLinks(kinds: readonly string[]): Promise<EdgeLink[]>;
}

type LinkRow = { link_id: string; kind: string; state: string; person_id: string | null; client_kind: string | null; source_networks: string[] | null };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const STATES: readonly string[] = ["active", "paused", "frozen", "revoked"];

function linkOf(r: LinkRow | undefined): EdgeLink | null {
  if (!r || (r.kind !== "personal" && r.kind !== "team") || !STATES.includes(r.state)) return null;
  // a personal link is never paused: such a row counts as frozen
  const state = (r.state === "paused" && r.kind === "personal" ? "frozen" : r.state) as LinkState;
  return {
    id: String(r.link_id), kind: r.kind, state, personId: r.person_id ?? null, clientKind: r.client_kind ?? null,
    sourceNetworks: Array.isArray(r.source_networks) ? r.source_networks.map(String) : [],
  };
}

const COLS = "link_id, kind, state, person_id, client_kind, source_networks";

/** The resolver on edge-pg: functions of e01 [5], one statement each. */
export class PgLinkResolver implements LinkResolver {
  constructor(private readonly db: EdgeQueryable) {}

  async byHash(hash: Buffer): Promise<EdgeLink | null> {
    return linkOf((await this.db.query<LinkRow>(`SELECT ${COLS} FROM edge_link_resolve($1)`, [hash])).rows[0]);
  }

  async byId(id: string): Promise<EdgeLink | null> {
    if (!UUID.test(id)) return null;
    return linkOf((await this.db.query<LinkRow>(`SELECT ${COLS} FROM edge_link_by_id($1::uuid)`, [id])).rows[0]);
  }

  async rootTeamLinks(kinds: readonly string[]): Promise<EdgeLink[]> {
    if (!kinds.length) return [];
    const { rows } = await this.db.query<LinkRow>(`SELECT ${COLS} FROM edge_links_root($1::text[])`, [[...kinds]]);
    return rows.map(linkOf).filter((l): l is EdgeLink => l !== null);
  }
}

/**
 * The link answers this route: active — every route; paused (a team link) — every route except the browser routes and
 * registration (no new sign-in; existing connections keep working); frozen and revoked — none.
 */
export function linkServes(link: Pick<EdgeLink, "kind" | "state">, route: { browser?: boolean; register?: boolean }): boolean {
  if (link.state === "active") return true;
  return link.state === "paused" && link.kind === "team" && !route.browser && !route.register;
}

/** Resolve a code: no read for a segment that is not a code. */
export async function resolveCode(r: LinkResolver, code: string): Promise<EdgeLink | null> {
  return LINK_CODE.test(code) ? r.byHash(linkCodeHash(code)) : null;
}

/**
 * The source rule of a link: a team link with a non-empty network list lets only sources inside one of them through; a
 * personal link and an empty list set no rule. An unknown source address with a rule — outside.
 */
export function sourceAllowed(link: Pick<EdgeLink, "kind" | "sourceNetworks">, ip: string | null): boolean {
  if (link.kind !== "team" || link.sourceNetworks.length === 0) return true;
  const a = ip ? parseIp(ip) : null;
  if (!a) return false;
  for (const n of link.sourceNetworks) {
    const c = parseCidr(n);
    if (c && inCidr(a, c)) return true;
  }
  return false;
}

/** Why a request got the uniform "not found" (the metric's reason; never shown to the caller). */
export type LinkRefusalReason = "no_link" | "unknown" | "state" | "source" | "client" | "resource" | "route" | "token_link";

/** How often the counts go out as link_refused, ms. */
export const LINK_REFUSED_EVERY_MS = 60_000;

/**
 * The uniform "not found" of one process (links.md section 6): the same answer as for a path the process never heard of
 * (the build 404), counted per reason in memory; flush() reports each count as one link_refused event.
 */
export class LinkRefusals {
  private readonly counts = new Map<LinkRefusalReason, number>();
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(readonly proc: EdgeProcessName, private readonly events?: Pick<EdgeEvents, "emit">) {}

  /** The uniform answer; reason only goes to the counter. */
  notFound(reason: LinkRefusalReason): Response {
    this.counts.set(reason, (this.counts.get(reason) ?? 0) + 1);
    return build404(this.proc);
  }

  /** Counts so far, before the next flush. */
  snapshot(): Record<string, number> {
    return Object.fromEntries(this.counts);
  }

  /** Report the counts as link_refused events (one per reason) and start again from zero. */
  flush(): void {
    for (const [reason, count] of this.counts) this.events?.emit("info", "link_refused", { reason, count });
    this.counts.clear();
  }

  start(everyMs: number = LINK_REFUSED_EVERY_MS): void {
    if (this.timer) return;
    this.timer = setInterval(() => this.flush(), everyMs);
    this.timer.unref?.();
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.flush();
  }
}

const LINK_IN_TEXT = /\/(k|t)\/[A-Za-z0-9_-]{16,}/g;
// the same with the slashes percent-encoded (an iss or resource value inside a query string), case-blind
const LINK_IN_TEXT_ENCODED = /%2F([kt])%2F[A-Za-z0-9_-]{16,}/gi;

/** A text taken from a request with every link segment masked: /k/<code> → /k/*, /t/<code> → /t/*, also percent-encoded. */
export function maskLinks(text: string): string {
  return text.replace(LINK_IN_TEXT, "/$1/*").replace(LINK_IN_TEXT_ENCODED, (_m, l: string) => `%2F${l}%2F*`);
}
