// Bridge client for login check requests: memory-authcheck itself goes to memory-relay over mTLS
// (client certificate CN memory-authcheck from the secret store) and pulls requests by long poll:
//   POST /v1/login-checks/pull   {max 1..32, wait_sec 0..25} → {items:[{id, kind, blob(b64)}]};
//   POST /v1/login-checks/answer {id, blob(b64) ≤ 2048}      → {ok:true} or 404 (the row is gone).
// The bridge cert is matched to the anchor fingerprints (bridge.relay_cert_sha256, lowercase DER sha256) before
// the first request byte is sent. This match replaces chain validation by a certificate authority (the bridge has no
// CA; only the fingerprint of the twice-signed anchors is trusted), so rejectUnauthorized is off; a connection without
// a matching fingerprint drops before the request. No fingerprints — trust nobody.
// Address: the setting edge.bridge_url; empty or no client certificate — no requests are taken.
// Only codes and numbers are logged: neither blob nor request id.
import { createHash } from "node:crypto";
import { request as httpRequest, type IncomingMessage } from "node:http";
import { isIP, type LookupFunction, type TcpNetConnectOpts } from "node:net";
import { connect as tlsConnect, type ConnectionOptions, type TLSSocket } from "node:tls";
import { allowReachable, checkedLookup, type AnswerJudge, type ModelLookup } from "@memory/shared";
import { BRIDGE_API_HEADER, BRIDGE_API_VERSION, LOGIN_KIND_IDS } from "@memory/wire/common";
import type { CheckRow } from "./check/dispatch.ts";
import type { Logger } from "./log.ts";

export const PULL_MAX = 32;
export const PULL_WAIT_SEC = 25;
export const ANSWER_MAX_BYTES = 2048;
/** Bridge reply over this: cut (32 requests ≤ 4 KiB in base64, with margin). */
const RESPONSE_MAX_BYTES = 512 * 1024;
const BLOB_MAX_BYTES = 8192;
const ANSWER_TIMEOUT_MS = 10_000;
export const CONNECT_TIMEOUT_MS = 10_000;
const ID = /^[0-9A-Za-z-]{1,64}$/;

export class BridgeError extends Error {
  constructor(readonly code: string, readonly status: number | null = null) {
    super(code);
    this.name = "BridgeError";
  }
}

export interface BridgeClient {
  /** Take ≤ max requests, wait ≤ waitSec. */
  pull(max: number, waitSec: number, signal?: AbortSignal): Promise<CheckRow[]>;
  /** Send the answer; false — the edge row is gone (404). */
  answer(id: string, blob: Uint8Array): Promise<boolean>;
}

export interface RelayClientOptions {
  /** edge.bridge_url: https://host:port */
  url: string;
  cert: Buffer;
  key: Buffer;
  /** bridge fingerprints of the anchors (reread per request: SIGHUP changes anchors) */
  pins: () => readonly string[];
  net?: { lookup?: ModelLookup; judge?: AnswerJudge; connectTimeoutMs?: number };
}

/** Lowercase sha256 of the certificate DER, as in anchors. */
export const certSha256 = (der: Buffer): string => createHash("sha256").update(der).digest("hex");

/** Parse the pull answer. Off contract — BridgeError bridge_bad_response. */
export function parsePullResponse(body: unknown): CheckRow[] {
  const items = (body as { items?: unknown } | null)?.items;
  if (!body || typeof body !== "object" || !Array.isArray(items) || items.length > PULL_MAX) throw new BridgeError("bridge_bad_response");
  return items.map((it) => {
    const x = it as { id?: unknown; kind?: unknown; blob?: unknown } | null;
    if (!x || typeof x.id !== "string" || !ID.test(x.id) || !Number.isInteger(x.kind) || (x.kind as number) < 0 || (x.kind as number) > 255
      || typeof x.blob !== "string" || x.blob.length > Math.ceil(BLOB_MAX_BYTES / 3) * 4 || !/^[A-Za-z0-9+/_-]*={0,2}$/.test(x.blob)) {
      throw new BridgeError("bridge_bad_response");
    }
    const blob = Buffer.from(x.blob.replace(/-/g, "+").replace(/_/g, "/"), "base64");
    return { id: x.id, kind: x.kind as number, blob };
  });
}

