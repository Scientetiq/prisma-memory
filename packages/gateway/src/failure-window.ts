const WINDOW_MS = 15 * 60_000;
export const IN_FLIGHT_RETRY_SEC = 5;
export const ADDRESS_IN_FLIGHT_MAX = 50;
export const HISTORY_MAX = 100;

export type WindowCount = "window" | "run";
export type WindowLimit = readonly [key: string, limit: number, inFlightCap?: number, count?: WindowCount];
export type WindowRefusal = { wait: number; inFlight: false } | { wait: number; inFlight: true; key: string };

export class FailureWindow {
  private readonly hits = new Map<string, number[]>();
  private readonly pending = new Map<string, number>();
  private swept = 0;
  private readonly retainMs: number;
  constructor(private readonly windowMs = WINDOW_MS, retainMs = windowMs) { this.retainMs = Math.max(retainMs, windowMs); }
  private kept(key: string, now: number): readonly number[] {
    const xs = this.hits.get(key);
    if (!xs) return [];
    if (now - xs[xs.length - 1]! > this.retainMs) { this.hits.delete(key); return []; }
    return xs;
  }
  private live(key: string, now: number, windowMs: number, count: WindowCount = "window"): readonly number[] {
    const xs = this.kept(key, now);
    if (count === "window") return xs.filter((t) => now - t < windowMs);
    let i = xs.length;
    if (!i || now - xs[i - 1]! > windowMs) return [];
    while (i > 1 && xs[i - 1]! - xs[i - 2]! <= windowMs) i--;
    return xs.slice(i - 1);
  }
  private span(windowMs: number): number { return Math.min(Math.max(windowMs, 0), this.retainMs); }
  retryAfter(limits: readonly WindowLimit[], now = Date.now(), windowMs = this.windowMs): number {
    const w = this.span(windowMs);
    let wait = 0;
    for (const [key, limit, , count] of limits) {
      const xs = this.live(key, now, w, count);
      if (!(limit > 0 && xs.length >= limit)) continue;
      const left = count === "run" ? xs[xs.length - 1]! + w - now : xs[xs.length - limit]! + w - now;
      wait = Math.max(wait, count === "run" ? Math.floor(left / 1000) + 1 : Math.ceil(left / 1000));
    }
    return wait;
  }
  /**
   * A place for one attempt. A key is refused with a wait once its recorded failures reach the limit; recorded failures
   * and attempts in progress together are held under a cap (the limit, or inFlightCap when larger) and refused as in
   * flight above it. So the attempts in progress when the last allowed failure is recorded may still add theirs.
   */
  reserve(limits: readonly WindowLimit[], now = Date.now(), windowMs = this.windowMs): WindowRefusal | { release: () => void } {
    const w = this.span(windowMs);
    const wait = this.retryAfter(limits, now, w);
    if (wait > 0) return { wait, inFlight: false };
    const busy = limits.find(([key, limit, cap, count]) => limit > 0 && this.live(key, now, w, count).length + (this.pending.get(key) ?? 0) >= Math.max(limit, cap ?? limit));
    if (busy) return { wait: IN_FLIGHT_RETRY_SEC, inFlight: true, key: busy[0] };
    const keys = limits.map(([key]) => key);
    for (const k of keys) this.pending.set(k, (this.pending.get(k) ?? 0) + 1);
    let done = false;
    return { release: () => {
      if (done) return;
      done = true;
      for (const k of keys) { const n = (this.pending.get(k) ?? 1) - 1; if (n > 0) this.pending.set(k, n); else this.pending.delete(k); }
    } };
  }
  record(keys: string[], now = Date.now()): void {
    if (this.hits.size > 50_000 && now - this.swept > 10_000) { this.swept = now; for (const k of [...this.hits.keys()]) this.kept(k, now); }
    for (const k of keys) this.hits.set(k, [...this.kept(k, now), now].sort((a, b) => a - b).slice(-HISTORY_MAX));
  }
  snapshot(prefix: string, now = Date.now()): Record<string, number[]> {
    const out: Record<string, number[]> = {};
    for (const k of [...this.hits.keys()]) {
      if (!k.startsWith(prefix)) continue;
      const xs = this.kept(k, now);
      if (xs.length) out[k] = [...xs];
    }
    return out;
  }
  restore(entries: Readonly<Record<string, readonly number[]>>, now = Date.now()): number {
    let n = 0;
    for (const [k, raw] of Object.entries(entries)) {
      const xs = raw.filter((t) => Number.isFinite(t)).map((t) => Math.min(t, now));
      if (!xs.length || now - Math.max(...xs) > this.retainMs) continue;
      this.hits.set(k, [...this.kept(k, now), ...xs].sort((a, b) => a - b).slice(-HISTORY_MAX));
      n++;
    }
    return n;
  }
  get size(): number { return this.hits.size; }
  inFlight(key: string): number { return this.pending.get(key) ?? 0; }
  clear(keys: string[]): void { for (const k of keys) this.hits.delete(k); }
}

