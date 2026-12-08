// Service work after start: taking requests from the bridge, the local socket and background passes on timers.
//   settings              — every 60 s (a DB error keeps the old ones);
//   heartbeat             — every 30 s;
//   spray over many       — every 30 s (spray_alert, spray_pause);
//   directory sweep       — every edge.ad_sweep_min start to start (the first a minute after start), never two
//                           at once: a long sweep shortens the next pause (directory revoke — within 15 min);
//                           a shortened period moves the timer after the settings re-read (sooner);
//   idle fading           — hourly; cleanup of own tables — every 10 min;
//   post-grace cleanup    — hourly (second factor, factor/grace-sweep.ts).
// Anchors are re-read on SIGHUP (reloadAnchors): failing the check, the old ones stay, a code is logged.
import type { Server } from "node:http";
import { apiApp, listenSocket } from "./api.ts";
import { loadAnchors, type AnchorsPaths } from "./anchors.ts";
import { CheckPuller, RelayBridgeClient, REPLY_INVALID_ALERT_EVERY_MS, type BridgeClient } from "./bridge-client.ts";
import { SPRAY_EVERY_MS, sprayCheck } from "./budget/spray.ts";
import { handleCheck } from "./check/dispatch.ts";
import { runCleanup } from "./cleanup.ts";
import type { Core } from "./core.ts";
import { GRACE_SWEEP_EVERY_MS, runGraceSweep } from "./factor/grace-sweep.ts";
import { heartbeat, HEARTBEAT_EVERY_MS } from "./heartbeat.ts";
import { LINK_PAUSE_EVERY_MS, linkPauseExpire } from "./links.ts";
import { isAgents } from "./people.ts";
import { runSweep } from "./sweep.ts";

export const SETTINGS_EVERY_MS = 60_000;
export const CLEANUP_EVERY_MS = 600_000;
export const FIRST_SWEEP_AFTER_MS = 60_000;

export interface ServiceOptions {
  /** socket path; null — no socket (tests) */
  socketPath: string | null;
  anchorsPaths: AnchorsPaths;
  /** bridge client certificate and key from the secrets dir; none — no requests taken */
  bridgeCert: Buffer | null;
  bridgeKey: Buffer | null;
  /** bridge client stand-in (tests: a fake bridge) */
  bridge?: () => BridgeClient | null;
  /** turn off the background pass timers (tests call the passes) */
  timers?: boolean;
}

/** Pause to the next sweep: start to start — edge.ad_sweep_min minutes, however long the last one ran. */
export const nextSweepDelay = (sweepMin: number, elapsedMs: number): number => Math.max(0, sweepMin * 60_000 - elapsedMs);

/**
 * An earlier sweep after a settings re-read: edge.ad_sweep_min got smaller, and the term «start of the last sweep +
 * new period» comes before the timer already set — a new pause to the sweep (0 if the term passed); else null (leave the
 * timer). Without this a period cut from 15 to 1 minute took effect only after the earlier 15-minute
 * timer (a test run never saw the sweep). No first sweep yet — null.
 */
export const sooner = (lastStartMs: number | null, dueAtMs: number, sweepMin: number, nowMs: number): number | null => {
  if (lastStartMs === null) return null;
  const due = lastStartMs + sweepMin * 60_000;
  return due < dueAtMs ? Math.max(0, due - nowMs) : null;
};

export class Service {
  private server: Server | null = null;
  private readonly timers: NodeJS.Timeout[] = [];
  private sweepTimer: NodeJS.Timeout | null = null;
  /** when the set sweep timer fires and when the last sweep began (epoch ms; null — no sweep yet) */
  private sweepDueAt = 0;
  private lastSweepStart: number | null = null;
  private sweeping: Promise<unknown> | null = null;
  private relay: { url: string; client: RelayBridgeClient } | null = null;
  readonly puller: CheckPuller;
  private stopped = false;

  constructor(readonly core: Core, private readonly o: ServiceOptions) {
    // an edge database answer off contract (502 edge_reply_invalid) — a high alert, at most once in 10 minutes
    this.puller = new CheckPuller(o.bridge ?? (() => this.relayClient()), (row) => handleCheck(core, row), core.log, {
      onReplyInvalid: (call) => { void core.alerts.alert("relay_edge_reply_invalid", { kind: call }, { every: REPLY_INVALID_ALERT_EVERY_MS }); },
    });
  }

