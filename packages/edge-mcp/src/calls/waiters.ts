// Waiting for answers of calls from outside (contracts/edge/calls.md 9.4, 9.5): at most 64 waiters in one edge-mcp
// process; the answer is signalled by a separate LISTEN call_answer connection (the payload is the call id, set by
// calls.call_answer of the bridge); the answer itself is read as a row by id. The model is the sign-in check of edge-auth
// (check/pending.ts): the wait is registered BEFORE the row is written, so an answer cannot arrive unawaited; a restart cuts
// the waiters with it; close wakes them all with "closed". While LISTEN is down a waiter looks at its row every second.
import type { EdgeEvents } from "@memory/edge-core";
import { CALLS_MAX_WAITING } from "@memory/wire/common";

export type WakeReason = "answer" | "timeout" | "closed";

/** Timer — a test seam: run fn after ms, return a cancel function. */
export type Timer = (fn: () => void, ms: number) => () => void;

export const realTimer: Timer = (fn, ms) => {
  const t = setTimeout(fn, ms);
  t.unref?.();
  return () => clearTimeout(t);
};

export interface CallWaiter {
  /** Wait for a wake-up until ms; an answer wake-up may be false — then look at the row and wait on. */
  wait(ms: number): Promise<WakeReason>;
  /** Stop waiting: the slot is freed. */
  done(): void;
}

interface Slot { wake: ((r: WakeReason) => void) | null; notified: boolean }

export class CallWaiters {
  private readonly slots = new Map<string, Slot>();
  private closed = false;

  constructor(private readonly timer: Timer = realTimer, readonly max = CALLS_MAX_WAITING) {}

  get size(): number { return this.slots.size; }
  /** The ids waited for now (the sweep does not withdraw them). */
  ids(): string[] { return [...this.slots.keys()]; }
  /** Whether another waiter fits. */
  get full(): boolean { return this.closed || this.slots.size >= this.max; }

  /** A slot for call id; full or closing — null (busy). */
  reserve(id: string): CallWaiter | null {
    if (this.full || this.slots.has(id)) return null;
    const slot: Slot = { wake: null, notified: false };
    this.slots.set(id, slot);
    return {
      wait: (ms) => new Promise<WakeReason>((resolve) => {
        if (this.closed) return resolve("closed");
        if (slot.notified) {
          slot.notified = false;
          return resolve("answer");
        }
        let cancel = (): void => undefined;
        slot.wake = (r) => {
          slot.wake = null;
          cancel();
          resolve(r);
        };
        cancel = this.timer(() => slot.wake?.("timeout"), Math.max(0, ms));
      }),
      done: () => {
        this.slots.delete(id);
      },
    };
  }

  /** NOTIFY call_answer with a call id: wake its waiter (unknown ids are ignored). */
  notify(id: string): void {
    const slot = this.slots.get(id);
    if (!slot) return;
    if (slot.wake) slot.wake("answer");
    else slot.notified = true;
  }

  /** Process close: every waiter — closed. */
  closeAll(): void {
    this.closed = true;
    for (const slot of this.slots.values()) slot.wake?.("closed");
  }
}

/** A LISTEN connection (a client of the edge_mcp pool). */
export interface ListenConn {
  query(sql: string): Promise<unknown>;
  on(event: "notification", cb: (m: { channel: string; payload?: string }) => void): unknown;
  on(event: "error", cb: (e: Error) => void): unknown;
  release(err?: boolean | Error): void;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** LISTEN call_answer: wakes waiters. Lost — up = false until it reconnects (waiters then look at their rows every second). */
export class CallAnswerListener {
  up = false;
  private conn: ListenConn | null = null;
  private connecting = false;
  private stopped = false;
  private retry: (() => void) | null = null;
  private reported = false;

  constructor(
    private readonly connect: () => Promise<ListenConn>,
    private readonly onAnswer: (id: string) => void,
    private readonly events: Pick<EdgeEvents, "emit">,
    private readonly timer: Timer = realTimer,
    private readonly retryMs = 2_000,
  ) {}

  /** Take the connection and LISTEN; also after stop (writing switched on again, switch.ts). */
  async start(): Promise<void> {
    if (this.conn || this.connecting) return;
    this.stopped = false;
    this.connecting = true;
    let c: ListenConn | null = null;
    try {
      c = await this.connect();
      c.on("notification", (m) => {
        if (m.channel === "call_answer" && typeof m.payload === "string" && UUID.test(m.payload)) this.onAnswer(m.payload);
      });
      c.on("error", (e) => this.lost(e));
      await c.query("LISTEN call_answer");
      // stopped while connecting: the connection goes back at once
      if (this.stopped) {
        try { c.release(true); } catch { /* already closed */ }
        return;
      }
      this.conn = c;
      this.up = true;
      this.reported = false;
    } catch (e) {
      try {
        c?.release(e instanceof Error ? e : true);
      } catch { /* already closed */ }
      this.lost(null);
    } finally {
      this.connecting = false;
    }
  }

  private lost(e: Error | null): void {
    const c = this.conn;
    this.conn = null;
    this.up = false;
    if (c) {
      try {
        c.release(e ?? true);
      } catch { /* already closed */ }
    }
    if (this.stopped || this.retry) return;
    // once per loss: a reconnect that keeps failing is not a new event every two seconds
    if (!this.reported) this.events.emit("warn", "calls_lane_unhealthy", { reason: "listen", seconds: Math.ceil(this.retryMs / 1000) });
    this.reported = true;
    this.retry = this.timer(() => {
      this.retry = null;
      void this.start();
    }, this.retryMs);
  }

  async stop(): Promise<void> {
    this.stopped = true;
    this.retry?.();
    this.retry = null;
    const c = this.conn;
    this.conn = null;
    this.up = false;
    if (c) {
      try {
        await c.query("UNLISTEN *");
      } catch { /* closing anyway */ }
      try {
        c.release(true);
      } catch { /* already closed */ }
    }
  }
}
