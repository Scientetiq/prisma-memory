// memory-probe: probe of the external address and the synthetic sign-in. A compose
// service on the internal server (profile contour, own uid, read-only root, own key directory, network db-probe and egress
// only to the external listener of the shared proxy); the service probe of compose.edge-link.yaml.
//
// Start: credentials directory → start settings file (config.ts) → edge anchors (two signatures, no rollback) →
// the memory_probe role password. Any refusal: a log line with a code and exit 78 (EX_CONFIG: compose does not loop).
// Then every 30 s:
//   - settings from v_probe_settings and v_probe_connect;
//   - heartbeat service_heartbeat('memory-probe', …), always, also with flags off: without a fresh heartbeat with
//     mode system or container the panel will not enable edge.probe_enabled and edge.synthetic_login_enabled.
//     Settings not read: no heartbeat; a service that cannot see its settings does not work, and the silence shows
//     (service_silent with flags on, the panel will not enable them);
//   - probe: if on and due (edge.probe_interval_min): checks.ts checks, events probe_failed and probe_ok;
//     just enabled: the first pass at once, failure series anew (failures before disabling do not count);
//   - synthetic sign-in: if on and due (edge.synthetic_login_interval_min): first "edge answers",
//     then synthetic-login.ts; two failures in a row give synthetic_login_failed (high alarm), at most once an hour;
//     a success gives synthetic_login_ok. Just enabled: likewise, the first sign-in at once, failure count anew.
// Both go only through the external listener of the shared proxy (edge.probe_connect_addr, connect.ts). Empty: no
// external address: neither probe nor sign-in runs, no alarms or events; heartbeat idle = no_connect_addr, a log line
// once per state change (address set: idle cleared at once, even if anchors or connect then fail). An unfit address
// (internal, a trusted proxy, unresolved) fails the connect check. The probe has two edge hosts or one
// (anchors.ts): the sign-in host and the MCP host, each with its own transport to the same connect point.
// Password, code secret and personal sign-in link of the service account: files synthetic-ad-password,
// synthetic-totp-secret and synthetic-link in the key directory (mode 600, like every key file); read before each pass
// and each sign-in (replacing a file needs no restart), never logged. Without the link file the synthetic sign-in is
// "not set up" (heartbeat synthetic_state not_set_up, one log line on the change, no event, no alarm) and the probe
// runs only its root checks; a link file that is not a personal link of the anchors' MCP host fails the sign-in at
// step config (bad_link) and counts like any failure.
import { readFileSync } from "node:fs";
import { detectRunMode, poolMax } from "@memory/shared";
import type pg from "pg";
import { EX_CONFIG, isMainModule, stopSignal } from "../lib/boot.ts";
import { DEFAULT_CONFIG_PATH, parseArgs } from "../lib/config.ts";
import { CRED, credentialsDirectory, CredentialMissing, readCredOptional, readCredText } from "../lib/creds.ts";
import { errorCode, makeLog, type Log, type LogSink } from "../lib/log.ts";
import { runLoop } from "../lib/loop.ts";
import { makePool } from "../lib/pg.ts";
import { anchorPaths } from "../lib/anchors.ts";
import { anchoredTarget, loadProbeAnchors, otherHosts, separateMcp, type EdgeTarget, type ProbeAnchors } from "./anchors.ts";
import { HOUR_MS, innerNames, linkOf, ProbeStreaks, readSkillSums, runChecks, runIdentity, type CheckResult } from "./checks.ts";
import { DEFAULT_PROBE_CONFIG_PATH, loadProbeConfig } from "./config.ts";
import { resolveConnect, standName, type ConnectPoint, type ConnectReason, type ConnectResult, type Lookup } from "./connect.ts";
import { probeEvent } from "./events.ts";
import { transportsAt, type Transport, type TransportFor } from "./http.ts";
import { readProbeSettings, type ProbeSettings, type Queryable } from "./settings.ts";
import { syntheticLogin, type Loopback, type SyntheticResult } from "./synthetic-login.ts";

export const PROCESS = "memory-probe";
/** Service name in service_heartbeat and run_mode_flags. */
export const SERVICE = "memory-probe";
export const ROLE = "memory_probe";
export const VERSION = "1d";
export const TICK_MS = 30_000;
/** Key directory files of the synthetic sign-in. */
export const PROBE_CRED = { password: "synthetic-ad-password", totp: "synthetic-totp-secret", link: "synthetic-link" } as const;
/** How many synthetic sign-ins in a row must fail to raise the alarm. */
export const SYNTHETIC_FAILS_TO_ALERT = 2;

