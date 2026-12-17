// Format of a call from outside (the calls contract): the part shared by edge-mcp, the bridge and memory-callexec —
// constants, kinds and states, AAD builders, the byte layout of the envelope, the body header, a body record, the trailer
// and the answer, the strict checks of the two plaintexts, the age rule and the key pickers. No HPKE here: sealing is
// calls-edge.ts, opening is calls-inner.ts; the bridge sees every value of the lane as an opaque blob.
import { createCipheriv, createDecipheriv, createHash, createPublicKey, type KeyObject } from "node:crypto";
import { concat, fromB64u, i2osp, utf8 } from "./bytes.ts";
import { CALL_ANSWER_FIELDS, CALL_REQUEST_FIELDS, CALLS_SCHEMAS } from "./calls-schema.gen.ts";
import { findDuplicateKey, validateSchema } from "./json-schema.ts";

export { CALL_ANSWER_FIELDS, CALL_REQUEST_FIELDS, CALLS_SCHEMAS } from "./calls-schema.gen.ts";

// ---------------------------------------------------------------- constants (the calls contract, Constants)

export const CALLS_VERSION = 0x01;
/** HPKE info of the envelope and of the body. */
export const CALL_REQUEST_INFO = utf8("memory-calls request v1");
export const CALL_BODY_INFO = utf8("memory-calls body v1");
/** Ed25519 signature labels of the envelope and of the body trailer. */
export const CALL_REQUEST_SIG_LABEL = utf8("memory-calls request sig v1");
export const CALL_BODY_SIG_LABEL = utf8("memory-calls body sig v1");
/** Export label and length of the answer key. */
export const CALL_ANSWER_EXPORT_LABEL = utf8("memory-calls answer v1");
export const CALL_ANSWER_KEY_BYTES = 32;
/** A sealed envelope is at most this many bytes (calls.queue.blob, the bridge gives 502 above it). */
export const MAX_CALL_ENVELOPE_BYTES = 524_288;
/** A sealed answer is at most this many bytes (calls.queue.answer, /v1/inbox/answer gives 413 above it). */
export const MAX_CALL_ANSWER_BYTES = 262_144;
/** Plaintext of one body chunk; every chunk but the last is exactly this size. */
export const CALL_CHUNK_BYTES = 262_144;
/** A sealed body record (a chunk plus the AEAD tag). */
export const MAX_CALL_RECORD_BYTES = 262_160;
/** Chunks of one body. */
export const MAX_CALL_CHUNKS = 200;
/** Plaintext of the trailer record (skid ‖ sig ‖ tjson) and the sealed trailer. */
export const MAX_CALL_TRAILER_PLAINTEXT_BYTES = 1_008;
export const MAX_CALL_TRAILER_BYTES = MAX_CALL_TRAILER_PLAINTEXT_BYTES + 16;
/** The body header: v ‖ kid ‖ enc_b. */
export const CALL_BODY_HEAD_BYTES = 35;
/** Records of one body (chunks and the trailer) and their sealed size, at most. */
export const MAX_CALL_BODY_RECORDS = MAX_CALL_CHUNKS + 1;
export const MAX_CALL_BODY_SEALED_BYTES = MAX_CALL_CHUNKS * MAX_CALL_RECORD_BYTES + MAX_CALL_TRAILER_BYTES;
/** Age of ts at the executor: at most / from the future at most; an envelope of a body that came by a link: at most. */
export const CALL_MAX_AGE_MS = 120_000;
export const CALL_MAX_FUTURE_MS = 10_000;
export const CALL_LINK_MAX_AGE_MS = 1_020_000;
/** Lease of a taken call and the number of takes after which the edge stops offering it. */
export const CALL_LEASE_SEC = 30;
export const CALL_MAX_TAKES = 5;
/** A call no poll took within this time is withdrawn by the edge. */
export const CALL_WITHDRAW_SEC = 10;
/** edge.calls_wait_sec: range and default. */
export const CALLS_WAIT_SEC = { min: 5, max: 50, default: 20 } as const;
/**
 * Back-pressure on the edge: waiting calls per edge-mcp process; body calls in flight per person (a body being written —
 * inline or by a claimed upload link — or queued or taken with its body); sealed bodies queued.
 */
