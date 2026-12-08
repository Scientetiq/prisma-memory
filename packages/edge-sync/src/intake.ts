// memory-intake: intake from the edge. Here only the edge logs: every 10 s
// POST /v1/logs/pull {max: 1000} → INSERT audit_events (event_type 'edge_event') into memory_audit → POST /v1/logs/ack.
// Connections and the back channel: intake/edge-connections.ts (its own loop next to this one); log parsing is this
// same handler with the same event type; envelopes come in a later stage.
//
// The log gets only the event code and fields of the closed list LOG_FIELDS (safeLogFields): the edge sends no content,
// but the intake does not trust it and drops all that does not look like a code or id. The edge is not trusted on time,
// people: event time is intake time (edge time is details.edge_at), the actor is the system (edge person_id in details),
// an event without a positive integer id is not written or confirmed. A retry after a failed ack does not double: ids
// written but not confirmed are kept until a successful ack (after a restart one batch may repeat).
import { safeLogFields, type EdgeLogItem } from "@memory/wire/common";
import { detectRunMode, registerInstanceLocale, registerInstanceProduct } from "@memory/shared";
import type pg from "pg";
import { auditReplyInvalid, REPLY_INVALID_ALERT_EVERY_MS, type Bridge, type ReplyInvalidWrite } from "./lib/bridge-client.ts";
import { boot, isMainModule, stopSignal, type BootDeps } from "./lib/boot.ts";
import { errorCode, type Log } from "./lib/log.ts";
import { runLoop } from "./lib/loop.ts";
import { makePool } from "./lib/pg.ts";
import { innerLocaleSettings, readInnerSettings, type InnerSettings } from "./lib/settings.ts";
import { EdgeConnections, PgEdgeConnStore } from "./intake/edge-connections.ts";
import { edgeNetworksSeen, withConnectionNetworks } from "./intake/edge-events.ts";

export const PROCESS = "memory-intake";
export const SERVICE = "intake";
export const ROLE = "memory_intake";
export const VERSION = "1b";
export const PULL_MAX = 1000;
export const PULL_INTERVAL_MS = 10_000;
const CODE = /^[a-z][a-z0-9_]{0,63}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const IP_PREFIX = /^[0-9a-f.:]{2,39}\/[0-9]{1,3}$/;

/** A log row for audit_events. */
export interface EdgeEventRow {
  at: string;
  instanceId: string;
  details: Record<string, string | number | boolean | null>;
}

export interface IntakeStore {
  insert(rows: EdgeEventRow[]): Promise<void>;
  heartbeat(version: string, runMode: string, instanceId: string | null): Promise<void>;
}

export class PgIntakeStore implements IntakeStore {
  constructor(private readonly control: pg.Pool, private readonly audit: pg.Pool, private readonly log?: Log) {}

  async insert(rows: EdgeEventRow[]): Promise<void> {
    if (!rows.length) return;
    await this.audit.query(
      `INSERT INTO audit_events (at, instance_id, event_type, principal_type, details)
       SELECT x.at, x.instance_id, 'edge_event', 'system', x.details
         FROM jsonb_to_recordset($1::jsonb) AS x(at timestamptz, instance_id text, details jsonb)`,
      [JSON.stringify(rows.map((r) => ({ at: r.at, instance_id: r.instanceId, details: r.details })))]);
    await edgeNetworksSeen(this.control, rows, this.log);   // connection networks for the new-network alarm; failure logged
  }

  async heartbeat(version: string, runMode: string, instanceId: string | null): Promise<void> {
    await this.control.query("SELECT service_heartbeat('intake', $1, $2, '{}'::jsonb, $3)", [version, runMode, instanceId]);
  }
}

/** An edge event id fits for writing and confirming: a positive integer. */
export const edgeIdOk = (id: unknown): id is number => typeof id === "number" && Number.isSafeInteger(id) && id > 0;

/**
 * Edge event → log row: code, edge event id, connection, person, address prefix and fields from the closed list.
 * Row time is the intake time; the edge time is edge_at (ISO) or null.
 */