  /** Bridge client by edge.bridge_url now; a new address — a new client. */
  relayClient(): BridgeClient | null {
    const url = this.core.settings.edge().bridge_url;
    if (!url || !this.o.bridgeCert || !this.o.bridgeKey || !this.core.anchors) { this.relay = null; return null; }
    if (this.relay?.url === url) return this.relay.client;
    try {
      const client = new RelayBridgeClient({
        url, cert: this.o.bridgeCert, key: this.o.bridgeKey, pins: () => this.core.anchors?.bridge.relay_cert_sha256 ?? [],
      });
      this.relay = { url, client };
      return client;
    } catch {
      this.core.log.warn("bridge_url_invalid");
      this.relay = null;
      return null;
    }
  }

  async start(): Promise<void> {
    const c = this.core;
    if (this.o.socketPath) {
      this.server = await listenSocket(apiApp({ core: c, startSweep: () => this.startSweep() }), this.o.socketPath);
      c.log.info("socket_listening");
    }
    this.puller.start();
    if (this.o.timers === false) return;
    await this.safe("heartbeat_failed", () => heartbeat(c));
    this.every(SETTINGS_EVERY_MS, "settings_reload_failed", () => c.settings.load().then(() => this.sweepSooner()));
    this.every(HEARTBEAT_EVERY_MS, "heartbeat_failed", () => heartbeat(c));
    this.every(SPRAY_EVERY_MS, "spray_check_failed", () => sprayCheck(c.db, c.instanceId, c.now(), c.settings.edge(), c.alerts, isAgents(c) ? "agents" : "directory"));
    this.every(LINK_PAUSE_EVERY_MS, "link_pause_expire_failed", () => linkPauseExpire(c));
    this.every(CLEANUP_EVERY_MS, "cleanup_failed", () => runCleanup(c));
    this.every(GRACE_SWEEP_EVERY_MS, "grace_sweep_failed", () => runGraceSweep(c));
    this.scheduleSweep(FIRST_SWEEP_AFTER_MS);
  }

  private async safe(code: string, fn: () => Promise<unknown>): Promise<void> {
    try {
      await fn();
    } catch (e) {
      this.core.log.warn(code, { sqlstate: (e as { code?: string }).code ?? null, error: (e as Error)?.name ?? "error" });
    }
  }

  private every(ms: number, code: string, fn: () => Promise<unknown>): void {
    let running = false;
    const t = setInterval(() => {
      if (running || this.stopped) return;
      running = true;
      void this.safe(code, fn).finally(() => { running = false; });
    }, ms);
    t.unref();
    this.timers.push(t);
  }

  private scheduleSweep(ms: number): void {
    if (this.stopped) return;
    this.sweepDueAt = Date.now() + ms;
    this.sweepTimer = setTimeout(() => {
      const started = Date.now();
      this.sweepTimer = null;
      this.lastSweepStart = started;
      this.startSweep();
      void (this.sweeping ?? Promise.resolve()).finally(() =>
        this.scheduleSweep(nextSweepDelay(this.core.settings.edge().ad_sweep_min, Date.now() - started)));
    }, ms);
    this.sweepTimer.unref();
  }

  /** Settings re-read: the sweep period was cut — the timer moves to «start of the last + new period» (sooner). */
  sweepSooner(): void {
    if (!this.sweepTimer || this.sweeping || this.stopped) return;
    const ms = sooner(this.lastSweepStart, this.sweepDueAt, this.core.settings.edge().ad_sweep_min, Date.now());
    if (ms === null) return;
    clearTimeout(this.sweepTimer);
    this.scheduleSweep(ms);
  }

  /** Run a sweep now (stand socket, timer). false — a sweep already runs. */
  startSweep(): boolean {
    if (this.sweeping || this.stopped) return false;
    this.sweeping = this.safe("sweep_failed", () => runSweep(this.core)).finally(() => { this.sweeping = null; });
    return true;
  }

  /** Re-read anchors (SIGHUP). Failed — the old ones stay. */
  reloadAnchors(): boolean {
    const r = loadAnchors(this.o.anchorsPaths);
    if (!r.ok) {
      this.core.log.error("anchors_reload_rejected", { reason: r.code });
      return false;
    }
    this.core.setAnchors(r.anchors, r.serial, r.rootSha256);
    this.core.log.info("anchors_loaded", { serial: r.serial, rejected_signatures: r.rejected });
    return true;
  }

  async stop(): Promise<void> {
    this.stopped = true;
    for (const t of this.timers) clearInterval(t);
    if (this.sweepTimer) clearTimeout(this.sweepTimer);
    await this.puller.stop();
    await this.sweeping;
    if (this.server) await new Promise<void>((resolve) => this.server!.close(() => resolve()));
    this.server = null;
  }
}
