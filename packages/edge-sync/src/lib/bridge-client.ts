// Bridge client (contracts/edge/bridge-api.yaml): two keep-alive agents, "revoke" (1 socket, timeout 3 s;
// /v1/revoke and /v1/watermark) and "publish" (up to 4 sockets, timeout 30 s; the rest), so that a revoke never waits
// for a heavy publish batch. Bridge authenticity is mTLS: own client certificate from the credentials directory, CA and
// the SHA-256 fingerprint of the bridge certificate ∈ bridge.relay_cert_sha256 of the anchors. Plain HTTP only with
// bridge_plain_http in the start settings file (stand only) and only to a stand address (standHost): the flag, left by
// mistake on a server, will not let revokes and content go over the network in clear text. Each batch carries batch_id: the bridge
// applies a repeat of a batch once. The API version header is Memory-Bridge-Api: 1. Answer bodies are not logged.
import { createHash, randomUUID } from "node:crypto";
import http from "node:http";
import https from "node:https";
import tls from "node:tls";
import {
  BRIDGE_API_HEADER,
  BRIDGE_API_VERSION,
  type BackchannelAckResult,
  type BackchannelPullResult,
  type CanaryScanResult,
  type EdgeEntity,
  type EdgeLink,
  type EdgePerson,
  type EdgeSpace,
  type Health,
  type InventoryKind,
  type InventoryPage,
  type LinksResult,
  type LoginLink,
  type LoginLinksResult,
  type LogsAckResult,
  type LogsPullResult,
  type MetaResult,
  type MetaSettings,
  type OriginalRemoved,
  type OriginalStored,
  type ProjectionBeginResult,
  type ProjectionChunkResult,
  type ProjectionCommit,
  type ProjectionResult,
  type ProjectionRow,
  type RefsResult,
  type RemoveItem,
  type RevokeItem,
  type RevokeResult,
  type Tree,
  type TreesResult,
  type Watermark,
  type WatermarkResult,
} from "@memory/wire/common";

export type Lane = "revoke" | "publish";
export const LANE_TIMEOUT_MS: Readonly<Record<Lane, number>> = { revoke: 3_000, publish: 30_000 };
export const LANE_SOCKETS: Readonly<Record<Lane, number>> = { revoke: 1, publish: 4 };
/** A bridge answer larger than this is not read (an inventory page is ≤ 5000 lines, the log ≤ 1000 events). */
const MAX_REPLY_BYTES = 32 * 1024 * 1024;

export interface BridgeRequest {
  lane: Lane;
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  body?: Buffer;
  contentType?: string;
  headers?: Record<string, string>;
}
export interface BridgeReply { status: number; body: Buffer }
export interface BridgeTransport {
  send(r: BridgeRequest): Promise<BridgeReply>;
  close(): void;
}

/** A refusal of the bridge or the network: the code is for the log and for retries (no answer text). */
export class BridgeError extends Error {
  constructor(readonly code: string, readonly status: number | null = null) {
    super(code);
  }
}

const CODE = /^[a-z][a-z0-9_]{0,63}$/;

/** Bridge refusal code "edge database answer off the contract" (bridge-api.yaml, 502): a sign of a captured edge. */
export const EDGE_REPLY_INVALID = "edge_reply_invalid";
/** The relay_edge_reply_invalid alarm: at most once in this many ms per service. */
export const REPLY_INVALID_ALERT_EVERY_MS = 600_000;

/**
 * Writes the relay_edge_reply_invalid alarm to the memory_audit log (event edge_alarm); set by a service that has a
 * database. kind is the call (/v1/<call>), reason what broke the contract when the service itself saw it.
 */
export type ReplyInvalidWrite = (details: { kind: string; reason?: string }) => Promise<void>;

/**
 * Service alarm on 502 edge_reply_invalid: log line relay_edge_reply_invalid of level error with alert_level high, at
 * most once in 10 minutes per process (repeats counted in suppressed). No answer values in the line, only the start of the
 * call path (/v1/<call>, no id and no query parameters). The same alarm as an event of the memory_audit log (write, if the
 * service set it: intake and reconciler): edge_alarm {code, level: high, kind} is raised by the workers alarm job
 * as a high alarm with a mail and in the summary. A failed write gives the line alarm_write_failed; the check goes on.
 */