type RunMode = ReturnType<typeof detectRunMode>;

export interface ProbeDeps {
  db: Queryable;
  anchors: ProbeAnchors;
  log: Log;
  /** transports to the connect point (external listener of the shared proxy); each has its own host name */
  transport: (point: ConnectPoint) => TransportFor;
  /** stand: an internal connect address only for a stand edge host (config.ts stand) */
  stand?: boolean;
  /** resolving the connect address name (system DNS by default) */
  lookup?: Lookup;
  /** password, code secret and the personal sign-in link, read before each pass and each sign-in */
  secrets: () => { password: string | null; totp: string | null; link?: string | null };
  skillSums: () => Readonly<Record<string, string>> | null;
  runMode?: () => RunMode;
  now?: () => number;
  loopback?: () => Promise<Loopback>;
  sleep?: (ms: number) => Promise<void>;
}

export class Probe {
  private streaks = new ProbeStreaks();
  /** Flags of the last pass: enabling (after off) resets the term and the series of its check. */
  private wasProbe = false;
  private wasSynthetic = false;
  private lastProbeAt: number | null = null;
  private lastSyntheticAt: number | null = null;
  private syntheticFails = 0;
  private syntheticAlertAt: number | null = null;
  private lastProbeOk: boolean | null = null;
  private lastSyntheticOk: boolean | null = null;
  /** not_set_up: synthetic sign-in on, but no link file in the key directory; null otherwise */
  private syntheticState: "not_set_up" | null = null;
  /** Why probe and sign-in do not run though on (no external proxy address); null: they run or are off. */
  private idle: ConnectReason | null = null;
  private readonly now: () => number;

  constructor(private readonly d: ProbeDeps) {
    this.now = d.now ?? Date.now;
  }

  /** Heartbeat: start mode and what is on, without addresses and accounts. */
  async heartbeat(s: Pick<ProbeSettings, "instanceId" | "probeEnabled" | "syntheticEnabled"> | null): Promise<void> {
    const detail = { anchors_serial: this.d.anchors.serial, probe_enabled: s?.probeEnabled ?? false, synthetic_enabled: s?.syntheticEnabled ?? false,
                     probe_ok: this.lastProbeOk, synthetic_ok: this.lastSyntheticOk, synthetic_state: this.syntheticState, idle: this.idle };
    await this.d.db.query("SELECT service_heartbeat($1, $2, $3, $4::jsonb, $5)",
      [SERVICE, VERSION, (this.d.runMode ?? detectRunMode)(), JSON.stringify(detail), s?.instanceId ?? null]);
  }

  /**
   * One pass every 30 s: settings, heartbeat, then probe and sign-in on their terms. Settings not read: the pass
   * fails without a heartbeat: a fresh heartbeat of a service that can do nothing would hide that the probe is down.
   */
  async tick(): Promise<void> {
    const s = await readProbeSettings(this.d.db);
    if (s.probeEnabled && !this.wasProbe) { this.lastProbeAt = null; this.streaks = new ProbeStreaks(); this.lastProbeOk = null; }
    if (s.syntheticEnabled && !this.wasSynthetic) { this.lastSyntheticAt = null; this.syntheticFails = 0; this.syntheticAlertAt = null; this.lastSyntheticOk = null; }
    this.wasProbe = s.probeEnabled;
    this.wasSynthetic = s.syntheticEnabled;
    this.setIdle((s.probeEnabled || s.syntheticEnabled) && !s.connect.trim() ? "no_connect_addr" : null);
    await this.heartbeat(s);
    const now = this.now();
    if (s.probeEnabled && due(this.lastProbeAt, s.probeIntervalMin, now)) await this.probeOnce(s);
    if (s.syntheticEnabled && due(this.lastSyntheticAt, s.syntheticIntervalMin, now)) await this.syntheticOnce(s);
  }

  /** Change of the state "synthetic sign-in not set up" (no link file): a log line only on a change. */
  private setSyntheticState(state: "not_set_up" | null): void {
    if (state === this.syntheticState) return;
    this.syntheticState = state;
    if (state) this.d.log("warn", "synthetic_login_not_set_up", { reason: "no_link" });
    else this.d.log("info", "synthetic_login_set_up");
  }

  /** Change of the state "not running without an external address": a log line only on a change. */
  private setIdle(reason: ConnectReason | null): void {
    if (reason === this.idle) return;
    this.idle = reason;
    if (reason) this.d.log("warn", "probe_idle", { reason });
    else this.d.log("info", "probe_resumed");
  }

