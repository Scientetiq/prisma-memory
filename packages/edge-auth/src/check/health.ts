// The "sign-in check unhealthy" flag. While it is set, ANY sign-in step gets
// "try later" after the floor — including a login the edge would refuse by itself ("not among the opted-in"). Otherwise
// during a failure the answers "did not opt in" (generic refusal) and "opted in" ("try later") would differ: an oracle of
// "who opted in". Reasons (the first in order goes into the event):
//   timeout     — a check answer did not arrive in time within the last 2 minutes;
//   answer_bad  — an answer did not open with its request key or broke the contract (forgery in the bridge) — also 2 minutes;
//   retry_all   — the check service answered retry_scope "all" (pause, global bind limit, directory unavailable) — for
//                 retry_after_ms: this way the edge learns of a pause at once, not through edge_meta; a retry answer to the
//                 liveness signal also lands here, but with its own deadline: until the next ok answer to a ping (pause
//                 lifted — sign-in opens within 3 s, not after the pause term), and no shorter than pingRetryHoldMs — two
//                 signal periods plus the answer timeout (a hold of retry_after_ms = 1.5 s is shorter than the 3 s period
//                 and would leave a window in which the answers of opted-in people and others differed again); a deadline
//                 from an answer to a password request is not cleared by a ping;
//   stalled     — the liveness signal (ping request) waits for an answer longer than the step floor (edge.login_step_floor_ms).
//                 While sign-in is open the process sends a ping every PING_EVERY_MS (at most one at a time; HealthMonitor.pulse):
//                 the edge learns of a bridge or service failure by itself, not from the first request of an opted-in
//                 person — otherwise in the first seconds of a failure others would get the generic refusal and opted-in
//                 people "try later". Only the ping counts: a long password bind to the directory is not a path failure;
//   paused      — edge_meta.settings.login_paused_until is in the future;
//   queue       — more untaken requests than edge.check_unhealthy_queue (counted once a second);
//   deadman     — the edge copy is stale: the watermark is older than θ (or there was none);
//   no_key      — no valid authcheck key in the anchors or no request signing key;
//   listener    — the LISTEN login_answer connection is lost;
//   store       — a request was not written into login.checks; set until the first successful probe write (polled once a second):
//                 only opted-in people can write requests, and without the flag their answer ("try later") would differ from
//                 the generic refusal to others while the database does not accept writes (disk, read only). A liveness
//                 signal not written keeps the flag until the next successful ping write, not the probe write (the probe uses kind 1:
//                 on a database without kind 7 it passes while the ping does not, and the flag would blink every 3 s);
//   db          — the database did not answer the queue count;
//   start       — no count yet (until the first database poll the check is closed).
// A change "healthy ↔ unhealthy" — events check_unhealthy_on {reason, queue} and check_unhealthy_off {seconds} — only while
// sign-in is on (the edge enabled from inside and edge.login_enabled = true): on a dark start there are no keys and the copy
// may be stale, but sign-in is closed anyway — a "sign-in check unhealthy" alarm would be noise. Sign-in switched on
// while a reason holds — one on event.
import type { EdgeEvents } from "@memory/edge-core";
import type { AsSettings } from "../settings.ts";
import type { CheckHealthSample } from "./store.ts";

export const UNHEALTHY_HOLD_MS = 2 * 60_000;
/** How often to send the liveness signal while sign-in is open. */
export const PING_EVERY_MS = 3_000;
/** Default step floor (edge.login_step_floor_ms) if the settings gave none. */
const FLOOR_DEFAULT_MS = 1_500;
/** Default answer timeout (edge.login_check_timeout_sec) if the settings gave none. */
const CHECK_TIMEOUT_DEFAULT_SEC = 8;
/** How long to trust a retry_scope "all" answer without a deadline (the contract forbids that, but an upper bound is needed). */
export const RETRY_ALL_MAX_MS = 10 * 60_000;

/**
 * Minimum time to keep the flag after a retry answer to a ping (answer timeout timeoutMs — edge.login_check_timeout_sec): two
 * signal periods plus the answer timeout. The next ping leaves PING_EVERY_MS after the previous one, its answer may take up to
 * the timeout (longer than the floor is already stalled), so there is no window between the hold and the next answer; ok on a ping lifts the hold.
 */
export const pingRetryHoldMs = (timeoutMs: number): number => 2 * PING_EVERY_MS + timeoutMs;

