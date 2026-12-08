// Limits and daily quotas in the edge-mcp process: what a tool spends, refusal texts, the limits and
// quota of the originals route. Limits and counting are @memory/edge-core (limiter.ts, quota.ts); here only the tie to /mcp and
// originals. Texts are from contracts/edge/error-codes.json (tools.gen.ts): rate_limited, quota_exceeded; the reason
// for a rate_limited refusal (searches per minute, login failures from an address) is named by the hint; the code text only says
// that there are too many concurrent requests.
import { build404, metaInt, PERSON_CONCURRENCY, SEARCHES_PER_MINUTE, type QuotaOver, type QuotaSpend } from "@memory/edge-core";
import type { ToolErrorBody } from "@memory/mcp-core";
import type { EdgeMcpContext } from "./context.ts";
import { refusal } from "./text.ts";
import { EDGE_ERROR_TEXTS, EDGE_TOOL_QUOTA } from "./tools.gen.ts";

/** What a C1 tool spends (mcp-tools-edge.json#/quota/tools); no row or null: nothing. */
export function toolSpend(name: string): QuotaSpend | null {
  return EDGE_TOOL_QUOTA[name] ?? null;
}

/**
 * Quota refusal as tool text: when the limit resets (retry_after is the seconds to the start of the next day in the quota zone,
 * resets_at the moment itself; also in the hint, seen by clients without structuredContent) and whom to ask (code text). Kind and
 * limit go into details and the hint, without content.
 */
export function quotaRefusal(o: QuotaOver): ToolErrorBody {
  const unit = o.kind.endsWith("_mib") ? " MiB" : "";
  return { code: "quota_exceeded", message: EDGE_ERROR_TEXTS.quota_exceeded!.text, retry_after: o.retryAfter,
           hint: `Quota ${o.kind}: ${o.limit}${unit} a day; it renews at ${o.resetsAt} (UTC)`,
           details: { kind: o.kind, limit: o.limit, resets_at: o.resetsAt } };
}

/**
 * The person's limit of concurrent operations over all their connections: 4, and if an admin raised the limit of one
 * connection (edge.max_concurrent_per_connection, 1–8) higher, as many: otherwise the values 5–8 would silently change nothing.
 */
export function personLimit(ctx: Pick<EdgeMcpContext, "meta">): number {
  return Math.max(PERSON_CONCURRENCY, metaInt(ctx.meta.current(), "max_concurrent_per_connection", PERSON_CONCURRENCY));
}

/** Refusal of the 31st search in a minute: rate_limited with a retry time and a hint that it is the per-minute search limit. */
export function searchRefusal(retryAfter: number): ToolErrorBody {
  return { ...refusal("rate_limited", retryAfter), hint: `At most ${SEARCHES_PER_MINUTE} searches a minute; try again in ${retryAfter} s` };
}

/** Hints of a 429 before the gate: the address used up its login failures in the window, or slots are held by pending checks. */
const THROTTLE_HINT = {
  failures: (s: number) => `Too many failed sign-ins to the memory from this address; try again in ${s} s`,
  busy: (s: number) => `Too many sign-in checks from this address at the same time; try again in ${s} s`,
} as const;

/** A 429 before the token gate. Body: rate_limited code and text, a hint with the reason; Retry-After: window end or 1. */
export function authThrottled(retryAfter: number, why: keyof typeof THROTTLE_HINT = "failures"): Response {
  return new Response(JSON.stringify({ code: "rate_limited", message: EDGE_ERROR_TEXTS.rate_limited!.text, hint: THROTTLE_HINT[why](retryAfter), retry_after: retryAfter }), {
    status: 429, headers: { "content-type": "application/json", "cache-control": "no-store", "Retry-After": String(retryAfter) },
  });
}

/** The 503 answer of the originals route: Retry-After 1 (no slots) or 60 (the database did not answer, as for a stale copy). */
const unavailable = (retryAfter: number): Response => new Response("Service Unavailable\n", {
  status: 503, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "Retry-After": String(retryAfter) },
});

export type OriginalLimits = { ok: true; release: () => void } | { ok: false; res: Response };

/**
 * The person's limits for an original download (GET, after the gate and the header). The link carries only the connection, while
 * the limits are per person, so first comes the person of the active connection (edge_connections: edge_mcp reads columns
 * without secrets, e01). Then:
 *   1. the person's operation slot: the same limit over all their connections as for /mcp calls (personLimit; the download holds
 *      the slot until serving ends): no slots: 503 and Retry-After: 1, concurrency_refused; no quota is spent then;
 *   2. the daily originals quota: originals += 1, originals_mib += size. observe never refuses. enforce: a file that
 *      would pass the limit gets 429 with the reset time (Retry-After) and the quota_exceeded text, the counter untouched.
 * No database answer: 503 and Retry-After: 60; the connection revoked meanwhile: 404, as from the build. Each refusal writes
 * original_refused (why). ok: release frees the person's slot (it may be called any number of times).
 */
export async function originalLimits(ctx: Pick<EdgeMcpContext, "db" | "quota" | "limiter" | "meta" | "events">, recordId: string, connectionId: string,
                                     bytes: number): Promise<OriginalLimits> {
  const refused = (why: string, res: Response): OriginalLimits => {
    ctx.events.emit("warn", "original_refused", { record_id: recordId, connection_id: connectionId, why });
    return { ok: false, res };
  };
  let personId: string | undefined;
  try {
    personId = (await ctx.db.query<{ person_id: string }>(
      "SELECT person_id::text AS person_id FROM edge_connections WHERE connection_id = $1::uuid AND state = 'active' AND revoked_at IS NULL",
      [connectionId])).rows[0]?.person_id;
  } catch {
    return refused("db_unavailable", unavailable(60));
  }
  if (!personId) return refused("not_found", build404("edge-mcp"));
  const slot = ctx.limiter.acquirePerson(personId, personLimit(ctx));
  if (!slot.ok) {
    ctx.events.emit("warn", "concurrency_refused", { connection_id: connectionId, limit: slot.limit });
    return refused("rate_limited", unavailable(1));
  }
  let v;
  try {
    v = await ctx.quota.original(personId, bytes, ctx.meta.current().settings);
  } catch {
    slot.release();
    return refused("db_unavailable", unavailable(60));
  }
  if (v.ok) return { ok: true, release: slot.release };
  slot.release();
  return refused("quota_exceeded", new Response(`${EDGE_ERROR_TEXTS.quota_exceeded!.text}\n`, {
    status: 429, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "Retry-After": String(v.retryAfter) },
  }));
}