export function replyInvalidAlert(log: (level: "error", code: string, fields: Record<string, unknown>) => void, now: () => number = Date.now,
                                  write?: () => ReplyInvalidWrite | null): (path: string) => void {
  let last = -Infinity;
  let suppressed = 0;
  return (path) => {
    const t = now();
    if (t - last < REPLY_INVALID_ALERT_EVERY_MS) {
      suppressed++;
      return;
    }
    last = t;
    const kind = path.split("?")[0]!.split("/").slice(0, 3).join("/");
    log("error", "relay_edge_reply_invalid", { kind, alert_level: "high", ...(suppressed ? { suppressed } : {}) });
    suppressed = 0;
    const w = write?.();
    if (w) {
      void w({ kind }).catch((e: unknown) => log("error", "alarm_write_failed", { code: "relay_edge_reply_invalid", error_code: (e as { code?: string })?.code ?? "error" }));
    }
  };
}

interface Queryable { query(sql: string, params?: unknown[]): Promise<unknown> }

/** Logs the relay_edge_reply_invalid alarm: an audit_events row edge_alarm (like the reconciler alarms). */
export function auditReplyInvalid(audit: Queryable, instanceId: () => Promise<string | null>): ReplyInvalidWrite {
  return async ({ kind, reason }) => {
    await audit.query("INSERT INTO audit_events (instance_id, event_type, principal_type, details) VALUES ($1, 'edge_alarm', 'system', $2::jsonb)",
      [(await instanceId()) ?? "core", JSON.stringify({ code: "relay_edge_reply_invalid", level: "high", kind, ...(reason ? { reason } : {}) })]);
  };
}

/** Bridge certificate check: the name (as usual) and the fingerprint from the anchors. */
export function relayPinCheck(pins: readonly string[]): (host: string, cert: tls.PeerCertificate) => Error | undefined {
  const allowed = new Set(pins.map((p) => p.toLowerCase()));
  return (host, cert) => {
    const err = tls.checkServerIdentity(host, cert);
    if (err) return err;
    const fp = cert.raw ? createHash("sha256").update(cert.raw).digest("hex") : "";
    return allowed.has(fp) ? undefined : new BridgeError("relay_cert_pin");
  };
}

/**
 * Test address that may go without TLS: this machine (localhost, *.localhost, 127.0.0.0/8, ::1), names reserved for
 * testing *.test and the name of the bridge service of a test compose (bridge).
 */
export function standHost(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/\.$/, "");
  return h === "localhost" || h.endsWith(".localhost") || h.endsWith(".test") || h === "bridge" || h === "[::1]" || /^127(\.\d{1,3}){3}$/.test(h);
}

export interface HttpTransportOpts {
  baseUrl: string;
  plainHttp: boolean;
  tls?: { cert: Buffer; key: Buffer; ca: Buffer; pins: readonly string[] };
}

