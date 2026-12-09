// PUT /api/v1/uploads/<ticket> (contracts/edge/calls.md 9.6): the body of a call whose tool answered with an upload link.
// No token: the ticket is the right, bound to the connection that asked for it. Before a byte of the body is read, in order:
//   1. the address limiter (an address with too many unknown tickets gets 429 without any database trip);
//   2. the ticket's link in the memory of this process (the answer key lives only here): unknown, used up, expired, or
//      issued to a call that came through another sign-in link than the one of this path — the uniform "not found",
//      counted against the address, no database trip (hygiene already refused a missing, frozen or revoked sign-in link);
//   3. at most 10 PUTs that reach the database and 3 bodies read per link — then the link is given up (404); over the
//      ticket's limit by the announced length — 413, the ticket kept; one PUT in progress per person (busy, the text of
//      upload_busy: upload one after another; the link still works and the PUT spends no try);
//   4. the gate of a tool call (gate.ts uploadGate): writing on and the keys usable, the copy on and fresh, the connection
//      active and its person active with outside access, fresh directory data and an enabled program, the resource of the
//      host, the connection still of the sign-in link of the path, consent version 2, an action of the tool still allowed, the second-factor grace — a connection or person that
//      fails is the same 404, the rest their codes;
//   5. the lane healthy, a waiter free, c2_mib with the announced length (asked, not spent), room for the sealed body;
//   6. the claim (one UPDATE: a second PUT of the same ticket loses — 404), under the lock of the person: at 2 bodies in
//      flight of the person (store.ts claim) — busy with the text of upload_busy, the ticket unclaimed and no try spent.
// The body is read as a stream and sealed chunk by chunk (lane.ts writeBody): one plaintext chunk in memory at a time,
// zeroed, each sealed record written before the next read. A PUT that breaks off wipes the records already written and
// frees the ticket. When the trailer is written the PUT spends c2_mib (enforced), the row becomes queued and the PUT waits
// like a tool call. Its answer is JSON:
//   200 {"status": "done", "result": …} — the tool's structured answer (a meeting: the id and path of the caller's own meeting);
//   202 {"status": "accepted", "call_id": "…"} — taken inside and still running;
//   4xx/5xx {"status": "refused", "code": "…", "message": "…"} — nothing was written (for call_answer_lost: it may have been),
//   so `curl --fail-with-body` fails on a refusal.
// Cookies are stripped by the route table (cookies: strip_all); event call_upload {connection_id, bytes, outcome}.
import { build404, callsSettings, type AuthOutcome, type EdgeClient, type RequestLink } from "@memory/edge-core";
import { authThrottled, quotaRefusal } from "../quota.ts";
import { EDGE_ERROR_TEXTS, type EdgeC2ToolSpec } from "../tools.gen.ts";
import { MAX_BODY_CALLS_PER_PERSON, MAX_UPLOAD_ATTEMPTS, sealedSizeOf, TICKET_RE, ticketHash, type EdgeCallsLane } from "./lane.ts";

export const UPLOADS_PREFIX = "/api/v1/uploads/";
/** PUTs of one link that reach the database (the gate query) and are not refused busy; after them the link is given up. */
export const MAX_UPLOAD_TRIES = 10;

/** What the gate says of a PUT: go on; the connection or person is gone (the same 404); or a refusal with its code. */
export type UploadGateVerdict = { ok: true } | { ok: false; gone: true } | { ok: false; gone?: false; code: string; retryAfter?: number };
/** at: the host of the request and the sign-in link of its path. */
export type UploadGate = (connectionId: string, spec: EdgeC2ToolSpec, at: { host: string; linkId: string }) => Promise<UploadGateVerdict>;

/** HTTP status of a refusal code: the lane's temporary states 503, limits 429, a lost answer 502, the rest 403. */
const HTTP: Readonly<Record<string, number>> = {
  busy: 503, unreachable: 503, edge_off: 503, edge_stale: 503, quota_exceeded: 429, rate_limited: 429, call_answer_lost: 502,
};

