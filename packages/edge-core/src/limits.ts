// Limits of concurrent calls at the edge: per connection — edge.max_concurrent_per_connection (from edge_meta with
// the anchors' clamp); per process — a total limit (no more calls than the database pool serves with a queue margin).
// Process memory only: counters live while a call runs and do not survive a restart — they need not.

export type AcquireResult = { ok: true; release: () => void } | { ok: false; scope: "connection" | "total"; limit: number };

export class ConcurrencyLimits {
  private readonly perConnection = new Map<string, number>();
  private total = 0;

  constructor(readonly totalLimit: number) {
    if (!Number.isInteger(totalLimit) || totalLimit < 1) throw new Error("ConcurrencyLimits: the total limit must be an integer of at least 1");
  }

  /** Take a call slot for the connection; a refusal names the limit and its value. release is safe to call again. */
  acquire(connectionId: string, limit: number): AcquireResult {
    const lim = Math.max(1, Math.floor(limit));
    const cur = this.perConnection.get(connectionId) ?? 0;
    if (cur >= lim) return { ok: false, scope: "connection", limit: lim };
    if (this.total >= this.totalLimit) return { ok: false, scope: "total", limit: this.totalLimit };
    this.perConnection.set(connectionId, cur + 1);
    this.total++;
    let done = false;
    return {
      ok: true,
      release: () => {
        if (done) return;
        done = true;
        this.total--;
        const n = (this.perConnection.get(connectionId) ?? 1) - 1;
        if (n <= 0) this.perConnection.delete(connectionId);
        else this.perConnection.set(connectionId, n);
      },
    };
  }

  inFlight(connectionId?: string): number {
    return connectionId === undefined ? this.total : this.perConnection.get(connectionId) ?? 0;
  }
}
