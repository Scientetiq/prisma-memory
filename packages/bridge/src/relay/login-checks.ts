// Sign-in check requests and the back channel (bridge-api.yaml, section 1e): four bridge calls under role
// edge_backchannel in its own lane — its own pool and its own LISTEN connection, apart from revocation and publication (role edge_writer
// does not see these functions).
//   - POST /v1/login-checks/pull {max, wait_sec}: login.login_checks_take(max) — a request is taken by exactly one poll (SKIP
//     LOCKED), the take is a transaction: the poll client left before its end — rollback (poolTake); empty and wait_sec > 0 — wait for
//     NOTIFY login_check on its own connection up to wait_sec and take again. The notification counter is read before the first attempt:
//     a request that arrives between the attempt and the wait is not lost. No LISTEN connection (edge-pg was restarting) —
//     the wait goes in steps of 1 s, without notifications;
//   - POST /v1/login-checks/answer {id, blob}: login.login_check_answer(id, blob) — an answer lands once on a taken
//     request; none such (not taken, already answered) — 404 not_found; over 2048 bytes — 413;
//   - POST /v1/backchannel/pull {max}: backchannel_take(min(max, BACKCHANNEL_TAKE_MAX)) — events in seq order (one
//     consumer — intake); fewer than asked is allowed by the contract;
//   - POST /v1/backchannel/ack {seqs}: backchannel_ack(seqs).
// The bridge does not open, change or parse the blobs (the bridge has no login-* modules of @memory/wire): base64 ⇄ bytes as is.
// The bridge server checks who calls by the CN from the anchors (login_checks calls — memory-authcheck, backchannel —
// memory-intake); bodies — the strict contract schema and the BODY_LIMITS limits (an extra field — 400, a body over the limit — 413).
// Dark launch: no password of role edge_backchannel in the keys folder — no lane, the calls answer 503
// login_lane_off, the rest of the bridge works as before (a relay_login_lane_off line at start).
// Limits on data from the edge — as for the other pools: query_timeout, the SCRAM limit and the protocol guard (edge-wire.ts) on
// the pool and on the LISTEN connection (a NOTIFY flood breaks the connection — the lane goes on in poll steps); no more rows than asked,
// a request blob up to 4096 bytes; a back channel event body up to 64 KiB (as the table CHECK on the edge), a scalar field up to
// 8 KiB, for connection_used an items list of up to 500 elements of 512 bytes — otherwise 502 edge_reply_invalid. The event kind
// as a whole is checked by the reply schema (BackchannelEvent). A legitimate event never hits a limit: otherwise the first
// such event would stand first in every batch and the back channel would stop for good.
import { commitOrThrow } from "../commit.ts";   // a COMMIT answered with ROLLBACK is an error
import pg from "pg";
import type { BridgeConfig } from "../config.ts";
import { LOGIN_KINDS } from "@memory/wire/common";
import { EdgePgClient } from "../edge-wire.ts";
import { EdgeReplyInvalid, RelayError } from "../errors.ts";
import { CredentialMissing, readCred, readCredText } from "../mtls.ts";
import { edgePgPinCheck, QUERY_TIMEOUT_SLACK_MS, SCRAM_MAX_ITERATIONS } from "../pg.ts";
import { jsonColumn, type Handler, type RelayLog } from "../routes/types.ts";

export const LOGIN_ROLE = "edge_backchannel";
/** Request lane: up to 4 connections (polls of authcheck and intake), short calls. */
export const LOGIN_POOL = { max: 4, statementTimeoutMs: 10_000 } as const;
/** Without a LISTEN connection a long poll checks the requests this often. */
export const POLL_STEP_MS = 1_000;
/** With a live LISTEN a long poll still rechecks the queue at least this often: a silently lost NOTIFY costs one step, not the whole
 *  wait_sec (the bridge and edge-pg on different hosts, a firewall drops idle connections). */
export const LISTEN_STEP_MS = 2_000;
/** Liveness check of the LISTEN connection (SELECT 1): at least this often — a break is noticed and we reconnect. */
export const LISTEN_PING_MS = 30_000;
/** A check answer is at most this many bytes (bridge-api.yaml Blob2048, login.login_check_answer). */
export const ANSWER_MAX_BYTES = 2048;
/** Body limits of the sign-in check calls (bridge BODY_LIMITS): a request — a few fields, an answer — a blob of up to 2732 base64 characters and an id. */
export const LOGIN_BODY_LIMITS: Readonly<Record<string, number>> = {
  loginChecksPull: 1024,
  loginChecksAnswer: 4096,
  backchannelPull: 1024,
  backchannelAck: 16 * 1024,
};

