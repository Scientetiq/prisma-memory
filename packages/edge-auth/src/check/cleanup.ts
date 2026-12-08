// Sign-in database cleanup on an edge-auth timer: every 10 s — check requests (answered more than 60 s ago, untaken for
// more than 30 s, taken without an answer for more than 60 s: the edge no longer waits for them); every 5 minutes —
// connections whose idle time (edge.connection_idle_days) or maximum lifetime is over are revoked with reason expired_idle
// and connection_revoked goes into the back channel (otherwise "My connections" inside would show a dead connection as
// live; at most EXPIRE_PER_ROUND per round, not written on a wrong schema version), then expired transactions, sessions
// and codes, tokens older than their lifetime + 1 day (function edge_token_gc). A request ciphertext with a password never stays in the database longer than a minute.
// A cleanup failure is an event and the next round; it does not affect sign-ins.
import type { EdgeEvents } from "@memory/edge-core";
import type { AsStore } from "../store/types.ts";
import type { CheckStore } from "./store.ts";

export const CHECKS_GC_EVERY_MS = 10_000;
/** Everything else — every 30th round (5 minutes). */
export const FULL_GC_EVERY_ROUNDS = 30;
/** How many expired connections to revoke per round. */
export const EXPIRE_PER_ROUND = 500;

export interface GcStore extends Pick<CheckStore, "gcChecks">, Pick<AsStore, "tx"> {
  gc(now: Date): Promise<number>;
}

export class Cleanup {
  private round = 0;
  private timer: ReturnType<typeof setInterval> | null = null;
  private running: Promise<void> | null = null;

  constructor(
    private readonly store: GcStore,
    private readonly events: Pick<EdgeEvents, "emit">,
    private readonly now: () => number = Date.now,
    /** wrong schema version — do not write into the edge database (back channel) */
    private readonly schemaOff: () => boolean = () => false,
  ) {}

  /** One cleanup round (tests call it directly). */
  async runOnce(): Promise<void> {
    const at = new Date(this.now());
    const full = this.round % FULL_GC_EVERY_ROUNDS === 0;
    this.round++;
    try {
      await this.store.gcChecks(at);
    } catch {
      this.events.emit("error", "oauth_store_failed", { kind: "gc_checks" });
    }
    if (!full) return;
    if (!this.schemaOff()) {
      try {
        const ids = await this.store.tx(async (t) => {
          const out = await t.expireConnections(at, EXPIRE_PER_ROUND);
          for (const id of out) await t.backchannel({ kind: "connection_revoked", body: { connection_id: id, reason: "expired_idle" } });
          return out;
        });
        for (const id of ids) this.events.emit("info", "connection_revoked", { connection_id: id, reason: "expired_idle" });
      } catch {
        this.events.emit("error", "oauth_store_failed", { kind: "gc_connections" });
      }
    }
    try {
      await this.store.gc(at);
    } catch {
      this.events.emit("error", "oauth_store_failed", { kind: "gc" });
    }
  }

  start(everyMs = CHECKS_GC_EVERY_MS): void {
    if (this.timer) return;
    this.timer = setInterval(() => {
      if (this.running) return;
      this.running = this.runOnce().finally(() => { this.running = null; });
    }, everyMs);
    this.timer.unref?.();
  }

  async stop(): Promise<void> {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    await this.running;
  }
}
