// One call through the executor, in the check order of contracts/edge/calls.md 7:
//   1–4 open the envelope, check the edge-mcp signature before the JSON, parse strictly (@memory/wire/calls-inner) —
//       any failure: no answer, an alert, nothing passed to the gateway;
//   5   the age: too old — refused expired, from the future — retry unreachable and call_edge_clock; answered here, the
//       body is not read and the gateway is not asked;
//   6   the body, record by record from 0, held in memory only; any failure — no answer, call_body_bad;
//   7   ack — the call is received in full, the edge wipes it;
//   8   the gateway records the id, decides and runs (gateway.ts);
//   9   the answer sealed with the key exported from the envelope, sent with retries for 30 s; 404 is not an error.
// The puller runs at most 4 calls at once, at most 2 of them with a body, and pulls only as many as it has free places.
import { CallWireError, openCall, openCallBody, sealCallAnswer, type CallRow, type CallSignKey, type OpenedCall } from "@memory/wire/calls-inner";
import type { KeyObject } from "node:crypto";
import type { Alerts, CallexecAlert } from "./alerts.ts";
import { BridgeError, CHUNKS_MAX, type CallsBridge } from "./bridge.ts";
import type { GatewayClient, GatewayHead } from "./gateway.ts";
import type { Logger } from "./log.ts";

export const CAPACITY = 4;
export const BODY_CAPACITY = 2;
export const ANSWER_RETRY_MS = 30_000;
const PAYLOAD_MAX = 52_428_800;

export interface ExecutorDeps {
  bridge: CallsBridge;
  gateway: Pick<GatewayClient, "send">;
  callKey: (kid: number) => KeyObject | undefined;
  signKeys: () => readonly CallSignKey[];
  alerts: Pick<Alerts, "raise">;
  log: Logger;
  now?: () => number;
  /** pause between answer attempts */
  answerRetryEveryMs?: number;
  /**
   * Writing from outside is on, read fresh: false — a call with a body goes to the gateway as the head alone, its body
   * unread, and the gateway refuses it c2_off. Absent, or an error — the body is read and the gateway decides, as before.
   */
  c2Enabled?: () => Promise<boolean>;
}

const ALERT_CODES = new Set<string>(["call_wrong_key", "call_open_failed", "call_unsigned", "call_bad_payload", "call_body_bad"]);

function alertOf(e: unknown): CallexecAlert {
  const code = e instanceof CallWireError ? e.code : "";
  return (ALERT_CODES.has(code) ? code : "call_bad_payload") as CallexecAlert;
}

/** The head the gateway reads (8.3): what the executor read from the signed plaintexts, and the envelope hash. */
export function gatewayHead(opened: OpenedCall, bodyTs?: number): GatewayHead {
  const r = opened.request;
  const common = { connection_id: r.connection_id, ts: r.ts, host: r.host, ...(r.ip_prefix !== undefined ? { ip_prefix: r.ip_prefix } : {}),
                   request_sha256: opened.requestSha256.toString("hex") };
  if (r.kind === "status") return { kind: "status", call_id: r.call_id, ...(r.expire ? { expire: true } : {}), ...common };
  return { kind: "call", tool: r.tool, arguments: r.arguments ?? {}, ...(r.body ? { body: { field: r.body.field, by: r.body.by } } : {}),
           ...(r.body?.by === "link" ? { body_ts: bodyTs } : {}), ...common };
}