/** A request blob is at most this many bytes (Blob4096 of the contract). */
export const REQUEST_BLOB_MAX_BYTES = 4096;
/** A scalar field of a back channel event (in JSON) is at most this many bytes. */
export const EVENT_FIELD_MAX_BYTES = 8 * 1024;
/** A back channel event body (jsonb) is at most this: the same as CHECK edge_backchannel.body allows on the edge. */
export const EVENT_BODY_MAX_BYTES = 64 * 1024;
/** The items list of a connection_used event: at most this many elements, an element no longer than this. */
export const EVENT_ITEMS_MAX = 500;
export const EVENT_ITEM_MAX_BYTES = 512;
/**
 * Events per backchannel_take call — no more: 200 bodies of 64 KiB — about 13 MiB, within the guard's reply limit
 * (EDGE_REPLY_MAX_BYTES, 16 MiB); 500 full connection_used events (about 32 MiB) would not fit.
 */
export const BACKCHANNEL_TAKE_MAX = 200;

/**
 * The largest request kind number comes from the kind registry (LOGIN_KINDS, @memory/wire/common; source — login-check.md and
 * enums.json login.checks.kind), not from a number in the code: otherwise a new kind (ping — 7) the bridge would silently drop,
 * and the edge would take the check path as broken. The bridge reply schema (bridge-api.yaml, LoginChecksPullResult) holds the same
 * bound — the maintainers' contract checks compare them.
 */
export const LOGIN_KIND_MAX = Math.max(...LOGIN_KINDS.map((k) => k.id));

/** Taking requests (login.login_checks_take): the taken_at mark is set for good — nobody can clear it. */
export const TAKE_SQL = "SELECT id::text AS id, kind, blob FROM login.login_checks_take($1::int)";

/** The edge_backchannel lane: queries and the wait for NOTIFY login_check. */
export interface LoginLane {
  query<R extends Record<string, unknown> = Record<string, unknown>>(text: string, values?: readonly unknown[]): Promise<R[]>;
  /**
   * Take requests in one transaction: if gone() by its end — the poll client left — rollback, the requests stay untaken and go
   * to the next poll. Without it the poll takes requests with a plain query (tests on a fake lane).
   */
  take?(max: number, gone: () => boolean): Promise<Record<string, unknown>[]>;
  /** counter of arrived NOTIFY login_check */
  readonly notified: number;
  /** whether there is a LISTEN connection now */
  readonly listening: boolean;
  /** wait until the counter moves past after, but no longer than ms */
  wait(after: number, ms: number): Promise<void>;
  end(): Promise<void>;
}

// The process lane: set by relay.ts at start (useLoginLane); none — the sign-in check calls answer 503.
let lane: LoginLane | null = null;
export function useLoginLane(l: LoginLane | null): void {
  lane = l;
}
const need = (): LoginLane => {
  if (!lane) throw new RelayError(503, "login_lane_off", "the bridge has no role edge_backchannel");
  return lane;
};

/** Connection parameters of role edge_backchannel — as for the other pools (pg.ts): a socket without a password, over the network — password and TLS. */
export function loginPgConfig(cfg: BridgeConfig["pg"], credsDir: string, edgePgPin: string): pg.ClientConfig {
  return lanePgConfig(cfg, credsDir, edgePgPin, LOGIN_ROLE, "memory-relay-login", LOGIN_POOL.statementTimeoutMs);
}

