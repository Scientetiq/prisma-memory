// Per-address limits: token exchanges and authorization requests per minute per client address — from
// edge.login_ip_limits (token_per_min, authorize_per_min). The address is taken after the proxy (edge-core, proxy_cidrs); IPv4 — the address itself,
// IPv6 — the /64 network. Shared company NAT addresses (edge.nat_cidrs) get limits nat_multiplier times higher. Process memory
// only: a one-minute window, the counters do not survive a restart.
// Sign-in page limits — LoginLimits below: per address — failed sign-in steps in 15 min and distinct logins per hour
// (exceeded — "try later", the answer does not depend on the account); per login string — sign-in steps in 15 min (exceeded —
// the generic refusal "could not sign in", the same as for a wrong password). The login string is kept only as SHA-256.
// An address failure is reserved at the start of a step (like the account attempt reservation inside) and returned if the step did not end
// in a refusal: otherwise a burst of simultaneous steps from one address would all pass the limit check before any failure
// was counted (the check answer arrives after seconds).
import { createHash } from "node:crypto";
import { inCidr, parseIp, type Cidr } from "@memory/edge-core";

export type LimitKind = "token" | "authorize" | "register";

/** Counter key: the IPv4 address or the first 64 bits of IPv6; not an address — the common key "unknown". */
export function limitKey(ip: string | null): string {
  const b = ip ? parseIp(ip) : null;
  if (!b) return "unknown";
  if (b.length === 4) return b.join(".");
  return Buffer.from(b.subarray(0, 8)).toString("hex");
}

export class RateLimits {
  private windows = new Map<string, { start: number; n: number }>();

  constructor(private readonly now: () => number = Date.now, private readonly maxKeys = 100_000) {}

  /**
   * Count a request of kind kind from address ip against limit perMin; true — within the limit. An address in natCidrs — limit × multiplier.
   * The counter table is bounded: on overflow old windows are dropped.
   */
  take(kind: LimitKind, ip: string | null, perMin: number, natCidrs: readonly Cidr[] = [], multiplier = 1): boolean {
    const t = this.now();
    const b = ip ? parseIp(ip) : null;
    const limit = b && natCidrs.some((c) => inCidr(b, c)) ? perMin * multiplier : perMin;
    const key = `${kind}:${limitKey(ip)}`;
    const w = this.windows.get(key);
    if (!w || t - w.start >= 60_000) {
      if (this.windows.size >= this.maxKeys) this.sweep(t);
      this.windows.set(key, { start: t, n: 1 });
      return 1 <= limit;
    }
    w.n++;
    return w.n <= limit;
  }

  private sweep(t: number): void {
    for (const [k, w] of this.windows) if (t - w.start >= 60_000) this.windows.delete(k);
    // everything is fresh — drop the oldest half: memory matters more than limit accuracy under a flood of addresses
    if (this.windows.size >= this.maxKeys) {
      let drop = Math.ceil(this.windows.size / 2);
      for (const k of this.windows.keys()) {
        if (drop-- <= 0) break;
        this.windows.delete(k);
      }
    }
  }
}

/** Window of the sign-in page limits: failures and login string steps — 15 min, distinct logins per address — an hour. */
export const LOGIN_FAIL_WINDOW_MS = 15 * 60_000;
export const LOGIN_DISTINCT_WINDOW_MS = 60 * 60_000;

/** Login string key: SHA-256 (16 bytes hex) of the normalized string, otherwise of the trimmed lower-case string. */
export function loginKey(normalized: string | null, raw: string): string {
  return createHash("sha256").update(normalized ?? raw.trim().toLowerCase(), "utf8").digest("hex").slice(0, 32);
}

export interface LoginLimitValues {
  failedPer15min: number;
  loginsPerHour: number;
  loginStepsPer15min: number;
  natMultiplier: number;
}

/** Step pass: one address failure is already counted in advance; release — the step did not end in a refusal (ok, "try later"). */
export interface StepTicket { release(): void }

type Verdict = "ip" | "login" | StepTicket;

/** Sign-in page limits in process memory (fixed windows from the first event; bounded tables). */
export class LoginLimits {
  private fails = new Map<string, { start: number; n: number }>();
  private logins = new Map<string, { start: number; keys: Set<string> }>();
  private steps = new Map<string, { start: number; n: number }>();

  constructor(private readonly now: () => number = Date.now, private readonly maxKeys = 100_000) {}

  /**
   * Count a sign-in step from address ip for login string key and say whether to let it pass: "ip" — the address used up its failures or
   * distinct logins (answer "try later"); "login" — the login string used up its steps (generic refusal, the caller counts
   * the failure: failure); otherwise a pass with an address failure counted in advance (StepTicket). A refusal by address does not spend
   * the login string's step.
   */
  step(ip: string | null, key: string, lim: LoginLimitValues, natCidrs: readonly Cidr[] = []): Verdict {
    const t = this.now();
    const b = ip ? parseIp(ip) : null;
    const mult = b && natCidrs.some((c) => inCidr(b, c)) ? lim.natMultiplier : 1;
    const ipKey = limitKey(ip);
    const f = this.fails.get(ipKey);
    if (f && t - f.start < LOGIN_FAIL_WINDOW_MS && f.n >= lim.failedPer15min * mult) return "ip";
    let l = this.logins.get(ipKey);
    if (!l || t - l.start >= LOGIN_DISTINCT_WINDOW_MS) {
      this.room(this.logins, t, LOGIN_DISTINCT_WINDOW_MS);
      l = { start: t, keys: new Set() };
      this.logins.set(ipKey, l);
    }
    if (!l.keys.has(key)) {
      if (l.keys.size >= lim.loginsPerHour * mult) return "ip";
      l.keys.add(key);
    }
    const s = this.steps.get(key);
    if (!s || t - s.start >= LOGIN_FAIL_WINDOW_MS) {
      this.room(this.steps, t, LOGIN_FAIL_WINDOW_MS);
      this.steps.set(key, { start: t, n: 1 });
      if (1 > lim.loginStepsPer15min) return "login";
    } else {
      s.n++;
      if (s.n > lim.loginStepsPer15min) return "login";
    }
    const w = this.bump(ipKey, t);
    let released = false;
    return {
      release: () => {
        // return only into the same window it was taken from
        if (!released && this.fails.get(ipKey) === w && w.n > 0) w.n--;
        released = true;
      },
    };
  }

  /** A failed step from an address (generic refusal without a pass: the login string limit). */
  failure(ip: string | null): void {
    this.bump(limitKey(ip), this.now());
  }

  private bump(ipKey: string, t: number): { start: number; n: number } {
    const f = this.fails.get(ipKey);
    if (!f || t - f.start >= LOGIN_FAIL_WINDOW_MS) {
      this.room(this.fails, t, LOGIN_FAIL_WINDOW_MS);
      const w = { start: t, n: 1 };
      this.fails.set(ipKey, w);
      return w;
    }
    f.n++;
    return f;
  }

  /** A table slot: on overflow — remove expired windows, then the oldest half. */
  private room<V extends { start: number }>(m: Map<string, V>, t: number, windowMs: number): void {
    if (m.size < this.maxKeys) return;
    for (const [k, w] of m) if (t - w.start >= windowMs) m.delete(k);
    if (m.size >= this.maxKeys) {
      let drop = Math.ceil(m.size / 2);
      for (const k of m.keys()) {
        if (drop-- <= 0) break;
        m.delete(k);
      }
    }
  }
}
