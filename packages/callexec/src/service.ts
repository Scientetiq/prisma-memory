// The running service: its settings (the view v_callexec_settings, the only table it reads), the anchors, the puller and
// the heartbeat. The heartbeat detail carries what «Readiness» of edge.c2_enabled needs (calls.md 12.2, point 3): the call
// key kids of the applied anchors whose private key the executor holds, and the edge-mcp signing keys the anchors carry;
// and the counts of the executor's alerts since the last heartbeat.
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import type pg from "pg";
import { detectRunMode } from "@memory/shared/credentials";
import type { EdgeAnchors } from "@memory/wire/common";
import { Alerts } from "./alerts.ts";
import { liveSignKeys, loadAnchors, usableCallKids, type AnchorsPaths } from "./anchors.ts";
import { RelayCallsClient } from "./bridge.ts";
import type { Credentials } from "./credentials.ts";
import { CallsPuller, type ExecutorDeps } from "./executor.ts";
import { GatewayClient } from "./gateway.ts";
import { PROCESS, type Logger } from "./log.ts";

export const HEARTBEAT_EVERY_MS = 30_000;

/**
 * The settings the executor reads; an unknown or broken value is the safe one (the switch off, no bridge). The lane runs
 * while writing from outside (c2_enabled) or search by meaning from outside (search_semantic) is on: the executor carries
 * every call the same way, and the gateway decides which tool each switch lets through.
 */
export interface CallexecSettings { c2_enabled: boolean; search_semantic: boolean; bridge_url: string }

/** Whether the lane runs: one of its two switches is on. */
export const laneWanted = (s: CallexecSettings): boolean => s.c2_enabled || s.search_semantic;

export async function readSettings(db: Pick<pg.Pool, "query">, instanceId: string): Promise<CallexecSettings> {
  const rows = (await db.query<{ key: string; value: unknown }>("SELECT key, value FROM v_callexec_settings WHERE instance_id = $1", [instanceId])).rows;
  const v = new Map(rows.map((r) => [r.key, r.value]));
  const url = v.get("bridge_url");
  return { c2_enabled: v.get("c2_enabled") === true, search_semantic: v.get("search_semantic") === true, bridge_url: typeof url === "string" ? url.trim() : "" };
}

/** The instance: MEMORY_INSTANCE_ID, else the only one the settings view shows. */
export async function resolveInstance(db: Pick<pg.Pool, "query">, wanted: string | null): Promise<string | null> {
  const ids = (await db.query<{ instance_id: string }>("SELECT DISTINCT instance_id FROM v_callexec_settings ORDER BY 1 LIMIT 2")).rows.map((r) => r.instance_id);
  if (wanted) return ids.includes(wanted) ? wanted : null;
  return ids.length === 1 ? ids[0]! : null;
}

export interface ServiceOptions {
  db: Pick<pg.Pool, "query">;
  instanceId: string;
  creds: Credentials;
  anchors: { anchors: EdgeAnchors; serial: number; rootSha256: string };
  anchorsPaths: AnchorsPaths;
  socketPath: string;
  version: string;
  log: Logger;
  now?: () => number;
}

/** The names, sizes and times of the anchor files: a change of any means the anchors are read again. */
export function anchorsFingerprint(p: AnchorsPaths): string {
  try {
    const files = [...readdirSync(p.anchorsDir).sort().map((f) => join(p.anchorsDir, f)), p.signersFile];
    return files.map((f) => { try { const s = statSync(f); return `${f}:${s.size}:${s.mtimeMs}`; } catch { return `${f}:-`; } }).join("|");
  } catch { return "unreadable"; }
}

export class Service {
  readonly alerts: Alerts;
  private anchors: EdgeAnchors;
  private serial: number;
  private root: string;
  private settings: CallexecSettings = { c2_enabled: false, search_semantic: false, bridge_url: "" };
  private readonly puller: CallsPuller;
  private readonly gateway: GatewayClient;
  private timer: NodeJS.Timeout | null = null;
  private bridgeOk: boolean | null = null;
  private anchorsSeen = "";