/** Bridge refusal code: the edge DB answer is off contract (bridge-api.yaml, 502). */
export const EDGE_REPLY_INVALID = "edge_reply_invalid";
/** relay_edge_reply_invalid alert: at most once in so many ms per service. */
export const REPLY_INVALID_ALERT_EVERY_MS = 600_000;

/** 502 edge_reply_invalid: own error (it alerts), not the generic bridge_status. */
function replyInvalid(r: { status: number; json: unknown }): void {
  if (r.status === 502 && (r.json as { code?: unknown } | null)?.code === EDGE_REPLY_INVALID) throw new BridgeError(EDGE_REPLY_INVALID, 502);
}

export class RelayBridgeClient implements BridgeClient {
  private readonly host: string;
  private readonly port: number;
  private readonly servername: string | undefined;
  private readonly basePath: string;

  constructor(private readonly o: RelayClientOptions) {
    let u: URL;
    try { u = new URL(o.url); } catch { throw new BridgeError("bridge_url_invalid"); }
    if (u.protocol !== "https:" || u.username || u.password || u.search || u.hash) throw new BridgeError("bridge_url_invalid");
    this.host = u.hostname.replace(/^\[|\]$/g, "");
    this.port = u.port ? Number(u.port) : 443;
    this.servername = /^[\d.]+$/.test(this.host) || this.host.includes(":") ? undefined : this.host;
    this.basePath = u.pathname.replace(/\/+$/, "");
  }

  async pull(max: number, waitSec: number, signal?: AbortSignal): Promise<CheckRow[]> {
    const m = Math.max(1, Math.min(PULL_MAX, Math.floor(max)));
    const w = Math.max(0, Math.min(PULL_WAIT_SEC, Math.floor(waitSec)));
    const r = await this.call("/v1/login-checks/pull", { max: m, wait_sec: w }, (w + 15) * 1000, signal);
    replyInvalid(r);
    if (r.status !== 200) throw new BridgeError("bridge_status", r.status);
    return parsePullResponse(r.json);
  }

  async answer(id: string, blob: Uint8Array): Promise<boolean> {
    if (!ID.test(id)) throw new BridgeError("bridge_bad_id");
    if (blob.length > ANSWER_MAX_BYTES) throw new BridgeError("bridge_answer_too_big");
    const r = await this.call("/v1/login-checks/answer", { id, blob: Buffer.from(blob).toString("base64") }, ANSWER_TIMEOUT_MS);
    replyInvalid(r);
    if (r.status === 404) return false;
    if (r.status !== 200 || (r.json as { ok?: unknown } | null)?.ok !== true) throw new BridgeError("bridge_status", r.status);
    return true;
  }