/** Connection parameters of a lane role of its own (edge_backchannel, edge_calls): the files pg-<role>, edge-pg-<role>.crt/.key. */
export function lanePgConfig(cfg: BridgeConfig["pg"], credsDir: string, edgePgPin: string, role: string, app: string, statementTimeoutMs: number): pg.ClientConfig {
  const socket = cfg.host.startsWith("/");
  const c: pg.ClientConfig = {
    host: cfg.host, port: cfg.port, database: cfg.database, user: role, application_name: app,
    statement_timeout: statementTimeoutMs, connectionTimeoutMillis: 5_000,
    query_timeout: statementTimeoutMs + QUERY_TIMEOUT_SLACK_MS,
    ...({ scramMaxIterations: SCRAM_MAX_ITERATIONS } as object),
  };
  if (!socket) c.password = readCredText(credsDir, `pg-${role}`);
  if (cfg.tls && !socket) {
    c.ssl = {
      ca: readCred(credsDir, "edge-pg-ca.crt"),
      cert: readCred(credsDir, `edge-pg-${role}.crt`),
      key: readCred(credsDir, `edge-pg-${role}.key`),
      rejectUnauthorized: true,
      checkServerIdentity: edgePgPinCheck(edgePgPin),
    } as pg.ClientConfig["ssl"];
  }
  return c;
}

/**
 * The lane from the bridge settings. No role files (password, certificate) — null: the sign-in check calls answer 503, the bridge works on.
 * The LISTEN connection comes up on the first poll and again after a break, at most once in 5 s.
 */
export function makeLoginLane(cfg: BridgeConfig["pg"], credsDir: string, edgePgPin: string, log: RelayLog): LoginLane | null {
  let conf: pg.ClientConfig;
  try {
    conf = loginPgConfig(cfg, credsDir, edgePgPin);
  } catch (e) {
    log("info", "relay_login_lane_off", { file: e instanceof CredentialMissing ? e.file : "unknown" });
    return null;
  }
  const pool = new pg.Pool({ ...conf, max: LOGIN_POOL.max, idleTimeoutMillis: 60_000, idle_in_transaction_session_timeout: LOGIN_POOL.statementTimeoutMs, Client: EdgePgClient } as pg.PoolConfig);
  pool.on("error", () => undefined);
  // the LISTEN connection idles between sign-ins — keep TCP keepalive so that a firewall does not drop it silently
  // query_timeout on the LISTEN connection bounds only its queries (LISTEN, the liveness SELECT 1), not the wait for NOTIFY
  const listenConf: pg.ClientConfig = { ...conf, keepAlive: true, keepAliveInitialDelayMillis: 10_000 };
  return listenLane((text, values) => pool.query(text, values as unknown[]).then((r) => r.rows), () => new EdgePgClient(listenConf), () => pool.end(), poolTake(pool));
}

/**
 * Taking requests in a transaction on a pool connection: BEGIN, login_checks_take, and if the poll client
 * left while the take ran (bridge stop, a break) — ROLLBACK instead of COMMIT. Otherwise the taken request would be lost: the answer
 * is closed, and nobody clears taken_at — the person's sign-in would wait until its deadline. A failure — rollback and the connection out of the pool.
 * While handed out pg-pool removes its error listener, so ours is here: a connection error in the middle
 * of the take (protocol guard, RST, FIN, an ErrorResponse between queries) does not become an unhandled event, and the connection
 * it happened on does not return to the pool, even if all queries before it passed.
 */
export function poolTake(pool: Pick<pg.Pool, "connect">, takeSql: string = TAKE_SQL): NonNullable<LoginLane["take"]> {
  return async (max, gone) => {
    const c = await pool.connect();
    let failed: Error | undefined;
    const onError = (e: Error): void => { failed ??= e; };
    c.on("error", onError);
    try {
      await c.query("BEGIN");
      const rows = (await c.query(takeSql, [max])).rows as Record<string, unknown>[];
      if (gone()) {
        await c.query("ROLLBACK");
        return [];
      }
      await commitOrThrow(c);
      return rows;
    } catch (e) {
      failed = e instanceof Error ? e : new Error(String(e));
      await c.query("ROLLBACK").catch(() => undefined);
      throw e;
    } finally {
      c.removeListener("error", onError);
      c.release(failed);
    }
  };
}

type Wakeup = { after: number; resolve: () => void };

/** A lane over a query function and a LISTEN connection factory (tests put their own); take — the transactional take (poolTake);
 *  channel — the NOTIFY channel it listens on (login_check; call_queued for the calls lane). */
