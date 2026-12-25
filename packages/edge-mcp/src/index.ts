// edge-mcp, the edge process: /mcp (C1 reads; C2 writes while edge.c2_enabled is on), the protected resource metadata
// (PRM), the signed skill, originals. Port :8480 is for the proxy only; paths: contracts/edge/routes.yaml.
// Start-up in order; any refusal: exit code 78 (EX_CONFIG: systemd does not loop the unit) and a log line with the code:
//   1. settings (edge.json) and anchors (two signatures, serial): bootEdge (config_invalid, anchors_*);
//   2. the signing key of original links $CREDENTIALS_DIRECTORY/k_link and the edge_mcp role password (stand only: network
//      login); missing or malformed: credentials_missing. The k_link format is base64url text without "=" (43 characters or more,
//      at least 32 bytes), one line; the signing key is the decoded bytes. To make one:
//        head -c 32 /dev/urandom | base64 | tr '+/' '-_' | tr -d '=\n'
//      Raw bytes in the file are a refusal, not a silently broken key (UTF-8 would turn unprintable bytes into U+FFFD);
//      The listener's TLS key and certificate (tls.key, tls.crt) are there too; missing: credentials_missing as well;
//   3. the edge-pg pool of the edge_mcp role, the log in edge_audit_events, anchors_loaded;
//   4. edge_meta (the switch; schema version, a wrong one: edge_off on all calls and schema_mismatch; anchor-clamped settings),
//      re-read every 5 s; if the database did not answer at start, the process still listens and answers edge_off; the number and
//      trust root of the accepted anchors go to edge_meta (edge_anchors_seen) at start and every 30 s (the database may not have
//      answered at start; the report time shows the process is alive): the bridge passes them inside;
//   5. the skill from skill_dir (default /opt/memory-edge/skill, the release folder), signature checked: no files, no signature,
//      no skill_signing_pub key in the anchors, or no match: 503 on the skill paths and skill_sig_bad {file}; a skill that
//      passed, but whose archive members or generated header do not match its signed manifest: the skill routes serve, the
//      skill is not offered over MCP and one log line skill_mcp_off {file, problem} says why (skill.ts skillMcp);
//   6. the clean-up timer of daily quotas (edge_quota_gc: at once and hourly, counters older than 8 days);
//   7. the calls lane (calls/, contracts/edge/calls.md 9): the signing keys edge-mcp-sign-<skid> of the key folder (read
//      once; bad files are counted, never logged by content) and the anchors' call_keys / edge_mcp_sign_keys. Only while
//      edge.c2_enabled or edge.search_semantic is on (calls/switch.ts, followed at run time): the LISTEN call_answer
//      connection; every row an earlier run left queued or waiting for a body is withdrawn; the deadline timer. With both off
//      the process holds no LISTEN connection and runs no sweep. Write tools are offered and served only while
//      edge.c2_enabled is on (calls/gate.ts); search_semantic carries memory_search in modes hybrid and semantic only.
//      Without usable keys the lane lists and serves no write tool (calls_key_missing while writing is on) and searches run
//      by words;
//   8. listen on :8480.
// Every route lives under a sign-in link (contracts/edge/links.md): the link store is read through PgLinkResolver; refused
// requests are counted in memory and reported every minute as link_refused (LinkRefusals), never one row per request.
// Dark start: the edge_call_gate gate lets calls in only with edge_meta.enabled; until the edge is switched on from
// inside, calls get edge_off.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  AnchorsSeenReporter, bootEdge, callsLaneOn, callsSettings, ConcurrencyLimits, EdgeAuditSink, EdgeCredentialsError, EdgeLimiter, EdgeMeta, edgePool, EdgeQuota, EX_CONFIG, isMainModule, LinkRefusals, listenEdge,
  PgLinkResolver, readEdgeTls, StaleTracker, type AnchorsSeenReporterOptions, type BootDeps, type EdgeListener, type EdgeQueryable,
} from "@memory/edge-core";
import { LINK_KEY_MIN_BYTES } from "@memory/wire/common";
import { CallKeys, readCallSigners } from "./calls/keys.ts";
import { uploadGate } from "./calls/gate.ts";
import { EdgeCallsLane } from "./calls/lane.ts";
import { CallsLaneSwitch } from "./calls/switch.ts";
import { CallAnswerListener, CallWaiters, type ListenConn, type Timer } from "./calls/waiters.ts";
import type { EdgeMcpContext } from "./context.ts";
import { edgeMcpFetch } from "./http.ts";
import { SearchIds } from "./search-ids.ts";
import { loadSkill, reportSkill } from "./skill.ts";