  /** TLS connection, fingerprint checked before the request. */
  private connect(cb: (err: Error | null, socket?: TLSSocket) => void): void {
    const pins = new Set(this.o.pins().map((p) => p.toLowerCase()));
    let done = false;
    let opened: TLSSocket | undefined;
    const limit = this.o.net?.connectTimeoutMs;
    const timer = setTimeout(() => {
      if (done) return;
      opened?.destroy(new BridgeError("bridge_timeout"));
      finish(new BridgeError("bridge_timeout"));
    }, typeof limit === "number" && Number.isFinite(limit) && limit > 0 ? limit : CONNECT_TIMEOUT_MS);
    const finish = (err: Error | null, s?: TLSSocket) => { clearTimeout(timer); if (!done) { done = true; cb(err, s); } };
    const checked = checkedLookup({ host: this.host, lookup: this.o.net?.lookup, judge: this.o.net?.judge ?? allowReachable });
    const lookup: LookupFunction = (host, options, callback) => {
      checked(host, options, (error, address, family) => {
        callback(error ? new BridgeError("bridge_net_enotfound") : null, address, family);
      });
    };
    const open = (host: string) => {
      const options: ConnectionOptions & Pick<TcpNetConnectOpts, "autoSelectFamily"> = {
        host, port: this.port, servername: this.servername, cert: this.o.cert, key: this.o.key,
        rejectUnauthorized: false, minVersion: "TLSv1.2", ALPNProtocols: ["http/1.1"],
        lookup, autoSelectFamily: true,
      };
      const socket = tlsConnect(options);
      opened = socket;
      socket.once("secureConnect", () => {
        const peer = socket.getPeerCertificate(false);
        const der = peer && "raw" in peer ? (peer.raw as Buffer | undefined) : undefined;
        if (!der || !pins.size || !pins.has(certSha256(der))) {
          const err = new BridgeError("bridge_pin_mismatch");
          socket.destroy(err);
          finish(err);
          return;
        }
        finish(null, socket);
      });
      socket.once("error", (e) => finish(e));
    };

    if (!isIP(this.host)) {
      open(this.host);
      return;
    }
    // Node skips lookup for IP literals, so judge the literal before opening TLS.
    lookup(this.host, { all: false }, (error, address) => {
      if (error) {
        finish(error);
        return;
      }
      try {
        open(address as string);
      } catch (error) {
        finish(error as Error);
      }
    });
  }

  private call(path: string, body: unknown, timeoutMs: number, signal?: AbortSignal): Promise<{ status: number; json: unknown }> {
    const payload = Buffer.from(JSON.stringify(body), "utf8");
    return new Promise((resolve, reject) => {
      let settled = false;
      const fail = (e: unknown) => { if (!settled) { settled = true; reject(e instanceof BridgeError ? e : new BridgeError(errCode(e))); } };
      const req = httpRequest({
        host: this.host, port: this.port, method: "POST", path: this.basePath + path,
        headers: { "content-type": "application/json", "content-length": payload.length, [BRIDGE_API_HEADER]: BRIDGE_API_VERSION, host: this.hostHeader() },
        createConnection: ((_opts: unknown, oncreate: (err: Error | null, s?: TLSSocket) => void) => { this.connect(oncreate); return undefined; }) as never,
        signal,
      }, (res: IncomingMessage) => {
        const chunks: Buffer[] = [];
        let size = 0;
        res.on("data", (c: Buffer) => {
          size += c.length;
          if (size > RESPONSE_MAX_BYTES) { req.destroy(new BridgeError("bridge_response_too_big")); return; }
          chunks.push(c);
        });
        res.on("end", () => {
          if (settled) return;
          settled = true;
          const text = Buffer.concat(chunks).toString("utf8");
          let json: unknown = null;
          try { json = text ? JSON.parse(text) : null; } catch { json = null; }
          resolve({ status: res.statusCode ?? 0, json });
        });
        res.on("error", fail);
      });
      req.setTimeout(timeoutMs, () => req.destroy(new BridgeError("bridge_timeout")));
      req.on("error", fail);
      req.end(payload);
    });
  }

  private hostHeader(): string {
    const h = this.host.includes(":") ? `[${this.host}]` : this.host;
    return this.port === 443 ? h : `${h}:${this.port}`;
  }
}

function errCode(e: unknown): string {
  const name = (e as { name?: string })?.name;
  if (name === "AbortError") return "bridge_aborted";
  const code = (e as { code?: string })?.code;
  return typeof code === "string" && /^[A-Z_]{2,40}$/.test(code) ? `bridge_net_${code.toLowerCase()}` : "bridge_net";
}