export function eventRow(it: EdgeLogItem, instanceId: string, now: Date = new Date()): EdgeEventRow | null {
  if (!it || typeof it !== "object" || !edgeIdOk(it.id) || typeof it.code !== "string" || !CODE.test(it.code)) return null;
  const edgeAt = typeof it.at === "string" ? new Date(it.at) : null;
  const person = typeof it.person_id === "string" && UUID.test(it.person_id) ? it.person_id : null;
  const conn = typeof it.connection_id === "string" && UUID.test(it.connection_id) ? it.connection_id : null;
  const ip = typeof it.ip_prefix === "string" && IP_PREFIX.test(it.ip_prefix) ? it.ip_prefix : null;
  const { fields } = safeLogFields(it.detail && typeof it.detail === "object" && !Array.isArray(it.detail) ? it.detail : {});
  return {
    at: now.toISOString(),
    instanceId,
    details: { ...fields, code: it.code, edge_id: it.id, edge_at: edgeAt && !Number.isNaN(edgeAt.getTime()) ? edgeAt.toISOString() : null,
               connection_id: conn, person_id: person, ip_prefix: ip },
  };
}

export interface IntakeDeps {
  store: IntakeStore;
  bridge: (url: string) => Bridge;
  settings: () => Promise<InnerSettings>;
  log: Log;
  runMode?: () => string;
  /** Where the relay_edge_reply_invalid alarm of a log reply off the contract goes (the audit log); none: the log line only. */
  alarm?: ReplyInvalidWrite;
  now?: () => number;
}

export class Intake {
  private bridgeUrl = "";
  private bridgeInst: Bridge | null = null;
  /** written to the log, ack not passed yet */
  private unacked = new Set<number>();
  private notConfigured = false;
  private instanceId: string | null = null;
  private alarmAt = -Infinity;
  private alarmSuppressed = 0;

  constructor(private readonly d: IntakeDeps) {}

  /**
   * A log reply off the contract: the relay_edge_reply_invalid alarm (log line and audit row, high), at most once in
   * REPLY_INVALID_ALERT_EVERY_MS; the repeats in between are counted in suppressed of the next line.
   */
  private replyInvalid(reason: "max_rows" | "malformed", have: number): void {
    const t = (this.d.now ?? Date.now)();
    if (t - this.alarmAt < REPLY_INVALID_ALERT_EVERY_MS) {
      this.alarmSuppressed++;
      return;
    }
    this.alarmAt = t;
    const kind = "/v1/logs";
    this.d.log("error", "relay_edge_reply_invalid", { kind, reason, have, limit: PULL_MAX, ...(this.alarmSuppressed ? { suppressed: this.alarmSuppressed } : {}) });
    this.alarmSuppressed = 0;
    this.d.alarm?.({ kind, reason }).catch((e: unknown) =>
      this.d.log("error", "alarm_write_failed", { code: "relay_edge_reply_invalid", error_code: errorCode(e) }));
  }

  private bridge(url: string): Bridge {
    if (!this.bridgeInst || url !== this.bridgeUrl) {
      this.bridgeInst?.close();
      this.bridgeInst = this.d.bridge(url);
      this.bridgeUrl = url;
    }
    return this.bridgeInst;
  }

