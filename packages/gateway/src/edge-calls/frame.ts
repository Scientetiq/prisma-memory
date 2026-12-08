// The request of memory-callexec on the `calls` listener (contracts/edge/calls.md 8.3):
//   body = head_len(uint32 BE) ‖ head(UTF-8 JSON, ≤ 524 288 bytes) ‖ payload(the plaintext body of the call, 0…52 428 800 bytes)
// The head is what the executor read from the signed plaintexts; it is checked strictly here once more.
import { EDGE_CALL_CONTENT_TYPE, EDGE_CALL_LIMITS } from "@memory/shared";

export const CALLS_CONTENT_TYPE = EDGE_CALL_CONTENT_TYPE;

export interface CallHead {
  kind: "call";
  connection_id: string;
  tool: string;
  arguments: Record<string, unknown>;
  body?: { field: string; by: "inline" | "link" };
  ts: number;
  body_ts?: number;
  host: string;
  ip_prefix?: string;
  request_sha256: string;
}
export interface StatusHead {
  kind: "status";
  connection_id: string;
  call_id: string;
  expire?: boolean;
  ts: number;
  host: string;
  ip_prefix?: string;
  request_sha256: string;
}
export type Head = CallHead | StatusHead;
export interface Frame { head: Head; payload: Buffer }

export class FrameError extends Error {}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const isObj = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === "object" && !Array.isArray(v);
const ms = (v: unknown): boolean => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const short = (v: unknown, max: number): boolean => typeof v === "string" && v.length >= 1 && v.length <= max;
const only = (o: Record<string, unknown>, keys: readonly string[]): boolean => Object.keys(o).every((k) => keys.includes(k));

const CALL_KEYS = ["kind", "connection_id", "tool", "arguments", "body", "ts", "body_ts", "host", "ip_prefix", "request_sha256"] as const;
const STATUS_KEYS = ["kind", "connection_id", "call_id", "expire", "ts", "host", "ip_prefix", "request_sha256"] as const;
const BODY_FIELDS = new Set(["content", "text"]);

/** A head of either kind, strictly: an unknown field, a field of the other kind or a value out of its limits is refused. */
export function parseHead(raw: unknown): Head {
  const bad = (what: string): never => { throw new FrameError(`head: ${what}`); };
  if (!isObj(raw)) return bad("not an object");
  if (typeof raw.connection_id !== "string" || !UUID.test(raw.connection_id)) bad("connection_id");
  if (!ms(raw.ts)) bad("ts");
  if (!short(raw.host, 253)) bad("host");
  if (raw.ip_prefix !== undefined && !short(raw.ip_prefix, 64)) bad("ip_prefix");
  if (typeof raw.request_sha256 !== "string" || !/^[0-9a-f]{64}$/.test(raw.request_sha256)) bad("request_sha256");
  if (raw.kind === "status") {
    if (!only(raw, STATUS_KEYS)) bad("a field of another kind");
    if (typeof raw.call_id !== "string" || !UUID.test(raw.call_id)) bad("call_id");
    if (raw.expire !== undefined && typeof raw.expire !== "boolean") bad("expire");
    return raw as unknown as StatusHead;
  }
  if (raw.kind !== "call") return bad("kind");
  if (!only(raw, CALL_KEYS)) bad("a field of another kind");
  if (typeof raw.tool !== "string" || !/^memory_[a-z_]{1,40}$/.test(raw.tool)) bad("tool");
  if (!isObj(raw.arguments)) bad("arguments");
  if (raw.body !== undefined) {
    const b = raw.body as Record<string, unknown>;
    if (!isObj(b) || !only(b, ["field", "by"]) || typeof b.field !== "string" || !BODY_FIELDS.has(b.field) || (b.by !== "inline" && b.by !== "link")) bad("body");
    if (b.by === "link" ? !ms(raw.body_ts) : raw.body_ts !== undefined) bad("body_ts");
  } else if (raw.body_ts !== undefined) bad("body_ts");
  return raw as unknown as CallHead;
}

/** Splits and checks the framing; the payload is present exactly when the head names a body. */
export function parseFrame(buf: Buffer): Frame {
  if (buf.length < 4) throw new FrameError("frame: shorter than its length field");
  const len = buf.readUInt32BE(0);
  if (len < 2 || len > EDGE_CALL_LIMITS.headMaxBytes || 4 + len > buf.length) throw new FrameError("frame: head length");
  let raw: unknown;
  try { raw = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(buf.subarray(4, 4 + len))); }
  catch { throw new FrameError("head: not UTF-8 JSON"); }
  const head = parseHead(raw);
  const payload = buf.subarray(4 + len);
  if (payload.length > EDGE_CALL_LIMITS.payloadMaxBytes) throw new FrameError("frame: payload too large");
  const hasBody = head.kind === "call" && head.body !== undefined;
  if (!hasBody && payload.length > 0) throw new FrameError("frame: a payload without a body");
  return { head, payload: Buffer.from(payload) };
}

/** The framing as the executor builds it (and the tests). */
export function buildFrame(head: Head, payload: Uint8Array = new Uint8Array()): Buffer {
  const h = Buffer.from(JSON.stringify(head), "utf8");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(h.length, 0);
  return Buffer.concat([len, h, Buffer.from(payload)]);
}
