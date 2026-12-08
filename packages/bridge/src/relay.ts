// memory-relay — the bridge between the internal services and edge-pg: a server on :8445 with mTLS, clients —
// by fingerprints from the anchors, calls — by CN from bridge.client_certs[].calls; each call is one edge_* function under its own
// role in its own pool (revocation, publication, logs). It never goes inside itself: others come to it. Sign-in check requests
// and calls from outside the bridge sees only as opaque blobs: it has no login-* or calls-* modules of @memory/wire.
//
// Start — in order, any refusal is a log line with a code and exit 78 (the unit is not restarted in a loop, dark launch):
//   1. edge anchors (guard.ts): missing or wrong — anchors_*;
//   2. /etc/memory-bridge/bridge.json (config.ts): missing or not by the format — config_invalid {process, problem}; without TLS to
//      edge-pg over the network (stand address only) — a relay_pg_plain line;
//   3. the unit's keys folder (CREDENTIALS_DIRECTORY): server certificate and key, client CA (mtls.ts), passwords of roles
//      edge_writer and edge_logship (pg.ts) — a missing file: credentials_missing {file};
//   4. edge-pg pools, the schema version (meta.ts; edge-pg unavailable is not a refusal: publication waits for the check, revocation goes on);
//   5. the server listens — relay_listening {port}; cleanup and version check loops (purge.ts) — every 30 s.
// SIGTERM, SIGINT — the server closes, the pools too, exit 0.
import { createServer } from "node:https";
import type { Server } from "node:https";
import type { LogLevel } from "@memory/wire/common";
import { fileCanaries } from "./canary-scan.ts";
import { BRIDGE_CONFIG_FILE, loadBridgeConfig } from "./config.ts";
import { bridgeAnchorsPaths, EX_CONFIG, isMainModule, loadBridgeAnchors, log as writeLog, type AnchorsPaths, type LogSink } from "./guard.ts";
import { SchemaGuard } from "./meta.ts";
import { clientMap, CredentialMissing, readServerTls, serverTlsOptions } from "./mtls.ts";
import { makePools, type BridgeDb } from "./pg.ts";
import { startLoops } from "./purge.ts";
import { relayHandler } from "./server.ts";
import { makeCallsLane, useCallsLane, type CallsLane } from "./relay/calls.ts";
import { makeLoginLane, useLoginLane, type LoginLane } from "./relay/login-checks.ts";

export const PROCESS = "memory-relay";
/** At most one relay_tls_rejected line per this many ms (a port scanner does not flood the log). */
const TLS_REJECT_LOG_MS = 10_000;

export interface RelayMainDeps {
  paths?: AnchorsPaths;
  log?: LogSink;
  configFile?: string;
  /** undefined — from the environment; null — no folder */
  credentialsDirectory?: string | null;
  /** edge-pg pools (tests); by default from the settings and keys */
  db?: BridgeDb;
  /** the edge_backchannel lane; by default from the settings and keys, and none when pools are substituted */
  loginLane?: LoginLane | null;
  /** the edge_calls lane (calls from outside); by default from the settings and keys, and none when pools are substituted */
  callsLane?: CallsLane | null;
  /** stop (tests); by default SIGTERM and SIGINT */
  signal?: AbortSignal;
  /** called when the server listens: address and port (tests) */
  onListening?: (server: Server) => void;
  loopIntervalMs?: number;
}