  /** One pass: fetch, write, confirm. Returns the number of confirmed events (a full batch: again at once). */
  async pullOnce(): Promise<number> {
    const s = await this.d.settings();
    this.instanceId = s.instanceId;
    const url = s.str("edge.bridge_url");
    if (!url) {
      if (!this.notConfigured) this.d.log("info", "bridge_not_configured", { process: PROCESS });
      this.notConfigured = true;
      return 0;
    }
    this.notConfigured = false;
    const b = this.bridge(url);
    const reply = await b.logsPull(PULL_MAX);
    const all = (reply as { items?: unknown } | null)?.items;
    if (!Array.isArray(all)) {
      this.replyInvalid("malformed", 0);
      throw Object.assign(new Error("bridge_reply_invalid"), { code: "bridge_reply_invalid" });
    }
    // More events than asked for: an alarm, and only the asked number is taken (each event is checked on its own, and
    // the rest stays on the edge for the next pull). Refusing the whole reply would stop intake for good.
    if (all.length > PULL_MAX) this.replyInvalid("max_rows", all.length);
    const items = all.length > PULL_MAX ? all.slice(0, PULL_MAX) : all;
    if (!items.length) return 0;
    // without a valid id an event can be neither written without doubling nor confirmed: it is dropped
    const valid = (items as EdgeLogItem[]).filter((it) => it && typeof it === "object" && edgeIdOk(it.id));
    const fresh = valid.filter((it) => !this.unacked.has(it.id));
    const now = new Date();
    const rows = fresh.map((it) => eventRow(it, s.instanceId ?? "core", now)).filter((r): r is EdgeEventRow => r !== null);
    await this.d.store.insert(rows);
    for (const it of fresh) this.unacked.add(it.id);
    const ids = valid.map((it) => it.id);
    if (ids.length) await b.logsAck(ids);
    for (const id of ids) this.unacked.delete(id);
    if (rows.length) this.d.log("info", "edge_forwarded", { count: rows.length });
    const dropped = items.length - rows.length - (valid.length - fresh.length);
    if (dropped > 0) this.d.log("warn", "edge_event_dropped", { count: dropped });
    // a full batch of valid ones: again at once; the edge returns invalid ones again, no retry loop on them
    return valid.length;
  }

  async heartbeatOnce(): Promise<void> {
    await this.d.store.heartbeat(VERSION, (this.d.runMode ?? (() => detectRunMode()))(), this.instanceId);
  }

  async run(signal: AbortSignal): Promise<void> {
    const err = (name: string) => (e: unknown): void => this.d.log("warn", `${name}_failed`, { error_code: errorCode(e) });
    await Promise.all([
      runLoop(() => this.pullOnce(), { intervalMs: PULL_INTERVAL_MS, signal, again: (n) => n === PULL_MAX, onError: err("intake") }),
      runLoop(() => this.heartbeatOnce(), { intervalMs: 30_000, signal, onError: err("heartbeat") }),
    ]);
    this.bridgeInst?.close();
  }
}

export interface MainDeps extends BootDeps {
  signal?: AbortSignal;
}

export async function main(deps: MainDeps = {}): Promise<number> {
  const b = boot(PROCESS, ROLE, deps);
  if (!b.ok) return b.exitCode;
  const { log, config, password } = b.boot;
  const pool = (database: "memory_control" | "memory_audit"): pg.Pool =>
    makePool({ host: config.pg.host, port: config.pg.port, database, user: ROLE, password, max: 2, application: PROCESS }, log);
  const control = pool("memory_control"), audit = pool("memory_audit");
  // the notice e-mails of the connections (edge-connections.ts) are written in the installation language, and their
  // subjects carry the name of the system; both follow each read of the settings
  registerInstanceLocale(innerLocaleSettings);
  registerInstanceProduct(innerLocaleSettings);
  // 502 edge_reply_invalid of the bridge: also as a log event; the worker raises the alarm with a mail
  b.boot.onReplyInvalid(auditReplyInvalid(audit, async () => (await readInnerSettings(control)).instanceId));
  try {
    const signal = deps.signal ?? stopSignal();
    const alarm = auditReplyInvalid(audit, async () => (await readInnerSettings(control)).instanceId);
    await Promise.all([new Intake({ store: new PgIntakeStore(control, audit, log), bridge: b.boot.makeBridge, settings: () => readInnerSettings(control), log, alarm }).run(signal),
      new EdgeConnections({ store: withConnectionNetworks(new PgEdgeConnStore(control, audit), control, async () => (await readInnerSettings(control)).instanceId, log), bridge: b.boot.makeBridge, settings: () => readInnerSettings(control), anchors: b.boot.anchors, log }).run(signal)]);
    return 0;
  } finally {
    await Promise.all([control.end(), audit.end()].map((p) => p.catch(() => undefined)));
  }
}

if (isMainModule(import.meta.url)) main().then((code) => { process.exitCode = code; });