  /**
   * Edge host from the anchors and the connect point to it; else the reason (no address in it). Transports: to the
   * sign-in host and the MCP host (one host: the same). The stand allows an internal address only for stand names.
   */
  private async route(s: ProbeSettings): Promise<Route> {
    if (!s.connect.trim()) return { ok: false, step: "connect", reason: "no_connect_addr" };   // no address: anchors moot
    const t = anchoredTarget(this.d.anchors, s.baseUrl);
    if (!t.ok) return { ok: false, step: "anchors", reason: t.reason };
    const stand = this.d.stand === true && standName(t.target.mcp.host);
    const c: ConnectResult = await resolveConnect({ connect: s.connect, defaultPort: t.target.port, stand, targetHost: t.target.host,
                                                    trustedProxies: s.trustedProxies, ...(this.d.lookup ? { lookup: this.d.lookup } : {}) });
    if (!c.ok) return { ok: false, step: "connect", reason: c.reason };
    const at = this.d.transport(c.point);
    const auth = at({ host: t.target.host, port: t.target.port, verify: true });
    const mcp = separateMcp(t.target) ? at({ host: t.target.mcp.host, port: t.target.mcp.port, verify: true }) : auth;
    return { ok: true, target: t.target, at, auth, mcp };
  }

  async probeOnce(s: ProbeSettings): Promise<void> {
    this.lastProbeAt = this.now();
    const r = await this.route(s);
    if (!r.ok && r.reason === "no_connect_addr") {                     // no external address: probe off, not a failure
      this.setIdle("no_connect_addr");
      this.lastProbeOk = null;
      return;
    }
    // address not from the anchors or unfit connect point: the probe goes nowhere; that is the anchors/connect failure.
    // Got further: good anchors and connect go into the result too, their failure series resets
    const pass = (check: string) => ({ check, ok: true, reason: "ok", ms: 0 });
    const results: Array<Pick<CheckResult, "ok" | "reason" | "ms"> & { check: string }> = r.ok
      ? [pass("anchors"), pass("connect"),
         ...await runChecks({ transport: r.auth, mcpTransport: r.mcp, target: r.target, skillSums: this.d.skillSums(),
                              link: linkOf(this.d.secrets().link ?? null, r.target),
                              transportFor: r.at, otherHosts: otherHosts(this.d.anchors, r.target),
                              innerNames: innerNames(s.innerHosts, r.target, this.d.anchors.hosts.map((h) => h.host)), now: this.now })]
      : r.step === "connect" ? [pass("anchors"), { check: r.step, ok: false, reason: r.reason, ms: 0 }]
      : [{ check: r.step, ok: false, reason: r.reason, ms: 0 }];
    this.lastProbeOk = results.every((x) => x.ok);
    for (const x of results) if (!x.ok) this.d.log("warn", "probe_check_failed", { kind: x.check, reason: x.reason, ms: x.ms });
    for (const e of this.streaks.decide(results, this.now()))
      await this.event(s, e.code, e.code === "probe_failed" ? { check: e.check, reason: e.reason, ms: e.ms } : { ms: e.ms });
  }

  async syntheticOnce(s: ProbeSettings): Promise<SyntheticResult> {
    this.lastSyntheticAt = this.now();
    const route = await this.route(s);
    if (!route.ok && route.reason === "no_connect_addr") {             // no external address: no sign-in, not a failure
      this.setIdle("no_connect_addr");
      this.lastSyntheticOk = null;
      return { ok: false, step: "connect", reason: "no_connect_addr", ms: 0 };
    }
    const sec = this.d.secrets();
    if (!(sec.link ?? "").trim()) {                                     // no link file: not set up, not a failure
      this.setSyntheticState("not_set_up");
      this.lastSyntheticOk = null;
      return { ok: false, step: "config", reason: "no_link", ms: 0 };
    }
    this.setSyntheticState(null);
    let r: SyntheticResult;
    const link = route.ok ? linkOf(sec.link ?? null, route.target) : null;
    if (!route.ok) r = { ok: false, step: route.step, reason: route.reason, ms: 0 };   // the rule: no password, no code
    else if (!link) r = { ok: false, step: "config", reason: "bad_link", ms: 0 };
    else {
      const id = await runIdentity({ transport: route.auth, mcpTransport: route.mcp, target: route.target, now: this.now, link });
      if (!id.ok) r = { ok: false, step: "not_edge", reason: id.reason, ms: id.ms };   // not the edge: no password sent
      else {
        r = await syntheticLogin({ transport: route.auth, mcpTransport: route.mcp, target: route.target, anchors: this.d.anchors, account: s.account,
                                   link, password: sec.password, totpSecret: sec.totp, now: this.now,
                                   ...(this.d.loopback ? { loopback: this.d.loopback } : {}), ...(this.d.sleep ? { sleep: this.d.sleep } : {}) });
      }
    }
    this.lastSyntheticOk = r.ok;
    if (r.ok) {
      this.syntheticFails = 0;
      this.syntheticAlertAt = null;
      await this.event(s, "synthetic_login_ok", { ms: r.ms });
      return r;
    }
    this.syntheticFails++;
    this.d.log("warn", "synthetic_login_step_failed", { step: r.step, reason: r.reason, ms: r.ms, count: this.syntheticFails });
    const now = this.now();
    if (this.syntheticFails >= SYNTHETIC_FAILS_TO_ALERT && (this.syntheticAlertAt === null || now - this.syntheticAlertAt >= HOUR_MS)) {
      this.syntheticAlertAt = now;
      await this.event(s, "synthetic_login_failed", { step: r.step, reason: r.reason, ms: r.ms });
    }
    return r;
  }