export const CALLS_MAX_WAITING = 64;
export const CALLS_MAX_BODY_CALLS_PER_PERSON = 2;
export const CALLS_MAX_QUEUED_BODY_BYTES = 256 * 1024 * 1024;
/**
 * Upload links waiting for their body (a live ticket nobody has claimed), per connection and per person. A pending link
 * holds no body bytes and no body slot: it becomes a body in flight when its PUT claims the ticket.
 */
export const CALLS_MAX_PENDING_LINKS_PER_CONNECTION = 16;
export const CALLS_MAX_PENDING_LINKS_PER_PERSON = 32;
/** The executor: calls at once, of them with a body. */
export const CALLS_EXECUTOR_MAX = 4;
export const CALLS_EXECUTOR_MAX_BODY = 2;
/** Bridge calls: rows of one pull, records of one chunk pull, ids of one ack, the long poll wait. */
export const CALLS_PULL_MAX = 8;
export const CALLS_CHUNKS_MAX = 16;
export const CALLS_ACK_MAX = 64;
export const CALLS_PULL_WAIT_MAX_SEC = 25;
/** Keeping: the edge row without payload, the inner result, the inner row; a running row of a dead runner. */
export const CALLS_EDGE_ROW_KEEP_HOURS = 24;
export const CALLS_INNER_RESULT_KEEP_HOURS = 24;
export const CALLS_INNER_ROW_KEEP_DAYS = 7;
export const CALLS_RUNNING_DEAD_MIN = 10;

const ENC_BYTES = 32;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const SKID_BYTES = 2;
export const CALL_SIG_BYTES = 64;

// ---------------------------------------------------------------- registries

/** Call kinds (calls.queue.kind, enums.json calls.queue.kind); the number is part of the AAD. */
export const CALL_KINDS = [
  { id: 1, name: "call" },
  { id: 2, name: "status" },
] as const;
export type CallKindName = (typeof CALL_KINDS)[number]["name"];
export type CallKindId = (typeof CALL_KINDS)[number]["id"];

/** States of a row of calls.queue on the edge (enums.json calls.queue.state). */
export const CALL_QUEUE_STATES = ["awaiting_body", "queued", "taken", "running", "answered", "closed", "withdrawn", "expired"] as const;
export type CallQueueState = (typeof CALL_QUEUE_STATES)[number];
/** States of the inner record edge_calls. */
export const CALL_INNER_STATES = ["running", "done", "not_run", "unknown"] as const;
/** States a status answer may carry. */
export const CALL_STATUS_STATES = ["running", "done", "not_run", "unknown", "absent"] as const;
/** Verdicts of an answer. */
export const CALL_VERDICTS = ["done", "refused", "retry", "status"] as const;
/** The tools a call may carry (calls.request.schema.json); the body field of the two body tools. */
export const CALL_BODY_FIELDS: Readonly<Record<string, "content" | "text">> = { memory_upload: "content", memory_meeting_upload: "text" };

export function callKindId(kind: CallKindName | number): CallKindId {
  const k = CALL_KINDS.find((x) => x.name === kind || x.id === kind);
  if (!k) throw new CallWireError("call_bad_payload", "kind");
  return k.id;
}

export function callKindName(id: number): CallKindName {
  const k = CALL_KINDS.find((x) => x.id === id);
  if (!k) throw new CallWireError("call_bad_payload", "kind");
  return k.name;
}

// ---------------------------------------------------------------- errors

/**
 * Error codes of the lane. The five codes of the executor are the alert codes of steps 1–4 and 6 (the calls contract,
 * Deadlines and check order); the others belong to the edge.
 */
export type CallWireErrorCode =
  | "call_wrong_key" // step 1: the envelope or the body is not for a key we hold
  | "call_open_failed" // step 2: the blob is malformed, or does not open with the AAD (another id, kind, kid or content)
  | "call_unsigned" // step 3: no edge-mcp signature, an unknown or expired skid, a wrong signature
  | "call_bad_payload" // step 4: the plaintext is off the contract, the kind is not the column's, a body where none is due
  | "call_body_bad" // step 6: order, count, bytes, hash, trailer signature, last-record byte or age of the body
  | "call_no_key" // the edge: no usable call key or signing key (calls_key_missing)
  | "call_key" // a key given to a function is broken
  | "call_input" // the edge: a value given to a sealing function is off the contract, or the sealer is misused
  | "call_too_large" // a sealed envelope, body or answer over its limit
  | "call_answer_bad"; // the edge: the answer does not open, or breaks the answer schema