const json = (body: Record<string, unknown>, status = 200, retryAfter?: number): Response =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}) } });
const tooLarge = (): Response =>
  new Response("Payload Too Large\n", { status: 413, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
/** A refusal: a lane code by its text, or a tool refusal (status 422) with its own message. */
const refusedJson = (code: string, message: string, status = HTTP[code] ?? 403, retryAfter?: number): Response =>
  json({ status: "refused", code, message }, status, retryAfter);
const laneJson = (code: string, retryAfter?: number): Response => refusedJson(code, EDGE_ERROR_TEXTS[code]!.text, undefined, retryAfter);

/** The request body as a stream of pieces; a body that is not a stream is one piece. */
async function* pieces(req: Request): AsyncGenerator<Uint8Array> {
  if (!req.body) return;
  const reader = req.body.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      if (value) yield value;
    }
  } finally {
    reader.releaseLock();
  }
}

export async function serveUpload(lane: EdgeCallsLane, req: Request, client: EdgeClient, via: RequestLink): Promise<Response> {
  const d = lane.deps;
  const admit = d.limiter?.authAdmit(client, null) ?? null;
  if (admit && !admit.ok) return authThrottled(admit.retryAfter, admit.why);
  let outcome: AuthOutcome = "other";
  try {
    // the path is <link prefix>/api/v1/uploads/<ticket> (hygiene matched the inner path under the link of the request)
    const path = new URL(req.url).pathname;
    const at = `${via.prefix}${UPLOADS_PREFIX}`;
    const ticket = path.startsWith(at) ? path.slice(at.length) : "";
    const hash = TICKET_RE.test(ticket) ? ticketHash(ticket) : null;
    const found = hash ? lane.linkOf(hash) : null;
    // a ticket shown under another sign-in link than the call's is as unknown: nothing tells it apart
    const link = found && found.signinLinkId === via.link.id ? found : null;
    if (!hash || !link) {
      outcome = "failed";
      return build404("edge-mcp");
    }
    outcome = "passed";
    const id = link.id;
    if (link.tries >= MAX_UPLOAD_TRIES || link.attempts >= MAX_UPLOAD_ATTEMPTS) {
      // a link tried too often: given up, its ticket expired and its row withdrawn (the sweep does it if this fails)
      lane.forgetLink(id);
      await lane.store.retire(hash).catch(() => undefined);
      await lane.store.abandon(id).catch(() => undefined);
      return build404("edge-mcp");
    }
    return await putBody(lane, req, client, via, link, hash);
  } finally {
    if (admit?.ok) admit.settle(outcome);
  }
}