  private async event(s: ProbeSettings, code: Parameters<typeof probeEvent>[3], details: Record<string, string | number>): Promise<void> {
    if (!s.instanceId) {
      this.d.log("warn", "event_no_instance", { kind: code });
      return;
    }
    await probeEvent(this.d.db, s.instanceId, this.d.log, code, details);
  }

  async run(signal: AbortSignal): Promise<void> {
    await runLoop(() => this.tick(), { intervalMs: TICK_MS, signal, onError: (e, attempt) => this.d.log("warn", "tick_failed", { reason: errorCode(e), count: attempt + 1 }) });
  }
}

type Route = { ok: true; target: EdgeTarget; at: TransportFor; auth: Transport; mcp: Transport } | { ok: false; step: "anchors" | "connect"; reason: string };

/** Whether the term is due: never ran or at least the interval passed. */
export function due(last: number | null, intervalMin: number, now: number): boolean {
  return last === null || now - last >= intervalMin * 60_000;
}

export interface MainDeps {
  argv?: readonly string[];
  credentialsDirectory?: string | null;
  log?: LogSink;
  signal?: AbortSignal;
}

export async function main(deps: MainDeps = {}): Promise<number> {
  const log = makeLog(PROCESS, deps.log);
  const credsDir = deps.credentialsDirectory !== undefined ? deps.credentialsDirectory : credentialsDirectory();
  if (!credsDir) {
    log("error", "credentials_missing");
    return EX_CONFIG;
  }
  const args = parseArgs(deps.argv ?? process.argv.slice(2));
  // without --config: the probe's own file, not the shared file of the sync services
  const cfg = loadProbeConfig(args.config === DEFAULT_CONFIG_PATH ? DEFAULT_PROBE_CONFIG_PATH : args.config);
  if (!cfg.ok) {
    log("error", "config_invalid", { process: PROCESS, problem: cfg.problem });
    return EX_CONFIG;
  }
  const config = cfg.config;
  const a = loadProbeAnchors(anchorPaths(config.anchors, PROCESS));
  if (!a.ok) {
    log("error", a.code, { kind: "edge" });
    return EX_CONFIG;
  }
  log("info", "anchors_accepted", { kind: "edge", serial: a.anchors.serial, signers: a.signers });
  let password: string;
  let ca: Buffer | null = null;
  try {
    password = readCredText(credsDir, CRED.pg(ROLE));
    if (config.tlsCaFile) ca = readFileSync(config.tlsCaFile);
  } catch (e) {
    log("error", "credentials_missing", { file: e instanceof CredentialMissing ? e.file : "tls_ca_file" });
    return EX_CONFIG;
  }
  const pool: pg.Pool = makePool({ host: config.pg.host, port: config.pg.port, database: "memory_control", user: ROLE, password, max: poolMax("probe", "control"), application: PROCESS }, log);
  const probe = new Probe({
    db: pool, anchors: a.anchors, log, stand: config.stand,
    transport: (point) => transportsAt(point, ca),
    secrets: () => ({ password: readCredOptional(credsDir, PROBE_CRED.password), totp: readCredOptional(credsDir, PROBE_CRED.totp),
                      link: readCredOptional(credsDir, PROBE_CRED.link) }),
    skillSums: () => readSkillSums(config.releaseManifest),
  });
  try {
    await probe.run(deps.signal ?? stopSignal());
  } finally {
    await pool.end().catch(() => undefined);
  }
  return 0;
}

if (isMainModule(import.meta.url)) main().then((code) => { process.exitCode = code; });