export const PROCESS = "edge-mcp";
/** The process-wide limit of concurrent calls: this many queued calls per pool connection. */
export const CALLS_PER_DB_CONNECTION = 4;

export interface MainDeps extends BootDeps {
  /** the service key folder (default $CREDENTIALS_DIRECTORY; null: none) */
  credentialsDirectory?: string | null;
  /** optional ready database: then no pool is created */
  db?: EdgeQueryable & { end?: () => Promise<void> };
  /** port (0 means any free one) */
  port?: number;
  /** anchor report into edge_meta (interval and timers injectable); default every 30 s */
  anchorsSeen?: Pick<AnchorsSeenReporterOptions, "intervalMs" | "setInterval" | "clearInterval">;
}

export interface Running {
  listener: EdgeListener;
  ctx: EdgeMcpContext;
  close(): Promise<void>;
}

/** The k_link text: base64url without "=", at least 43 characters (32 bytes), an optional final newline. */
const LINK_KEY_TEXT = /^[A-Za-z0-9_-]{43,1024}\r?\n?$/;

/**
 * The k_link value from the service key folder: base64url text (see the header) decoded to at least 32 bytes; else null.
 * The file is read as bytes: a raw binary value fails the text check and does not silently turn into another one.
 */
export function readLinkKey(dir: string | null): Uint8Array | null {
  if (!dir) return null;
  let raw: Buffer;
  try {
    raw = readFileSync(join(dir, "k_link"));
  } catch {
    return null;
  }
  const text = raw.toString("latin1");
  if (!LINK_KEY_TEXT.test(text)) return null;
  const key = Buffer.from(text.trimEnd(), "base64url");
  return key.byteLength >= LINK_KEY_MIN_BYTES ? new Uint8Array(key) : null;
}

/** The calls lane as the process runs it: the lane, its waiters, the LISTEN connection and the switch that holds them. */
export interface CallsLaneParts {
  lane: EdgeCallsLane;
  waiters: CallWaiters;
  answers: CallAnswerListener | null;
  switch: CallsLaneSwitch;
}

/**
 * Build the calls lane of a context (step 7 of the header) and set it as ctx.calls; nothing starts here — the switch does,
 * and only while writing or search by meaning from outside is on. The database gives the LISTEN connection when it is a pool (connect).
 */
export function buildCallsLane(ctx: EdgeMcpContext, anchors: ConstructorParameters<typeof CallKeys>[0], creds: string | null, o: { timer?: Timer } = {}): CallsLaneParts {
  const waiters = new CallWaiters();
  const pool = ctx.db as EdgeQueryable & { connect?: () => Promise<ListenConn> };
  const answers = typeof pool.connect === "function"
    ? new CallAnswerListener(() => pool.connect!(), (id) => waiters.notify(id), ctx.events) : null;
  const lane = new EdgeCallsLane({
    db: ctx.db, events: ctx.events, meta: ctx.meta, quota: ctx.quota, waiters, listener: answers ?? { up: false },
    keys: new CallKeys(anchors, readCallSigners(creds).signers, ctx.events),
    base: (c) => c.base, now: () => ctx.now(),
    uploadGate: uploadGate(ctx), limiter: ctx.limiter, ...(o.timer ? { timer: o.timer } : {}),
  });
  ctx.calls = lane;
  const sw = new CallsLaneSwitch({
    enabled: () => callsLaneOn(callsSettings(ctx.meta.current().settings)),
    idle: () => lane.idle(),
    up: async () => { await answers?.start(); await lane.start(); },
    down: async () => { lane.stop(); await answers?.stop(); },
    wipe: async () => { await lane.store.expireLive(); },
    ...(o.timer ? { timer: o.timer } : {}),
  });
  return { lane, waiters, answers, switch: sw };
}

