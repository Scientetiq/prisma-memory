// HTTP of the edge-mcp process: edge-core hygiene (Cookie, XFF, Host from the anchors, the sign-in link of the path and only
// its own routes from routes.gen.ts, Origin, body limit), then its own path handler. No router is needed: the route is already
// chosen by hygiene from the process table; here only which handler the chosen inner path has. Every route of this process
// lives under a sign-in link (P = /k/<code> or /t/<code>); a path without one gets the uniform "not found" in hygiene.
//   POST|GET|DELETE P/mcp                                  — the token gate and the MCP server (mcp.ts);
//   GET /.well-known/oauth-protected-resource/P/mcp        — the protected resource metadata of the link (prm.ts);
//   GET|HEAD P/api/v1/skill/…                              — the signed skill (skill.ts);
//   GET|HEAD P/api/v1/originals/<link>                     — an original by signed link (originals.ts);
//   PUT P/api/v1/uploads/<ticket>                          — the body of a write call by its one-time link (calls/upload.ts),
//                                                            only under the sign-in link the call came through; without the
//                                                            calls lane in this process — the uniform "not found".
import { callsSettings, hygiene, type EdgeFetch } from "@memory/edge-core";
import type { McpHttpHandler } from "@modelcontextprotocol/server";
import type { EdgeMcpContext } from "./context.ts";
import { handleMcp, mcpHandler } from "./mcp.ts";
import { UPLOADS_PREFIX } from "./calls/upload.ts";
import { ORIGINALS_PREFIX, serveOriginal } from "./originals.ts";
import { prmResponse } from "./prm.ts";
import { isSkillPath, skillResponse } from "./skill.ts";

export const PRM_PATH = "/.well-known/oauth-protected-resource/mcp";

export function edgeMcpFetch(ctx: EdgeMcpContext, handler: Pick<McpHttpHandler, "fetch"> = mcpHandler(ctx)): EdgeFetch {
  return async (raw, peer) => {
    // with writing from outside on, /mcp takes the C2 body limit of the route table: an inline body up to the contract's limit
    // (content_base64 of memory_upload) is not refused by size before the token gate
    const toolClass = callsSettings(ctx.meta.current().settings).c2Enabled && ctx.calls ? "c2" : "c1";
    const h = await hygiene(raw, peer, { proc: "edge-mcp", anchors: ctx.view, events: ctx.events, links: ctx.links, refusals: ctx.refusals, toolClass });
    if (!h.ok) return h.res;
    // the process has no root routes: hygiene let nothing through without a link, this is the second lock
    if (!h.via) return ctx.refusals.notFound("no_link");
    const path = h.inner;
    if (path === "/mcp") return handleMcp(ctx, handler, h.req, h.client, h.via);
    if (path === PRM_PATH) return prmResponse(ctx.view, h.client.host, h.via);
    if (isSkillPath(path)) return skillResponse(ctx.skill, h.req, path);
    if (path.startsWith(ORIGINALS_PREFIX)) return serveOriginal(ctx, h.req, h.client, h.via, path);
    if (path.startsWith(UPLOADS_PREFIX)) return ctx.calls ? ctx.calls.upload(h.req, h.client, h.via) : ctx.refusals.notFound("route");
    // a route of the table without a handler here does not exist in this build yet
    return ctx.refusals.notFound("route");
  };
}
