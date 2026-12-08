// Search by meaning for an agent connected from outside, the inner side. The external server holds no vectors and no model
// key: for memory_search in mode hybrid or semantic it sends the query, sealed, as an ordinary call (kind 1) with the
// tool memory_search. The route of the `calls` listener (route.ts) hands such a call here before it records anything: a
// search is not written to edge_calls, can be repeated, and changes nothing. It never reaches runEdgeCallTool, the
// dispatcher or a write path, and edgeC2Tool("memory_search") stays null, so no gate of writing is crossed or widened.
//
// The order of the checks: the age of the envelope (as for any call), the gateway not fail closed, the switch
// edge.search_semantic with the perimeter open (edge.login_enabled and edge.export_enabled; the edge not stopped), the caller built from the connection as for a write call (without
// the consent and the actions of writing), the per-key limit of memory_search, and a cap of searches of this kind
// running at once in this gateway. Then the ordinary search runs as that person — the caller reads the open class only,
// so the closed database is never queried — and writes the ordinary audit event of a search. The answer carries record
// ids, chunk ids and scores only, built field by field from an explicit list; a search hit is never passed through.
import type pg from "pg";
import { log, logText, MemoryError, tx, validateToolInput, type Settings } from "@memory/shared";
import type { App, Caller } from "../context.ts";
import { audit } from "../audit.ts";
import { healthState } from "../health.ts";
import { search, type SearchArgs } from "../search.ts";
import type { SearchTrace } from "../search-trace.ts";
import type { CallHead } from "./frame.ts";
import type { CallAnswer } from "./record.ts";

/** The tool name of a search by meaning from outside. */
export const SEARCH_RANK_TOOL = "memory_search";
/** At most this many hits are answered, in the inner order. */
export const SEARCH_RANK_MAX_HITS = 50;
/** Searches of this kind running at once in one gateway; one more is refused busy. */
export const SEARCH_RANK_CONCURRENCY = 3;
/** The keys the external server may send; any other key is refused as an argument error. */
export const SEARCH_RANK_ARGUMENTS: readonly string[] = Object.freeze(["query", "mode", "limit", "filters"]);
const MODES: readonly string[] = ["hybrid", "semantic"];
const RETRY_CLOCK_MS = 5_000;
const RETRY_FAIL_CLOSED_MS = 30_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export interface SearchRankHit { id: string; chunk_id: string | null; score: number }
export type SearchRankReason = "no_model" | "policy" | "unavailable";
/** The structured answer: the only shape this path sends out. */
export type SearchRankStructured =
  | { v: 1; semantic: true; reranked: boolean; hits: SearchRankHit[] }
  | { v: 1; semantic: false; reason: SearchRankReason; hits: [] };

export type AgeVerdict = "ok" | "expired" | "future";
/**
 * The caller of the connection the call names, built by the route (the one module that builds callers of calls from
 * outside): as for a write call, with no action of writing carried.
 */
export type SearchCallerOf = (q: Pick<pg.PoolClient, "query">) => Promise<{ ok: true; caller: Caller } | { ok: false; code: string }>;

let running = 0;
/** Searches of this kind running now in this process (tests). */
export const searchRankRunning = (): number => running;

/**
 * The switch is on, the perimeter is open — sign-in from outside and the export are both on — and the edge is not stopped
 * by the kill switch. Closing the perimeter closes the search as it closes writing: connections issued before stay
 * valid, but no search is answered for them.
 */
async function searchLaneOn(q: Pick<pg.PoolClient, "query">, settings: Settings): Promise<boolean> {
  if (settings.get<unknown>("edge.search_semantic", false) !== true) return false;
  if (settings.get<unknown>("edge.login_enabled", false) !== true || settings.get<unknown>("edge.export_enabled", false) !== true) return false;
  const st = (await q.query<{ killed: boolean }>("SELECT killed_at IS NOT NULL AS killed FROM edge_export_status WHERE one")).rows[0];
  return st?.killed !== true;
}

