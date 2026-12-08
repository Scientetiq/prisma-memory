// The addresses of edge-mcp itself, for the request being answered: the ONLY module that builds or compares one. Every
// address the edge prints or checks goes through here — the skill archive of the initialize instructions, upload links,
// original links, public_base_url of memory_me, the resource and metadata addresses of the protected resource metadata and
// of a 401, and the resource a token must be bound to. The sign-in link prefix of the request (/k/<code> or /t/<code>,
// contracts/edge/links.md) is applied here and nowhere else; test/base.test.ts keeps every other module free of address
// building (no originOf, resourceOf or "https://" of a host outside this file).
import { linkResource, type EdgeAnchorsView } from "@memory/edge-core";

/** What of the request an address depends on: the host it came to and the sign-in link prefix of its path. */
export interface RequestAt { readonly host: string; readonly prefix: string }

type View = Pick<EdgeAnchorsView, "originOf">;

/** The origin of the host the agent called (from the anchors), with no trailing slash and no link prefix. */
export function requestOrigin(view: View, at: Pick<RequestAt, "host">): string {
  return view.originOf(at.host) ?? `https://${at.host}`;
}

/** The base address of the request: the origin and the sign-in link prefix (origin + /k/<code>), no trailing slash. */
export function requestBase(view: View, at: RequestAt): string {
  return `${requestOrigin(view, at)}${at.prefix}`;
}

/** An address under the base: path starts with "/". */
export function requestUrl(view: View, at: RequestAt, path: string): string {
  return `${requestBase(view, at)}${path}`;
}

/**
 * The MCP resource of the host in the anchors (RFC 8707): what a token of this host must be bound to. A connection made
 * through a link carries the anchors' resource (the link's address stands for it at sign-in); the link itself is bound
 * by the link id of the connection.
 */
export function requestResource(view: Pick<EdgeAnchorsView, "resourceOf">, at: Pick<RequestAt, "host">): string {
  return view.resourceOf(at.host);
}

/** The MCP address of the link (origin + prefix + /mcp): the resource the protected resource metadata names. */
export function linkMcpResource(view: View, at: RequestAt): string {
  return linkResource(requestOrigin(view, at), at.prefix);
}

/** The protected resource metadata address (RFC 9728) for WWW-Authenticate: the path insertion form of the link's PRM. */
export function resourceMetadataUrl(view: View, at: RequestAt): string {
  return `${requestOrigin(view, at)}/.well-known/oauth-protected-resource${at.prefix}/mcp`;
}