async function putBody(lane: EdgeCallsLane, req: Request, client: EdgeClient, via: RequestLink, link: NonNullable<ReturnType<EdgeCallsLane["linkOf"]>>, hash: Buffer): Promise<Response> {
  const d = lane.deps;
  const id = link.id;
  let bytes = 0;
  const event = (outcome: string): void => d.events.emit("info", "call_upload", { connection_id: link.connectionId, bytes, outcome });
  const busy = (reason: string): Response => {
    d.events.emit("info", "calls_busy", { reason });
    event("busy");
    // the person's own uploads fill the place: the words say to upload one after another; the code stays busy
    return reason === "person" ? refusedJson("busy", EDGE_ERROR_TEXTS.upload_busy!.text, undefined, 1) : laneJson("busy", 1);
  };
  const declared = req.headers.get("content-length");
  const declaredBytes = declared !== null && /^\d{1,15}$/.test(declared) ? Number(declared) : null;
  if (declaredBytes !== null && declaredBytes > link.maxBytes) {
    event("too_large");
    return tooLarge();
  }
  if (!lane.startUpload(id, link.personId)) return busy("person");
  // from here the PUT reaches the database: it spends one of the link's tries (given back when it is refused busy)
  link.tries++;
  let claimed = false, queued = false;
  let max = link.maxBytes;
  try {
    const settings = d.meta.current().settings;
    if (!callsSettings(settings).c2Enabled || !lane.keys.pick(d.now(), true).ok) {
      event("refused");
      return laneJson("c2_off");
    }
    let g;
    try {
      g = d.uploadGate ? await d.uploadGate(link.connectionId, link.spec, { host: client.host, linkId: via.link.id }) : { ok: false as const, code: "c2_off" };
    } catch {
      g = { ok: false as const, code: "unreachable", retryAfter: 30 };
    }
    if (!g.ok) {
      event("refused");
      if (g.gone) return build404("edge-mcp");
      return laneJson(g.code, g.retryAfter);
    }
    if (!lane.health.admit(d.now())) {
      event("refused");
      return laneJson("unreachable", 30);
    }
    if (lane.waitersFull) return busy("waiting");
    try {
      const fit = await d.quota.bytes(link.personId, "c2_mib", Math.max(1, declaredBytes ?? 1), settings, false);
      if (!fit.ok) {
        event("quota");
        const r = quotaRefusal(fit);
        return refusedJson(r.code, r.message, 429, r.retry_after);
      }
      if (!(await lane.reserveBytes(id, sealedSizeOf(declaredBytes ?? link.maxBytes)))) return busy("bodies");
      const claim = await lane.store.claim(hash, MAX_BODY_CALLS_PER_PERSON);
      if (claim === "busy") {
        link.tries--;
        return busy("person");
      }
      claimed = claim !== null;
      if (claim) max = Math.min(max, claim.maxBytes);
    } catch {
      event("refused");
      return laneJson("unreachable", 30);
    }
    if (!claimed) return build404("edge-mcp");
    link.attempts++;
    if (declaredBytes !== null && declaredBytes > max) {
      event("too_large");
      return tooLarge();
    }
    const w = await lane.writeBody(id, link.keys, pieces(req), max);
    bytes = w.bytes;
    if (w.kind === "too_large") {
      event("too_large");
      return tooLarge();
    }
    if (w.kind !== "ok") {
      event("broken");
      return laneJson("unreachable", 30);
    }
    let q;
    try {
      q = await d.quota.bytes(link.personId, "c2_mib", w.bytes, d.meta.current().settings);
    } catch {
      await lane.store.dropRecords(id).catch(() => undefined);
      return laneJson("unreachable", 30);
    }
    if (!q.ok) {
      await lane.store.dropRecords(id).catch(() => undefined);
      event("quota");
      const r = quotaRefusal(q);
      return refusedJson(r.code, r.message, 429, r.retry_after);
    }
    const waiter = lane.reserveWaiter(id);
    if (!waiter) {
      await lane.store.dropRecords(id).catch(() => undefined);
      return busy("waiting");
    }
    let ok = false;
    try {
      ok = await lane.store.bodyDone(id, w.head, w.records, w.sealedBytes);
    } catch {
      // the update may have been committed: the row may be queued — the answer is "lost" with the id, below
      waiter.done();
      const st = await lane.store.state(id).catch(() => "unknown");
      if (st === "awaiting_body" || st === null) {
        await lane.store.dropRecords(id).catch(() => undefined);
        return laneJson("unreachable", 30);
      }
      queued = true;
      lane.forgetLink(id);
      return refusedJson("call_answer_lost", EDGE_ERROR_TEXTS.call_answer_lost!.text.replace("{id}", id));
    }
    if (!ok) {
      waiter.done();
      await lane.store.dropRecords(id).catch(() => undefined);
      return build404("edge-mcp");
    }
    queued = true;
    const pending = link.pending;
    lane.dropLink(id);
    lane.releaseBytes(id);
    event("queued");
    const out = await lane.carry(id, pending, waiter, link.connectionId);
    if (out.kind === "withdrawn") return laneJson("unreachable", 30);
    if (out.kind === "accepted") return json({ status: "accepted", call_id: id }, 202);
    const lost = (): Response => refusedJson("call_answer_lost", EDGE_ERROR_TEXTS.call_answer_lost!.text.replace("{id}", id));
    if (out.kind === "lost") return lost();
    const j = lane.judge(link.connectionId, link.spec, id, out.answer);
    if (j.kind === "lost") return lost();
    if (j.kind === "refused") {
      const code = j.body.code;
      return refusedJson(code, j.body.message, Object.hasOwn(EDGE_ERROR_TEXTS, code) ? undefined : 422, j.body.retry_after);
    }
    return json({ status: "done", result: j.structured });
  } finally {
    lane.endUpload(id, link.personId);
    lane.releaseBytes(id);
    if (claimed && !queued) await lane.store.release(hash).catch(() => undefined);
  }
}
