// The `calls` listener of the gateway (contracts/edge/calls.md 8.3, 8.4): a unix socket served to memory-callexec alone,
// with exactly one route, POST /internal/v1/edge-calls/{id}. Two conditions, both required: the listener kind is
// `calls`, and the bearer token matches the verifier. On every other listener this path is the router's 404 (the route is
// mounted in this application only). The decision order is that of 8.4; the first refusal answers, is recorded and is
// written to the journal without the arguments.
import type pg from "pg";
import { Hono, type Context } from "hono";
import { edgeC2Tool, EDGE_CALL_LIMITS, log, logText, raiseAlert, tx, uploadAction, validateEdgeCallInput, type EdgeC2Tool, type Settings } from "@memory/shared";
import { tr, trInstance, withLocale } from "@memory/i18n/context";
import type { App, Caller } from "../context.ts";
import { audit } from "../audit.ts";
import { NOT_FOUND_BODY } from "../channel.ts";
import { streamingBodyLimit } from "../body-limit.ts";
import { currentListener } from "../admin-plane/listeners.ts";
import { healthState } from "../health.ts";
import { runEdgeCallTool } from "../mcp.ts";
import { ADMIN_REFUSAL } from "../messages/admin-refusals.ts";
import { ALERT } from "../messages/alerts.ts";
import { WORKPLACE_REQUEST } from "../messages/workplace-requests.ts";
import { edgeCallCaller, type EdgeCallMark } from "./caller.ts";
import { CALLS_CONTENT_TYPE, FrameError, parseFrame, type CallHead, type Head, type StatusHead } from "./frame.ts";
import { claimCall, finishCall, markUnknown, readCall, statusOf, storedAnswer, type CallAnswer, type CallRow, type Finish, SPENT_HASH } from "./record.ts";
import { callsTokenMatches } from "./token.ts";
import { appliedSince, counterDeltas, plannedDeltas, quotaAndPause, recordCounters, releaseCounters, unusedReservation, type Deltas } from "./limits.ts";
import { pausedNow } from "./paused.ts";
import { filterOutcome } from "./filter.ts";
import { SEARCH_RANK_TOOL, searchRank } from "./search-rank.ts";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/** How long a repeated id waits for the call that runs under it before the answer "still running" (202). */
export const REPEAT_WAIT_MS = 25_000;
const RETRY_CLOCK_MS = 5_000;
/** The wait asked of the executor while the gateway is fail closed. */
const RETRY_FAIL_CLOSED_MS = 30_000;
/** The wait asked of the executor when the gateway failed before the tool started. */
const RETRY_BUSY_MS = 5_000;
const failClosed = async (app: App): Promise<boolean> => (await healthState(app)).status === "fail_closed";
const BODY_MAX = 4 + EDGE_CALL_LIMITS.headMaxBytes + EDGE_CALL_LIMITS.payloadMaxBytes;

type Refusal = "expired" | "c2_off" | "connection_invalid" | "access_off" | "account_paused" | "consent_required" | "action_off" | "quota_exceeded";
const refused = (code: Refusal): Finish["answer"] => ({ v: 1, verdict: "refused", code });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const sha256Hex = (b: Buffer): string => b.toString("hex");

export interface CallsAppOptions {
  /** The SHA-256 of the executor token, from the verifier file. */
  verifier: Buffer;
  /** The clock of the age rule (default: Date.now). */
  now?: () => number;
  /** The wait of a repeated id (default: REPEAT_WAIT_MS). */
  repeatWaitMs?: number;
}

/** The application of the `calls` listener. index.ts builds it only when the verifier file is there. */
export function callsApp(app: App, o: CallsAppOptions): Hono {
  const r = new Hono();
  r.notFound((c) => c.json(NOT_FOUND_BODY, 404));
  r.use("/internal/v1/edge-calls/*", streamingBodyLimit(BODY_MAX, (c) => c.json({ code: "too_large", message: tr(ADMIN_REFUSAL.the_request_body_exceeds_the) }, 413)));
  r.post("/internal/v1/edge-calls/:id", async (c) => {
    if (currentListener()?.kind !== "calls" || !callsTokenMatches(c.req.header("authorization"), o.verifier)) return c.notFound();
    const id = c.req.param("id");
    if (!UUID.test(id)) return c.notFound();
    if ((c.req.header("content-type") ?? "").split(";")[0]!.trim().toLowerCase() !== CALLS_CONTENT_TYPE)
      return c.json({ code: "invalid_argument", message: tr(WORKPLACE_REQUEST.edge_call_content_type) }, 400);
    let frame;
    try { frame = parseFrame(Buffer.from(await c.req.arrayBuffer())); }
    catch (e) {
      if (e instanceof FrameError) return c.json({ code: "invalid_argument", message: e.message }, 400);
      throw e;
    }
    const now = (o.now ?? Date.now)();
    if (frame.head.kind === "status") { const head = frame.head; return c.json(await withLocale("en", () => statusRequest(app, id, head, now))); }
    return callRequest(app, c, id, frame.head, frame.payload, now, o.repeatWaitMs ?? REPEAT_WAIT_MS);
  });
  return r;
}

