// Sign-in links in the authorization server (contracts/edge/links.md 5–7):
//   - a link's MCP address on the wire is the anchors' resource with the link prefix before /mcp
//     (https://<host><P>/mcp); inside, and in the store, the resource stays the anchors' resource;
//   - the root fallback (5.2): a request at the host root names its link only by its resource — a team link of a
//     root-discovery kind that serves the route (active; paused only off the browser routes) and, off the browser routes,
//     whose source rule passes; anything else is "not found". The browser routes (authorize, sign-in, consent) are opened
//     by a person's browser, so the source rule does not apply to them (links.md 4, 5).
import { linkCodeHash, LINK_CODE, linkOfResource, linkServes, sourceAllowed, type EdgeLink, type LinkResolver } from "@memory/edge-core";
import type { AuthSite } from "./clients.ts";

/** What the link checks need besides the site: the link store and the client kinds that discover at the root. */
export interface LinkDeps { links: Pick<LinkResolver, "byHash" | "byId" | "rootTeamLinks">; rootKinds: ReadonlySet<string> }

/** The anchors' resource whose link address under prefix is exactly resource; none — null. */
export function anchorsResourceFor(site: Pick<AuthSite, "resources">, prefix: string, resource: string | undefined): string | null {
  if (typeof resource !== "string" || !prefix) return null;
  for (const r of site.resources()) if (`${r.slice(0, -"/mcp".length)}${prefix}/mcp` === resource) return r;
  return null;
}

/** How a root request uses its link: browser — authorize, sign-in, consent (no source rule, no paused link). */
export interface RootUse { browser: boolean }

/** A team link of a root-discovery kind that serves this use from ip (state, and off the browser routes the source rule); otherwise null. */
export function rootLinkOk(d: LinkDeps, link: EdgeLink | null, ip: string | null, use: RootUse): EdgeLink | null {
  return link && link.kind === "team" && linkServes(link, use) && link.clientKind !== null && d.rootKinds.has(link.clientKind)
    && (use.browser || sourceAllowed(link, ip))
    ? link : null;
}

/**
 * The root fallback by resource: the link whose MCP address the resource is (one read by the code hash), if it is an
 * active team link of a root-discovery kind and the source passes; with the anchors' resource it stands for. Otherwise null.
 */
export async function rootLinkOfResource(d: LinkDeps, site: Pick<AuthSite, "resources">, resource: string | undefined, ip: string | null, use: RootUse):
  Promise<{ link: EdgeLink; prefix: string; resource: string } | null> {
  if (typeof resource !== "string") return null;
  for (const r of site.resources()) {
    const m = linkOfResource(r.slice(0, -"/mcp".length), resource);
    if (!m || m.letter !== "t" || !LINK_CODE.test(m.code)) continue;
    const link = rootLinkOk(d, await d.links.byHash(linkCodeHash(m.code)), ip, use);
    return link ? { link, prefix: `/t/${m.code}`, resource: r } : null;
  }
  return null;
}

/** How long the list of root team links is reused by the root metadata document, ms. */
export const ROOT_LINKS_TTL_MS = 5_000;

const rootCache = new WeakMap<LinkDeps["links"], { at: number; kinds: string; links: EdgeLink[] }>();

/**
 * At least one team link of a root-discovery kind serving metadata lets this source in (the root metadata document is
 * served). The list is read at most once in ROOT_LINKS_TTL_MS per link store: an anonymous request costs no read of its own.
 */
export async function rootServed(d: LinkDeps, ip: string | null, now: number = Date.now()): Promise<boolean> {
  if (!d.rootKinds.size) return false;
  const kinds = [...d.rootKinds].sort().join(",");
  let c = rootCache.get(d.links);
  if (!c || c.kinds !== kinds || now - c.at >= ROOT_LINKS_TTL_MS || now < c.at) {
    c = { at: now, kinds, links: await d.links.rootTeamLinks([...d.rootKinds]) };
    rootCache.set(d.links, c);
  }
  return c.links.some((l) => rootLinkOk(d, l, ip, { browser: false }) !== null);
}