export class CallWireError extends Error {
  constructor(readonly code: CallWireErrorCode, readonly detail?: string) {
    super(detail ? `${code}: ${detail}` : code);
    this.name = "CallWireError";
  }
}

// ---------------------------------------------------------------- plaintexts

export interface CallBodyRef {
  field: "content" | "text";
  by: "inline" | "link";
}

/** The request plaintext (calls.request.schema.json). */
export interface CallRequest {
  v: 1;
  kind: CallKindName;
  connection_id: string;
  tool?: string;
  arguments?: Record<string, unknown>;
  body?: CallBodyRef;
  call_id?: string;
  expire?: true;
  /** ms, edge clock, at sealing */
  ts: number;
  /** 16 bytes base64url */
  nonce: string;
  host: string;
  ip_prefix?: string;
}

export interface CallResult {
  ok: boolean;
  text?: string;
  structured?: Record<string, unknown>;
  error?: { code: string; message: string; retry_after?: number; details?: Record<string, unknown> };
}

/** The answer plaintext (calls.answer.schema.json). */
export interface CallAnswer {
  v: 1;
  verdict: (typeof CALL_VERDICTS)[number];
  result?: CallResult;
  code?: string;
  retry_after_ms?: number;
  state?: (typeof CALL_STATUS_STATES)[number];
}

/** Strict JSON of a plaintext: UTF-8 only, no repeated key at any depth. */
function parseStrict(pt: Uint8Array, code: CallWireErrorCode): unknown {
  let text: string;
  let value: unknown;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(pt);
    value = JSON.parse(text);
  } catch {
    throw new CallWireError(code, "not UTF-8 JSON");
  }
  if (findDuplicateKey(text) !== null) throw new CallWireError(code, "repeated key");
  return value;
}

export function parseCallRequestJson(pt: Uint8Array): unknown {
  return parseStrict(pt, "call_bad_payload");
}

export function parseCallAnswerJson(pt: Uint8Array): unknown {
  return parseStrict(pt, "call_answer_bad");
}

/**
 * Check of the request plaintext: the schema of the contract, the kind equals the column, a body exactly when the call has
 * one, ts a safe integer, the nonce canonical base64url of 16 bytes. The error detail is a schema keyword or a constant:
 * never a key name or a value of the plaintext (the sender chooses them, and an error message may reach a log).
 */
export function validateCallRequest(x: unknown, expectedKind: CallKindName, hasBody: boolean): CallRequest {
  const problems = validateSchema(CALLS_SCHEMAS.request, x, 1);
  if (problems.length) throw new CallWireError("call_bad_payload", problems[0]!.keyword);
  const o = x as Record<string, unknown>;
  if (o.kind !== expectedKind) throw new CallWireError("call_bad_payload", "kind");
  if (("body" in o) !== hasBody) throw new CallWireError("call_bad_payload", "body");
  if (!Number.isSafeInteger(o.ts)) throw new CallWireError("call_bad_payload", "ts");
  if (fromB64u(o.nonce as string, 16) === null) throw new CallWireError("call_bad_payload", "nonce");
  return o as unknown as CallRequest;
}

/** Check of the answer plaintext; any problem is call_answer_bad (an answer that breaks the schema is never a success). */
export function validateCallAnswer(x: unknown): CallAnswer {
  const problems = validateSchema(CALLS_SCHEMAS.answer, x, 1);
  if (problems.length) throw new CallWireError("call_answer_bad", problems[0]!.keyword);
  return x as CallAnswer;
}

/** Serialisation in the order of the schema's properties; nested values as given. */
export function serializeCallOrdered(o: Record<string, unknown>, order: readonly string[]): Buffer {
  const out: Record<string, unknown> = {};
  for (const k of order) if (o[k] !== undefined) out[k] = o[k];
  return utf8(JSON.stringify(out));
}

/**
 * The age rule at the executor: null in the window, too_old over maxAgeMs (120 s; an envelope of a body that came by a
 * link — 1 020 s), from_future more than 10 s ahead of the inner clock.
 */
export function callAgeProblem(ts: number, now: number, maxAgeMs: number = CALL_MAX_AGE_MS): "too_old" | "from_future" | null {
  if (now - ts > maxAgeMs) return "too_old";
  if (ts - now > CALL_MAX_FUTURE_MS) return "from_future";
  return null;
}

/** SHA-256 of the sealed envelope blob (edge_calls.request_sha256: a repeated id with another blob is a replay mismatch). */
export function callRequestSha256(blob: Uint8Array): Buffer {
  return createHash("sha256").update(blob).digest();
}

