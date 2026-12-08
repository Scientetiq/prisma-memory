// Calls from outside (calls.md section 18, bridge-api.yaml x-call inbox): four bridge calls under role edge_calls in a lane
// of its own — its own pool and its own LISTEN connection, so that megabytes of sealed bodies never wait in, or fill, the pool
// of the sign-in checks, revocation or publication.
//   - POST /v1/inbox/pull {max ≤ 8, wait_sec ≤ 25}: calls.calls_take(max) — a call is taken by exactly one poll (SKIP LOCKED), the
//     take is a transaction that rolls back when the polling client has left (poolTake); empty and wait_sec > 0 — wait for
//     NOTIFY call_queued up to wait_sec and take again (a recheck step of 2 s with a live LISTEN, 1 s without);
//   - POST /v1/inbox/chunks {id, from, max ≤ 16}: calls.call_chunks(id, from, max) — the sealed records of a taken call;
//     no rows — 404 (the call is not taken, or there is nothing from there);
//   - POST /v1/inbox/ack {ids ≤ 64}: calls.calls_ack(ids) — taken → running, the envelope and the body wiped on the edge;
//   - POST /v1/inbox/answer {id, blob}: calls.call_answer(id, blob) — over 262 144 bytes — 413; false — 404.
// The bridge opens, changes and parses nothing: base64 ⇄ bytes as is. It has no HPKE code and no calls-edge or calls-inner module
// of @memory/wire (tools/edge/allowed-deps.json); only the constants of @memory/wire/common.
// Who calls — by the CN from the anchors (inbox — memory-callexec); bodies — the strict contract schema and CALLS_BODY_LIMITS.
// Dark launch: no password of role edge_calls in the keys folder — no lane, the four calls answer 503 calls_lane_off, the rest
// of the bridge works as before (a relay_calls_lane_off line at start).
// Limits on data from the edge: statement and query timeouts, the SCRAM limit and the protocol guard (edge-wire.ts) on the pool and
// on the LISTEN connection. bytea comes as hex text, twice its size: an envelope row of 524 288 bytes is a server message of about
// 1 MiB, so this lane's client has a message limit of its own (CALLS_WIRE_LIMITS); every other guard limit is the common one.
// No more rows than asked, an envelope over 524 288 bytes, a body header that is not 35 bytes, a record over 262 160 bytes, records
// out of order — 502 edge_reply_invalid; the reply schema (InboxPullResult, InboxChunksResult …) checks the rest.
import pg from "pg";
import { CALL_BODY_HEAD_BYTES, CALL_KINDS, CALLS_ACK_MAX, CALLS_CHUNKS_MAX, CALLS_PULL_MAX, MAX_CALL_ANSWER_BYTES, MAX_CALL_ENVELOPE_BYTES,
         MAX_CALL_RECORD_BYTES } from "@memory/wire/common";
import type { BridgeConfig } from "../config.ts";
import { EDGE_WIRE_LIMITS, EdgePgClient, type WireLimits } from "../edge-wire.ts";
import { EdgeReplyInvalid, RelayError } from "../errors.ts";
import { CredentialMissing } from "../mtls.ts";
import type { Handler, RelayLog } from "../routes/types.ts";
import { lanePgConfig, listenLane, poolTake, type LoginLane } from "./login-checks.ts";

export const CALLS_ROLE = "edge_calls";
/** The calls lane: up to 4 connections (the executor runs at most 4 calls at once), short calls. */
export const CALLS_POOL = { max: 4, statementTimeoutMs: 10_000 } as const;
/** NOTIFY channel of a call that became queued (e03-calls.sql). */
export const CALLS_CHANNEL = "call_queued";

/**
 * The guard limits of this lane: one server message up to twice the largest envelope (hex text of bytea) plus room for the other
 * columns; the reply limit stays the common 16 MiB — 8 envelopes (8.4 MB as hex) and 16 records (8.4 MB as hex) fit under it.
 */
export const CALLS_WIRE_LIMITS: Readonly<WireLimits> = { ...EDGE_WIRE_LIMITS, msgMax: 2 * MAX_CALL_ENVELOPE_BYTES + 64 * 1024 };
/** The edge-pg client of the calls lane: EdgePgClient with CALLS_WIRE_LIMITS. */
export class CallsPgClient extends EdgePgClient {
  static override wireLimits: Readonly<WireLimits> = CALLS_WIRE_LIMITS;
}

