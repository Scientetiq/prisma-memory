// Edge limits in process memory, ahead of the database:
//   - auth failures on /mcp — at most 30 a minute per address. Only requests that reach the database count (a token
//     edge_at_…; no header, a mem_ key or a bad token the gate refuses alone). Window: a minute from the first
//     such request. Check and count agree: a request takes a slot before the gate (authAdmit); window failures plus
//     pending gate calls stay within the limit — a burst of parallel requests from one address lets at most
//     30 through to the database. After the 30th failure to the window end — 429 with no database call (token guessing
//     spares edge-pg), one auth_ip_throttled per window; slots held by pending gates — 429, Retry-After: 1, no event.
//     Shared company NAT addresses (edge.nat_cidrs) — limit ×10: many people behind one address. The same multiplier
//     as the login page's (edge.login_ip_limits.nat_multiplier, 1–100, default 10): edge.nat_cidrs is documented to apply
//     it to all per-address limits. IPv6 counts by its /64 (one client may hold any number of addresses there) and by
//     the /48 — a shared limit ×10 (guessing from many /64 of one /48);
//   - a token that passed the gate lately (GOOD_TOKEN_TTL_MS) reaches it even from a locked address: a shared address
//     (CGNAT, a guest network, the company NAT) or a neighbour's looping client does not lock out others. The gate asks
//     the database about it anyway (revocation is immediate); its 401 is an address failure and drops the token;
//   - after login, per person: at most 30 searches in a sliding minute and at most 4 concurrent
//     operations — tool calls and original downloads of all their connections together (the connection limit
//     edge.max_concurrent_per_connection, ConcurrencyLimits of limits.ts, applies apart);
//   - state only in process memory: a restart resets the counts, which is acceptable. At most maxKeys keys:
//     when full the oldest entries go, failure windows expired and unlocked first: the process does not grow under
//     address floods, and floods do not evict locked addresses.
// The numbers are the same for both security modes: these are code constants, not settings.
import type { EdgeClient } from "./hygiene.ts";
import { inCidr, parseCidr, parseIp, type Cidr } from "./ip.ts";
import type { EdgeEvents } from "./log.ts";

/** Auth failures per address and window; then 429 to its end. */
export const AUTH_FAILURES_PER_WINDOW = 30;
/** Failure multiplier for shared NAT addresses (edge.nat_cidrs) when edge.login_ip_limits.nat_multiplier is not set. */
export const NAT_MULTIPLIER = 10;
/** How many times the shared limit of an IPv6 /48 exceeds that of one /64. */
export const IPV6_48_MULTIPLIER = 10;
/** Searches per person in a sliding minute. */
export const SEARCHES_PER_MINUTE = 30;
/** Concurrent person operations (calls and original downloads over all connections). */
export const PERSON_CONCURRENCY = 4;
/** Limit window, ms. */
export const LIMIT_WINDOW_MS = 60_000;
/** Addresses and people kept in memory. */
export const LIMITER_MAX_KEYS = 100_000;
/** How many of the oldest locked windows a full table shelters from a flood of new addresses; also the bound of the walk for a place. */
const LOCKED_PASS_MAX = 1_024;
/** How long a gate-passed token is kept (to pass from a locked address), ms. */
export const GOOD_TOKEN_TTL_MS = 5 * 60_000;
/** How many such tokens to keep. */
export const GOOD_TOKEN_MAX = 10_000;

export type Throttle = { ok: true } | { ok: false; retryAfter: number };
export type PersonSlot = { ok: true; release: () => void } | { ok: false; limit: number };
/** Gate outcome: 401 (address failure), passed, other (database 503, fault). */
export type AuthOutcome = "failed" | "passed" | "other";
/**
 * Gate admission. ok — slot taken: settle once with the outcome (a repeat is harmless). Refused: failures — the address
 * used up the window's failures (Retry-After to the window end), busy — slots held by pending gates (Retry-After 1).
 */
export type AuthTicket = { ok: true; settle: (outcome: AuthOutcome) => void } | { ok: false; why: "failures" | "busy"; retryAfter: number };

/** Address key for counting: IPv4 — the address, IPv6 — the /64 network; not an address — null (not counted). */
export function addressKey(ip: string | null | undefined): string | null {
  const b = ip ? parseIp(ip) : null;
  if (!b) return null;
  if (b.length === 4) return b.join(".");
  return `${Buffer.from(b.subarray(0, 8)).toString("hex")}/64`;
}

/** Parsed edge.nat_cidrs of the settings snapshot: a non-list or non-network is skipped (a bad row breaks nothing). */
export function natCidrs(raw: unknown): Cidr[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((x) => {
    const c = typeof x === "string" ? parseCidr(x) : null;
    return c ? [c] : [];
  });
}