// ---------------------------------------------------------------- byte layout

const uuid16 = (id: Uint8Array): Uint8Array => {
  if (id.length !== 16) throw new CallWireError("call_input", "id");
  return id;
};
const kidOk = (kid: number): boolean => Number.isInteger(kid) && kid >= 1 && kid <= 0xffff;

/** Envelope AAD: v ‖ kid(uint16 BE) ‖ id(16) ‖ kind(1). */
export function callRequestAad(kid: number, id: Uint8Array, kind: CallKindId): Buffer {
  if (!kidOk(kid)) throw new CallWireError("call_key", "kid");
  return concat(Buffer.of(CALLS_VERSION), i2osp(kid, 2), uuid16(id), Buffer.of(kind));
}

/** Signed bytes of an envelope: label ‖ aad ‖ enc ‖ json. */
export function callRequestSignatureInput(aad: Uint8Array, enc: Uint8Array, json: Uint8Array): Buffer {
  if (enc.length !== ENC_BYTES) throw new CallWireError("call_input", "enc");
  return concat(CALL_REQUEST_SIG_LABEL, aad, enc, json);
}

/** Envelope blob: v ‖ kid ‖ enc(32) ‖ ct; over the limit — call_too_large. */
export function encodeCallEnvelope(kid: number, enc: Uint8Array, ct: Uint8Array): Buffer {
  if (!kidOk(kid)) throw new CallWireError("call_key", "kid");
  if (enc.length !== ENC_BYTES) throw new CallWireError("call_input", "enc");
  const blob = concat(Buffer.of(CALLS_VERSION), i2osp(kid, 2), enc, ct);
  if (blob.length > MAX_CALL_ENVELOPE_BYTES) throw new CallWireError("call_too_large", "envelope");
  return blob;
}

/** Envelope parse (step 1): layout — call_open_failed, kid 0 — call_wrong_key. */
export function parseCallEnvelope(blob: Uint8Array): { kid: number; enc: Buffer; ct: Buffer } {
  const b = Buffer.from(blob.buffer, blob.byteOffset, blob.byteLength);
  if (b.length < 1 + 2 + ENC_BYTES + TAG_BYTES || b.length > MAX_CALL_ENVELOPE_BYTES) throw new CallWireError("call_open_failed", "layout");
  if (b[0] !== CALLS_VERSION) throw new CallWireError("call_open_failed", "version");
  const kid = b.readUInt16BE(1);
  if (kid === 0) throw new CallWireError("call_wrong_key", "kid");
  return { kid, enc: b.subarray(3, 3 + ENC_BYTES), ct: b.subarray(3 + ENC_BYTES) };
}

/** Plaintext of an envelope or a trailer: skid(uint16 BE) ‖ sig(64) ‖ json. */
export function encodeCallSigned(skid: number, sig: Uint8Array, json: Uint8Array): Buffer {
  if (!kidOk(skid)) throw new CallWireError("call_key", "skid");
  if (sig.length !== CALL_SIG_BYTES) throw new CallWireError("call_input", "signature length");
  return concat(i2osp(skid, SKID_BYTES), sig, json);
}

/** Parse of skid ‖ sig ‖ json; a plaintext shorter than skid ‖ sig ‖ "{}" is refused as a signature-layout error (the given code). */
export function parseCallSigned(pt: Uint8Array, code: "call_unsigned" | "call_body_bad" = "call_unsigned"): { skid: number; sig: Buffer; json: Buffer } {
  const b = Buffer.from(pt.buffer, pt.byteOffset, pt.byteLength);
  if (b.length < SKID_BYTES + CALL_SIG_BYTES + 2) throw new CallWireError(code, "layout");
  const skid = b.readUInt16BE(0);
  if (skid === 0) throw new CallWireError(code, "skid");
  return { skid, sig: b.subarray(SKID_BYTES, SKID_BYTES + CALL_SIG_BYTES), json: b.subarray(SKID_BYTES + CALL_SIG_BYTES) };
}

/** Body header: v ‖ kid(uint16 BE) ‖ enc_b(32), 35 bytes. */
export function encodeCallBodyHead(kid: number, enc: Uint8Array): Buffer {
  if (!kidOk(kid)) throw new CallWireError("call_key", "kid");
  if (enc.length !== ENC_BYTES) throw new CallWireError("call_input", "enc");
  return concat(Buffer.of(CALLS_VERSION), i2osp(kid, 2), enc);
}