/** Transport on node:http(s) with two agents. A wrong address or no keys for https: BridgeError at once. */
export function httpTransport(o: HttpTransportOpts): BridgeTransport {
  let base: URL;
  try {
    base = new URL(o.baseUrl);
  } catch {
    throw new BridgeError("bridge_url_invalid");
  }
  const secure = base.protocol === "https:";
  if (!secure && !(base.protocol === "http:" && o.plainHttp && standHost(base.hostname))) throw new BridgeError("bridge_url_invalid");
  if (base.username || base.password || base.search || base.hash) throw new BridgeError("bridge_url_invalid");
  if (secure && !o.tls) throw new BridgeError("bridge_tls_missing");
  const agents: Record<Lane, http.Agent> = {
    revoke: secure ? new https.Agent({ keepAlive: true, maxSockets: LANE_SOCKETS.revoke, cert: o.tls!.cert, key: o.tls!.key, ca: o.tls!.ca,
                                       rejectUnauthorized: true, checkServerIdentity: relayPinCheck(o.tls!.pins), minVersion: "TLSv1.2" })
                   : new http.Agent({ keepAlive: true, maxSockets: LANE_SOCKETS.revoke }),
    publish: secure ? new https.Agent({ keepAlive: true, maxSockets: LANE_SOCKETS.publish, cert: o.tls!.cert, key: o.tls!.key, ca: o.tls!.ca,
                                        rejectUnauthorized: true, checkServerIdentity: relayPinCheck(o.tls!.pins), minVersion: "TLSv1.2" })
                    : new http.Agent({ keepAlive: true, maxSockets: LANE_SOCKETS.publish }),
  };
  const prefix = base.pathname.replace(/\/+$/, "");
  const mod = secure ? https : http;
  return {
    send(r) {
      return new Promise<BridgeReply>((resolve, reject) => {
        const headers: Record<string, string | number> = { [BRIDGE_API_HEADER]: BRIDGE_API_VERSION, accept: "application/json", ...(r.headers ?? {}) };
        if (r.body) {
          headers["content-type"] = r.contentType ?? "application/json";
          headers["content-length"] = r.body.length;
        }
        const req = mod.request({ agent: agents[r.lane], method: r.method, protocol: base.protocol, hostname: base.hostname, port: base.port || undefined,
                                  path: prefix + r.path, headers }, (res) => {
          const parts: Buffer[] = [];
          let size = 0;
          res.on("data", (b: Buffer) => {
            size += b.length;
            if (size > MAX_REPLY_BYTES) req.destroy(new BridgeError("bridge_reply_too_large"));
            else parts.push(b);
          });
          res.on("end", () => resolve({ status: res.statusCode ?? 0, body: Buffer.concat(parts) }));
          res.on("error", () => reject(new BridgeError("bridge_network")));
        });
        req.setTimeout(LANE_TIMEOUT_MS[r.lane], () => req.destroy(new BridgeError("bridge_timeout")));
        req.on("error", (e) => reject(e instanceof BridgeError ? e : new BridgeError(e && (e as { code?: string }).code === "ERR_TLS_CERT_ALTNAME_INVALID" ? "relay_cert_name" : "bridge_network")));
        req.end(r.body);
      });
    },
    close() {
      agents.revoke.destroy();
      agents.publish.destroy();
    },
  };
}

export type RefKind = "people" | "spaces" | "entities";
type RefRow<K extends RefKind> = K extends "people" ? EdgePerson : K extends "spaces" ? EdgeSpace : EdgeEntity;

/** Bridge calls by the contract. batchId is the same on a repeat of the same batch. */
export class Bridge {
  /** onReplyInvalid: the bridge answered 502 edge_reply_invalid, an alarm (replyInvalidAlert) */
  constructor(private readonly t: BridgeTransport, private readonly newId: () => string = randomUUID,
              private readonly onReplyInvalid: ((path: string) => void) | null = null) {}

  batchId(): string {
    return this.newId();
  }

  private async call<T>(lane: Lane, method: BridgeRequest["method"], path: string, body?: unknown, extra: Partial<BridgeRequest> = {}): Promise<T> {
    const rep = await this.t.send({ lane, method, path, ...(body !== undefined ? { body: Buffer.from(JSON.stringify(body), "utf8") } : {}), ...extra });
    let parsed: unknown = null;
    if (rep.body.length) {
      try {
        parsed = JSON.parse(rep.body.toString("utf8"));
      } catch {
        parsed = null;
      }
    }
    if (rep.status < 200 || rep.status >= 300) {
      const c = (parsed as { code?: unknown } | null)?.code;
      if (rep.status === 502 && c === EDGE_REPLY_INVALID) this.onReplyInvalid?.(path);
      throw new BridgeError(typeof c === "string" && CODE.test(c) ? c : `bridge_http_${rep.status}`, rep.status);
    }
    if (parsed === null || typeof parsed !== "object") throw new BridgeError("bridge_reply_invalid", rep.status);
    return parsed as T;
  }

  revoke(items: RevokeItem[], batchId = this.newId()): Promise<RevokeResult> {
    return this.call("revoke", "POST", "/v1/revoke", { batch_id: batchId, items });
  }

  /** Sign-in links travel with the revoke lane (links.md, section 12): the fast agent, not behind publications. */
  loginLinks(links: LoginLink[], batchId = this.newId()): Promise<LoginLinksResult> {
    return this.call("revoke", "POST", "/v1/login-links", { batch_id: batchId, items: links });
  }