interface AuthWindow { start: number; n: number; pending: number; limit: number; notified: boolean }

/** Map with a size limit: when full, the oldest keys are removed (insertion order). */
function bounded<K, V>(m: Map<K, V>, max: number): void {
  if (m.size <= max) return;
  let extra = m.size - max;
  for (const k of m.keys()) {
    if (extra-- <= 0) break;
    m.delete(k);
  }
}

export class EdgeLimiter {
  private readonly auth = new Map<string, AuthWindow>();
  private readonly good = new Map<string, number>();
  private readonly searches = new Map<string, number[]>();
  private readonly inFlight = new Map<string, number>();
  private natRaw = "";
  private nat: Cidr[] = [];
  private natTimes = NAT_MULTIPLIER;

  constructor(private readonly events: EdgeEvents | null = null, private readonly now: () => number = Date.now,
              private readonly maxKeys = LIMITER_MAX_KEYS) {}

  /**
   * Shared NAT networks, multiplier from edge settings (edge_meta.settings.nat_cidrs, login_ip_limits.nat_multiplier);
   * networks parse on a list change only. Not an integer 1–100 — NAT_MULTIPLIER.
   */
  setNat(raw: unknown, multiplier?: unknown): void {
    this.natTimes = typeof multiplier === "number" && Number.isInteger(multiplier) && multiplier >= 1 && multiplier <= 100 ? multiplier : NAT_MULTIPLIER;
    const text = JSON.stringify(raw ?? null);
    if (text === this.natRaw) return;
    this.natRaw = text;
    this.nat = natCidrs(raw);
  }

  /** Failure limit of an address per window: ×nat_multiplier (default 10) for shared NAT. */
  authLimit(ip: string | null | undefined): number {
    const b = ip ? parseIp(ip) : null;
    return b && this.nat.some((c) => inCidr(b, c)) ? AUTH_FAILURES_PER_WINDOW * this.natTimes : AUTH_FAILURES_PER_WINDOW;
  }

  /** Count keys and limits: IPv4 — the address; IPv6 — its /64 and the shared /48 (×IPV6_48_MULTIPLIER). */
  private keysOf(ip: string | null | undefined): Array<{ key: string; limit: number }> {
    const b = ip ? parseIp(ip) : null;
    if (!b) return [];
    const limit = this.authLimit(ip);
    if (b.length === 4) return [{ key: b.join("."), limit }];
    return [{ key: `${Buffer.from(b.subarray(0, 8)).toString("hex")}/64`, limit },
            { key: `${Buffer.from(b.subarray(0, 6)).toString("hex")}/48`, limit: limit * IPV6_48_MULTIPLIER }];
  }

  private window(key: string, t: number): AuthWindow | null {
    const w = this.auth.get(key);
    if (!w) return null;
    if (t - w.start >= LIMIT_WINDOW_MS) {
      this.auth.delete(key);
      return null;
    }
    return w;
  }

  private open(key: string, limit: number, t: number): AuthWindow {
    let w = this.window(key, t);
    if (!w) {
      w = { start: t, n: 0, pending: 0, limit, notified: false };
      this.evictAuth(t);
      if (this.maxKeys >= 1) this.auth.set(key, w);
    }
    w.limit = limit;
    return w;
  }

  /** Full table: an expired window leaves first; otherwise the oldest settled window that is not locked — unless more than `pass` locked windows stand before it, then the oldest locked window leaves, so that new addresses taking turns keep their counts. A window with a place in flight leaves only when no other can. */
  private evictAuth(t: number): void {
    const maxExisting = this.maxKeys - 1;
    if (this.auth.size <= maxExisting) return;
    const pass = Math.min(LOCKED_PASS_MAX, Math.ceil(maxExisting / 2));
    let oldestLocked: string | undefined;
    let lockedCount = 0;
    for (const [k, w] of this.auth) {
      if (t - w.start >= LIMIT_WINDOW_MS) {
        this.auth.delete(k);
        return;
      }
      if (w.pending > 0) continue;
      if (w.n < w.limit) {
        this.auth.delete(k);
        return;
      }
      oldestLocked ??= k;
      lockedCount += 1;
      if (lockedCount > pass) break;
    }
    if (oldestLocked !== undefined) this.auth.delete(oldestLocked);
    else bounded(this.auth, maxExisting);
  }

  /** Token passed the gate lately (keyed by its hash; kept GOOD_TOKEN_TTL_MS since the last pass). */
  private isGood(tokenKey: string | null, t: number): boolean {
    if (!tokenKey) return false;
    const until = this.good.get(tokenKey);
    if (until === undefined) return false;
    if (until <= t) {
      this.good.delete(tokenKey);
      return false;
    }
    return true;
  }