  constructor(private readonly o: ServiceOptions) {
    this.alerts = new Alerts(o.log);
    this.anchors = o.anchors.anchors;
    this.serial = o.anchors.serial;
    this.root = o.anchors.rootSha256;
    this.gateway = new GatewayClient({ socketPath: o.socketPath, token: o.creds.gatewayToken! });
    this.puller = new CallsPuller(() => this.deps(), o.log);
    this.anchorsSeen = anchorsFingerprint(o.anchorsPaths);
  }

  private now(): number { return (this.o.now ?? Date.now)(); }

  /** The executor's parts for this turn; null — the lane is dark (both switches off, no bridge, no certificate, no usable keys). */
  deps(): ExecutorDeps | null {
    const c = this.o.creds, now = this.now();
    if (!laneWanted(this.settings) || !this.settings.bridge_url || !c.bridgeCert || !c.bridgeKey) return null;
    if (!usableCallKids(this.anchors, c.callKeys, now).length || !liveSignKeys(this.anchors, now).length) return null;
    let bridge: RelayCallsClient;
    try {
      bridge = new RelayCallsClient({ url: this.settings.bridge_url, cert: c.bridgeCert, key: c.bridgeKey, pins: () => this.anchors.bridge.relay_cert_sha256 });
    } catch { return null; }
    const kids = new Set(usableCallKids(this.anchors, c.callKeys, now));
    return {
      bridge, gateway: this.gateway, alerts: this.alerts, log: this.o.log,
      callKey: (kid) => (kids.has(kid) ? c.callKeys.get(kid) : undefined),
      signKeys: () => liveSignKeys(this.anchors, this.now()),
      c2Enabled: async () => (await readSettings(this.o.db, this.o.instanceId)).c2_enabled,
    };
  }

  heartbeatDetail(): Record<string, unknown> {
    const now = this.now();
    return {
      call_kids: usableCallKids(this.anchors, this.o.creds.callKeys, now),
      sign_keys: liveSignKeys(this.anchors, now).length,
      anchors_serial: this.serial,
      anchors_root_sha256: this.root,
      bridge_cert: !!(this.o.creds.bridgeCert && this.o.creds.bridgeKey),
      bridge_ok: this.bridgeOk,
      gateway_socket: existsSync(this.o.socketPath),
      busy: this.puller.busy,
      alerts: this.alerts.snapshot(),
    };
  }

  async tick(): Promise<void> {
    // the anchors are read again when their files changed, without waiting for a signal (a rotation that retires a key)
    const seen = anchorsFingerprint(this.o.anchorsPaths);
    if (seen !== this.anchorsSeen) { this.anchorsSeen = seen; this.reloadAnchors(); }
    try { this.settings = await readSettings(this.o.db, this.o.instanceId); }
    catch (e) { this.o.log.warn("settings_unreadable", { sqlstate: (e as { code?: string }).code ?? null }); }
    const d = this.deps();
    this.bridgeOk = d ? await d.bridge.health() : null;
    const detail = this.heartbeatDetail();
    try {
      await this.o.db.query("SELECT service_heartbeat($1, $2, $3, $4::jsonb, $5)", [PROCESS, this.o.version.slice(0, 100), detectRunMode(), JSON.stringify(detail), this.o.instanceId]);
      this.alerts.commit(detail.alerts as Record<string, number>);
    } catch (e) {
      this.o.log.warn("heartbeat_failed", { sqlstate: (e as { code?: string }).code ?? null });
    }
  }

  reloadAnchors(): void {
    const r = loadAnchors(this.o.anchorsPaths);
    if (!r.ok) { this.o.log.error("anchors_reload_rejected", { reason: r.code }); return; }
    this.anchors = r.anchors; this.serial = r.serial; this.root = r.rootSha256;
    this.o.log.info("anchors_reloaded", { anchors_serial: r.serial });
  }

  async start(): Promise<void> {
    await this.tick();
    this.timer = setInterval(() => { void this.tick(); }, HEARTBEAT_EVERY_MS);
    this.timer.unref?.();
    this.puller.start();
  }

  async stop(): Promise<void> {
    if (this.timer) clearInterval(this.timer);
    await this.puller.stop();
  }
}