export function listenLane(q: (text: string, values?: readonly unknown[]) => Promise<Record<string, unknown>[]>, client: () => pg.Client,
                           end: () => Promise<void> = async () => undefined, take?: LoginLane["take"], channel = "login_check"): LoginLane {
  let notified = 0;
  let conn: pg.Client | null = null;
  let connecting = false;
  let lastTry = -Infinity;
  let closed = false;
  let ping: ReturnType<typeof setInterval> | null = null;
  const waiting = new Set<Wakeup>();
  const wakeAll = (): void => {
    for (const w of [...waiting]) if (notified > w.after) {
      waiting.delete(w);
      w.resolve();
    }
  };
  // Wake all waiters regardless of the counter: after a LISTEN break they reread the queue and go on in short
  // poll steps until the connection comes up again.
  const wakeForce = (): void => {
    for (const w of [...waiting]) {
      waiting.delete(w);
      w.resolve();
    }
  };
  const ensure = (): void => {
    if (closed || conn || connecting || Date.now() - lastTry < 5_000) return;
    connecting = true;
    lastTry = Date.now();
    const c = client();
    const stopPing = (): void => { if (ping) { clearInterval(ping); ping = null; } };
    let dropped = false;
    const drop = (): void => {
      dropped = true;
      if (conn === c) conn = null;
      stopPing();
      c.removeAllListeners();
      c.on("error", () => undefined);
      void c.end().catch(() => undefined);
      wakeForce();
    };
    c.on("error", drop);
    c.on("end", drop);
    c.on("notification", (m) => {
      if (m.channel !== channel) return;
      notified++;
      wakeAll();
    });
    c.connect()
      .then(() => c.query(`LISTEN ${channel}`))
      .then(() => {
        // the connection is already broken (the protocol guard broke it on a NOTIFY flood) — not marked live
        if (closed || dropped) return drop();
        conn = c;
        // liveness check: a silently broken connection otherwise gives neither NOTIFY nor an error event — requests would wait the whole wait_sec
        ping = setInterval(() => { void c.query("SELECT 1").catch(drop); }, LISTEN_PING_MS);
        if (typeof ping.unref === "function") ping.unref();
        // a request may have arrived while there was no connection: the waiters check the queue themselves
        notified++;
        wakeAll();
      })
      .catch(drop)
      .finally(() => { connecting = false; });
  };
  return {
    query: <R extends Record<string, unknown>>(text: string, values?: readonly unknown[]) => q(text, values) as Promise<R[]>,
    ...(take ? { take } : {}),
    get notified() { return notified; },
    get listening() { return conn !== null; },
    wait(after: number, ms: number): Promise<void> {
      ensure();
      if (notified > after || ms <= 0) return Promise.resolve();
      return new Promise((resolve) => {
        const w: Wakeup = { after, resolve: () => { clearTimeout(t); resolve(); } };
        // the step is bounded with a live LISTEN too: a silently lost NOTIFY costs one step, not the whole rest of wait_sec
        const t = setTimeout(() => { waiting.delete(w); resolve(); }, Math.min(ms, conn ? LISTEN_STEP_MS : POLL_STEP_MS));
        waiting.add(w);
      });
    },
    async end() {
      closed = true;
      if (ping) { clearInterval(ping); ping = null; }
      wakeForce();
      if (conn) await conn.end().catch(() => undefined);
      conn = null;
      await end();
    },
  };
}

