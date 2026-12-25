// edge-mcp refusal texts: codes and words from contracts/edge/error-codes.json (sections 1b, 1d, 1e, 1f and 4, via tools.gen.ts).
// A policy refusal is a tool result with isError and the text "<code>: <text>" (the gateway format, @memory/mcp-core
// toolErrorText); 401 only for token problems. An unknown, revoked, unpublished or foreign record is
// the same not_found of the gateway (@memory/mcp-core notFound): the text does not depend on whether the record exists.
import { mcpTexts, MemoryError, toolErrorText, type McpTexts, type ToolErrorBody } from "@memory/mcp-core";
import { EDGE_ERROR_TEXTS, EDGE_TEXT_LANGUAGE } from "./tools.gen.ts";

/**
 * Words of every edge answer: the language the generator names, the same as the edge tool texts. The edge has no
 * access.instruction_marking setting and always marks instruction-like lines (`inline`): its text is the gateway's
 * default text; its structured answers carry no data_notice / instruction_like (derive.drop of mcp-tools-edge.json).
 */
export const EDGE_TEXTS: McpTexts = mcpTexts(EDGE_TEXT_LANGUAGE, "inline");

/** Edge refusals as tool text. */
export type EdgeRefusalCode = "edge_off" | "edge_stale" | "tool_unavailable" | "rate_limited" | "external_access_off" | "ad_stale" | "client_disabled"
  | "mfa_login_required"
  // the calls lane (error-codes.json section 4)
  | "c2_off" | "action_off" | "consent_required" | "connection_invalid" | "access_off" | "account_paused" | "too_large" | "expired" | "busy"
  | "unreachable";

/**
 * Body of an edge refusal; retry_after in seconds (60 for a stale copy, 1 for the concurrency limit). vars fill the
 * placeholders of the text ({limit} of too_large); a placeholder without a value stays as written.
 */
export function refusal(code: EdgeRefusalCode, retryAfter?: number, vars: Readonly<Record<string, string | number>> = {}): ToolErrorBody {
  const message = EDGE_ERROR_TEXTS[code]!.text.replace(/\{([a-z_]+)\}/g, (m, k: string) => (Object.hasOwn(vars, k) ? String(vars[k]) : m));
  return { code, message, ...(retryAfter ? { retry_after: retryAfter } : {}) };
}

export interface ToolErrorResult { isError: true; content: Array<{ type: "text"; text: string }>; structuredContent: ToolErrorBody }

/** A tool result with an error: the text (seen by clients without structuredContent) and the body. */
export function toolError(body: ToolErrorBody): ToolErrorResult {
  return { isError: true, content: [{ type: "text", text: toolErrorText(body, EDGE_TEXTS) }], structuredContent: body };
}

/** Error of a tool handler (not_found, invalid_argument): the MemoryError body as it is. */
export const memoryError = (e: MemoryError): ToolErrorResult => toolError(e.body());

/** Text of the 401 body for a person: the first part of the unauthorized code, without the developer note on the header. */
export const UNAUTHORIZED_MESSAGE = EDGE_ERROR_TEXTS.unauthorized!.text.split(" The answer is ")[0]!;

/** A 401 answer with the protected resource metadata address (RFC 9728). */
export function unauthorized(resourceMetadata: string): Response {
  return new Response(JSON.stringify({ code: "unauthorized", message: UNAUTHORIZED_MESSAGE }), {
    status: 401,
    headers: { "content-type": "application/json", "cache-control": "no-store", "WWW-Authenticate": `Bearer resource_metadata="${resourceMetadata}", scope="mcp:memory"` },
  });
}

/** The edge database did not answer at the gate: 503 and a retry hint, not 401 (not the token's fault). */
export function unavailable(): Response {
  return new Response(JSON.stringify({ code: "edge_off", message: EDGE_ERROR_TEXTS.edge_off!.text }), {
    status: 503, headers: { "content-type": "application/json", "cache-control": "no-store", "Retry-After": "30" },
  });
}
