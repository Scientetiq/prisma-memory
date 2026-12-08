// Originals at the edge. The link in memory_read has the format of @memory/wire/common/link.ts (the same as the
// gateway): base64url(JSON {rid, gen, exp, cid}) + "." + HMAC-SHA256 with k_link; lifetime original_link_ttl_sec of edge_meta
// (clamped to 60–900 and the anchor bounds); for a connection without a second factor in grace, not past its end (mfa-grace.ts).
// The grace is checked when serving too: the gate before the header and before each block takes the factor level of the
// connection (edge_connections.mfa_level, in the same query) and checks the mode and grace end by the current edge settings
// (mfaLoginRequired). A link given under off or a longer grace, after which required was set or the grace was shortened:
// a connection without the factor gets 404 (original_refused: mfa_login_required); a running download stops at the next block.
// GET <link prefix>/api/v1/originals/<payload>.<sig> (the payload carries lid, the sign-in link of the connection; under
// another link's prefix: the uniform "not found"):
//   signature → term → a call slot of the connection (concurrency limits, as for /mcp) → edge_original_gate(rid, gen, cid)
//   (record published in this generation, original present, connection active, person sees the space, copy on and
//   fresh) with the header → limits of the connection's person (GET only, quota.ts: a slot among the person's 4 concurrent
//   operations over all connections, daily quota originals and originals_mib; in enforce over the limit: 429 with reset time)
//   → serving in blocks of 256 KiB, and the gate before EACH block, in one query with it: a revocation
//   or a stale copy in the middle of a download stops it. A wrong schema version of the build: edge_off, as for /mcp calls.
//   The slots (connection and person) are held only by a running download: the client left (request signal), no block asked
//   for longer than ORIGINAL_IDLE_MS, or serving slower than ORIGINAL_MIN_RATE (limit ORIGINAL_IDLE_MS + size / rate):
//   serving stops and the slots are freed (original_refused: client_gone, stalled). Otherwise a client gone before the headers
//   or a slow reader would hold the person's slots until the process restarts.
// A refusal is 404, the same as the build's own 404 (same body and marker); a stale or disabled copy: 503 and Retry-After:
// 60; no slots: 503 and Retry-After: 1. Log: original_served and original_refused (why), without the path or link signature.
import { build404, clampTheta, metaInt, type EdgeClient, type RequestLink } from "@memory/edge-core";
import { signLink, verifyLink } from "@memory/wire/common";
import type { Caller, EdgeMcpContext } from "./context.ts";
import { graceLinkCapSec, mfaLoginRequired } from "./mfa-grace.ts";
import { originalLimits } from "./quota.ts";
import { isUuid } from "./util.ts";

/** Size of a served block. */
export const ORIGINAL_BLOCK = 256 * 1024;
/** How long serving waits for the next block request, ms: longer means the client is gone, the slots are freed. */
export const ORIGINAL_IDLE_MS = 60_000;
/** Lowest serving rate, bytes/s: a whole download takes at most ORIGINAL_IDLE_MS + size / this rate. */
export const ORIGINAL_MIN_RATE = 32 * 1024;
export const ORIGINALS_PREFIX = "/api/v1/originals/";

/** lid: the sign-in link the connection came through; the original is served only under that link's prefix. */
export interface LinkPayload { rid: string; gen: number; exp: number; cid: string; lid: string }

/**
 * Signed link to the original of record rid, generation gen, for connection cid (mfaLevel: the connection's factor level),
 * under the base address of the caller's sign-in link (origin + /k/<code> or /t/<code>).
 */
export function originalUrl(ctx: EdgeMcpContext, c: Pick<Caller, "base" | "linkId">, rid: string, gen: number | string, cid: string, mfaLevel?: string): string {
  const ttl = metaInt(ctx.meta.current(), "original_link_ttl_sec", 600);
  const cap = graceLinkCapSec(ctx, mfaLevel);
  const payload = { rid, gen: Number(gen), exp: Math.min(Math.floor(ctx.now() / 1000) + ttl, cap ?? Number.MAX_SAFE_INTEGER), cid, lid: c.linkId };
  return `${c.base}${ORIGINALS_PREFIX}${signLink(ctx.kLink, payload)}`;
}

/** The link payload if the signature and term are valid and the fields match the format; otherwise null. */
export function readLink(ctx: Pick<EdgeMcpContext, "kLink" | "now">, signed: string): LinkPayload | null {
  const p = verifyLink<Partial<LinkPayload>>(ctx.kLink, signed, ctx.now());
  if (!p || !isUuid(p.rid) || !isUuid(p.cid) || !isUuid(p.lid) || typeof p.gen !== "number" || !Number.isSafeInteger(p.gen) || p.gen < 1) return null;
  return p as LinkPayload;
}

type GateRow = { ok: boolean; why: string; age_ms: string | number | null; theta_sec: number; mfa_level: string | null };
type HeadRow = GateRow & { mime: string | null; bytes: string | null };
type BlockRow = GateRow & { part: Uint8Array | null };