/** Size of a value in JSON (UTF-8 bytes); not serializable — infinity. */
export function jsonBytes(v: unknown): number {
  try {
    const s = JSON.stringify(v);
    return s === undefined ? 0 : Buffer.byteLength(s, "utf8");
  } catch {
    return Infinity;
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const b64 = (v: unknown): string => (Buffer.isBuffer(v) ? v : Buffer.from(v as Uint8Array)).toString("base64");
const iso = (v: unknown): string => (v instanceof Date ? v.toISOString() : new Date(String(v)).toISOString());

/** POST /v1/login-checks/pull: requests in order; empty — wait for NOTIFY up to wait_sec and take again. */
export const loginChecksPull: Handler = async (c) => {
  const l = need();
  const { max, wait_sec } = c.body as { max: number; wait_sec?: number };
  const deadline = Date.now() + (wait_sec ?? 0) * 1000;
  // the client left — no requests are taken: one taken into a closed answer would be lost (nobody clears taken_at)
  const gone = c.signal ? new Promise<void>((resolve) => { if (c.signal!.aborted) resolve(); else c.signal!.addEventListener("abort", () => resolve(), { once: true }); }) : null;
  const isGone = (): boolean => c.signal?.aborted === true;
  for (;;) {
    if (isGone()) return { body: { items: [] }, items: 0 };
    const mark = l.notified;
    // left while the take ran: the transactional take rolls back, and the requests go to the next poll
    const rows = (l.take ? await l.take(max, isGone) : await l.query(TAKE_SQL, [max])) as { id: string; kind: number | string; blob: Buffer }[];
    if (isGone()) return { body: { items: [] }, items: 0 };
    // more rows than asked or a blob over 4096 bytes — the edge reply is outside the contract: 502, the alarm is at the client
    if (rows.length > max) throw new EdgeReplyInvalid("max_rows");
    if (rows.some((r) => r.blob && (r.blob as Uint8Array).length > REQUEST_BLOB_MAX_BYTES)) throw new EdgeReplyInvalid("field_size");
    // rows only by the contract: id, a kind from the registry (1–LOGIN_KIND_MAX), the blob as is (the edge does not give a malformed row,
    // but the bridge would not pass it on either)
    const items = rows.filter((r) => UUID.test(String(r.id)) && Number.isInteger(Number(r.kind)) && Number(r.kind) >= 1 && Number(r.kind) <= LOGIN_KIND_MAX && r.blob)
      .map((r) => ({ id: String(r.id), kind: Number(r.kind), blob: b64(r.blob) }));
    const left = deadline - Date.now();
    if (items.length || left <= 0) return { body: { items }, items: items.length };
    await (gone ? Promise.race([l.wait(mark, left), gone]) : l.wait(mark, left));
  }
};

/** POST /v1/login-checks/answer: one answer per taken request. */
export const loginChecksAnswer: Handler = async (c) => {
  const l = need();
  const { id, blob } = c.body as { id: string; blob: string };
  const bytes = Buffer.from(blob, "base64");
  if (bytes.length > ANSWER_MAX_BYTES) throw new RelayError(413, "body_too_large", `answer over ${ANSWER_MAX_BYTES} bytes`);
  const rows = await l.query<{ ok: boolean }>("SELECT login.login_check_answer($1::uuid, $2::bytea) AS ok", [id, bytes]);
  if (rows[0]?.ok !== true) throw new RelayError(404, "not_found", "no such request, it is not taken or already answered");
  return { body: { ok: true }, items: 1 };
};

/** POST /v1/backchannel/pull: events in seq order; the kind's fields come from the event body on the edge. */
export const backchannelPull: Handler = async (c) => {
  const l = need();
  const { max } = c.body as { max: number };
  const take = Math.min(max, BACKCHANNEL_TAKE_MAX);
  const rows = await l.query<{ seq: string | number; at: Date | string; kind: string; body: unknown }>(
    "SELECT seq, at, kind, body FROM backchannel_take($1::int)", [take]);
  if (rows.length > take) throw new EdgeReplyInvalid("max_rows");
  const items = rows.map((r) => {
    const parsed = jsonColumn(r.body, EVENT_BODY_MAX_BYTES);
    const body = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
    const { seq: _s, at: _a, kind: _k, ...fields } = body;
    for (const [k, v] of Object.entries(fields)) {
      if (k === "items" && Array.isArray(v)) {
        // connection_used: a list, not one field — a limit on the count and on each element; the reply schema checks the element fields
        if (v.length > EVENT_ITEMS_MAX) throw new EdgeReplyInvalid("max_items");
        for (const it of v) if (jsonBytes(it) > EVENT_ITEM_MAX_BYTES) throw new EdgeReplyInvalid("field_size");
      } else if (jsonBytes(v) > EVENT_FIELD_MAX_BYTES) throw new EdgeReplyInvalid("field_size");
    }
    return { seq: Number(r.seq), at: iso(r.at), kind: String(r.kind), ...fields };
  });
  return { body: { items }, items: items.length };
};

/** POST /v1/backchannel/ack: what is acknowledged is deleted on the edge; an unknown seq is not an error. */
export const backchannelAck: Handler = async (c) => {
  const l = need();
  const { seqs } = c.body as { seqs: number[] };
  const rows = await l.query<{ n: number | string }>("SELECT backchannel_ack($1::bigint[]) AS n", [seqs]);
  return { body: { acked: Number(rows[0]?.n ?? 0) }, items: seqs.length };
};

/** Handlers of the sign-in check calls for the route table (routes/table.ts). */
export const LOGIN_HANDLERS: Readonly<Record<string, Handler>> = { loginChecksPull, loginChecksAnswer, backchannelPull, backchannelAck };