/** The arguments as the external server must send them: only the listed keys, mode hybrid or semantic, the inner schema. */
export function searchRankArguments(args: Record<string, unknown>): { ok: true; args: SearchArgs } | { ok: false; message: string } {
  const extra = Object.keys(args).filter((k) => !SEARCH_RANK_ARGUMENTS.includes(k));
  if (extra.length) return { ok: false, message: `memory_search from outside takes only ${SEARCH_RANK_ARGUMENTS.join(", ")}; not: ${extra.sort().join(", ")}` };
  if (typeof args.query !== "string" || !args.query.trim()) return { ok: false, message: "memory_search from outside needs a query" };
  if (typeof args.mode !== "string" || !MODES.includes(args.mode)) return { ok: false, message: "memory_search from outside runs in mode hybrid or semantic" };
  const copy = structuredClone(args);
  const v = validateToolInput(SEARCH_RANK_TOOL, copy);
  if (!v.ok) return { ok: false, message: v.message.slice(0, 4000) };
  const limit = typeof copy.limit === "number" ? Math.min(SEARCH_RANK_MAX_HITS, Math.max(1, Math.floor(copy.limit))) : SEARCH_RANK_MAX_HITS;
  return { ok: true, args: { ...(copy as SearchArgs), limit } };
}

/**
 * The structured answer from the trace of the search, field by field. used — the hits of the open class in the inner
 * order (a record represented by itself has no chunk: chunk_id null); anything else — no hits and the reason.
 */
export function searchRankStructured(trace: SearchTrace): SearchRankStructured {
  if (trace.vector_use !== "used") {
    const reason: SearchRankReason = trace.vector_use === "no_model" ? "no_model" : trace.vector_use === "policy" ? "policy" : "unavailable";
    return { v: 1, semantic: false, reason, hits: [] };
  }
  const hits: SearchRankHit[] = [];
  for (const c of trace.chosen) {
    if (hits.length >= SEARCH_RANK_MAX_HITS) break;
    if (c.class !== "open" || !UUID.test(c.record_id) || !Number.isFinite(c.score)) continue;
    const chunk = typeof c.chunk_id === "string" && UUID.test(c.chunk_id) && c.chunk_id !== c.record_id ? c.chunk_id : null;
    hits.push({ id: c.record_id, chunk_id: chunk, score: c.score });
  }
  return { v: 1, semantic: true, reranked: trace.rerank !== null, hits };
}

/** The strict check of the answer before it is sealed: exactly the fields of the shape, nothing else. */
export function searchRankShapeOk(s: unknown): s is SearchRankStructured {
  if (!s || typeof s !== "object" || Array.isArray(s)) return false;
  const o = s as Record<string, unknown>;
  const keys = Object.keys(o).sort().join(",");
  if (o.v !== 1 || !Array.isArray(o.hits)) return false;
  if (o.semantic === true) {
    if (keys !== "hits,reranked,semantic,v" || typeof o.reranked !== "boolean" || o.hits.length > SEARCH_RANK_MAX_HITS) return false;
    return o.hits.every((h) => {
      if (!h || typeof h !== "object" || Array.isArray(h)) return false;
      const x = h as Record<string, unknown>;
      return Object.keys(x).sort().join(",") === "chunk_id,id,score" && typeof x.id === "string" && UUID.test(x.id)
        && (x.chunk_id === null || (typeof x.chunk_id === "string" && UUID.test(x.chunk_id))) && typeof x.score === "number" && Number.isFinite(x.score);
    });
  }
  return o.semantic === false && keys === "hits,reason,semantic,v" && o.hits.length === 0 && ["no_model", "policy", "unavailable"].includes(o.reason as string);
}

/**
 * The message of a search that ended with an error of the search itself (MemoryError), chosen by its code from this list:
 * the text of the error is never sent out, whatever it holds.
 */
export const SEARCH_RANK_FAILED: Readonly<Record<string, string>> = Object.freeze({
  invalid_argument: "The arguments of memory_search are not valid here",
  not_found: "A filter of memory_search names something this person cannot search",
  forbidden: "This person may not run this search",
  rate_limited: "Too many searches: try again later",
});
const FAILED_OTHER = "The search could not run";
const failed = (code: string): CallAnswer =>
  ({ v: 1, verdict: "done", result: { ok: false, error: { code, message: Object.hasOwn(SEARCH_RANK_FAILED, code) ? SEARCH_RANK_FAILED[code]! : FAILED_OTHER } } });

