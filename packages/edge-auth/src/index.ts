// edge-auth — an edge process: the authorization server (own core behind AsCore), sign-in pages without JS, the
// check-request client (seals and signs a request with @memory/wire/login-edge), <sign-in>/account. Port :8481 is for the proxy only.
// Start-up in order, any refusal — exit code 78 (EX_CONFIG: systemd does not restart the unit in a loop) and a log line with the code:
//   1. settings (edge.json) and anchors (two signatures, serial) — bootEdge (config_invalid, anchors_*);
//   2. the service key directory $CREDENTIALS_DIRECTORY (read only; the same path in compose and in the unit): HMAC keys of the
//      successor k_rt-<kid> (keys.ts) and the password of role edge_auth pg-edge_auth (only on a stand: sign-in over the network) — absent or of a wrong
//      format — credentials_missing. The listener's TLS key and certificate (tls.key, tls.crt) are there too, the client
//      certificate root is tls.client_ca from edge.json; absent — also credentials_missing. Request signing keys edge-auth-sign-<skid>
//      come from there and only from there; their absence does not stop the start: without a usable key the sign-in check is "unhealthy"
//      (no_key, check_signer_missing) and every sign-in step answers "try later";
//   3. the edge-pg pool of role edge_auth, the log into edge_audit_events, anchors_loaded;
//   4. edge_meta (switch, schema version, sign-in settings clamped by the anchors) — re-read every 5 s;
//   5. sign-in check health: the first poll (queue, copy age, keys) before requests are accepted, then once a second
//      (after a request write failure — also a probe write); a separate LISTEN login_answer connection (wakes waiting requests);
//   6. cleanup: check requests — every 10 s; expired connections (expired_idle), transactions, sessions, codes and tokens — every
//      5 minutes;
//   7. listen on :8481 over TLS 1.2+ only.
// Dark start: until edge.login_enabled = true arrives from inside, /oauth/authorize answers temporarily_unavailable;
// issued connections are refreshed and revoked as usual.
import {
  bootEdge, EdgeAuditSink, EdgeCredentialsError, EdgeMeta, edgePool, EX_CONFIG, isMainModule, listenEdge, readEdgeTls, type BootDeps, type EdgeListener, LinkRefusals, PgLinkResolver,
} from "@memory/edge-core";
import type { EdgeAuthSigner } from "@memory/wire/login-edge";
import { authSite } from "./as/clients.ts";
import { MinimalAsCore, type AsCore } from "./as/core.ts";
import type { AsDeps } from "./as/deps.ts";
import { Cleanup } from "./check/cleanup.ts";
import { CheckClient } from "./check/client.ts";
import { CheckHealth, HealthMonitor } from "./check/health.ts";
import { AnswerListener, PendingChecks, type ListenConn } from "./check/pending.ts";
import { readSigners } from "./check/signer.ts";
import { realClock } from "./floor.ts";
import { StepFlights } from "./routes/flights.ts";
import { edgeAuthFetch, PROCESS } from "./http.ts";
import { readRtKeys } from "./keys.ts";
import { LoginLimits, RateLimits } from "./limits.ts";
import type { PagesDeps } from "./routes/common.ts";
import { settingsSource } from "./settings.ts";
import { PgAsStore, type PgPoolLike } from "./store/pg.ts";

export { edgeAuthFetch, PROCESS } from "./http.ts";


export interface MainDeps extends BootDeps {
  /** service key directory (default $CREDENTIALS_DIRECTORY; null — none) */
  credentialsDirectory?: string | null;
  /** a ready database (tests) — then no pool is created */
  db?: PgPoolLike & { end?: () => Promise<void> };
  /** port (tests: 0 — any free one) */
  port?: number;
}

export interface Running {
  listener: EdgeListener;
  core: AsCore;
  /** request signing keys from the service key directory */
  signers: readonly EdgeAuthSigner[];
  /** the "sign-in check unhealthy" flag (process tests look at the reason) */
  health: CheckHealth;
  close(): Promise<void>;
}