export interface PullerOptions {
  /** how many requests run at once */
  concurrency?: number;
  waitSec?: number;
  /** pause after a bridge error: min to max, doubling */
  backoffMinMs?: number;
  backoffMaxMs?: number;
  /** pause with no client (bridge address not set) */
  idleMs?: number;
  /** how long a person's request taken over slots waits; longer — not started (default HELD_MAX_AGE_MS) */
  heldMaxAgeMs?: number;
  /** slots for people busy, last row over slots a person's request: next one not sooner (default PROBE_GAP_MS) */
  probeGapMs?: number;
  /** bridge answered 502 edge_reply_invalid (edge DB answer off contract): raise the alert (the service thins it) */
  onReplyInvalid?: (call: "login_checks") => void;
}

/** Empty long-poll answer sooner than this: the bridge did not wait; pause backoffMinMs (no hot loop). */
export const EMPTY_PULL_FAST_MS = 1000;

/** Kind of the ping request — the edge liveness signal (login-check.md). */
export const PING_KIND: number = LOGIN_KIND_IDS.ping;

/**
 * How long a person's request over the slots waits: 2 s, the shortest time the edge waits for an answer
 * (edge.login_check_timeout_sec ≥ 2). The edge can no longer revoke a taken row (only an untaken one), so we do not
 * start it later: else a person's password, after the edge answered retry later, goes to the directory (a failure
 * into the AD counter and budget, and the same password retried pays again).
 */
export const HELD_MAX_AGE_MS = 2_000;
/**
 * Slots for people busy, and a row taken over them is a person's request (no edge ping waited then: the bridge gives it
 * first): the next such row not before this many ms. The edge pings every 3 s and waits the step floor for an answer
 * (edge.login_step_floor_ms, default 1.5 s): ping waits no longer than this; people over the slots, at most two a second.
 */
export const PROBE_GAP_MS = 500;

/**
 * Request pull loop: long poll, parallel handling (at most concurrency, plus one ping), answer via the same bridge.
 * A fresh client each turn: a change of edge.bridge_url or the anchors applies without restart.
 * A captured bridge must not run the service idle: no rows beyond the requested are taken; in work — no
 * more than concurrency + 1 rows, whatever kind the bridge marks; an empty answer with no wait — a pause; concurrency rows
 * in a row unanswered (unknown key, no signature, nonce replay, junk) — a pause doubling up to backoffMaxMs and
 * reset by the first answer to a person's request. Rest: a person's request over 30 s old (a replay the bridge held)
 * the service opens, answering retry before the nonce check; that answer resets the pause too (to be built into
 * check/dispatch.ts).
 *
 * Edge liveness signal (ping, kind 7). The edge sends it every 3 s, at most one at a time, and,
 * with no answer longer than the step floor, answers retry later to everyone (stalled), so:
 *   - an answer to a kind 7 row resets no pause against a captured bridge (neither unanswered nor quiet), at whatever
 *     place: else a bridge holding real pings would mix junk with them and keep the service unpaused. The kind is known
 *     once opened (it is in the AAD): a row the bridge marks kind 7 but the edge sealed as another does not
 *     open — no answer;
 *   - ping waits for no people's slot: one kind 7 row runs outside the concurrency limit (no directory, budgets or locks,
 *     login-check.md). A second, while the first runs, takes a person's slot like any row: the edge never sends two, and
 *     a captured bridge that marked the whole stream kind 7 would remove the limit entirely;
 *   - people's slots busy (slow AD bind): the loop still takes rows one by one while no ping runs: the bridge gives
 *     ping first. If a row so taken is a person's request, it waits for a slot in the service queue at most
 *     HELD_MAX_AGE_MS (longer — not started; the edge tells the person retry later by its own term), and the next such
 *     row no sooner than PROBE_GAP_MS later. At most concurrency wait; an extra one does not start. People in
 *     work never exceed concurrency. Chosen over giving people concurrency − 1: people have no fewer slots than they
 *     had; a person's request in the ping slot would wait alike with − 1 (the bridge gives no rows by kind).
 */