/** Step 2: the age of ts (and of body_ts for a body that came by a link). */
function ageVerdict(head: Head, now: number): "ok" | "expired" | "future" {
  const link = head.kind === "call" && head.body?.by === "link";
  const fresh = link ? (head as CallHead).body_ts! : head.ts;
  if (fresh - now > EDGE_CALL_LIMITS.maxFutureMs || head.ts - now > EDGE_CALL_LIMITS.maxFutureMs) return "future";
  if (now - fresh > EDGE_CALL_LIMITS.maxAgeMs) return "expired";
  if (link && now - head.ts > EDGE_CALL_LIMITS.maxLinkAgeMs) return "expired";
  return "ok";
}

/** Step 3: writing from outside is on and the edge is not stopped by the kill switch. */
async function laneOn(q: Pick<pg.PoolClient, "query">, settings: Settings): Promise<boolean> {
  if (settings.get<unknown>("edge.c2_enabled", false) !== true) return false;
  const st = (await q.query<{ killed: boolean }>("SELECT killed_at IS NOT NULL AS killed FROM edge_export_status WHERE one")).rows[0];
  return st?.killed !== true;
}

/** Fresh settings inside the transaction of the decision: a switch turned off applies to the next call at once. */
async function freshSettings(app: App, q: pg.PoolClient): Promise<Settings> {
  const s = app.settings.withDatabase(q);
  await s.load(true);
  return s;
}

/** A refusal of the lane in the journal: the code, the call and the connection, never the arguments. */
async function journalRefusal(app: App, caller: Caller | null, code: string, id: string, connectionId: string, kind: Head["kind"]): Promise<void> {
  await audit(app, caller, { event_type: "auth_failure", details: { reason: code, origin: "edge", edge_call: id, connection_id: connectionId, call_kind: kind } });
}

/** An argument the call gives a value: a non-empty list, or any other value but null. */
const given = (v: unknown): boolean => (Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null);

/**
 * Step 8: the tool is C2 by the edge table, not on the never list, and one of its actions is allowed; an argument the
 * table names in argument_actions (members of memory_project_create) needs its actions as well when the call gives it a value.
 */
export function actionAllowed(tool: EdgeC2Tool | null, args: Record<string, unknown>, allowed: ReadonlySet<string>): boolean {
  if (!tool) return false;
  for (const [arg, acts] of Object.entries(tool.argumentActions ?? {}))
    if (given(args[arg]) && !acts.every((a) => allowed.has(a))) return false;
  if (tool.name === "memory_upload") return allowed.has(uploadAction(args.mime));
  return tool.actions.some((a) => allowed.has(a));
}

const actionsSetting = (settings: Settings): Set<string> => {
  const v = settings.get<unknown>("edge.c2_actions", []);
  return new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
};

async function statusRequest(app: App, statusId: string, head: StatusHead, now: number): Promise<CallAnswer> {
  const age = ageVerdict(head, now);
  const refuse = async (answer: CallAnswer, code: string, caller: Caller | null = null): Promise<CallAnswer> => {
    await journalRefusal(app, caller, code, statusId, head.connection_id, "status");
    return answer;
  };
  if (age === "future") return refuse({ v: 1, verdict: "retry", code: "unreachable", retry_after_ms: RETRY_CLOCK_MS }, "clock");
  if (age === "expired") return refuse({ v: 1, verdict: "refused", code: "expired" }, "expired");
  if (await failClosed(app)) return refuse({ v: 1, verdict: "retry", code: "unreachable", retry_after_ms: RETRY_FAIL_CLOSED_MS }, "fail_closed");
  const out = await tx(app.db.control, async (q) => {
    const settings = await freshSettings(app, q);
    if (!(await laneOn(q, settings))) return { refusal: "c2_off" as const };
    const who = await edgeCallCaller(q, app.instanceId, head.connection_id, { id: statusId, actions: new Set() });
    if (!who.ok) return { refusal: who.code };
    return { answer: await statusOf(q, app.instanceId, head.connection_id, head.call_id, head.expire === true), caller: who.caller };
  });
  if ("refusal" in out) return refuse({ v: 1, verdict: "refused", code: out.refusal! }, out.refusal!);
  return out.answer;
}

