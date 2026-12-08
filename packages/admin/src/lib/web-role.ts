import { WEB_ROLE_TEXT } from "../messages/web-role";

export type WebRole = "all" | "workplace" | "panel";

export function webRole(raw: string | undefined = process.env.MEMORY_WEB_ROLE): WebRole {
  const v = (raw ?? "").trim();
  if (!v || v === "all") return "all";
  if (v === "workplace" || v === "panel") return v;
  throw new Error(WEB_ROLE_TEXT.invalid(v));
}

export const isPanelPath = (pathname: string): boolean => /^\/admin(?:\/|$)/.test(pathname.replace(/\/{2,}/g, "/"));

export const isAssetPath = (pathname: string): boolean =>
  pathname.startsWith("/_next/") || /^\/(?:favicon\.ico|icon\.(?:svg|png)|apple-icon\.png|robots\.txt|manifest\.webmanifest)$/.test(pathname);

/** Paths every role serves: Next's static files and icons, and the language switch that the sign-in pages of both carry. */
export const isSharedPath = (pathname: string): boolean =>
  isAssetPath(pathname) || pathname.replace(/\/{2,}/g, "/").replace(/\/$/, "") === "/api/locale";

/**
 * The first path segments of the pages each process serves with the panel on its own port: the top-level route folders
 * of src/app (route groups opened, /api left to its route handlers); a test keeps the lists equal to the folders. A page
 * path outside them is rendered as the ordinary missing page by the proxy, the same way as a refused path, so that the
 * answer to /admin on the workplace cannot be told from the answer to any other unknown first segment.
 */
export const WORKPLACE_SECTIONS: ReadonlySet<string> = new Set([
  "activity", "agent-view", "auth", "browse", "colleagues", "connect", "consents", "corrections", "custody", "entities",
  "export", "external", "keys", "login", "materials", "me", "meetings", "org", "password", "people", "plans", "projects",
  "records", "review", "search", "set-password", "sources", "spaces", "team", "trash",
]);
export const PANEL_SECTIONS: ReadonlySet<string> = new Set(["admin"]);

/** Is the path in a section of this process (role all: every path; the root page belongs to the workplace)? */
export function inOwnSection(role: WebRole, pathname: string): boolean {
  if (role === "all" || isSharedPath(pathname)) return true;
  const first = pathname.replace(/\/{2,}/g, "/").split("/")[1] ?? "";
  if (role === "panel") return PANEL_SECTIONS.has(first);
  return first === "" || WORKPLACE_SECTIONS.has(first);
}

export function roleAllows(role: WebRole, pathname: string): boolean {
  if (role === "all" || isSharedPath(pathname)) return true;
  return role === "panel" ? isPanelPath(pathname) : !isPanelPath(pathname);
}

/** The cookie of the panel's sign-in (lib/session.ts SESSION_COOKIE), repeated here: the proxy does not load the session module. */
export const LEGACY_ADMIN_COOKIE = "memory_admin_session";
const LEGACY_SECTIONS = new Set(["settings", "roles", "services", "unprocessed", "report", "audit", "first-run"]);
/** Workplace pages of the same name: they lead into the panel only for a browser that holds the panel's sign-in. */
const LEGACY_SECTIONS_WITH_COOKIE = new Set(["people", "spaces"]);

/**
 * The panel path an old short address of a panel section leads to (/settings → /admin/settings), or null. The proxy uses
 * it only where this process serves the panel (roles all and panel): from the workplace process these addresses are
 * ordinary paths, and nothing points into /admin.
 */
export function legacyPanelPath(pathname: string, adminCookie: boolean): string | null {
  const m = /^\/([a-z-]+)$/.exec(pathname);
  if (!m) return null;
  const section = m[1]!;
  if (LEGACY_SECTIONS.has(section) || (adminCookie && LEGACY_SECTIONS_WITH_COOKIE.has(section))) return `/admin/${section}`;
  return null;
}

/**
 * Where the proxy renders a page path this process does not serve: a path with no page and no route, so the router gives
 * the ordinary missing page, the same answer (status, headers, body) as for any path that does not exist.
 */
export const MISSING_ROUTE = "/__memory_missing";

/** The answer of a route handler under /api/ for a path this process does not serve, and of every unknown /api path. */
export const notFoundResponse = (): Response =>
  new Response("Not Found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });

/**
 * The role gate of a route handler under /api/, which the matcher of proxy.ts leaves out (uploads keep their streaming
 * limits there): the 404 when this process's role does not serve the path, otherwise null. The role comes from the
 * process, never from a request header.
 */
/**
 * A method a workplace API route does not serve. Exported by the route for every such method, so that Next does not
 * answer it itself (405, or 204 for OPTIONS) and show on the panel process that the route exists: there, the
 * unknown-route 404; on a process that serves the route, the 405 Next would give.
 */
export async function methodRefusal(req: Request): Promise<Response> {
  return roleRefusal(req) ?? new Response(null, { status: 405 });
}

/** OPTIONS of a workplace API route: the unknown-route 404 on the panel process; otherwise 204 with the methods served. */
export const optionsAnswer = (allow: string) => async (req: Request): Promise<Response> =>
  roleRefusal(req) ?? new Response(null, { status: 204, headers: { Allow: allow } });

export function roleRefusal(req: Request, role: WebRole = webRole()): Response | null {
  if (role === "all") return null;
  let path: string;
  try { path = new URL(req.url).pathname; } catch { return notFoundResponse(); }
  return roleAllows(role, path) ? null : notFoundResponse();
}