  private noteGood(tokenKey: string, t: number): void {
    this.good.delete(tokenKey);
    this.good.set(tokenKey, t + GOOD_TOKEN_TTL_MS);
    bounded(this.good, GOOD_TOKEN_MAX);
  }

  /**
   * Before the token gate — only for requests that go to the database. tokenKey — the token hash (not the token): by it
   * a recently passed token is known — it reaches the gate without a slot even at the address limit. Others: window
   * failures at the limit — refusal failures to the window end (the first one writes auth_ip_throttled {ip_prefix,
   * count} — one event per address key per window); failures plus taken slots at the limit — refused as busy
   * (Retry-After 1, no event); else a slot is taken and settle frees it with the outcome.
   */
  authAdmit(client: Pick<EdgeClient, "ip" | "ipPrefix">, tokenKey: string | null = null): AuthTicket {
    const keys = this.keysOf(client.ip);
    const t = this.now();
    if (!keys.length) return { ok: true, settle: () => undefined };
    if (this.isGood(tokenKey, t)) {
      let once = false;
      return {
        ok: true,
        settle: (outcome) => {
          if (once) return;
          once = true;
          if (outcome === "passed") this.noteGood(tokenKey!, this.now());
          if (outcome !== "failed") return;
          this.good.delete(tokenKey!);
          for (const k of keys) this.open(k.key, k.limit, this.now()).n++;
        },
      };
    }
    let busy = false, retry = 0;
    for (const k of keys) {
      const w = this.window(k.key, t);
      if (!w) continue;
      w.limit = k.limit;
      if (w.n >= k.limit) {
        if (!w.notified) {
          w.notified = true;
          this.events?.emit("warn", "auth_ip_throttled", { ip_prefix: client.ipPrefix, count: w.n });
        }
        retry = Math.max(retry, Math.max(1, Math.ceil((w.start + LIMIT_WINDOW_MS - t) / 1000)));
      } else if (w.n + w.pending >= k.limit) busy = true;
    }
    if (retry) return { ok: false, why: "failures", retryAfter: retry };
    if (busy) return { ok: false, why: "busy", retryAfter: 1 };
    const held = keys.map((k) => {
      const w = this.open(k.key, k.limit, t);
      w.pending++;
      return { key: k.key, limit: k.limit, w };
    });
    let once = false;
    return {
      ok: true,
      settle: (outcome) => {
        if (once) return;
        once = true;
        const now = this.now();
        for (const h of held) {
          h.w.pending = Math.max(0, h.w.pending - 1);
          if (outcome === "failed") this.open(h.key, h.limit, now).n++;
        }
        if (outcome === "passed" && tokenKey) this.noteGood(tokenKey, now);
      },
    };
  }

  /** Count an address failure without a slot (tests, one-off cases): as settle("failed") after authAdmit. */
  authFailed(client: Pick<EdgeClient, "ip">): void {
    const t = this.now();
    for (const k of this.keysOf(client.ip)) this.open(k.key, k.limit, t).n++;
  }

  /** A person's search: at most limit in the last 60 s; refusal — Retry-After until a slot frees. */
  takeSearch(personId: string, limit = SEARCHES_PER_MINUTE): Throttle {
    const t = this.now();
    const from = t - LIMIT_WINDOW_MS;
    const log = (this.searches.get(personId) ?? []).filter((x) => x > from);
    if (log.length >= limit) {
      this.searches.set(personId, log);
      return { ok: false, retryAfter: Math.max(1, Math.ceil((log[0]! + LIMIT_WINDOW_MS - t) / 1000)) };
    }
    log.push(t);
    // fresh search to the end of the key order: long-idle searchers are evicted
    this.searches.delete(personId);
    this.searches.set(personId, log);
    bounded(this.searches, this.maxKeys);
    return { ok: true };
  }

  /** Person operation slot; release may be called repeatedly. */
  acquirePerson(personId: string, limit = PERSON_CONCURRENCY): PersonSlot {
    const cur = this.inFlight.get(personId) ?? 0;
    if (cur >= limit) return { ok: false, limit };
    this.inFlight.set(personId, cur + 1);
    let done = false;
    return {
      ok: true,
      release: () => {
        if (done) return;
        done = true;
        const n = (this.inFlight.get(personId) ?? 1) - 1;
        if (n <= 0) this.inFlight.delete(personId);
        else this.inFlight.set(personId, n);
      },
    };
  }

  /** How many operations of a person run now (tests, log). */
  personInFlight(personId: string): number {
    return this.inFlight.get(personId) ?? 0;
  }

  /** Keys the limiter holds (tests: memory does not grow). */
  get size(): { auth: number; searches: number; inFlight: number; good: number } {
    return { auth: this.auth.size, searches: this.searches.size, inFlight: this.inFlight.size, good: this.good.size };
  }
}