/** The answer to a repeated id (8.2 rule 3). */
async function repeated(app: App, c: Context, id: string, sha: Buffer, row0: CallRow, waitMs: number): Promise<Response> {
  let row: CallRow | null = row0;
  if (!row.request_sha256.equals(sha)) {
    if (row.request_sha256.equals(SPENT_HASH)) {
      const a = storedAnswer(row);
      if (a) return c.json(a);
    }
    log.warn("edge_call_replay_mismatch", { call_id: id });
    await raiseAlert({ control: app.db.control, audit: app.db.audit }, { instanceId: app.instanceId, level: "high", code: "call_replay_mismatch",
      summary: trInstance(ALERT.callReplayMismatch), details: { call_id: id }, dedupeKey: `call_replay_mismatch:${id}` });
    return c.json({ code: "conflict", message: tr(WORKPLACE_REQUEST.edge_call_replay_mismatch) }, 409);
  }
  const until = Date.now() + waitMs;
  while (row && row.state === "running" && Date.now() < until) {
    await sleep(250);
    row = await readCall(app.db.control, app.instanceId, id);
  }
  const a = row ? storedAnswer(row) : null;
  return a ? c.json(a) : c.json({ state: row?.state ?? "unknown" }, 202);
}

async function callRequest(app: App, c: Context, id: string, head: CallHead, payload: Buffer, now: number, waitMs: number): Promise<Response> {
  // a search by meaning from outside: read only and repeatable, decided and answered before anything is recorded
  // (search-rank.ts); its caller is built here as for a write call, with no action of writing carried
  if (head.tool === SEARCH_RANK_TOOL)
    return c.json(await withLocale("en", () => searchRank(app, id, head, payload, ageVerdict(head, now),
      (q) => edgeCallCaller(q, app.instanceId, head.connection_id, { id, actions: new Set() }))));
  const sha = Buffer.from(head.request_sha256, "hex");
  // 8.2 rule 1: recorded before anything else (every tool but the search above); only the request that inserted the row goes on
  const existing = await claimCall(app.db.control, app.instanceId, id, head.connection_id, sha);
  // the id is taken but its row cannot be read (another instance's id): nothing runs
  if (existing === "unreadable") return c.json({ code: "conflict", message: tr(WORKPLACE_REQUEST.edge_call_replay_mismatch) }, 409);
  if (existing) return repeated(app, c, id, sha, existing, waitMs);
  // From here the row is this runner's and must not stay running: whatever throws before the tool starts spends the id
  // as retry busy (nothing ran); whatever throws after it started leaves the outcome unknown (calls.md 8.2). Agent texts of
  // the path are English whatever the installation language (calls.md 6.2).
  const run = { started: false, personId: null as string | null };
  try { return await withLocale("en", () => decideAndRun(app, c, id, head, payload, now, run)); }
  catch (e) {
    log.error("edge_call_failed", { call_id: id, started: run.started, error: (logText(e, "message") ?? "").slice(0, 300) });
    if (run.started) {
      await markUnknown(app.db.control, app.instanceId, id, run.personId, head.tool).catch(() => undefined);
      return c.json({ state: "unknown" }, 202);
    }
    const answer = { v: 1 as const, verdict: "retry" as const, code: "busy", retry_after_ms: RETRY_BUSY_MS };
    try { await finishCall(app.db.control, app.instanceId, id, { personId: run.personId, tool: head.tool, answer }); }
    catch {
      // the record itself failed: the row is left to the stale rule (unknown at the next start or read), no answer
      await markUnknown(app.db.control, app.instanceId, id, run.personId, head.tool).catch(() => undefined);
      return c.json({ state: "unknown" }, 202);
    }
    return c.json(answer);
  }
}