const done = (structured: SearchRankStructured): CallAnswer => ({ v: 1, verdict: "done", result: { ok: true, text: "", structured: structured as unknown as Record<string, unknown> } });
const unavailable = (): CallAnswer => done({ v: 1, semantic: false, reason: "unavailable", hits: [] });

/** A search call from outside: decided and answered, never recorded. The agent texts of the path are English. */
export async function searchRank(app: App, id: string, head: CallHead, payload: Buffer, age: AgeVerdict, callerOf: SearchCallerOf): Promise<CallAnswer> {
  let caller: Caller | null = null;
  const refuse = async (code: string, answer: CallAnswer = { v: 1, verdict: "refused", code }): Promise<CallAnswer> => {
    // the journal of a refusal of the lane: the code, the call and the connection, never the query
    await audit(app, caller, { event_type: "auth_failure", details: { reason: code, origin: "edge", edge_call: id, connection_id: head.connection_id, call_kind: "call", tool: SEARCH_RANK_TOOL } });
    return answer;
  };
  if (age === "future") return refuse("clock", { v: 1, verdict: "retry", code: "unreachable", retry_after_ms: RETRY_CLOCK_MS });
  if (age === "expired") return refuse("expired");
  if ((await healthState(app)).status === "fail_closed") return refuse("fail_closed", { v: 1, verdict: "retry", code: "unreachable", retry_after_ms: RETRY_FAIL_CLOSED_MS });

  const decided = await tx(app.db.control, async (q) => {
    const settings = app.settings.withDatabase(q);
    await settings.load(true);
    if (!(await searchLaneOn(q, settings))) return { refusal: "search_off" as const };
    // the caller as for a write call, without the consent and the actions of writing
    const who = await callerOf(q);
    if (!who.ok) return { refusal: who.code };
    return { caller: who.caller };
  });
  if ("refusal" in decided) return refuse(decided.refusal!);
  caller = decided.caller;

  try { app.limiter.check(caller, SEARCH_RANK_TOOL); }
  catch (e) {
    if (e instanceof MemoryError && e.code === "rate_limited") {
      void audit(app, caller, { event_type: "rate_limited", details: { tool: SEARCH_RANK_TOOL, origin: "edge" } });
      return refuse("rate_limited");
    }
    throw e;
  }
  if (running >= SEARCH_RANK_CONCURRENCY) return refuse("busy");

  // a call of this tool has no body (the request schema forbids one); a body here is an argument error
  if (head.body || payload.length) return { v: 1, verdict: "done", result: { ok: false, error: { code: "invalid_argument", message: "memory_search takes no body" } } };
  const parsed = searchRankArguments(head.arguments);
  if (!parsed.ok) return { v: 1, verdict: "done", result: { ok: false, error: { code: "invalid_argument", message: parsed.message } } };

  running++;
  const started = Date.now();
  try {
    const once = async (): Promise<SearchTrace> => {
      let trace: SearchTrace | null = null;
      await search(app, caller!, parsed.args, { trace: (t) => { trace = t; } });
      if (!trace) throw new Error("search gave no trace");
      return trace;
    };
    let trace = await once();
    // the model failed or timed out: once more; only a second failure is answered as unavailable
    if (trace.vector_use === "failed") trace = await once();
    const structured = searchRankStructured(trace);
    if (!searchRankShapeOk(structured)) { log.error("edge_search_shape", { call_id: id }); return unavailable(); }
    log.info("tool_call", { tool: SEARCH_RANK_TOOL, ms: Date.now() - started, ok: true, via: "edge_call", semantic: structured.semantic, hits: structured.hits.length });
    return done(structured);
  } catch (e) {
    if (e instanceof MemoryError) {
      log.info("tool_call", { tool: SEARCH_RANK_TOOL, ms: Date.now() - started, ok: false, code: e.code, via: "edge_call" });
      return failed(e.code);
    }
    log.error("edge_search_failed", { call_id: id, error: (logText(e, "message") ?? "").slice(0, 300) });
    return unavailable();
  } finally {
    running--;
  }
}
