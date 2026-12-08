// Pending sign-in check requests: at most 200 per process; HPKE contexts (the answer key) live
// only in memory, in PendingCheck of @memory/wire, until the answer or the timeout. The answer is signalled by a separate LISTEN
// login_answer connection (payload — the request id, set by the bridge's login.login_check_answer); the answer itself is read as a row by id.
// The wait is registered BEFORE the request is written: the answer cannot arrive before it is awaited. A process restart
// cuts the waiting requests with it; close wakes all of them with outcome closed — they get "try later".
// The liveness signal (ping) takes one of the 200 slots, no more: one at a time, every 3 s (up to 20 requests a
// minute; an answered row lives 60 s — up to 20 in login.checks, one batch of 32 for the bridge).
import type { EdgeEvents } from "@memory/edge-core";

/** How many requests the process awaits at once ("pending checks — 200 for the whole edge"). */
export const MAX_PENDING = 200;

export type WakeReason = "answer" | "timeout" | "closed";

/** Timer — a test seam: run fn after ms, return a cancel function. */
export type Timer = (fn: () => void, ms: number) => () => void;

export const realTimer: Timer = (fn, ms) => {
  const t = setTimeout(fn, ms);
  // the wait and reconnect timers do not keep the process alive: the HTTP listener does; after it closes the process exits
  t.unref?.();
  return () => clearTimeout(t);
};

export interface Waiter {
  /** Wait for the wake-up until ms; the answer wake-up comes by NOTIFY and may be false — then wait on. */
  wait(ms: number): Promise<WakeReason>;
  /** Stop waiting (the request was not written, the answer was read) — the slot is freed. */
  done(): void;
}

export class PendingChecks {
  private readonly waiters = new Map<string, { wake: ((r: WakeReason) => void) | null; notified: boolean }>();
  private closed = false;

  constructor(private readonly timer: Timer = realTimer, readonly max = MAX_PENDING) {}

  get size(): number { return this.waiters.size; }

  /** Take a slot for request id; no slots or the process is closing — null ("try later"). */
  reserve(id: string): Waiter | null {
    if (this.closed || this.waiters.size >= this.max || this.waiters.has(id)) return null;
    const slot: { wake: ((r: WakeReason) => void) | null; notified: boolean } = { wake: null, notified: false };
    this.waiters.set(id, slot);
    return {
      wait: (ms) => new Promise<WakeReason>((resolve) => {
        if (this.closed) return resolve("closed");
        if (slot.notified) {
          slot.notified = false;
          return resolve("answer");
        }
        let cancel = () => undefined as void;
        slot.wake = (r) => {
          slot.wake = null;
          cancel();
          resolve(r);
        };
        cancel = this.timer(() => slot.wake?.("timeout"), Math.max(0, ms));
      }),
      done: () => {
        this.waiters.delete(id);
      },
    };
  }

  /** NOTIFY login_answer with a request id: wake its wait (foreign and unknown ids are ignored). */
  notify(id: string): void {
    const slot = this.waiters.get(id);
    if (!slot) return;
    if (slot.wake) slot.wake("answer");
    else slot.notified = true;
  }

  /** Process close: all waiting — closed. */
  closeAll(): void {
    this.closed = true;
    for (const slot of this.waiters.values()) slot.wake?.("closed");
  }
}

/** LISTEN connection (a pg client from the edge_auth pool). */
export interface ListenConn {
  query(sql: string): Promise<unknown>;
  on(event: "notification", cb: (m: { channel: string; payload?: string }) => void): unknown;
  on(event: "error", cb: (e: Error) => void): unknown;
  release(err?: boolean | Error): void;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * Separate LISTEN login_answer connection: wakes waiting requests. Connection lost — the "unhealthy" flag (up = false)
 * until it reconnects: without the wake-up answers would come only on timeout.
 */
export class AnswerListener {
  up = false;
  private conn: ListenConn | null = null;
  private stopped = false;
  private retry: (() => void) | null = null;

  constructor(
    private readonly connect: () => Promise<ListenConn>,
    private readonly onAnswer: (id: string) => void,
    private readonly events: Pick<EdgeEvents, "emit">,
    private readonly timer: Timer = realTimer,
    private readonly retryMs = 2_000,
  ) {}

  async start(): Promise<void> {
    if (this.stopped || this.conn) return;
    let c: ListenConn | null = null;
    try {
      c = await this.connect();
      if (typeof c.on !== "function") throw new Error("listen");
      c.on("notification", (m) => {
        if (m.channel === "login_answer" && typeof m.payload === "string" && UUID.test(m.payload)) this.onAnswer(m.payload);
      });
      c.on("error", (e) => this.lost(e));
      await c.query("LISTEN login_answer");
      this.conn = c;
      this.up = true;
    } catch (e) {
      try {
        c?.release(e instanceof Error ? e : true);
      } catch { /* connection already closed */ }
      this.lost(null);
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
    this.events.emit("error", "oauth_store_failed", { kind: "listen" });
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