async function decideAndRun(app: App, c: Context, id: string, head: CallHead, payload: Buffer, now: number, run: { started: boolean; personId: string | null }): Promise<Response> {
  let caller: Caller | null = null, personId: string | null = null;
  const finish = async (f: Finish, journal?: string): Promise<Response> => {
    try { await finishCall(app.db.control, app.instanceId, id, { personId, tool: head.tool, ...f }); }
    catch (e) { log.error("edge_call_record_failed", { call_id: id, error: (logText(e, "message") ?? "").slice(0, 200) }); throw e; }
    if (journal) await journalRefusal(app, caller, journal, id, head.connection_id, "call");
    return c.json(f.answer);
  };

  // 2. the age of the call
  const age = ageVerdict(head, now);
  if (age === "future") return finish({ answer: { v: 1, verdict: "retry", code: "unreachable", retry_after_ms: RETRY_CLOCK_MS } }, "clock");
  if (age === "expired") return finish({ answer: refused("expired") }, "expired");
  // the gateway refuses every caller inside while it is fail closed (health.ts): a call from outside is not decided either
  if (await failClosed(app)) return finish({ answer: { v: 1, verdict: "retry", code: "unreachable", retry_after_ms: RETRY_FAIL_CLOSED_MS } }, "fail_closed");

  // 3–9 in one transaction: the switch, the connection, the person, consent, the action, the limits
  const tool = edgeC2Tool(head.tool);
  type Decided = { refusal: Refusal; pausedNow?: boolean } | { caller: Caller & { edgeCall: EdgeCallMark }; tool: EdgeC2Tool; planned: Deltas };
  const decided: Decided = await tx(app.db.control, async (q) => {
    const settings = await freshSettings(app, q);
    if (!(await laneOn(q, settings))) return { refusal: "c2_off" };
    const actions = actionsSetting(settings);
    const who = await edgeCallCaller(q, app.instanceId, head.connection_id, { id, actions });
    if (!who.ok) { if (who.code !== "connection_invalid") run.personId = personId = who.personId; return { refusal: who.code }; }
    caller = who.caller; run.personId = personId = who.caller.person!.id;
    if (who.consentVersion < 2) return { refusal: "consent_required" };
    if (!tool || !actionAllowed(tool, head.arguments, actions)) return { refusal: "action_off" };
    const planned = await plannedDeltas(q, personId, head.tool, head.arguments);
    const limit = await quotaAndPause(q, app.instanceId, personId, settings, planned, payload.length);
    if (limit === "paused_now") return { refusal: "account_paused", pausedNow: true };
    if (limit) return { refusal: limit };
    return { caller: who.caller, tool, planned };
  });
  if ("refusal" in decided) {
    // 13.3: the call that would cross a threshold is not run; the pause it set is told to the person and to the administrators
    if (decided.pausedNow && personId) await pausedNow(app, personId, head.connection_id, id);
    return finish({ answer: refused(decided.refusal) }, decided.refusal);
  }
  const units = 1, bytes = payload.length;

  // 10. the body as the edge table says for the tool (a second check of what the executor read), then the arguments
  // against the edge input schema: a tool refusal, the call reached the tool
  // a meeting's check of its participants (check_only) is the one call of a body tool that comes without a body
  const rule = decided.tool.body;
  const bodyless = !!rule && !head.body && head.tool === "memory_meeting_upload" && head.arguments.check_only === true;
  if ((!!rule !== !!head.body && !bodyless) || (rule && head.body && head.body.field !== rule.field))
    return finish({ answer: { v: 1, verdict: "done", result: { ok: false, error: { code: "invalid_argument", message: tr(WORKPLACE_REQUEST.edge_call_body_mismatch) } } }, units, bytes });
  const args = structuredClone(head.arguments);
  const valid = validateEdgeCallInput(decided.tool, args);
  if (!valid.ok) {
    // the tool never ran: a plan's reservation goes back (13.2 counts what is applied)
    if (head.tool === "memory_apply") await releaseCounters(app.db.control, personId!, decided.planned).catch((e) =>
      log.error("edge_call_counters_failed", { call_id: id, error: (logText(e, "message") ?? "").slice(0, 200) }));
    return finish({ answer: { v: 1, verdict: "done", result: { ok: false, error: { code: "invalid_argument", message: valid.message.slice(0, 4000) } } }, units, bytes });
  }

  // 11. the tool, through the dispatcher of /mcp; 12. the outbound filter, the stored result, the counters
  let outcome;
  const applyStart = head.tool === "memory_apply" ? (await app.db.control.query<{ t: Date }>("SELECT clock_timestamp() AS t")).rows[0]!.t : null;
  run.started = true;
  try { outcome = await runEdgeCallTool(app, decided.caller, head.tool, args, decided.tool.body ? payload : null); }
  catch (e) {
    // the tool started and failed in an unexpected way: its outcome is not known, it is never run again, no answer
    log.error("edge_call_tool_failed", { call_id: id, tool: head.tool, error: (logText(e, "message") ?? "").slice(0, 300) });
    await markUnknown(app.db.control, app.instanceId, id, personId, head.tool);
    return c.json({ state: "unknown" }, 202);
  }
  const result = await filterOutcome(app, decided.tool, outcome, id);
  await recordCounters(app.db.control, app.instanceId, personId!, app.settings, counterDeltas(head.tool, result, decided.planned)).catch((e) =>
    log.error("edge_call_counters_failed", { call_id: id, error: (logText(e, "message") ?? "").slice(0, 200) }));
  if (applyStart && !result.ok) {
    await appliedSince(app.db.control, args, applyStart)
      .then((n) => releaseCounters(app.db.control, personId!, unusedReservation(decided.planned, n)))
      .catch((e) => log.error("edge_call_counters_failed", { call_id: id, error: (logText(e, "message") ?? "").slice(0, 200) }));
  }
  return finish({ answer: { v: 1, verdict: "done", result }, units, bytes });
}