/**
 * Body limits of the four calls (bridge BODY_LIMITS): pull and chunks — a few fields; ack — up to 64 ids; answer — a blob of up to
 * 349 528 base64 characters (262 144 bytes) and an id. A blob that the schema lets through but that decodes to more than 262 144 bytes
 * is 413 from the handler.
 */
export const CALLS_BODY_LIMITS: Readonly<Record<string, number>> = {
  inboxPull: 1024,
  inboxChunks: 1024,
  inboxAck: 8 * 1024,
  inboxAnswer: 352 * 1024,
};

/** The largest call kind number — from the registry (CALL_KINDS), as the reply schema InboxPullResult holds it. */
export const CALL_KIND_MAX = Math.max(...CALL_KINDS.map((k) => k.id));

/** Taking calls (calls.calls_take): taken, taken_at, takes + 1 — in a transaction that rolls back when the client has left. */
export const CALLS_TAKE_SQL = "SELECT id::text AS id, kind, blob, body_head, body_records, body_bytes FROM calls.calls_take($1::int)";
export const CALL_CHUNKS_SQL = "SELECT seq, data FROM calls.call_chunks($1::uuid, $2::int, $3::int)";
export const CALLS_ACK_SQL = "SELECT calls.calls_ack($1::uuid[]) AS n";
export const CALL_ANSWER_SQL = "SELECT calls.call_answer($1::uuid, $2::bytea) AS ok";

/** The edge_calls lane: the same shape as the sign-in lane (queries, the transactional take, the wait for NOTIFY call_queued). */
export type CallsLane = LoginLane;

// The process lane: set by relay.ts at start (useCallsLane); none — the four calls answer 503.
let lane: CallsLane | null = null;
export function useCallsLane(l: CallsLane | null): void {
  lane = l;
}
const need = (): CallsLane => {
  if (!lane) throw new RelayError(503, "calls_lane_off", "the bridge has no role edge_calls");
  return lane;
};

/** Connection parameters of role edge_calls — as for the other lanes: a socket without a password, over the network — password and TLS. */
export function callsPgConfig(cfg: BridgeConfig["pg"], credsDir: string, edgePgPin: string): pg.ClientConfig {
  return lanePgConfig(cfg, credsDir, edgePgPin, CALLS_ROLE, "memory-relay-calls", CALLS_POOL.statementTimeoutMs);
}

/** The lane from the bridge settings. No role files (password, certificate) — null: the four calls answer 503, the bridge works on. */
export function makeCallsLane(cfg: BridgeConfig["pg"], credsDir: string, edgePgPin: string, log: RelayLog): CallsLane | null {
  let conf: pg.ClientConfig;
  try {
    conf = callsPgConfig(cfg, credsDir, edgePgPin);
  } catch (e) {
    log("info", "relay_calls_lane_off", { file: e instanceof CredentialMissing ? e.file : "unknown" });
    return null;
  }
  const pool = new pg.Pool({ ...conf, max: CALLS_POOL.max, idleTimeoutMillis: 60_000, idle_in_transaction_session_timeout: CALLS_POOL.statementTimeoutMs, Client: CallsPgClient } as pg.PoolConfig);
  pool.on("error", () => undefined);
  const listenConf: pg.ClientConfig = { ...conf, keepAlive: true, keepAliveInitialDelayMillis: 10_000 };
  return listenLane((text, values) => pool.query(text, values as unknown[]).then((r) => r.rows), () => new CallsPgClient(listenConf), () => pool.end(),
    poolTake(pool, CALLS_TAKE_SQL), CALLS_CHANNEL);
}

const b64 = (v: unknown): string => (Buffer.isBuffer(v) ? v : Buffer.from(v as Uint8Array)).toString("base64");
const len = (v: unknown): number => (v == null ? 0 : (v as Uint8Array).length);

type TakenRow = { id: string; kind: number | string; blob: Buffer | null; body_head: Buffer | null; body_records: number | string | null; body_bytes: number | string | null };