/** Step 6: the body record by record; the plaintext in memory only. null — the body is bad (no answer). */
async function readBody(d: ExecutorDeps, row: CallRow): Promise<{ payload: Buffer; ts: number } | null> {
  const now = (d.now ?? Date.now)();
  let opener;
  try { opener = openCallBody(row.id, row.body!, d.callKey, d.signKeys(), now); }
  catch (e) { d.alerts.raise(alertOf(e) === "call_wrong_key" ? "call_wrong_key" : "call_body_bad"); return null; }
  const parts: Buffer[] = [];
  let size = 0, from = 0;
  const wipeAll = () => { for (const p of parts) p.fill(0); };
  try {
    for (;;) {
      const records = await d.bridge.chunks(row.id, from, CHUNKS_MAX);
      if (!records.length) { opener.abort(); d.alerts.raise("call_body_bad", { reason: "short" }); wipeAll(); return null; }
      for (const r of records) {
        const pt = opener.push(r.seq, r.data);
        from = r.seq + 1;
        if (pt === null) {
          const sum = opener.finish();
          const payload = Buffer.concat(parts, size);
          wipeAll();
          return { payload, ts: sum.ts };
        }
        size += pt.length;
        if (size > PAYLOAD_MAX) { opener.abort(); pt.fill(0); d.alerts.raise("call_body_bad", { reason: "size" }); wipeAll(); return null; }
        parts.push(pt);
      }
    }
  } catch (e) {
    opener.abort();
    wipeAll();
    if (e instanceof CallWireError) { d.alerts.raise("call_body_bad"); return null; }
    d.log.warn("call_body_unreadable", { reason: e instanceof BridgeError ? e.code : "body_error" });
    return null;
  }
}

/** Step 9: the sealed answer to the edge; a network failure is retried for 30 s, 404 is not an error. */
async function deliver(d: ExecutorDeps, id: string, blob: Buffer): Promise<void> {
  const until = Date.now() + ANSWER_RETRY_MS;
  const every = d.answerRetryEveryMs ?? 2_000;
  for (;;) {
    try {
      if (!(await d.bridge.answer(id, blob))) d.log.info("call_answer_gone");
      return;
    } catch (e) {
      if (Date.now() + every >= until) { d.log.warn("call_answer_failed", { reason: e instanceof BridgeError ? e.code : "answer_error" }); return; }
      await new Promise((r) => setTimeout(r, every));
    }
  }
}

async function ack(d: ExecutorDeps, id: string): Promise<void> {
  try { await d.bridge.ack([id]); }
  catch (e) { d.log.warn("call_ack_failed", { reason: e instanceof BridgeError ? e.code : "ack_error" }); }
}

async function c2On(d: ExecutorDeps): Promise<boolean> {
  try { return d.c2Enabled ? await d.c2Enabled() : true; }
  catch { return true; }
}

/** One pulled row from the edge to its answer. Returns what happened, for the counters and the tests. */
export async function handleCall(d: ExecutorDeps, row: CallRow): Promise<"answered" | "no_answer"> {
  const now = (d.now ?? Date.now)();
  let opened: OpenedCall;
  try { opened = openCall(row, d.callKey, d.signKeys(), now); }
  catch (e) { d.alerts.raise(alertOf(e)); return "no_answer"; }
  const reply = opened.reply;
  let sealed = false;
  let payload: Buffer | null = null;
  try {
    // 5. the age, or writing from outside off for a call with a body: the body is not read, but the gateway is asked with
    // the head alone — it claims the id and records the refusal (expired, unreachable or c2_off; calls.md 8.2), so a later
    // delivery of the same envelope gets the same answer and never runs
    let head: GatewayHead;
    if (opened.age || (opened.request.kind === "call" && opened.request.body && !(await c2On(d)))) {
      if (opened.age === "clock") d.alerts.raise("call_edge_clock");
      const { body: _body, body_ts: _bodyTs, ...bare } = gatewayHead(opened) as GatewayHead & { body?: unknown; body_ts?: unknown };
      head = bare as GatewayHead;
    } else {
      let bodyTs: number | undefined;
      if (opened.request.body) {
        const b = await readBody(d, row);
        if (!b) return "no_answer";
        payload = b.payload;
        bodyTs = b.ts;
      }
      head = gatewayHead(opened, bodyTs);
    }
    await ack(d, row.id);
    const out = await d.gateway.send(row.id, head, payload ?? undefined);
    if ("none" in out) { d.log.info("call_not_answered", { reason: out.none }); return "no_answer"; }
    const { v: _v, ...answer } = out.answer;
    let blob: Buffer;
    try { blob = sealCallAnswer(reply, answer as never); }
    catch (e) { d.log.error("call_answer_unsealable", { reason: e instanceof CallWireError ? e.code : "seal_error" }); return "no_answer"; }
    finally { sealed = true; }
    await deliver(d, row.id, blob);
    return "answered";
  } finally {
    payload?.fill(0);
    if (!sealed) reply.key.fill(0);
  }
}

