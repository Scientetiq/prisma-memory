// The bridge client of the executor: memory-callexec goes to memory-relay over mTLS (client certificate CN memory-callexec,
// allowed the calls inbox and health) and uses the four inbox routes (bridge-api.yaml, x-call inbox):
//   POST /v1/inbox/pull   {max ≤ 8, wait_sec ≤ 25}  → {items:[{id, kind, blob, body?:{head, records, bytes}}]}
//   POST /v1/inbox/chunks {id, from, max ≤ 16}      → {items:[{seq, data}]}; 404 — the call is not taken (any more)
//   POST /v1/inbox/ack    {ids ≤ 64}                → {acked}
//   POST /v1/inbox/answer {id, blob ≤ 262 144}      → {ok:true}; 404 — the edge row is gone
//   GET  /v1/health
// The relay certificate is matched to the anchor fingerprints (bridge.relay_cert_sha256) before the first request byte,
// as memory-authcheck does; no fingerprint — trust nobody. A reply off the contract is a BridgeError: nothing in it is
// used. Only codes and numbers are logged: never a blob or a call id.
import { createHash } from "node:crypto";
import { request as httpRequest, type IncomingMessage } from "node:http";
import { isIP, type LookupFunction, type TcpNetConnectOpts } from "node:net";
import { connect as tlsConnect, type ConnectionOptions, type TLSSocket } from "node:tls";
import { allowReachable, checkedLookup, type AnswerJudge, type ModelLookup } from "@memory/shared";
import { BRIDGE_API_HEADER, BRIDGE_API_VERSION } from "@memory/wire/common";
import type { CallRow } from "@memory/wire/calls-inner";

export const PULL_MAX = 8;
export const PULL_WAIT_SEC = 25;
export const CHUNKS_MAX = 16;
export const ACK_MAX = 64;
export const ENVELOPE_MAX_BYTES = 524_288;
export const RECORD_MAX_BYTES = 262_160;
export const ANSWER_MAX_BYTES = 262_144;
const BODY_HEAD_BYTES = 35;
const BODY_SEALED_MAX = 200 * RECORD_MAX_BYTES + 1_024;
/** The longest reply of the contract: 16 records of 262 160 bytes in base64, with margin. */
const RESPONSE_MAX_BYTES = 8 * 1024 * 1024;
const CALL_TIMEOUT_MS = 30_000;
export const CONNECT_TIMEOUT_MS = 10_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const B64 = /^[A-Za-z0-9+/_-]*={0,2}$/;

export class BridgeError extends Error {
  constructor(readonly code: string, readonly status: number | null = null) {
    super(code);
    this.name = "BridgeError";
  }
}

export interface BodyRecord { seq: number; data: Buffer }

export interface CallsBridge {
  pull(max: number, waitSec: number, signal?: AbortSignal): Promise<CallRow[]>;
  chunks(id: string, from: number, max: number): Promise<BodyRecord[]>;
  ack(ids: string[]): Promise<number>;
  /** false — the edge row is gone (404) */
  answer(id: string, blob: Uint8Array): Promise<boolean>;
  health(): Promise<boolean>;
}

export interface RelayClientOptions {
  /** edge.bridge_url: https://host:port */
  url: string;
  cert: Buffer;
  key: Buffer;
  /** relay fingerprints of the anchors (reread per request) */
  pins: () => readonly string[];
  net?: { lookup?: ModelLookup; judge?: AnswerJudge; connectTimeoutMs?: number };
}

export const certSha256 = (der: Buffer): string => createHash("sha256").update(der).digest("hex");

const bad = (): never => { throw new BridgeError("bridge_bad_response"); };
function b64(v: unknown, maxBytes: number): Buffer {
  if (typeof v !== "string" || v.length > Math.ceil(maxBytes / 3) * 4 || !B64.test(v)) return bad();
  const b = Buffer.from(v.replace(/-/g, "+").replace(/_/g, "/"), "base64");
  if (b.length > maxBytes) return bad();
  return b;
}
const int = (v: unknown, min: number, max: number): number => (Number.isInteger(v) && (v as number) >= min && (v as number) <= max ? (v as number) : bad());
const obj = (v: unknown, keys: readonly string[]): Record<string, unknown> => {
  if (!v || typeof v !== "object" || Array.isArray(v) || !Object.keys(v).every((k) => keys.includes(k))) return bad();
  return v as Record<string, unknown>;
};

