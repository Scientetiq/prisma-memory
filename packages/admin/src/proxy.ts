// Every page/action path reaches the role gate, including file-looking paths.
// API uploads bypass Next's body-cloning proxy to retain their streaming limits;
// their role-specific gateway transport enforces the boundary.
import { NextResponse, type NextRequest } from "next/server";
import { PATH_HEADER } from "@/lib/login-return";
import { isSourceOAuthReturn } from "@/lib/my-sources";
import { inOwnSection, isPanelPath, LEGACY_ADMIN_COOKIE, legacyPanelPath, MISSING_ROUTE, roleAllows, webRole, type WebRole } from "@/lib/web-role";
import { adminPlaneSeparate, gatewayBase, gatewayFetch } from "@/lib/gateway-transport";
import { contentSecurityPolicy } from "@/lib/security-headers.mjs";

/**
 * The request headers the proxy hands on. Both path headers are set here only: a browser's x-memory-client-path is
 * overwritten, its x-memory-path dropped. For the return route of a provider's sign-in (any spelling of its path) the
 * client path is the path alone: its query holds the sign-in's state and code.
 */
function pathHeaders(req: NextRequest): Headers {
  const headers = new Headers(req.headers);
  const query = isSourceOAuthReturn(req.nextUrl.pathname) ? "" : req.nextUrl.search;
  headers.set("x-memory-client-path", `${req.nextUrl.pathname}${query}`.slice(0, 2048));
  headers.delete(PATH_HEADER);
  return headers;
}

/**
 * A path this process does not serve: rendered at a path where no page exists, with the headers an ordinary path of this
 * process gets (a workplace path is marked, a panel path is not), so the answer is the ordinary missing page of this
 * process, byte for byte, and tells nothing about what is served elsewhere.
 */
function missingHeaders(req: NextRequest, role: WebRole): Headers {
  const headers = pathHeaders(req);
  // The client path picks the messages sent with the page: the same for every refused path, so they do not name it.
  headers.set("x-memory-client-path", MISSING_ROUTE);
  if (role === "workplace") headers.set(PATH_HEADER, MISSING_ROUTE);
  return headers;
}

function missing(req: NextRequest, role: WebRole): NextResponse {
  // A clone of nextUrl keeps the rewrite inside this server: a URL built from req.url can name another origin (the
  // request's Host), which Next then fetches over HTTP as an external rewrite.
  const to = req.nextUrl.clone();
  to.pathname = MISSING_ROUTE;
  return NextResponse.rewrite(to, { request: { headers: missingHeaders(req, role) } });
}

export async function proxy(req: NextRequest): Promise<NextResponse> {
  const path = req.nextUrl.pathname;
  const role = webRole();
  // Next runs the proxy once more for the path a refusal is rewritten to: it goes on as it is (rewriting it again looped).
  if (path === MISSING_ROUTE) return NextResponse.next({ request: { headers: missingHeaders(req, role) } });
  // The panel alone without an admin address (its compose service started without ADMIN_PORT) serves nothing.
  if (role === "panel" && !adminPlaneSeparate()) return missing(req, role);
  if (role !== "workplace") {
    // The old short addresses of panel sections: a 307 redirect (Next's proxy
    // takes only an absolute Location).
    const legacy = legacyPanelPath(path, req.cookies.has(LEGACY_ADMIN_COOKIE));
    if (legacy) return NextResponse.redirect(new URL(`${legacy}${req.nextUrl.search}`, req.url), 307);
  }
  if (!roleAllows(role, path) || !inOwnSection(role, path)) return missing(req, role);
  const headers = pathHeaders(req);
  if (path === "/admin/login") {
    let origin: unknown;
    if (adminPlaneSeparate()) {
      try {
        // Only the configured admin transport supplies the IdP origin; no browser headers are forwarded.
        const res = await gatewayFetch(gatewayBase("admin"), "/api/v1/admin-auth/methods", { signal: AbortSignal.timeout(10_000) });
        const methods = await res.json() as { sso?: unknown } | null;
        if (res.ok && methods?.sso === true) origin = res.headers.get("X-Memory-Sso-Origin");
      } catch { /* Unavailable or unconfigured SSO retains same-origin forms. */ }
    }
    const res = NextResponse.next({ request: { headers } });
    // Proxy response headers replace next.config's default policy only on this exact page (including plain form POSTs).
    res.headers.set("Content-Security-Policy", contentSecurityPolicy({ formOrigin: origin }));
    return res;
  }
  if (isPanelPath(path) || path.startsWith("/auth/")) return NextResponse.next({ request: { headers } });
  // another spelling of the return route's path that reaches here keeps its query out of this header too
  headers.set(PATH_HEADER, `${path}${isSourceOAuthReturn(path) ? "" : req.nextUrl.search}`.slice(0, 2048));
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!api(?:/|$)).*)"],
};