/** Start. A refusal at start — a number (78) at once; work — a promise of the exit code after the stop. */
export function main(deps: RelayMainDeps = {}): number | Promise<number> {
  const log = (level: LogLevel, code: string, fields: Record<string, unknown> = {}): void => writeLog(PROCESS, level, code, fields, deps.log);

  const a = loadBridgeAnchors(deps.paths ?? bridgeAnchorsPaths());
  if (!a.ok) {
    log("error", a.code);
    return EX_CONFIG;
  }
  log("info", "anchors_accepted", { serial: a.verified.serial, signers: a.verified.signers.length, rejected: a.verified.rejected.length });

  const cfg = loadBridgeConfig(deps.configFile ?? BRIDGE_CONFIG_FILE);
  if (!cfg.ok) {
    log("error", "config_invalid", { process: PROCESS, problem: cfg.problem });
    return EX_CONFIG;
  }
  const config = cfg.config;
  // without TLS to edge-pg over the network only on a stand (config.ts); this is visible in the log on every start
  if (!config.pg.tls && !config.pg.host.startsWith("/")) log("warn", "relay_pg_plain");

  const credsDir = deps.credentialsDirectory !== undefined ? deps.credentialsDirectory : process.env.CREDENTIALS_DIRECTORY?.trim() || null;
  if (!credsDir) {
    log("error", "credentials_missing");
    return EX_CONFIG;
  }
  let tls;
  let db: BridgeDb;
  try {
    tls = readServerTls(credsDir);
    db = deps.db ?? makePools(config.pg, credsDir, a.verified.anchors.bridge.edge_pg_cert_sha256);
  } catch (e) {
    log("error", "credentials_missing", { file: e instanceof CredentialMissing ? e.file : "unknown" });
    return EX_CONFIG;
  }

  const relayLog = log;
  // sign-in check calls (requests, the back channel) — a lane of their own under role edge_backchannel; without its keys — 503 only for them
  const loginLane = deps.loginLane !== undefined ? deps.loginLane : deps.db ? null : makeLoginLane(config.pg, credsDir, a.verified.anchors.bridge.edge_pg_cert_sha256, relayLog);
  useLoginLane(loginLane);
  // calls from outside (inbox) — a lane of their own under role edge_calls; without its keys — 503 calls_lane_off only for them
  const callsLane = deps.callsLane !== undefined ? deps.callsLane : deps.db ? null : makeCallsLane(config.pg, credsDir, a.verified.anchors.bridge.edge_pg_cert_sha256, relayLog);
  useCallsLane(callsLane);
  const schema = new SchemaGuard(relayLog);
  const handler = relayHandler({ db, clients: clientMap(a.verified.anchors), schema, canaries: fileCanaries(config.canariesFile), log: relayLog,
                                 anchors: { serial: a.verified.serial, rootSha256: a.verified.rootSha256 } });
  const server = createServer(serverTlsOptions(tls), handler);
  server.keepAliveTimeout = 60_000;
  server.headersTimeout = 15_000;
  server.requestTimeout = 120_000;
  server.maxHeadersCount = 64;

  let tlsRejected = 0;
  let tlsLoggedAt = 0;
  server.on("tlsClientError", () => {
    tlsRejected++;
    const t = Date.now();
    if (t - tlsLoggedAt >= TLS_REJECT_LOG_MS) {
      log("warn", "relay_tls_rejected", { count: tlsRejected });
      tlsRejected = 0;
      tlsLoggedAt = t;
    }
  });

  return new Promise<number>((resolve) => {
    let loops: ReturnType<typeof startLoops> | null = null;
    let stopping = false;
    const stop = (code: number): void => {
      if (stopping) return;
      stopping = true;
      server.close();
      server.closeAllConnections?.();
      void (async () => {
        await loops?.stop();
        useLoginLane(null);
        useCallsLane(null);
        await loginLane?.end();
        await callsLane?.end();
        await db.end();
        resolve(code);
      })();
    };
    // the port cannot be taken (busy, no address) — refused at start; later server errors do not bring the process down
    const onListenError = (): void => {
      log("error", "config_invalid", { process: PROCESS, problem: "listen" });
      stop(EX_CONFIG);
    };
    server.once("error", onListenError);
    server.listen(config.listen.port, config.listen.host, () => {
      server.off("error", onListenError);
      server.on("error", () => undefined);
      const addr = server.address();
      log("info", "relay_listening", { port: addr && typeof addr === "object" ? addr.port : config.listen.port });
      loops = startLoops({ db, log: relayLog, schema, ...(deps.loopIntervalMs ? { intervalMs: deps.loopIntervalMs } : {}) });
      deps.onListening?.(server);
    });
    if (deps.signal) {
      if (deps.signal.aborted) stop(0);
      else deps.signal.addEventListener("abort", () => stop(0), { once: true });
    } else {
      for (const s of ["SIGTERM", "SIGINT"] as const) process.once(s, () => stop(0));
    }
  });
}

if (isMainModule(import.meta.url)) {
  const r = main();
  if (typeof r === "number") process.exitCode = r;
  else
    void r.then(
      (code) => {
        process.exitCode = code;
      },
      () => {
        process.exitCode = 1;
      },
    );
}
