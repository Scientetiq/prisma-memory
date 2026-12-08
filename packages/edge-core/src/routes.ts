// Route table of an edge process: only its own paths from routes.gen.ts (contracts/edge/routes.yaml), each in the forms it
// is served in (under a link prefix, with the link inserted after a well-known name, at the root). Everything not in the
// process table gets the build's own 404: status, headers and body are the same on any path and name nothing (no marker
// header), so it cannot reveal whether another process has something, nor what the host serves. The same answer is the
// uniform "not found" of a link (links.ts, LinkRefusals) and the front's own (deploy/compose-edge/front/Caddyfile).
import { EDGE_ROUTES, type EdgeProcessName, type EdgeRouteForm, type EdgeRouteSpec } from "./routes.gen.ts";

export type { EdgeBodyKind, EdgeProcessName, EdgeRouteForm, EdgeRouteSpec } from "./routes.gen.ts";
export { EDGE_COOKIES_OURS, EDGE_PROXY_EXPLICIT_404, EDGE_ROUTES } from "./routes.gen.ts";

/** Body of the build 404: no process name, path or hints. */
export const BUILD_404_BODY = "Not Found\n";

const compiled = new Map<EdgeRouteSpec, RegExp>();
const regexOf = (r: EdgeRouteSpec): RegExp => {
  let re = compiled.get(r);
  if (!re) {
    re = new RegExp(r.pathRegex!);
    compiled.set(r, re);
  }
  return re;
};

/** Path fits the route: exactly or by a whole-path regex; for a route with a file list — only a listed file. */
export function pathMatches(r: EdgeRouteSpec, path: string): boolean {
  if (r.path !== undefined) return r.path === path;
  if (!regexOf(r).test(path)) return false;
  return !r.assets || r.assets.includes(path.slice(path.lastIndexOf("/") + 1));
}

/**
 * Process route for a method and an inner path (the path without the link; no query string) served in the given form, or
 * null. The default form is the link prefix.
 */
export function matchRoute(proc: EdgeProcessName, method: string, path: string, form: EdgeRouteForm = "prefix"): EdgeRouteSpec | null {
  const m = method.toUpperCase();
  for (const r of EDGE_ROUTES[proc].routes) if (r.forms.includes(form) && r.methods.includes(m) && pathMatches(r, path)) return r;
  return null;
}

/**
 * Body limit of a route, bytes. For /mcp it depends on the tool class (c1 — read, c2 — write): while C2 is off,
 * c1 applies. Bodiless route — 0.
 */
export function bodyLimit(r: EdgeRouteSpec, toolClass: string = "c1"): number {
  if (typeof r.bodyMax === "number") return r.bodyMax;
  return r.bodyMax[toolClass] ?? Math.min(...Object.values(r.bodyMax));
}

/** Process build 404: the uniform "not found", no cache, no marker (the same for every process and path). */
export function build404(_proc: EdgeProcessName): Response {
  return new Response(BUILD_404_BODY, { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