/** Gate refusal: why. */
type Gated<T> = ({ ok: true } & T) | { ok: false; why: string };

/**
 * Gate decision from the edge_original_gate row: the build schema version (as for /mcp calls, a wrong one: edge_off on all),
 * the narrow anchor bounds of θ (the database knows only 60–600) and the no-second-factor grace of a connection (the same rule
 * as for a tool call; no level means no factor) are all here.
 */
function decide(ctx: EdgeMcpContext, row: GateRow | undefined): { ok: true } | { ok: false; why: string } {
  if (!row) return { ok: false, why: "not_found" };
  if (!row.ok) return { ok: false, why: row.why };
  if (mfaLoginRequired(ctx, { mfaLevel: row.mfa_level ?? undefined })) return { ok: false, why: "mfa_login_required" };
  const theta = clampTheta(row.theta_sec, ctx.view.bounds);
  const age = row.age_ms === null ? null : Number(row.age_ms);
  if (age === null || age > theta * 1000) return { ok: false, why: "edge_stale" };
  return { ok: true };
}

/**
 * The gate and what it lets through, in one query. One statement sees one database snapshot (READ COMMITTED): the rows
 * of the original come from the snapshot the query started on; edge_original_gate (VOLATILE) looks no earlier. A revocation
 * applied before the gate is seen and closed by the gate; one after the gate hits the next block. The record is also checked by
 * its own generation: withdrawn, its original waiting for purge (edge_purge, up to 10 min), it gives no block. The factor
 * level of the connection comes in the same query (a column open to edge_mcp in e01): grace is checked by it before each block.
 */
const GATED_FROM = `FROM edge_original_gate($1::uuid, $2::bigint, $3::uuid) g
  LEFT JOIN edge_connections c ON c.connection_id = $3::uuid
  LEFT JOIN LATERAL (SELECT o.mime, o.bytes, o.data FROM edge_originals o JOIN edge_records r ON r.id = o.record_id AND r.generation = o.generation
                      WHERE g.ok AND o.record_id = $1::uuid AND o.generation = $2::bigint) o ON true`;

async function gatedQuery<R extends GateRow>(ctx: EdgeMcpContext, sql: string, params: unknown[]): Promise<Gated<{ row: R }>> {
  // the build schema version is not the one the bridge expects: the edge is off, no headers, no next block
  if (!ctx.meta.current().schemaOk) return { ok: false, why: "edge_off" };
  let row: R | undefined;
  try {
    row = (await ctx.db.query<R>(sql, params)).rows[0];
  } catch {
    return { ok: false, why: "db_unavailable" };
  }
  const d = decide(ctx, row);
  return d.ok ? { ok: true, row: row! } : d;
}

/** The gate and the original's header (type, size). */
async function gatedHead(ctx: EdgeMcpContext, p: LinkPayload): Promise<Gated<{ mime: string; bytes: number }>> {
  const g = await gatedQuery<HeadRow>(ctx, `SELECT g.ok, g.why, g.age_ms, g.theta_sec, c.mfa_level, o.mime, o.bytes ${GATED_FROM}`, [p.rid, p.gen, p.cid]);
  if (!g.ok) return g;
  if (g.row.mime === null || g.row.bytes === null) return { ok: false, why: "not_found" };
  return { ok: true, mime: g.row.mime, bytes: Number(g.row.bytes) };
}

/** The gate and the block from byte off (zero-based). An empty block: the original of this generation is gone. */
async function gatedBlock(ctx: EdgeMcpContext, p: LinkPayload, off: number): Promise<Gated<{ part: Uint8Array }>> {
  const g = await gatedQuery<BlockRow>(ctx, `SELECT g.ok, g.why, g.age_ms, g.theta_sec, c.mfa_level, substring(o.data FROM $4::int FOR $5::int) AS part ${GATED_FROM}`,
    [p.rid, p.gen, p.cid, off + 1, ORIGINAL_BLOCK]);
  if (!g.ok) return g;
  if (!g.row.part || !g.row.part.byteLength) return { ok: false, why: "not_found" };
  return { ok: true, part: g.row.part };
}

const stale503 = (): Response => new Response("Service Unavailable\n", {
  status: 503, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "Retry-After": "60" },
});
const busy503 = (): Response => new Response("Service Unavailable\n", {
  status: 503, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "Retry-After": "1" },
});

/**
 * GET and HEAD of an original by link (the path has passed hygiene and the route table). A download takes a call slot of the
 * connection (ConcurrencyLimits, edge.max_concurrent_per_connection and the process-wide limit) for the whole serving: one
 * link is no way to occupy the edge-pg pool (each block is a query). No slots: 503 and Retry-After: 1, concurrency_refused.
 */
