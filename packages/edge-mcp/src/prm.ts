// Protected resource metadata (RFC 9728) at the edge, per sign-in link (contracts/edge/links.md): served only by the path
// insertion form /.well-known/oauth-protected-resource/<letter>/<code>/mcp. The resource is the link's MCP address
// (origin + /k/<code>/mcp); the authorization server is the link's issuer (the login issuer + the link prefix), or the bare
// login issuer for a team link whose client kind discovers the authorization server at the root (anchors client field
// discovery: "root"). The same metadata address is in WWW-Authenticate of a 401 (base.ts resourceMetadataUrl). Fields and
// their order are fixed: one scope, mcp:memory (the edge-auth login metadata and the 401 call declare it too).
import type { EdgeAnchorsView, RequestLink } from "@memory/edge-core";
import { linkMcpResource } from "./base.ts";

export { resourceMetadataUrl } from "./base.ts";

type View = Pick<EdgeAnchorsView, "originOf" | "issuer" | "rootKinds">;

export function protectedResourceMetadata(view: View, host: string, via: RequestLink): Record<string, unknown> {
  const issuer = view.issuer();
  const root = via.link.kind === "team" && via.link.clientKind !== null && view.rootKinds.has(via.link.clientKind);
  return {
    resource: linkMcpResource(view, { host, prefix: via.prefix }),
    authorization_servers: issuer ? [root ? issuer : `${issuer}${via.prefix}`] : [],
    scopes_supported: ["mcp:memory"],
    bearer_methods_supported: ["header"],
  };
}

export function prmResponse(view: View, host: string, via: RequestLink): Response {
  return new Response(JSON.stringify(protectedResourceMetadata(view, host, via)), {
    status: 200, headers: { "content-type": "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer" },
  });
}