export class CheckPuller {
  private stopped = true;
  /** rows in people's slots at work (at most concurrency) */
  private inflight = 0;
  /** ping running beyond the slots (0 or 1) */
  private pingInflight = 0;
  /** people's requests taken over the slots with no slot yet (≤ concurrency), and when taken */
  private readonly held: { c: BridgeClient; row: CheckRow; at: number }[] = [];
  /** no row over the slots before this (PROBE_GAP_MS after a person's request) */
  private nextProbeAt = 0;
  private loop: Promise<void> | null = null;
  private abort: AbortController | null = null;
  private wake: (() => void) | null = null;
  private capacityWake: (() => void) | null = null;
  private readonly concurrency: number;
  private readonly waitSec: number;
  private readonly backoffMin: number;
  private readonly backoffMax: number;
  private readonly idleMs: number;
  private readonly heldMaxAge: number;
  private readonly probeGap: number;
  private readonly tasks = new Set<Promise<void>>();
  /** unanswered streak */
  private unanswered = 0;
  /** pause after an unanswered streak */
  private quiet: number;

  constructor(
    private readonly client: () => BridgeClient | null,
    private readonly handle: (row: CheckRow) => Promise<Uint8Array | null>,
    private readonly log: Logger,
    o: PullerOptions = {},
  ) {
    this.concurrency = Math.max(1, Math.min(PULL_MAX, o.concurrency ?? 8));
    this.waitSec = o.waitSec ?? PULL_WAIT_SEC;
    this.backoffMin = o.backoffMinMs ?? 1000;
    this.backoffMax = o.backoffMaxMs ?? 30_000;
    this.idleMs = o.idleMs ?? 30_000;
    this.heldMaxAge = o.heldMaxAgeMs ?? HELD_MAX_AGE_MS;
    this.probeGap = o.probeGapMs ?? PROBE_GAP_MS;
    this.quiet = this.backoffMin;
    this.onReplyInvalid = o.onReplyInvalid ?? null;
  }
  private readonly onReplyInvalid: PullerOptions["onReplyInvalid"] | null;

  start(): void {
    if (!this.stopped) return;
    this.stopped = false;
    this.loop = this.run();
  }

  /** Stop polling and wait for started requests. */
  async stop(): Promise<void> {
    this.stopped = true;
    this.abort?.abort();
    this.wake?.();
    await this.loop;
    // waiting requests do not start: the edge answers the person retry by its own term
    if (this.held.length) this.log.info("bridge_held_dropped", { rows: this.held.splice(0).length });
    await Promise.allSettled([...this.tasks]);
  }

  /** Pause; stop() interrupts any, the end of a request only the wait for a free slot (capacity). */
  private sleep(ms: number, capacity = false): Promise<void> {
    return new Promise((resolve) => {
      const done = () => { clearTimeout(t); this.wake = null; this.capacityWake = null; resolve(); };
      const t = setTimeout(done, ms);
      this.wake = done;
      if (capacity) this.capacityWake = done;
    });
  }