export function parseCallBodyHead(head: Uint8Array): { kid: number; enc: Buffer } {
  const b = Buffer.from(head.buffer, head.byteOffset, head.byteLength);
  if (b.length !== CALL_BODY_HEAD_BYTES || b[0] !== CALLS_VERSION) throw new CallWireError("call_body_bad", "head");
  const kid = b.readUInt16BE(1);
  if (kid === 0) throw new CallWireError("call_wrong_key", "kid");
  return { kid, enc: b.subarray(3) };
}

/** AAD of body record i: id(16) ‖ uint32 BE(i) ‖ last(0x00 for a chunk, 0x01 for the trailer). */
export function callBodyRecordAad(id: Uint8Array, index: number, last: boolean): Buffer {
  if (!Number.isInteger(index) || index < 0 || index > MAX_CALL_CHUNKS) throw new CallWireError("call_input", "record index");
  return concat(uuid16(id), i2osp(index, 4), Buffer.of(last ? 0x01 : 0x00));
}

/** Signed bytes of a body trailer: label ‖ id(16) ‖ head ‖ tjson. */
export function callBodySignatureInput(id: Uint8Array, head: Uint8Array, tjson: Uint8Array): Buffer {
  if (head.length !== CALL_BODY_HEAD_BYTES) throw new CallWireError("call_input", "head");
  return concat(CALL_BODY_SIG_LABEL, uuid16(id), head, tjson);
}

/** The trailer JSON: {v, chunks, bytes, sha256, ts}, in this order. */
export interface CallBodyTrailer {
  v: 1;
  chunks: number;
  bytes: number;
  /** hex SHA-256 of the whole plaintext body */
  sha256: string;
  /** ms, edge clock, when the trailer was sealed */
  ts: number;
}

export function encodeCallTrailerJson(t: Omit<CallBodyTrailer, "v">): Buffer {
  return utf8(JSON.stringify({ v: 1, chunks: t.chunks, bytes: t.bytes, sha256: t.sha256, ts: t.ts }));
}

/** Strict parse of the trailer JSON; any deviation — call_body_bad. */
export function parseCallTrailerJson(json: Uint8Array): CallBodyTrailer {
  const o = parseStrict(json, "call_body_bad");
  if (!o || typeof o !== "object" || Array.isArray(o)) throw new CallWireError("call_body_bad", "trailer");
  const t = o as Record<string, unknown>;
  const keys = Object.keys(t);
  if (keys.length !== 5 || !["v", "chunks", "bytes", "sha256", "ts"].every((k) => keys.includes(k))) throw new CallWireError("call_body_bad", "trailer");
  if (t.v !== 1) throw new CallWireError("call_body_bad", "trailer");
  if (!Number.isInteger(t.chunks) || (t.chunks as number) < 1 || (t.chunks as number) > MAX_CALL_CHUNKS) throw new CallWireError("call_body_bad", "chunks");
  if (!Number.isSafeInteger(t.bytes) || (t.bytes as number) < 0 || (t.bytes as number) > MAX_CALL_CHUNKS * CALL_CHUNK_BYTES) throw new CallWireError("call_body_bad", "bytes");
  if (typeof t.sha256 !== "string" || !/^[0-9a-f]{64}$/.test(t.sha256)) throw new CallWireError("call_body_bad", "sha256");
  if (!Number.isSafeInteger(t.ts) || (t.ts as number) < 0) throw new CallWireError("call_body_bad", "ts");
  return t as unknown as CallBodyTrailer;
}

/** Answer AAD: id(16) ‖ kind(1) ‖ nonce(16 raw bytes of the request). */
export function callAnswerAad(id: Uint8Array, kind: CallKindId, nonce: Uint8Array): Buffer {
  if (nonce.length !== 16) throw new CallWireError("call_input", "nonce");
  return concat(uuid16(id), Buffer.of(kind), nonce);
}

/** Answer blob: v ‖ iv(12) ‖ ct; over the limit — call_too_large. */
export function encodeCallAnswer(iv: Uint8Array, ct: Uint8Array): Buffer {
  if (iv.length !== IV_BYTES) throw new CallWireError("call_input", "iv");
  const blob = concat(Buffer.of(CALLS_VERSION), iv, ct);
  if (blob.length > MAX_CALL_ANSWER_BYTES) throw new CallWireError("call_too_large", "answer");
  return blob;
}