// Refusals by a sign-in limiter in the audit journal: the first refusal of a key in a 60-second window gets a row, the
// others in that window are only counted, and the next row of the key carries their number (details.suppressed) and the
// time of the first of them (details.suppressed_since). A key is the route + the client address + the kind of refusal,
// never the name typed, so a sender who varies the name still gets one row a minute. Every refused password and every
// sign-in goes to the audit journal (audit()) as an event of its own; only the limiter's own refusals are thinned. The
// decision is taken at once and the count is used up by it: the caller writes the row like any other journal row, and
// the journal never learns how that went. The counts live in the memory of the process and are bounded: when every
// keyed place holds a minute that has not ended, a refusal is counted under one entry for its route and kind, whose
// rows carry details.overflow and no name or address. A count parked in an overflow entry goes out with the next row of
// its route and kind once its minute has ended, in a row marked details.parked that stands for that count only. A
// pending count stays in memory, with no timed write, until a later refusal of its key (or of its route and kind)
// brings out its row; it is lost when the process restarts first or when that row is not written.

export const REFUSAL_JOURNAL_WINDOW_MS = 60_000;
export const REFUSAL_JOURNAL_KEYS_MAX = 10_000;

/** What a row adds to its details: the refusals counted since the previous row and when the first of them came. */
export interface RefusalRow { suppressed?: number; suppressed_since?: string; overflow?: true; parked?: true }
/** mono — a monotonic clock for the windows and for which refusal came first; wall — for suppressed_since only. */
export interface RefusalClock { mono(): number; wall(): number }
const systemClock: RefusalClock = { mono: () => performance.now(), wall: () => Date.now() };

/** Refusals counted and not yet reported: how many, and the first of them by monotonic time with its wall-clock time. */
interface Pending { count: number; firstMono: number; firstWall: number }
interface Entry extends Pending {
  readonly key: string; readonly route: string; readonly kind: string;
  /** When the current minute began (monotonic); its end is start + window. */
  start: number;
  /** open — a row was decided in this minute; waiting — the minute ended with refusals counted. */
  open: boolean;
  /** Bumped each time the entry joins the waiting queue: an older place of it in the queue no longer counts. */
  turn: number;
}

/** An array read from a maintained head: push at the end, take from the front, no iteration of a map. */
class Queue<T> {
  private items: T[] = [];
  private head = 0;
  get length(): number { return this.items.length - this.head; }
  push(x: T): void { this.items.push(x); }
  peek(): T | undefined { return this.items[this.head]; }
  shift(): T | undefined {
    const x = this.items[this.head];
    if (x === undefined) return undefined;
    this.items[this.head++] = undefined as T;
    if (this.head >= 1024 && this.head * 2 >= this.items.length) { this.items = this.items.slice(this.head); this.head = 0; }
    return x;
  }
  /** Keeps the items that still count; the caller pays one step per item. */
  keep(valid: (x: T) => boolean): number {
    const n = this.length;
    this.items = this.items.slice(this.head).filter(valid);
    this.head = 0;
    return n;
  }
}

const merge = (to: Pending, from: Pending): void => {
  if (from.count === 0) return;
  if (to.count === 0 || from.firstMono < to.firstMono) { to.firstMono = from.firstMono; to.firstWall = from.firstWall; }
  to.count += from.count;
};

/**
 * One map of keyed entries (at most maxKeys) and two queues in arrival order. `expiry` holds every open minute in the
 * order it began; the window is a constant, so that is the order the minutes end in, and only its head is looked at.
 * `waiting` holds the entries whose minute ended with a count, oldest first: at the bound its head gives its place and
 * its count goes to the overflow entry of its route and kind. An entry whose minute ended with nothing counted is
 * dropped. A live entry is never evicted.
 */
export class RefusalJournal {
  private readonly entries = new Map<string, Entry>();
  private readonly expiry = new Queue<{ entry: Entry; start: number }>();
  private readonly waiting = new Queue<{ entry: Entry; turn: number }>();
  private waitingCount = 0;
  private readonly overflow = new Map<string, Pending & { start: number }>();
  /** Queue items looked at (tests: the cost of a call). */
  steps = 0;
  private readonly windowMs: number;
  private readonly maxKeys: number;
  private readonly clock: RefusalClock;
  constructor(o: { windowMs?: number; maxKeys?: number; clock?: RefusalClock } = {}) {
    this.windowMs = o.windowMs ?? REFUSAL_JOURNAL_WINDOW_MS;
    this.maxKeys = o.maxKeys ?? REFUSAL_JOURNAL_KEYS_MAX;
    this.clock = o.clock ?? systemClock;
  }