export type UnhealthyReason = "timeout" | "answer_bad" | "retry_all" | "stalled" | "paused" | "queue" | "deadman" | "no_key" | "listener" | "store" | "db" | "start";

/**
 * What the flag needs from the settings: whether sign-in is on (for events and the liveness signal), pause, queue threshold,
 * θ; step floor and answer timeout — for the liveness signal (absent — defaults).
 */
export type HealthSettings = Pick<AsSettings, "edgeOn" | "loginEnabled" | "loginPausedUntil" | "checkUnhealthyQueue" | "deadmanThetaSec">
  & Partial<Pick<AsSettings, "loginStepFloorMs" | "loginCheckTimeoutSec">>;

/** Send the liveness signal and wait for its outcome (CheckClient.ping); timeoutMs — answer timeout. */
export type Pinger = (timeoutMs: number) => Promise<unknown>;

export class CheckHealth {
  private timeoutUntil = 0;
  private badUntil = 0;
  private retryAllUntil = 0;
  /** retry_all deadline from a ping answer: the next ok on a ping clears it */
  private pingRetryUntil = 0;
  private sample: CheckHealthSample | null = null;
  private sampleFailed = false;
  private keyMissing = false;
  private listenerDown = false;
  private storeFailed = false;
  /** the liveness signal was not written into login.checks: only a successful write of the next ping clears it */
  private pingStoreFailed = false;
  private since: number | null = null;
  private lastReason: UnhealthyReason | null = null;
  /** when the liveness signal still awaiting an answer was sent (null — none) */
  private pingSentAt: number | null = null;
  private lastPingAt: number | null = null;
  private pinger: Pinger | null = null;

  constructor(private readonly events: Pick<EdgeEvents, "emit">, private readonly now: () => number = Date.now) {}

  noteTimeout(): void { this.timeoutUntil = this.now() + UNHEALTHY_HOLD_MS; }
  noteBadAnswer(): void { this.badUntil = this.now() + UNHEALTHY_HOLD_MS; }
  /** A retry_scope "all" answer (or retry to a ping — source ping): treat the check as unhealthy for ms. */
  retryAll(ms: number, source: "answer" | "ping" = "answer"): void {
    const until = this.now() + Math.min(RETRY_ALL_MAX_MS, Math.max(1, ms));
    if (source === "ping") {
      if (until > this.pingRetryUntil) this.pingRetryUntil = until;
    } else if (until > this.retryAllUntil) this.retryAllUntil = until;
  }
  /** An ok answer to a ping: the retry_all deadline brought by earlier pings is cleared. */
  pingOk(): void { this.pingRetryUntil = 0; }
  /** The encryption or request signing key is missing (true) or present again (false); true — the flag changed. */
  noKey(missing: boolean): boolean {
    const changed = this.keyMissing !== missing;
    this.keyMissing = missing;
    return changed;
  }
  listener(up: boolean): void { this.listenerDown = !up; }
  /** A request was not written: the store flag until a successful probe write. */
  noteStoreFailure(): void { this.storeFailed = true; }
  /** The probe write passed: the store flag is cleared (except an unwritten ping — only a ping write clears that). */
  storeOk(): void { this.storeFailed = false; }
  get storeDown(): boolean { return this.storeFailed; }
  /** The liveness signal was not written: the store flag until a successful ping write; true — the flag was just set (event). */
  notePingStoreFailure(): boolean {
    const changed = !this.pingStoreFailed;
    this.pingStoreFailed = true;
    return changed;
  }
  /** Who sends the liveness signal (CheckClient — at creation). */
  attachPinger(p: Pinger): void { this.pinger = p; }
  /** The liveness signal is written into login.checks and awaits an answer (this also clears the store flag of an unwritten ping). */
  pingSent(): void {
    this.pingSentAt = this.now();
    this.pingStoreFailed = false;
  }
  /** The outcome of the liveness signal is known (answer, timeout, process closing). */
  pingDone(): void { this.pingSentAt = null; }
  /**
   * Whether it is time to send the liveness signal, and send it: only while sign-in is open (the edge enabled from inside
   * and edge.login_enabled), at most every PING_EVERY_MS. The outcome is not awaited: the per-second poll does not wait on the answer.
   */
  pulse(s: HealthSettings): void {
    if (!this.pinger || !(s.edgeOn && s.loginEnabled)) return;
    const t = this.now();
    if (this.lastPingAt !== null && t - this.lastPingAt < PING_EVERY_MS) return;
    this.lastPingAt = t;
    void this.pinger((s.loginCheckTimeoutSec ?? CHECK_TIMEOUT_DEFAULT_SEC) * 1000).catch(() => undefined);
  }
  /** Per-second count: queue and copy age; null — the database did not answer. */
  observe(sample: CheckHealthSample | null): void {
    if (sample) {
      this.sample = sample;
      this.sampleFailed = false;
    } else this.sampleFailed = true;
  }