export async function serveOriginal(ctx: EdgeMcpContext, req: Request, client: EdgeClient, via: RequestLink, inner: string): Promise<Response> {
  const started = ctx.now();
  const signed = inner.slice(ORIGINALS_PREFIX.length);
  const p = readLink(ctx, signed);
  // a link of one sign-in link under another's prefix: the uniform "not found" (signed, so lid cannot be forged)
  if (p && p.lid !== via.link.id) return ctx.refusals.notFound("token_link");
  const refuse = (why: string, rid: string | null, cid: string | null): Response => {
    ctx.events.emit("warn", "original_refused", { record_id: rid, connection_id: cid, why });
    if (why === "rate_limited") return busy503();
    return why === "edge_stale" || why === "edge_off" || why === "db_unavailable" ? stale503() : build404("edge-mcp");
  };
  if (!p) return refuse("link", null, null);
  const slot = ctx.limits.acquire(p.cid, metaInt(ctx.meta.current(), "max_concurrent_per_connection", 4));
  if (!slot.ok) {
    ctx.events.emit("warn", "concurrency_refused", { connection_id: p.cid, limit: slot.limit });
    return refuse("rate_limited", p.rid, p.cid);
  }
  // the person's slot is taken after the gate; it is freed together with the connection's slot
  let releasePerson: () => void = () => undefined;
  const release = (): void => {
    releasePerson();
    slot.release();
  };
  let streaming = false;
  // the client left while the gate and the limits ran: no serving (the signal exists if hygiene passed it into the request)
  const gone = (): boolean => req.signal?.aborted === true;
  try {
    const head = await gatedHead(ctx, p);
    if (!head.ok) return refuse(head.why, p.rid, p.cid);
    if (gone()) return refuse("client_gone", p.rid, p.cid);
    const maxBytes = metaInt(ctx.meta.current(), "originals_max_mib", 20) * 1024 * 1024;
    if (head.bytes > maxBytes) return refuse("too_large", p.rid, p.cid);
    const headers = {
      "content-type": head.mime, "content-length": String(head.bytes), "cache-control": "private, no-store",
      "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; sandbox", "content-disposition": "attachment",
      // the address carries the sign-in link (contracts/edge/links.md 10): no Referer from whatever opens the file
      "referrer-policy": "no-referrer",
    };
    if (req.method === "HEAD") return new Response(null, { status: 200, headers });
    // the person's limits: a refusal is a ready response (404, 429 or 503), the original_refused event is already written
    const lim = await originalLimits(ctx, p.rid, p.cid, head.bytes);
    if (!lim.ok) return lim.res;
    releasePerson = lim.release;
    if (gone()) return refuse("client_gone", p.rid, p.cid);

    let off = 0;
    let over = false;
    let ctl: ReadableStreamDefaultController<Uint8Array> | null = null;
    let idle: ReturnType<typeof setTimeout> | null = null;
    let deadline: ReturnType<typeof setTimeout> | null = null;
    // end of serving by any path: timers cleared, slots returned (release may be called any number of times)
    const finish = (): void => {
      over = true;
      if (idle) clearTimeout(idle);
      if (deadline) clearTimeout(deadline);
      req.signal?.removeEventListener("abort", onAbort);
      release();
    };
    // serving cut by the watchdog or by the client leaving
    const stop = (why: string): void => {
      if (over) return;
      ctx.events.emit("warn", "original_refused", { record_id: p.rid, connection_id: p.cid, why });
      finish();
      try {
        ctl?.error(new Error(`original_${why}`));
      } catch {
        // the stream is already closed
      }
    };
    const onAbort = (): void => stop("client_gone");
    const arm = (): void => {
      if (idle) clearTimeout(idle);
      idle = setTimeout(() => stop("stalled"), ORIGINAL_IDLE_MS);
      idle.unref?.();
    };
    const body = new ReadableStream<Uint8Array>({
      start: (controller) => {
        ctl = controller;
        arm();
        deadline = setTimeout(() => stop("stalled"), ORIGINAL_IDLE_MS + Math.ceil(head.bytes / ORIGINAL_MIN_RATE) * 1000);
        deadline.unref?.();
      },
      pull: async (controller) => {
        if (over) return;
        // a block was asked for: the client is here; while the block query runs, the idle watchdog does not count
        if (idle) clearTimeout(idle);
        if (off >= head.bytes) {
          ctx.events.emit("info", "original_served", { record_id: p.rid, connection_id: p.cid, bytes: head.bytes, ms: ctx.now() - started });
          finish();
          controller.close();
          return;
        }
        // the gate before each block, in the same query as the block: a revocation or a stale copy stops serving
        const b = await gatedBlock(ctx, p, off);
        if (over) return;                                     // the watchdog or the client stopped serving during the query
        if (!b.ok) {
          ctx.events.emit("warn", "original_refused", { record_id: p.rid, connection_id: p.cid, why: b.why });
          finish();
          controller.error(new Error("original_gate"));
          return;
        }
        off += b.part.byteLength;
        controller.enqueue(new Uint8Array(b.part));
        arm();
      },
      // the client left in the middle of the download: the slot is freed
      cancel: () => { finish(); },
    });
    req.signal?.addEventListener("abort", onAbort, { once: true });
    streaming = true;
    return new Response(body, { status: 200, headers });
  } finally {
    if (!streaming) release();
  }
}

export type { EdgeClient };