/** The pull reply, strictly: at most `max` items, each id a uuid, kind 1 or 2, a blob within its limit, a body head of 35 bytes. */
export function parsePullResponse(body: unknown, max: number): CallRow[] {
  const items = obj(body, ["items"]).items;
  if (!Array.isArray(items) || items.length > max) return bad();
  const seen = new Set<string>();
  return items.map((it) => {
    const x = obj(it, ["id", "kind", "blob", "body"]);
    if (typeof x.id !== "string" || !UUID.test(x.id) || seen.has(x.id)) return bad();
    seen.add(x.id as string);
    const row: CallRow = { id: x.id as string, kind: int(x.kind, 1, 2), blob: b64(x.blob, ENVELOPE_MAX_BYTES) };
    if (x.body !== undefined) {
      const b = obj(x.body, ["head", "records", "bytes"]);
      const head = b64(b.head, BODY_HEAD_BYTES);
      if (head.length !== BODY_HEAD_BYTES) return bad();
      row.body = { head, records: int(b.records, 2, 202), bytes: int(b.bytes, 1, BODY_SEALED_MAX) };
    }
    return row;
  });
}

/** The chunks reply: at most `max` records, each within the record limit. The order is checked by the body opener. */
export function parseChunksResponse(body: unknown, max: number): BodyRecord[] {
  const items = obj(body, ["items"]).items;
  if (!Array.isArray(items) || items.length > max) return bad();
  return items.map((it) => {
    const x = obj(it, ["seq", "data"]);
    return { seq: int(x.seq, 0, 201), data: b64(x.data, RECORD_MAX_BYTES) };
  });
}

export class RelayCallsClient implements CallsBridge {
  private readonly host: string;
  private readonly port: number;
  private readonly servername: string | undefined;
  private readonly basePath: string;

  constructor(private readonly o: RelayClientOptions) {
    let u: URL;
    try { u = new URL(o.url); } catch { throw new BridgeError("bridge_url_invalid"); }
    if (u.protocol !== "https:" || u.username || u.password || u.search || u.hash) throw new BridgeError("bridge_url_invalid");
    this.host = u.hostname.replace(/^\[|\]$/g, "");
    this.port = u.port ? Number(u.port) : 443;
    this.servername = /^[\d.]+$/.test(this.host) || this.host.includes(":") ? undefined : this.host;
    this.basePath = u.pathname.replace(/\/+$/, "");
  }

  async pull(max: number, waitSec: number, signal?: AbortSignal): Promise<CallRow[]> {
    const m = Math.max(1, Math.min(PULL_MAX, Math.floor(max)));
    const w = Math.max(0, Math.min(PULL_WAIT_SEC, Math.floor(waitSec)));
    const r = await this.call("POST", "/v1/inbox/pull", { max: m, wait_sec: w }, (w + 15) * 1000, signal);
    if (r.status !== 200) throw new BridgeError("bridge_status", r.status);
    return parsePullResponse(r.json, m);
  }

  async chunks(id: string, from: number, max: number): Promise<BodyRecord[]> {
    if (!UUID.test(id)) throw new BridgeError("bridge_bad_id");
    const m = Math.max(1, Math.min(CHUNKS_MAX, Math.floor(max)));
    const r = await this.call("POST", "/v1/inbox/chunks", { id, from, max: m }, CALL_TIMEOUT_MS);
    if (r.status === 404) throw new BridgeError("bridge_call_gone", 404);
    if (r.status !== 200) throw new BridgeError("bridge_status", r.status);
    return parseChunksResponse(r.json, m);
  }

  async ack(ids: string[]): Promise<number> {
    if (!ids.length || ids.length > ACK_MAX || !ids.every((x) => UUID.test(x))) throw new BridgeError("bridge_bad_id");
    const r = await this.call("POST", "/v1/inbox/ack", { ids }, CALL_TIMEOUT_MS);
    if (r.status !== 200) throw new BridgeError("bridge_status", r.status);
    return int(obj(r.json, ["acked"]).acked, 0, ACK_MAX);
  }

  async answer(id: string, blob: Uint8Array): Promise<boolean> {
    if (!UUID.test(id)) throw new BridgeError("bridge_bad_id");
    if (blob.length > ANSWER_MAX_BYTES) throw new BridgeError("bridge_answer_too_big");
    const r = await this.call("POST", "/v1/inbox/answer", { id, blob: Buffer.from(blob).toString("base64") }, CALL_TIMEOUT_MS);
    if (r.status === 404) return false;
    if (r.status !== 200 || (r.json as { ok?: unknown } | null)?.ok !== true) throw new BridgeError("bridge_status", r.status);
    return true;
  }

  async health(): Promise<boolean> {
    try { return (await this.call("GET", "/v1/health", null, 10_000)).status === 200; } catch { return false; }
  }

