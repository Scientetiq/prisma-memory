// memory-authcheck — password checks from the inside: takes the requests of the edge through the relay, opens them
// with its X25519 private key (@memory/wire/login-inner), checks the password in AD over the channel the security
// mode allows (advanced: LDAPS only; basic: as configured in "Sign-in and LDAP", without encryption only with a
// warning), applies the budgets and issues grant_id grants; events go through audit_spool. It runs as its own OS user
// with the role memory_authcheck in memory_control.
// Start (dark launch: everything is off in the settings, there are no requests until edge.bridge_url is set):
//   no secrets directory, no role password, no X25519 key or no accepted anchors, the instance cannot be determined
//   (MEMORY_INSTANCE_ID does not match, or the database does not hold exactly one instance), the directory channel is
//   not allowed by the mode (ad/tls-guard.ts, event authcheck_ldap_insecure; not checked when the anchors say agents)
//   — exit 78 (EX_CONFIG: the unit does not restart in a loop, the settings must be fixed);
//   database unavailable — exit 75 (EX_TEMPFAIL: the supervisor restarts it later).
// Stop — SIGTERM/SIGINT; SIGHUP rereads the anchors.
import { realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";
import pg from "pg";
import { pgTls, PgTlsConfigError, registerInstanceLocale, registerInstanceProduct, logText } from "@memory/shared";
import { passwordSourceOf } from "@memory/wire/common";
import { readServiceEnv, type ServiceEnv } from "@memory/shared/service-env";
import { ldapDirectory, type Directory } from "./ad/directory.ts";
import { ldapGuardAtStart } from "./ad/tls-guard.ts";
import { authcheckAnchorsPaths, loadAnchors, type AnchorsPaths } from "./anchors.ts";
import { Core } from "./core.ts";
import { readCredentials } from "./credentials.ts";
import { attachFactors, factorKit } from "./factor/enroll-api.ts";
import { keysSummary, loadMfaKeys, type MfaKeys } from "./factor/keys.ts";
import { makeLogger, PROCESS, type LogSink, type Logger } from "./log.ts";
import { socketPath } from "./api.ts";
import { Service } from "./service.ts";
import { AuthcheckSettings } from "./settings.ts";
import { isAgents } from "./people.ts";

export { PROCESS };
/** EX_CONFIG (sysexits.h): the unit is not restarted in a loop. */
export const EX_CONFIG = 78;
/** EX_TEMPFAIL: a temporary failure (database), restart by the unit's Restart= policy. */
export const EX_TEMPFAIL = 75;
export const VERSION = "1e-a";

export interface MainDeps {
  credentialsDirectory?: string | null;
  runtimeDirectory?: string | null;
  env?: ServiceEnv;
  /** control database (tests use a disposable database); in production — memory_control */
  database?: string;
  anchorsPaths?: AnchorsPaths;
  directory?: Directory;
  log?: LogSink;
  /** wait for the stop signal (SIGTERM/SIGINT by default); tests pass their own promise */
  until?: (svc: Service) => Promise<void>;
  /** second-factor keys (tests); in production — from the credentials directory (mfa-key-<v>, mfa-recovery-key-<v>) */
  mfaKeys?: MfaKeys;
}

/** Instance: from MEMORY_INSTANCE_ID or the only one in the database; otherwise null. */
export async function resolveInstance(db: Pick<pg.Pool, "query">, wanted: string | null): Promise<string | null> {
  if (wanted) {
    const { rows } = await db.query("SELECT id FROM instances WHERE id = $1", [wanted]);
    return rows.length ? String(rows[0].id) : null;
  }
  const { rows } = await db.query("SELECT id FROM instances ORDER BY id LIMIT 2");
  return rows.length === 1 ? String(rows[0].id) : null;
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
  if (!creds.x25519.size) { log.error("credentials_missing", { what: "x25519_key" }); return EX_CONFIG; }
  if (!creds.bridgeCert || !creds.bridgeKey) log.warn("bridge_cert_missing");

  const env = deps.env ?? readServiceEnv();
  const anchorsPaths = deps.anchorsPaths ?? authcheckAnchorsPaths(env.anchorsDir);
  const anchors = loadAnchors(anchorsPaths);
  if (!anchors.ok) { log.error("anchors_rejected", { reason: anchors.code }); return EX_CONFIG; }
  // without a directory (the verified anchors say agents) no settings key is kept: the credentials pass read it before the
  // variant was known; it is wiped here, before anything uses it, and the service stays closed while the file is there
  // (also after anchors that say agents are reloaded later: core.settingsKeyFound)
  const settingsKeyFound = creds.settingsKeys.size > 0;
  if (settingsKeyFound && passwordSourceOf(anchors.anchors) === "agents") {
    for (const k of creds.settingsKeys.values()) k.fill(0);
    creds.settingsKeys.clear();
    creds.settingsKey = null;
    log.warn("settings_key_ignored", { password_source: "agents", closed_reason: "settings_key_present" });
  }

  let ssl;
  try { ssl = pgTls(); }
  catch (e) {
    if (e instanceof PgTlsConfigError) { log.error("pg_tls_invalid", { reason: logText(e, "message") }); return EX_CONFIG; }
    throw e;
  }
  const pool = new pg.Pool({
    host: env.pgHost, port: env.pgPort, database: deps.database ?? "memory_control", user: "memory_authcheck", password: creds.pgPassword,
    max: 12, idleTimeoutMillis: 30_000, application_name: PROCESS,
    ssl,
  });
  pool.on("error", (e) => log.warn("pg_pool_error", { sqlstate: (e as { code?: string }).code ?? null }));
  pool.on("connect", (client) => {
    let reported = false;
    client.on("error", (e) => {
      if (reported || client.listenerCount("error") !== 1) return;
      reported = true;
      log.warn("pg_client_error", { database: deps.database ?? "memory_control", application: PROCESS, sqlstate: (e as { code?: string }).code ?? null });
    });
  });
  let svc: Service | null = null;
  try {
    let instanceId: string | null;
    try {
      instanceId = await resolveInstance(pool, env.instanceId);
    } catch (e) {
      log.error("db_unavailable", { sqlstate: (e as { code?: string }).code ?? null });
      return EX_TEMPFAIL;
    }
    if (!instanceId) { log.error("instance_unknown"); return EX_CONFIG; }
    const settings = new AuthcheckSettings(pool, instanceId, creds.settingsKeys, log);
    try {
      await settings.load();
    } catch (e) {
      log.error("db_unavailable", { sqlstate: (e as { code?: string }).code ?? null });
      return EX_TEMPFAIL;
    }
    // the e-mails the service queues (external notices, security mails) are written in the installation language
    // (locale.language, re-read with the other rows); no row or an unknown value — English, as before. Their {product}
    // is the name of the system (locale.product_name, re-read the same way); empty or refused — the software's name
    registerInstanceLocale(settings);
    registerInstanceProduct(settings);
    const core = new Core({ db: pool, instanceId, settings, keys: creds.x25519, directory: deps.directory ?? ldapDirectory(undefined, { log }), log, version: VERSION });
    core.setAnchors(anchors.anchors, anchors.serial, anchors.rootSha256);
    core.settingsKeyFound = settingsKeyFound;
    // second factor: with no keys the service starts and factor calls answer 503 factor_unavailable; the log gets only
    // the versions and the number of keys, never the values
    const mfaKeys = deps.mfaKeys ?? loadMfaKeys(log);
    log.info("mfa_keys", keysSummary(mfaKeys));
    attachFactors(core, factorKit(core, mfaKeys));
    // without a directory (anchors say agents) the service never reaches one: no channel to guard, and no settings key is
    // needed — it starts with none, and a secret setting then stays unreadable (settings.ts secretState), not empty
    if (!isAgents(core) && !(await ldapGuardAtStart(core))) return EX_CONFIG;
    const runtime = deps.runtimeDirectory !== undefined ? deps.runtimeDirectory : process.env.RUNTIME_DIRECTORY ?? null;
    svc = new Service(core, { socketPath: socketPath(runtime), anchorsPaths, bridgeCert: creds.bridgeCert, bridgeKey: creds.bridgeKey });
    await svc.start();
    log.info("started", { anchors_serial: anchors.serial, kids: core.kids().length, closed_reason: core.staticClosed() });
    await (deps.until ?? ((s) => waitForSignal(s, log)))(svc);
    return 0;
  } finally {
    await svc?.stop();
    await pool.end().catch(() => undefined);
  }
}

/** This module runs as the program: Node loads the main module by its real path (no links), so compare the same way. */
function isMainModule(metaUrl: string): boolean {
  const argv1 = process.argv[1];
  if (!argv1) return false;
  try {
    return pathToFileURL(realpathSync(argv1)).href === metaUrl;
  } catch {
    return false;
  }
}

if (isMainModule(import.meta.url)) {
  main().then((code) => { process.exitCode = code; }, () => { process.exitCode = 1; });
}
