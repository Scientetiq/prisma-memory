// The sign-in link a request came through (contracts/edge/links.md 5, 7), for the whole handling of one request: set by
// http.ts after the hygiene, read by the core, the routes and the pages. Under a prefix the link is known from the path;
// at the root (the fallback of team links of a root-discovery kind, 5.2) it is found by the request's resource or by the
// transaction, and stored here once found. Outside a scope there is no link: everything bound to a link is refused.
import { AsyncLocalStorage } from "node:async_hooks";
import type { EdgeLink } from "@memory/edge-core";

export interface LinkScope {
  /** the link; at the root — null until the request names one */
  link: EdgeLink | null;
  /** /k/<code> or /t/<code>; "" at the root */
  prefix: string;
  /** the request came by the root fallback */
  root: boolean;
}

const als = new AsyncLocalStorage<LinkScope>();
const NONE: LinkScope = Object.freeze({ link: null, prefix: "", root: false });

export function withLinkScope<T>(scope: LinkScope, fn: () => T): T {
  return als.run(scope, fn);
}

/** The scope of the current request (a mutable object: the root fallback stores the link it found). */
export const linkScope = (): LinkScope => als.getStore() ?? NONE;

/** A path of this process under the current link: P + path (at the root: the path itself). */
export const scopedPath = (path: string): string => `${linkScope().prefix}${path}`;

/** The issuer under the current link: the host's issuer + P (at the root: the bare issuer). */
export const scopedIssuer = (issuer: string): string => `${issuer}${linkScope().prefix}`;