/** Start: a refusal — exit code (78) at once, otherwise a promise of a running process. */
export function main(deps: MainDeps = {}): number | Promise<Running> {
  const boot = bootEdge(PROCESS, "auth", deps);
  if (!boot.ok) return boot.exitCode;
  const { config, anchors, view, events } = boot;
  const creds = deps.credentialsDirectory !== undefined ? deps.credentialsDirectory : process.env.CREDENTIALS_DIRECTORY ?? null;
  const rtKeys = readRtKeys(creds);
  // TLS of listener 8481: tls.crt and tls.key in the key directory, client root — tls.client_ca from edge.json
  const tls = readEdgeTls(creds, config.tls.client_ca);
  if (!rtKeys || !tls) {
    events.emit("error", "credentials_missing", {});
    return EX_CONFIG;
  }
  let db: PgPoolLike & { end?: () => Promise<void> };
  try {
    db = deps.db ?? edgePool(config.pg, "edge_auth", PROCESS, creds ?? undefined);
  } catch (e) {
    if (!(e instanceof EdgeCredentialsError)) throw e;
    events.emit("error", "credentials_missing", {});
    return EX_CONFIG;
  }
  // no usable signing key does not refuse the start: the first health poll (keysReady) raises check_signer_missing
  const signed = readSigners(creds);
  const audit = new EdgeAuditSink(db);
  events.attach(audit);
  audit.start();
  events.emit("info", "anchors_loaded", { serial: view.serial, process: PROCESS });
  const meta = new EdgeMeta(db, view.bounds, events);
  const store = new PgAsStore(db);
  // sign-in links (contracts/edge/links.md): the store of the replica, the client kinds that discover at the root, the
  // uniform "not found" counted in memory and reported every minute as link_refused
  const links = new PgLinkResolver(db);
  const refusals = new LinkRefusals(PROCESS, events);
  const as: AsDeps = {
    store, site: authSite(anchors), settings: settingsSource(() => meta.current(), events), rtKeys, events, limits: new RateLimits(), now: Date.now,
    links, rootKinds: view.rootKinds,
  };
  const core = new MinimalAsCore(as);
  const health = new CheckHealth(events);
  const pending = new PendingChecks();
  const check = new CheckClient({
    store, pending, health, events, anchors, signers: signed.signers, badSigners: signed.bad, now: Date.now,
    // a key loss is reported only while sign-in is on (a dark start without keys is not an alarm)
    loginOn: () => { const v = as.settings(); return v.edgeOn && v.loginEnabled; },
  });
  // LISTEN on its own pool connection (pg.PoolClient supports notification); lost — "unhealthy" until it reconnects
  const listener = new AnswerListener(() => db.connect() as unknown as Promise<ListenConn>, (id) => pending.notify(id), events);
  const monitor = new HealthMonitor({
    health, sample: () => store.checkHealth(), keysReady: () => check.keysReady(), listenerUp: () => listener.up, probeWrite: () => store.probeWrite(),
    settings: () => as.settings(),
  });
  const cleanup = new Cleanup(store, events, Date.now, () => as.settings().schemaOff);
  const pages: PagesDeps = { core, as, check, health, loginLimits: new LoginLimits(), clock: realClock, flights: new StepFlights(realClock) };
  const shutdown = async (): Promise<void> => {
    refusals.stop();
    await monitor.stop();
    await cleanup.stop();
    pending.closeAll();
    await listener.stop();
    meta.stop();
    await audit.stop();
    await db.end?.();
  };
  return (async () => {
    await meta.refresh();
    meta.start();
    await listener.start();
    await monitor.tick();
    monitor.start();
    cleanup.start();
    refusals.start();
    let http: EdgeListener;
    try {
      http = await listenEdge({ host: config.listen.host, port: deps.port ?? config.listen.auth_port, fetch: edgeAuthFetch({ core, view, events, pages, links, refusals }), tls });
    } catch (e) {
      await shutdown();
      throw e;
    }
    return { listener: http, core, signers: signed.signers, health, close: async () => { await http.close(); await shutdown(); } };
  })();
}

if (isMainModule(import.meta.url)) {
  const r = main();
  if (typeof r === "number") process.exitCode = r;
  else r.catch(() => { process.exitCode = 1; });
}