/** POST /v1/inbox/pull: calls, status first; empty — wait for NOTIFY call_queued up to wait_sec and take again. */
export const inboxPull: Handler = async (c) => {
  const l = need();
  const { max, wait_sec } = c.body as { max: number; wait_sec?: number };
  const take = Math.min(max, CALLS_PULL_MAX);
  const deadline = Date.now() + (wait_sec ?? 0) * 1000;
  const gone = c.signal ? new Promise<void>((resolve) => { if (c.signal!.aborted) resolve(); else c.signal!.addEventListener("abort", () => resolve(), { once: true }); }) : null;
  const isGone = (): boolean => c.signal?.aborted === true;
  for (;;) {
    if (isGone()) return { body: { items: [] }, items: 0 };
    const mark = l.notified;
    // left while the take ran: the transactional take rolls back, and the calls go to the next poll
    const rows = (l.take ? await l.take(take, isGone) : await l.query(CALLS_TAKE_SQL, [take])) as TakenRow[];
    if (isGone()) return { body: { items: [] }, items: 0 };
    if (rows.length > take) throw new EdgeReplyInvalid("max_rows");
    for (const r of rows) {
      if (len(r.blob) > MAX_CALL_ENVELOPE_BYTES) throw new EdgeReplyInvalid("field_size");
      if (r.body_head != null && len(r.body_head) !== CALL_BODY_HEAD_BYTES) throw new EdgeReplyInvalid("field_size");
    }
    // as is: a row outside the contract (no blob, a kind out of the registry, a body without its counts) breaks the reply schema — 502
    const items = rows.map((r) => ({
      id: String(r.id), kind: Number(r.kind), blob: r.blob == null ? "" : b64(r.blob),
      ...(r.body_head != null ? { body: { head: b64(r.body_head), records: Number(r.body_records), bytes: Number(r.body_bytes) } } : {}),
    }));
    const left = deadline - Date.now();
    if (items.length || left <= 0) return { body: { items }, items: items.length };
    await (gone ? Promise.race([l.wait(mark, left), gone]) : l.wait(mark, left));
  }
};

/** POST /v1/inbox/chunks: the sealed records of a taken call from `from`, in order, at most max. */
export const inboxChunks: Handler = async (c) => {
  const l = need();
  const { id, from, max } = c.body as { id: string; from: number; max: number };
  const take = Math.min(max, CALLS_CHUNKS_MAX);
  const rows = await l.query<{ seq: number | string; data: Buffer | null }>(CALL_CHUNKS_SQL, [id, from, take]);
  if (rows.length > take) throw new EdgeReplyInvalid("max_rows");
  let prev = from - 1;
  for (const r of rows) {
    if (len(r.data) > MAX_CALL_RECORD_BYTES) throw new EdgeReplyInvalid("field_size");
    const seq = Number(r.seq);
    // the records of one call from `from` up, each once: a record out of order or repeated is not what the function gives
    if (!Number.isInteger(seq) || seq <= prev) throw new EdgeReplyInvalid("order");
    prev = seq;
  }
  if (!rows.length) throw new RelayError(404, "not_found", "no such taken call or no records from there");
  const items = rows.map((r) => ({ seq: Number(r.seq), data: r.data == null ? "" : b64(r.data) }));
  return { body: { items }, items: items.length };
};

/** POST /v1/inbox/ack: taken → running; an unknown id is not an error. */
export const inboxAck: Handler = async (c) => {
  const l = need();
  const { ids } = c.body as { ids: string[] };
  if (ids.length > CALLS_ACK_MAX) throw new RelayError(400, "too_many", `at most ${CALLS_ACK_MAX} ids`);
  const rows = await l.query<{ n: number | string }>(CALLS_ACK_SQL, [ids]);
  const n = Number(rows[0]?.n ?? 0);
  if (!Number.isInteger(n) || n > ids.length) throw new EdgeReplyInvalid("count");
  return { body: { acked: n }, items: ids.length };
};

/** POST /v1/inbox/answer: one sealed answer per taken or running call. */
export const inboxAnswer: Handler = async (c) => {
  const l = need();
  const { id, blob } = c.body as { id: string; blob: string };
  const bytes = Buffer.from(blob, "base64");
  if (bytes.length > MAX_CALL_ANSWER_BYTES) throw new RelayError(413, "body_too_large", `answer over ${MAX_CALL_ANSWER_BYTES} bytes`);
  const rows = await l.query<{ ok: boolean }>(CALL_ANSWER_SQL, [id, bytes]);
  if (rows[0]?.ok !== true) throw new RelayError(404, "not_found", "no such call, it is not taken or already answered");
  return { body: { ok: true }, items: 1 };
};

/** Handlers of the calls from outside for the route table (routes/table.ts). */
export const CALLS_HANDLERS: Readonly<Record<string, Handler>> = { inboxPull, inboxChunks, inboxAck, inboxAnswer };
