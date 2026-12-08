// The edge-mcp process state and the caller: built at start (index.ts) and passed to the handlers.
import type { ConcurrencyLimits, EdgeAnchorsView, EdgeClient, EdgeEvents, EdgeLimiter, EdgeMetaSnapshot, EdgeQueryable, EdgeQuota, LinkRefusals, LinkResolver, RequestLink, StaleTracker } from "@memory/edge-core";
import type { CallKeys } from "./calls/keys.ts";
import type { InnerSearchArgs, RankOutcome } from "./calls/search-rank.ts";
import type { EdgeC2ToolSpec } from "./tools.gen.ts";
import type { SearchIds } from "./search-ids.ts";
import type { SkillState } from "./skill.ts";

export interface EdgeMcpContext {
  /** the edge-pg pool of the edge_mcp role */
  db: EdgeQueryable;
  /** the last edge_meta snapshot (switch, schema version, settings clamped by anchors) */
  meta: { current(): EdgeMetaSnapshot };
  events: EdgeEvents;
  /** anchors for the mcp role: hosts, resource, issuer, bounds, the skill signing key */
  view: EdgeAnchorsView;
  /** the signing key of original links ($CREDENTIALS_DIRECTORY/k_link) */
  kLink: Uint8Array;
  limits: ConcurrencyLimits;
  /** limits before the database (auth failures per address) and per person (searches per minute, concurrent operations) */
  limiter: EdgeLimiter;
  /** daily quotas per person (edge_quota_take) */
  quota: EdgeQuota;
  stale: StaleTracker;
  skill: SkillState;
  searches: SearchIds;
  /** sign-in links: the store (edge_link_resolve) and the uniform "not found" of the process */
  links: LinkResolver;
  refusals: LinkRefusals;
  now(): number;
  /** the lane of calls from outside (calls/); absent — no write tool is listed or served */
  calls?: CallsLane;
}

/** A tool answer as the MCP server returns it (mcp.ts ToolResult). */
export interface LaneToolResult {
  isError?: true;
  content: Array<{ type: "text"; text: string }>;
  structuredContent: Record<string, unknown>;
}

/**
 * The calls lane of the process (contracts/edge/calls.md 9): the keys, and the ways a call is carried inside — a tool call
 * (sealed, queued, waited for) and memory_status, both reached only through the gate of a C2 call (mcp.ts); and the PUT of
 * an upload link, whose ticket the tool call issued (http.ts).
 */
export interface CallsLane {
  readonly keys: CallKeys;
  call(c: Caller, spec: EdgeC2ToolSpec, args: Record<string, unknown>): Promise<LaneToolResult>;
  status(c: Caller, callId: string): Promise<LaneToolResult>;
  /** PUT of an upload link (contracts/edge/calls.md 9.6): no token, the ticket is the right — under the sign-in link it was issued under */
  upload(req: Request, client: EdgeClient, via: RequestLink): Promise<Response>;
  /**
   * memory_search in mode hybrid or semantic carried inside (contracts/edge/calls.md 21): ids, chunk ids and scores, or why
   * the search runs by words. Absent — every search runs by words ("not switched on").
   */
  rank?(c: Caller, args: InnerSearchArgs): Promise<RankOutcome>;
}

/** A connection that passed the gate (edge_call_gate, reason = ok), and all the gate said about the copy. */
export interface Caller {
  connectionId: string;
  personId: string;
  clientId: string;
  clientKind: string;
  resource: string;
  createdAt: Date;
  expiresAt: Date;
  /** edge_meta.enabled at the time of the call */
  enabled: boolean;
  /** the schema version matched the one the bridge expects */
  schemaOk: boolean;
  /** effective copy age, ms (null: there was no watermark) */
  ageMs: number | null;
  /** θ from the database (clamped to 60–600); the process applies the narrow anchor bounds */
  thetaSec: number;
  /** the request host (from the anchors) and the client network for the log */
  host: string;
  ipPrefix: string | null;
  /** the sign-in link the request came through and that made the connection */
  linkId: string;
  /** the link's base address: origin + /k/<code> or /t/<code> (skill, originals, public_base_url) */
  base: string;
  /** the connection's second-factor level (edge_connections.mfa_level); none counts as no factor (mfa-grace.ts) */
  mfaLevel?: string;
}