/** Start-up: a refusal returns the exit code (78) at once, otherwise a promise of the running process. */
export function main(deps: MainDeps = {}): number | Promise<Running> {
  const boot = bootEdge(PROCESS, "mcp", deps);
  if (!boot.ok) return boot.exitCode;
  const { config, view, events } = boot;
  const creds = deps.credentialsDirectory !== undefined ? deps.credentialsDirectory : process.env.CREDENTIALS_DIRECTORY ?? null;
  const kLink = readLinkKey(creds);
  // TLS of the 8480 listener: tls.crt and tls.key in the key folder, the client root is tls.client_ca of edge.json
  const tls = readEdgeTls(creds, config.tls.client_ca);
  if (!kLink || !tls) {
    events.emit("error", "credentials_missing", {});
    return EX_CONFIG;
  }
  let db: EdgeQueryable & { end?: () => Promise<void> };
  try {
    db = deps.db ?? edgePool(config.pg, "edge_mcp", PROCESS, creds ?? undefined);
  } catch (e) {
    if (!(e instanceof EdgeCredentialsError)) throw e;
    events.emit("error", "credentials_missing", {});
    return EX_CONFIG;
  }
  const audit = new EdgeAuditSink(db);
  events.attach(audit);
  audit.start();
  events.emit("info", "anchors_loaded", { serial: view.serial, process: PROCESS });
  const meta = new EdgeMeta(db, view.bounds, events);
  const skill = loadSkill(config.skill_dir, view.skillSigningPub);
  reportSkill(events, skill);
  const ctx: EdgeMcpContext = {
    db, meta, events, view, kLink, skill,
    limits: new ConcurrencyLimits(config.pg.pool_max * CALLS_PER_DB_CONNECTION),
    limiter: new EdgeLimiter(events), quota: new EdgeQuota(db, events),   // limits before the database and daily quotas
    stale: new StaleTracker(events),
    searches: new SearchIds(),
    links: new PgLinkResolver(db), refusals: new LinkRefusals(PROCESS, events),
    now: Date.now,
  };
  const { lane, waiters, answers, switch: laneSwitch } = buildCallsLane(ctx, boot.anchors, creds);
  const seen = new AnchorsSeenReporter(db, view.serial, boot.rootSha256, { events, ...deps.anchorsSeen });
  const shutdown = async (): Promise<void> => {
    ctx.refusals.stop();
    waiters.closeAll();
    await laneSwitch.stop();
    lane.stop();
    await answers?.stop();
    ctx.quota.stop();
    seen.stop();
    meta.stop();
    await audit.stop();
    await db.end?.();
  };
  return (async () => {
    await meta.refresh();
    // number and trust root of the accepted anchors into edge_meta: the bridge passes them inside; on failure, a retry
    // every 30 s, a failure logs edge_anchors_seen_failed
    await seen.once();
    seen.start();
    meta.start();
    ctx.quota.start();
    ctx.refusals.start();
    await laneSwitch.start();
    let listener: EdgeListener;
    try {
      listener = await listenEdge({ host: config.listen.host, port: deps.port ?? config.listen.mcp_port, fetch: edgeMcpFetch(ctx), tls });
    } catch (e) {
      await shutdown();
      throw e;
    }
    return { listener, ctx, close: async () => { await listener.close(); await shutdown(); } };
  })();
}

if (isMainModule(import.meta.url)) {
  const r = main();
  if (typeof r === "number") process.exitCode = r;
  else r.catch(() => { process.exitCode = 1; });
}