export function parseCallAnswer(blob: Uint8Array): { iv: Buffer; ct: Buffer } {
  const b = Buffer.from(blob.buffer, blob.byteOffset, blob.byteLength);
  if (b.length < 1 + IV_BYTES + TAG_BYTES || b.length > MAX_CALL_ANSWER_BYTES) throw new CallWireError("call_answer_bad", "layout");
  if (b[0] !== CALLS_VERSION) throw new CallWireError("call_answer_bad", "version");
  return { iv: b.subarray(1, 1 + IV_BYTES), ct: b.subarray(1 + IV_BYTES) };
}

/** AES-256-GCM of the answer: ct ‖ tag. */
export function callAnswerSeal(key: Uint8Array, iv: Uint8Array, aad: Uint8Array, pt: Uint8Array): Buffer {
  const c = createCipheriv("aes-256-gcm", key, iv, { authTagLength: TAG_BYTES });
  c.setAAD(aad);
  return concat(c.update(pt), c.final(), c.getAuthTag());
}

export function callAnswerOpen(key: Uint8Array, iv: Uint8Array, aad: Uint8Array, ct: Uint8Array): Buffer {
  if (ct.length < TAG_BYTES) throw new CallWireError("call_answer_bad", "open");
  try {
    const d = createDecipheriv("aes-256-gcm", key, iv, { authTagLength: TAG_BYTES });
    d.setAAD(aad);
    d.setAuthTag(ct.subarray(ct.length - TAG_BYTES));
    return concat(d.update(ct.subarray(0, ct.length - TAG_BYTES)), d.final());
  } catch {
    throw new CallWireError("call_answer_bad", "open");
  }
}

// ---------------------------------------------------------------- key pickers

/** A call key of the anchors (call_keys[]). */
export interface CallPublicKey {
  kid: number;
  /** 32 bytes X25519, base64url */
  pub: string;
  not_after?: string;
}

/** A signing key of the anchors (edge_mcp_sign_keys[]). */
export interface CallSignKey {
  skid: number;
  pub: string;
  not_after: string;
}

/** The edge-mcp signing key: the skid of the anchors and the Ed25519 private key of its credential. */
export interface CallSigner {
  skid: number;
  key: KeyObject;
}

/** The 32 bytes of the public half of an Ed25519 key, base64url: the pub string of edge_mcp_sign_keys[]. */
export function callSignPublicOf(key: KeyObject): string {
  if (key.asymmetricKeyType !== "ed25519") throw new CallWireError("call_key", "not Ed25519");
  const jwk = createPublicKey(key).export({ format: "jwk" }) as { x?: string };
  if (!jwk.x) throw new CallWireError("call_key", "not Ed25519");
  return jwk.x;
}

/**
 * The key the edge seals to: the call_keys entry with the highest kid whose not_after is in the future. None — call_no_key:
 * edge-mcp lists and serves no write tool.
 */
export function pickCallKey<K extends CallPublicKey>(keys: readonly K[] | undefined, now: number = Date.now()): K {
  let best: K | undefined;
  for (const k of keys ?? []) {
    if (!kidOk(k.kid) || fromB64u(k.pub, 32) === null) continue;
    const until = k.not_after ? Date.parse(k.not_after) : Number.NaN;
    if (!(until > now)) continue;
    if (!best || k.kid > best.kid) best = k;
  }
  if (!best) throw new CallWireError("call_no_key", "call key");
  return best;
}

/**
 * The key edge-mcp signs with: the highest skid of edge_mcp_sign_keys whose not_after is in the future, whose credential
 * exists and whose public key equals pub. None — call_no_key: no call is sealed that the executor would not accept.
 */
export function pickCallSigner(keys: readonly CallSignKey[] | undefined, signers: readonly CallSigner[], now: number = Date.now()): CallSigner {
  let best: CallSigner | undefined;
  for (const k of keys ?? []) {
    if (!kidOk(k.skid) || !(Date.parse(k.not_after) > now)) continue;
    const s = signers.find((x) => x.skid === k.skid);
    if (!s || (best && best.skid > k.skid)) continue;
    let pub: string;
    try {
      pub = callSignPublicOf(s.key);
    } catch {
      continue;
    }
    if (pub === k.pub) best = s;
  }
  if (!best) throw new CallWireError("call_no_key", "signing key");
  return best;
}
