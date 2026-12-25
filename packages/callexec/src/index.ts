// memory-callexec — the executor of calls from outside (contracts/edge/calls.md 7, 8). It pulls the sealed calls of the
// edge through the relay, opens and checks them with its private call key, hands each to the gateway over the unix socket
// of the `calls` listener and seals the answer back. Its database role memory_callexec may only write its heartbeat and
// read v_callexec_settings; it opens no connection but the relay, its database and the socket.
// Start (no calls are pulled until edge.bridge_url is set and edge.c2_enabled or edge.search_semantic is on):
//   no secrets directory, no role password, no call key, no gateway token, no socket address (MEMORY_CALLS_LISTEN), no
//   accepted anchors, the instance cannot be determined — exit 78 (EX_CONFIG: the unit is not restarted in a loop);
//   the database unavailable — exit 75 (EX_TEMPFAIL).
// Stop — SIGTERM/SIGINT; SIGHUP rereads the anchors.
import { realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";
import pg from "pg";
import { pgTls, PgTlsConfigError, logText, poolMax } from "@memory/shared";
import { readServiceEnv, type ServiceEnv } from "@memory/shared/service-env";
import { callexecAnchorsPaths, loadAnchors, type AnchorsPaths } from "./anchors.ts";
import { readCredentials } from "./credentials.ts";
import { makeLogger, PROCESS, type LogSink, type Logger } from "./log.ts";
import { resolveInstance, Service } from "./service.ts";

export { PROCESS };
export const EX_CONFIG = 78;
export const EX_TEMPFAIL = 75;
export const VERSION = "4";

export interface MainDeps {
  credentialsDirectory?: string | null;
  /** MEMORY_CALLS_LISTEN: unix:<path> of the gateway's calls listener */
  callsListen?: string | null;
  env?: ServiceEnv;
  database?: string;
  anchorsPaths?: AnchorsPaths;
  log?: LogSink;
  until?: (svc: Service) => Promise<void>;
}

/** The socket path of MEMORY_CALLS_LISTEN; anything but one unix: address is null. */
export function callsSocketPath(raw: string | null | undefined): string | null {
  const v = (raw ?? "").trim();
  const m = /^unix:(\/[^,\s]+)$/.exec(v);
  return m ? m[1]! : null;
}

function waitForSignal(svc: Service, log: Logger): Promise<void> {
  return new Promise((resolve) => {
    const stop = (sig: string) => { log.info("stopping", { signal: sig }); resolve(); };
    process.once("SIGTERM", () => stop("SIGTERM"));
    process.once("SIGINT", () => stop("SIGINT"));
    process.on("SIGHUP", () => { svc.reloadAnchors(); });
  });
}

export async function main(deps: MainDeps = {}): Promise<number> {
  const log = makeLogger(deps.log);
  const credsDir = deps.credentialsDirectory !== undefined ? deps.credentialsDirectory : process.env.CREDENTIALS_DIRECTORY ?? null;
  if (!credsDir || !credsDir.trim()) { log.error("credentials_missing"); return EX_CONFIG; }
  const creds = readCredentials(credsDir.trim());
  if (creds.bad.length) log.warn("credentials_unreadable", { count: creds.bad.length });
  if (!creds.pgPassword) { log.error("credentials_missing", { what: "pg_password" }); return EX_CONFIG; }
  if (!creds.callKeys.size) { log.error("credentials_missing", { what: "call_key" }); return EX_CONFIG; }
  if (!creds.gatewayToken) { log.error("credentials_missing", { what: "gateway_token" }); return EX_CONFIG; }
  if (!creds.bridgeCert || !creds.bridgeKey) log.warn("bridge_cert_missing");
  const socketPath = callsSocketPath(deps.callsListen !== undefined ? deps.callsListen : process.env.MEMORY_CALLS_LISTEN);
  if (!socketPath) { log.error("calls_socket_missing"); return EX_CONFIG; }

  const env = deps.env ?? readServiceEnv();
  const anchorsPaths = deps.anchorsPaths ?? callexecAnchorsPaths(env.anchorsDir);
  const anchors = loadAnchors(anchorsPaths);
  if (!anchors.ok) { log.error("anchors_rejected", { reason: anchors.code }); return EX_CONFIG; }

  let ssl;
  try { ssl = pgTls(); }
  catch (e) {
    if (e instanceof PgTlsConfigError) { log.error("pg_tls_invalid", { reason: logText(e, "message") }); return EX_CONFIG; }
    throw e;
  }
  const pool = new pg.Pool({ host: env.pgHost, port: env.pgPort, database: deps.database ?? "memory_control", user: "memory_callexec",
                             password: creds.pgPassword, max: poolMax("memory-callexec", "control"), idleTimeoutMillis: 30_000, application_name: PROCESS, ssl });
  pool.on("error", (e) => log.warn("pg_pool_error", { sqlstate: (e as { code?: string }).code ?? null }));
  let svc: Service | null = null;
  try {
    let instanceId: string | null;
    try { instanceId = await resolveInstance(pool, env.instanceId); }
    catch (e) { log.error("db_unavailable", { sqlstate: (e as { code?: string }).code ?? null }); return EX_TEMPFAIL; }
    if (!instanceId) { log.error("instance_unknown"); return EX_CONFIG; }
    svc = new Service({ db: pool, instanceId, creds, anchors, anchorsPaths, socketPath, version: VERSION, log });
    await svc.start();
    log.info("started", { anchors_serial: anchors.serial, call_keys: creds.callKeys.size });
    await (deps.until ?? ((s) => waitForSignal(s, log)))(svc);
    return 0;
  } finally {
    await svc?.stop();
    await pool.end().catch(() => undefined);
  }
}

function isMainModule(metaUrl: string): boolean {
  const argv1 = process.argv[1];
  if (!argv1) return false;
  try { return pathToFileURL(realpathSync(argv1)).href === metaUrl; } catch { return false; }
}

if (isMainModule(import.meta.url)) {
  main().then((code) => { process.exitCode = code; }, () => { process.exitCode = 1; });
}