  /**
   * One refusal: the rows to write now — none (counted for the next row of its key), its own row, or its own row and the
   * row of the overflow entry of its route and kind when that entry holds a count whose minute has ended (so a parked
   * count does not wait for the next overflow; at most one such row a minute). Synchronous, no I/O.
   */
  take(route: string, ip: string | null, kind: string): RefusalRow[] {
    const now = this.clock.mono();
    this.closeEnded(now);
    const key = refusalKey(route, ip, kind);
    const entry = this.entries.get(key);
    if (entry?.open) return this.count(entry, now);
    if (entry) {
      this.waitingCount--;
      return this.withParked(route, kind, now, this.begin(entry, now));
    }
    if (this.entries.size >= this.maxKeys) {
      this.makeRoom();
      if (this.entries.size >= this.maxKeys) return this.overflowed(route, kind, now);
    }
    const fresh: Entry = { key, route, kind, start: now, open: true, turn: 0, count: 0, firstMono: 0, firstWall: 0 };
    this.entries.set(key, fresh);
    return this.withParked(route, kind, now, this.begin(fresh, now));
  }

  /** Keys held; overflow entries apart. */
  get keyed(): number { return this.entries.size; }
  get overflowEntries(): number { return this.overflow.size; }

  private count(p: Pending, now: number): RefusalRow[] {
    if (p.count++ === 0) { p.firstMono = now; p.firstWall = this.clock.wall(); }
    return [];
  }

  // A keyed row is written: the overflow entry of its route and kind goes with it when it holds a count and its minute
  // ended. That row (details.parked) is no refusal of its own: it carries only the parked count.
  private withParked(route: string, kind: string, now: number, row: RefusalRow): RefusalRow[] {
    const parked = this.overflow.get(`${route}|${kind}`);
    if (!parked || parked.count === 0 || now - parked.start < this.windowMs) return [row];
    return [row, this.beginOverflow(parked, now, { parked: true })];
  }

  // A new minute for the entry: the row carries its count, which is used up here.
  private begin(entry: Entry, now: number): RefusalRow {
    const row = rowOf(entry, {});
    entry.open = true;
    entry.start = now;
    entry.count = 0;
    this.expiry.push({ entry, start: now });
    return row;
  }

  // Minutes end in the order they began: only the head of `expiry` is looked at.
  private closeEnded(now: number): void {
    for (let item = this.expiry.peek(); item; item = this.expiry.peek()) {
      this.steps++;
      if (now - item.start < this.windowMs) return;
      this.expiry.shift();
      const { entry } = item;
      if (!entry.open || entry.start !== item.start || this.entries.get(entry.key) !== entry) continue;
      entry.open = false;
      if (entry.count === 0) { this.entries.delete(entry.key); continue; }
      this.waiting.push({ entry, turn: ++entry.turn });
      this.waitingCount++;
      // places of entries that have since reopened stay in the queue until here: drop them once they are the majority
      if (this.waiting.length > 2 * this.waitingCount + 64) this.steps += this.waiting.keep((x) => this.isWaiting(x));
    }
  }

  private isWaiting(x: { entry: Entry; turn: number }): boolean {
    return !x.entry.open && x.entry.turn === x.turn && this.entries.get(x.entry.key) === x.entry;
  }

  // At the bound: the oldest entry with a count waiting gives its place; its count goes to the overflow entry of its kind.
  private makeRoom(): void {
    for (let item = this.waiting.shift(); item; item = this.waiting.shift()) {
      this.steps++;
      if (!this.isWaiting(item)) continue;
      this.entries.delete(item.entry.key);
      this.waitingCount--;
      merge(this.overflowEntry(item.entry.route, item.entry.kind), item.entry);
      return;
    }
  }

  private overflowEntry(route: string, kind: string): Pending & { start: number } {
    const key = `${route}|${kind}`;
    let entry = this.overflow.get(key);
    if (!entry) this.overflow.set(key, entry = { start: -Infinity, count: 0, firstMono: 0, firstWall: 0 });
    return entry;
  }

  // Every keyed place holds an open minute: the refusal is counted under one entry for its route and kind.
  private overflowed(route: string, kind: string, now: number): RefusalRow[] {
    const entry = this.overflowEntry(route, kind);
    if (now - entry.start < this.windowMs) return this.count(entry, now);
    return [this.beginOverflow(entry, now)];
  }

  private beginOverflow(entry: Pending & { start: number }, now: number, extra: { parked?: true } = {}): RefusalRow {
    const row = rowOf(entry, { overflow: true, ...extra });
    entry.start = now;
    entry.count = 0;
    return row;
  }
}

function rowOf(p: Pending, extra: RefusalRow): RefusalRow {
  return p.count > 0 ? { suppressed: p.count, suppressed_since: new Date(p.firstWall).toISOString(), ...extra } : { ...extra };
}

/** The one journal of the sign-in limiters of this process: local sign-in, its set-up steps, the directory sign-in. */
export const signInRefusals = new RefusalJournal();

/** The key of a refusal: route, client address (`?` when unknown), kind of refusal (the count limit, in flight, busy). */
export const refusalKey = (route: string, ip: string | null, kind: string): string => `${route}|${ip ?? "?"}|${kind}`;