  private async run(): Promise<void> {
    let backoff = this.backoffMin;
    while (!this.stopped) {
      const c = this.client();
      if (!c) { await this.sleep(this.idleMs); continue; }
      this.dropStale();
      const free = this.concurrency - this.inflight - this.held.length;
      // people's slots busy: one row so ping does not wait (see class note): while no ping runs and not sooner than
      // PROBE_GAP_MS after a person's request taken so; else wait for a slot (or the term)
      const probe = free <= 0;
      if (probe && this.pingInflight > 0) { await this.sleep(1000, true); continue; }
      if (probe && Date.now() < this.nextProbeAt) { await this.sleep(Math.max(1, this.nextProbeAt - Date.now()), true); continue; }
      const max = probe ? 1 : free;
      if (this.unanswered >= this.concurrency) {
        this.log.warn("bridge_unanswered_streak", { rows: this.unanswered, pause_ms: this.quiet });
        this.unanswered = 0;
        await this.sleep(this.quiet);
        this.quiet = Math.min(this.backoffMax, this.quiet * 2);
        continue;
      }
      this.abort = new AbortController();
      let rows: CheckRow[];
      const t0 = Date.now();
      try {
        rows = await c.pull(max, this.waitSec, this.abort.signal);
        backoff = this.backoffMin;
      } catch (e) {
        if (this.stopped) break;
        this.log.warn("bridge_pull_failed", { reason: e instanceof BridgeError ? e.code : "bridge_error", status: e instanceof BridgeError ? e.status : null });
        if (e instanceof BridgeError && e.code === EDGE_REPLY_INVALID) this.onReplyInvalid?.("login_checks");
        await this.sleep(backoff);
        backoff = Math.min(this.backoffMax, backoff * 2);
        continue;
      } finally {
        this.abort = null;
      }
      if (rows.length > max) {
        this.log.warn("bridge_pull_oversized", { rows: rows.length, max });
        rows = rows.slice(0, max);
      }
      if (!rows.length && this.waitSec > 0 && Date.now() - t0 < EMPTY_PULL_FAST_MS) await this.sleep(this.backoffMin);
      for (const row of rows) {
        if (row.kind === PING_KIND && this.pingInflight === 0) { this.track(this.process(c, row, true)); continue; }
        if (probe) this.nextProbeAt = Date.now() + this.probeGap;
        if (this.inflight < this.concurrency) this.track(this.process(c, row, false));
        else if (this.held.length < this.concurrency) this.held.push({ c, row, at: Date.now() });
        else this.log.info("bridge_held_overflow", { rows: 1 });
      }
    }
  }

  private track(p: Promise<void>): void {
    this.tasks.add(p);
    void p.finally(() => { this.tasks.delete(p); this.startHeld(); this.capacityWake?.(); });
  }

  /** Waiters past heldMaxAge do not start: the edge no longer waits and cannot revoke a taken row. */
  private dropStale(): void {
    const old = Date.now() - this.heldMaxAge;
    let n = 0;
    while (this.held.length && this.held[0]!.at <= old) { this.held.shift(); n++; }
    if (n) this.log.info("bridge_held_expired", { rows: n });
  }

  /** A slot freed: start waiting people's requests in order taken (but not those past heldMaxAge). */
  private startHeld(): void {
    if (this.stopped) return;
    this.dropStale();
    while (this.held.length && this.inflight < this.concurrency) {
      const { c, row } = this.held.shift()!;
      this.track(this.process(c, row, false));
    }
  }

  /** ping — a kind 7 row off people's slots; else a person's slot (a second kind 7 row too). */
  private async process(c: BridgeClient, row: CheckRow, ping: boolean): Promise<void> {
    if (ping) this.pingInflight++;
    else this.inflight++;
    try {
      const answer = await this.handle(row);
      if (!answer) { this.unanswered++; return; }
      // answered — the row opened, and its kind (in the AAD) is real: an answer to a kind 7 row resets no pause, whatever
      // its place
      if (row.kind !== PING_KIND) {
        this.unanswered = 0;
        this.quiet = this.backoffMin;
      }
      const ok = await c.answer(row.id, answer);
      if (!ok) this.log.info("bridge_answer_gone", { kind: row.kind });
    } catch (e) {
      // 502 edge_reply_invalid on the answer too — the same sign of a captured edge as on the poll: an alert
      if (e instanceof BridgeError && e.code === EDGE_REPLY_INVALID) this.onReplyInvalid?.("login_checks");
      this.log.warn("bridge_answer_failed", { reason: e instanceof BridgeError ? e.code : "check_error", kind: row.kind });
    } finally {
      if (ping) this.pingInflight--;
      else this.inflight--;
    }
  }
}