export interface PullerOptions {
  waitSec?: number;
  backoffMinMs?: number;
  backoffMaxMs?: number;
  /** pause with no bridge (not configured, the lane off, no keys) */
  idleMs?: number;
}

/**
 * The pull loop: long poll for as many calls as there are free places, each call handled in its own task. A call with a
 * body waits for one of the two body places; it holds one of the four places while it waits. A fresh bridge each turn:
 * a change of edge.bridge_url, of the switch or of the anchors applies without restart.
 */
export class CallsPuller {
  private stopped = true;
  private inflight = 0;
  private bodyInflight = 0;
  private readonly bodyWaiters: (() => void)[] = [];
  private loop: Promise<void> | null = null;
  private abort: AbortController | null = null;
  private wake: (() => void) | null = null;
  private readonly tasks = new Set<Promise<void>>();

  constructor(
    private readonly deps: () => ExecutorDeps | null,
    private readonly log: Logger,
    private readonly o: PullerOptions = {},
  ) {}

  start(): void {
    if (!this.stopped) return;
    this.stopped = false;
    this.loop = this.run();
  }

  async stop(): Promise<void> {
    this.stopped = true;
    this.abort?.abort();
    this.wake?.();
    await this.loop;
    await Promise.allSettled([...this.tasks]);
  }

  /** places in use (tests, heartbeat) */
  get busy(): { calls: number; bodies: number } { return { calls: this.inflight, bodies: this.bodyInflight }; }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => {
      const done = () => { clearTimeout(t); this.wake = null; resolve(); };
      const t = setTimeout(done, ms);
      this.wake = done;
    });
  }

  private async run(): Promise<void> {
    const min = this.o.backoffMinMs ?? 1_000, max = this.o.backoffMaxMs ?? 30_000;
    let backoff = min;
    while (!this.stopped) {
      const d = this.deps();
      if (!d) { await this.sleep(this.o.idleMs ?? 15_000); continue; }
      const free = CAPACITY - this.inflight;
      if (free <= 0) { await this.sleep(500); continue; }
      this.abort = new AbortController();
      let rows: CallRow[];
      const t0 = Date.now();
      try {
        rows = await d.bridge.pull(free, this.o.waitSec ?? 25, this.abort.signal);
        backoff = min;
      } catch (e) {
        if (this.stopped) break;
        this.log.warn("bridge_pull_failed", { reason: e instanceof BridgeError ? e.code : "bridge_error", status: e instanceof BridgeError ? e.status : null });
        await this.sleep(backoff);
        backoff = Math.min(max, backoff * 2);
        continue;
      } finally {
        this.abort = null;
      }
      if (rows.length > free) { this.log.warn("bridge_pull_oversized", { rows: rows.length, max: free }); rows = rows.slice(0, free); }
      // an empty answer that came at once: the relay did not wait — a pause, never a hot loop
      if (!rows.length && Date.now() - t0 < 1_000) await this.sleep(min);
      for (const row of rows) this.track(this.process(d, row));
    }
  }

  private track(p: Promise<void>): void {
    this.tasks.add(p);
    void p.finally(() => { this.tasks.delete(p); this.wake?.(); });
  }

  private async bodyPlace(): Promise<void> {
    if (this.bodyInflight < BODY_CAPACITY) { this.bodyInflight++; return; }
    await new Promise<void>((r) => this.bodyWaiters.push(r));
    this.bodyInflight++;
  }

  private releaseBody(): void {
    this.bodyInflight--;
    this.bodyWaiters.shift()?.();
  }

  private async process(d: ExecutorDeps, row: CallRow): Promise<void> {
    this.inflight++;
    const body = row.body !== undefined;
    try {
      if (body) await this.bodyPlace();
      await handleCall(d, row);
    } catch (e) {
      this.log.error("call_failed", { reason: e instanceof BridgeError ? e.code : "call_error" });
    } finally {
      if (body) this.releaseBody();
      this.inflight--;
    }
  }
}