  /** TLS connection, fingerprint checked before the request. */
  private connect(cb: (err: Error | null, socket?: TLSSocket) => void): void {
    const pins = new Set(this.o.pins().map((p) => p.toLowerCase()));
    let done = false;
    let opened: TLSSocket | undefined;
    const limit = this.o.net?.connectTimeoutMs;
    const timer = setTimeout(() => {
      if (done) return;
      opened?.destroy(new BridgeError("bridge_timeout"));
      finish(new BridgeError("bridge_timeout"));
    }, typeof limit === "number" && Number.isFinite(limit) && limit > 0 ? limit : CONNECT_TIMEOUT_MS);
    const finish = (err: Error | null, s?: TLSSocket) => { clearTimeout(timer); if (!done) { done = true; cb(err, s); } };
    const checked = checkedLookup({ host: this.host, lookup: this.o.net?.lookup, judge: this.o.net?.judge ?? allowReachable });
    const lookup: LookupFunction = (host, options, callback) => {
      checked(host, options, (error, address, family) => callback(error ? new BridgeError("bridge_net_enotfound") : null, address, family));
    };
    const open = (host: string) => {
      const options: ConnectionOptions & Pick<TcpNetConnectOpts, "autoSelectFamily"> = {
        host, port: this.port, servername: this.servername, cert: this.o.cert, key: this.o.key,
        rejectUnauthorized: false, minVersion: "TLSv1.2", ALPNProtocols: ["http/1.1"], lookup, autoSelectFamily: true,
      };
      const socket = tlsConnect(options);
      opened = socket;
      socket.once("secureConnect", () => {
        const peer = socket.getPeerCertificate(false);
        const der = peer && "raw" in peer ? (peer.raw as Buffer | undefined) : undefined;
        if (!der || !pins.size || !pins.has(certSha256(der))) {
          const err = new BridgeError("bridge_pin_mismatch");
          socket.destroy(err);
          finish(err);
          return;
        }
        finish(null, socket);
      });
      socket.once("error", (e) => finish(e));
    };
    if (!isIP(this.host)) { open(this.host); return; }
    lookup(this.host, { all: false }, (error, address) => {
      if (error) { finish(error); return; }
      try { open(address as string); } catch (e) { finish(e as Error); }
    });
  }

  private call(method: "GET" | "POST", path: string, body: unknown, timeoutMs: number, signal?: AbortSignal): Promise<{ status: number; json: unknown }> {
    const payload = body === null ? null : Buffer.from(JSON.stringify(body), "utf8");
    return new Promise((resolve, reject) => {
      let settled = false;
      const fail = (e: unknown) => { if (!settled) { settled = true; reject(e instanceof BridgeError ? e : new BridgeError(errCode(e))); } };
      const headers: Record<string, string | number> = { [BRIDGE_API_HEADER]: BRIDGE_API_VERSION, host: this.hostHeader() };
      if (payload) { headers["content-type"] = "application/json"; headers["content-length"] = payload.length; }
      const req = httpRequest({
        host: this.host, port: this.port, method, path: this.basePath + path, headers,
        createConnection: ((_opts: unknown, oncreate: (err: Error | null, s?: TLSSocket) => void) => { this.connect(oncreate); return undefined; }) as never,
        signal,
      }, (res: IncomingMessage) => {
        const chunks: Buffer[] = [];
        let size = 0;
        res.on("data", (c: Buffer) => {
          size += c.length;
          if (size > RESPONSE_MAX_BYTES) { req.destroy(new BridgeError("bridge_response_too_big")); return; }
          chunks.push(c);
        });
        res.on("end", () => {
          if (settled) return;
          settled = true;
          let json: unknown = null;
          try { const text = Buffer.concat(chunks).toString("utf8"); json = text ? JSON.parse(text) : null; } catch { json = null; }
          resolve({ status: res.statusCode ?? 0, json });
        });
        res.on("error", fail);
      });
      req.setTimeout(timeoutMs, () => req.destroy(new BridgeError("bridge_timeout")));
      req.on("error", fail);
      req.end(payload ?? undefined);
    });
  }

  private hostHeader(): string {
    const h = this.host.includes(":") ? `[${this.host}]` : this.host;
    return this.port === 443 ? h : `${h}:${this.port}`;
  }
}

function errCode(e: unknown): string {
  if ((e as { name?: string })?.name === "AbortError") return "bridge_aborted";
  const code = (e as { code?: string })?.code;
  return typeof code === "string" && /^[A-Z_]{2,40}$/.test(code) ? `bridge_net_${code.toLowerCase()}` : "bridge_net";
}