  /** The first active "unhealthy" reason or null; also the change events. */
  reason(s: HealthSettings): UnhealthyReason | null {
    const t = this.now();
    const smp = this.sample;
    const r: UnhealthyReason | null =
      t < this.timeoutUntil ? "timeout"
      : t < this.badUntil ? "answer_bad"
      : t < this.retryAllUntil || t < this.pingRetryUntil ? "retry_all"
      : this.pingSentAt !== null && t - this.pingSentAt > (s.loginStepFloorMs ?? FLOOR_DEFAULT_MS) ? "stalled"
      : s.loginPausedUntil !== null && s.loginPausedUntil > t ? "paused"
      : this.keyMissing ? "no_key"
      : this.listenerDown ? "listener"
      : this.storeFailed || this.pingStoreFailed ? "store"
      : this.sampleFailed ? "db"
      : !smp ? "start"
      : smp.queue > s.checkUnhealthyQueue ? "queue"
      : smp.ageMs === null || smp.ageMs > s.deadmanThetaSec * 1000 ? "deadman"
      : null;
    // events only while sign-in is on; the flag acts without them (sign-in steps are closed anyway while sign-in is off)
    if (s.edgeOn && s.loginEnabled) this.transition(r, t);
    return r;
  }

  private transition(r: UnhealthyReason | null, t: number): void {
    if (r !== null && this.since === null) {
      this.since = t;
      this.lastReason = r;
      // "start" is not an event: before the first count the process does not accept sign-ins yet
      if (r !== "start") this.events.emit("warn", "check_unhealthy_on", { reason: r, queue: this.sample?.queue ?? null });
    } else if (r === null && this.since !== null) {
      if (this.lastReason !== "start") this.events.emit("info", "check_unhealthy_off", { seconds: Math.round((t - this.since) / 1000) });
      this.since = null;
      this.lastReason = null;
    } else if (r !== null && this.lastReason === "start" && r !== "start") {
      this.lastReason = r;
      this.events.emit("warn", "check_unhealthy_on", { reason: r, queue: this.sample?.queue ?? null });
    }
  }
}

/**
 * Per-second poll: queue and copy age from the database, request keys, the LISTEN connection, after a write failure — a
 * probe write; then the reason under the current settings, so that a "healthy ↔ unhealthy" change reaches the log at once,
 * not with the first sign-in. After the poll the process timer calls pulse — the liveness signal; tick does not send it:
 * checks that call tick themselves see only the poll.
 */
export class HealthMonitor {
  private timer: ReturnType<typeof setInterval> | null = null;
  private running: Promise<void> | null = null;

  constructor(
    private readonly o: {
      health: CheckHealth;
      sample(): Promise<CheckHealthSample>;
      keysReady(): boolean;
      listenerUp(): boolean;
      /** a probe write of a request without a trace (throws if writing is impossible) */
      probeWrite(): Promise<void>;
      settings(): HealthSettings;
    },
  ) {}

  async tick(): Promise<void> {
    const { health } = this.o;
    let s: CheckHealthSample | null;
    try {
      s = await this.o.sample();
    } catch {
      s = null;
    }
    health.observe(s);
    this.o.keysReady();
    health.listener(this.o.listenerUp());
    if (health.storeDown) {
      try {
        await this.o.probeWrite();
        health.storeOk();
      } catch { /* writing is still impossible — the flag stays */ }
    }
    health.reason(this.o.settings());
  }

  /** Liveness signal if it is time (CheckHealth.pulse). */
  pulse(): void {
    this.o.health.pulse(this.o.settings());
  }

  start(everyMs = 1_000): void {
    if (this.timer) return;
    this.timer = setInterval(() => {
      if (this.running) return;
      this.running = this.tick().then(() => this.pulse()).finally(() => { this.running = null; });
    }, everyMs);
    this.timer.unref?.();
  }

  async stop(): Promise<void> {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    await this.running;
  }
}