  watermark(w: Watermark): Promise<WatermarkResult> {
    return this.call("revoke", "POST", "/v1/watermark", w);
  }

  trees(trees: Tree[], batchId = this.newId()): Promise<TreesResult> {
    return this.call("publish", "POST", "/v1/trees", { batch_id: batchId, trees });
  }

  remove(items: RemoveItem[], batchId = this.newId()): Promise<RevokeResult> {
    return this.call("publish", "POST", "/v1/remove", { batch_id: batchId, items });
  }

  links(links: EdgeLink[], batchId = this.newId()): Promise<LinksResult> {
    return this.call("publish", "POST", "/v1/links", { batch_id: batchId, links });
  }

  linksRemove(items: { id: string; generation: number }[], batchId = this.newId()): Promise<LinksResult> {
    return this.call("publish", "POST", "/v1/links/remove", { batch_id: batchId, items });
  }

  refs<K extends RefKind>(kind: K, rows: RefRow<K>[], batchId = this.newId()): Promise<RefsResult> {
    return this.call("publish", "POST", `/v1/${kind}`, { batch_id: batchId, rows });
  }

  projectionBegin(batchId = this.newId()): Promise<ProjectionBeginResult> {
    return this.call("publish", "POST", "/v1/projection/begin", { batch_id: batchId });
  }

  projectionChunk(txid: string, seq: number, rows: ProjectionRow[]): Promise<ProjectionChunkResult> {
    return this.call("publish", "PUT", "/v1/projection/chunk", { txid, seq, rows });
  }

  projectionCommit(c: ProjectionCommit): Promise<ProjectionResult> {
    return this.call("publish", "POST", "/v1/projection/commit", c);
  }

  putOriginal(id: string, generation: number, data: Buffer, mime: string): Promise<OriginalStored> {
    const sha = createHash("sha256").update(data).digest("hex");
    return this.call("publish", "PUT", `/v1/originals/${encodeURIComponent(id)}/${generation}`, undefined,
      { body: data, contentType: "application/octet-stream", headers: { "x-sha256": sha, "x-mime": mime } });
  }

  deleteOriginal(id: string): Promise<OriginalRemoved> {
    return this.call("publish", "DELETE", `/v1/originals/${encodeURIComponent(id)}`);
  }

  meta(m: MetaSettings): Promise<MetaResult> {
    return this.call("publish", "PUT", "/v1/meta/settings", m);
  }

  logsPull(max: number): Promise<LogsPullResult> {
    return this.call("publish", "POST", "/v1/logs/pull", { max });
  }

  logsAck(ids: number[]): Promise<LogsAckResult> {
    return this.call("publish", "POST", "/v1/logs/ack", { ids });
  }

  inventory(kind: InventoryKind, cursor: string | null, limit = 5000): Promise<InventoryPage> {
    const q = new URLSearchParams({ kind, limit: String(limit) });
    if (cursor) q.set("cursor", cursor);
    return this.call("publish", "GET", `/v1/inventory?${q.toString()}`);
  }

  canaryScan(markersSha256: string[]): Promise<CanaryScanResult> {
    return this.call("publish", "POST", "/v1/canary-scan", { markers_sha256: markersSha256 });
  }

  /** Back channel: edge events in seq order; the edge deletes what is confirmed. */
  backchannelPull(max: number): Promise<BackchannelPullResult> {
    return this.call("publish", "POST", "/v1/backchannel/pull", { max });
  }

  backchannelAck(seqs: number[]): Promise<BackchannelAckResult> {
    return this.call("publish", "POST", "/v1/backchannel/ack", { seqs });
  }

  health(): Promise<Health> {
    return this.call("publish", "GET", "/v1/health");
  }

  close(): void {
    this.t.close();
  }
}

/** The whole inventory of a kind, page by page. */
export async function inventoryAll(b: Bridge, kind: InventoryKind): Promise<InventoryPage["rows"]> {
  const out: InventoryPage["rows"] = [];
  let cursor: string | null = null;
  for (let i = 0; i < 100_000; i++) {
    const page: InventoryPage = await b.inventory(kind, cursor);
    out.push(...page.rows);
    if (!page.next || !page.rows.length) break;
    cursor = page.next;
  }
  return out;
}
