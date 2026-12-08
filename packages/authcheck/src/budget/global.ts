// Overall limit of directory requests from external login (edge.global_binds_per_min): a sliding minute in
// process memory (one service). Above it: retry later for all (retry_scope all, 10 s) and the alert global_binds_cap
// (medium, at most once in 10 min). It counts attempts past the directory-free steps: each reads the account
// state on the PDC and may reach bind.
const MINUTE_MS = 60_000;

export class GlobalBindCap {
  private stamps: number[] = [];

  /** Take a slot: true — ok; false — the minute limit is spent (no slot taken). */
  take(now: number, perMin: number): boolean {
    const from = now - MINUTE_MS;
    let i = 0;
    while (i < this.stamps.length && this.stamps[i]! <= from) i++;
    if (i) this.stamps.splice(0, i);
    if (this.stamps.length >= perMin) return false;
    this.stamps.push(now);
    return true;
  }

  /** Slots taken in the last minute. */
  used(now: number): number {
    return this.stamps.filter((t) => t > now - MINUTE_MS).length;
  }
}

export const GLOBAL_CAP_RETRY_MS = 10_000;
