// @memory/wire/calls-edge: the edge side of a call from outside (edge-mcp) — signs and seals an envelope, seals a body
// chunk by chunk, opens the answer. Seal side only: the private call key is not here and cannot be, only the public one of
// the anchors (call_keys[]). The Ed25519 signing key is edge-mcp's own (edge-mcp-sign-<skid>); the caller reads the file.
// The answer key lives in PendingCall until the answer or the end of the wait and is wiped on any outcome.
import { createHash, createPrivateKey, randomBytes, sign, type Hash, type KeyObject } from "node:crypto";
import { b64u, concat, fromB64u, uuidBytes, wipe } from "./common/bytes.ts";
import {
  CALL_ANSWER_EXPORT_LABEL,
  CALL_ANSWER_FIELDS,
  CALL_ANSWER_KEY_BYTES,
  CALL_BODY_INFO,
  CALL_CHUNK_BYTES,
  CALL_REQUEST_FIELDS,
  CALL_REQUEST_INFO,
  callAnswerAad,
  callAnswerOpen,
  callBodyRecordAad,
  callBodySignatureInput,
  callKindId,
  callRequestAad,
  callRequestSignatureInput,
  CallWireError,
  encodeCallBodyHead,
  encodeCallEnvelope,
  encodeCallSigned,
  encodeCallTrailerJson,
  MAX_CALL_CHUNKS,
  MAX_CALL_TRAILER_PLAINTEXT_BYTES,
  parseCallAnswer,
  parseCallAnswerJson,
  serializeCallOrdered,
  validateCallAnswer,
  validateCallRequest,
  type CallAnswer,
  type CallKindId,
  type CallKindName,
  type CallPublicKey,
  type CallRequest,
  type CallSigner,
} from "./common/calls.ts";
import { setupBaseS, type HpkeContext } from "./common/hpke.ts";

export {
  CallWireError,
  pickCallKey,
  pickCallSigner,
  callSignPublicOf,
  type CallAnswer,
  type CallPublicKey,
  type CallRequest,
  type CallSignKey,
  type CallSigner,
} from "./common/calls.ts";

/** Seams for tests and vectors: randomness source and clock. Not set in production. */
export interface CallWireDeps {
  random?: (n: number) => Uint8Array;
  now?: () => number;
}

// A sealed value is a distinct type made only by the sealing functions of this module: the one function of edge-mcp that
// inserts into calls.queue and calls.chunks takes these types, so no code path can hand it a plaintext.
declare const SEALED: unique symbol;
/** The sealed envelope (calls.queue.blob). */
export type SealedCallEnvelope = Buffer & { readonly [SEALED]: "envelope" };
/** The sealed body header (calls.queue.body_head). */
export type SealedCallBodyHead = Buffer & { readonly [SEALED]: "body_head" };
/** A sealed body record, a chunk or the trailer (calls.chunks.data). */
export type SealedCallBodyRecord = Buffer & { readonly [SEALED]: "body_record" };

export interface SealCallInput {
  key: CallPublicKey;
  /** the edge-mcp signing key: without it no call is sealed (the executor answers no unsigned call) */
  signer: CallSigner;
  /** uuid of the calls.queue row (part of the AAD) */
  id: string;
  kind: CallKindName;
  /** request fields without v, kind, ts, nonce: sealCall sets those */
  fields: Omit<CallRequest, "v" | "kind" | "ts" | "nonce">;
}

/** A pending call: all that is needed to open its answer. The key is secret and never logged. */
export interface PendingCall {
  readonly id: string;
  readonly kind: CallKindId;
  readonly kid: number;
  readonly nonce: string;
  readonly sentAt: number;
  readonly key: Buffer;
}

export interface SealedCall {
  /** the calls.queue.blob column */
  blob: SealedCallEnvelope;
  /** the calls.queue.kind column */
  kind: CallKindId;
  kid: number;
  pending: PendingCall;
}

function checkKey(key: CallPublicKey): Buffer {
  if (!Number.isInteger(key?.kid) || key.kid < 1 || key.kid > 0xffff) throw new CallWireError("call_key", "kid");
  const pub = fromB64u(key.pub, 32);
  if (!pub) throw new CallWireError("call_key", "pub");
  return pub;
}

function checkSigner(signer: CallSigner): void {
  const skid = signer?.skid;
  if (!Number.isInteger(skid) || skid < 1 || skid > 0xffff) throw new CallWireError("call_key", "skid");
  if (signer.key?.asymmetricKeyType !== "ed25519" || signer.key.type !== "private") throw new CallWireError("call_key", "signing key");
}

function idBytes(id: string): Buffer {
  const b = uuidBytes(id);
  if (!b) throw new CallWireError("call_input", "id");
  return b;
}

// PKCS#8 DER of an Ed25519 private key: the RFC 8410 prefix before the 32 seed bytes.
const ED25519_PKCS8_PREFIX = Buffer.from("302e020100300506032b657004220420", "hex");

/** The edge-mcp signing private key from its credential: PEM PKCS#8, 32 seed bytes or their base64url. */
export function importCallSigningKey(input: string | Uint8Array): KeyObject {
  let k: KeyObject;
  try {
    if (typeof input === "string" && input.trim().startsWith("-----BEGIN PRIVATE KEY-----")) {
      k = createPrivateKey({ key: input.trim(), format: "pem" });
    } else {
      const seed = typeof input === "string" ? fromB64u(input.trim(), 32) : input.length === 32 ? Buffer.from(input) : null;
      if (!seed) throw new CallWireError("call_key", "signing key format");
      const der = concat(ED25519_PKCS8_PREFIX, seed);
      try {
        k = createPrivateKey({ key: der, format: "der", type: "pkcs8" });
      } finally {
        wipe(der);
        wipe(seed);
      }
    }
  } catch (e) {
    if (e instanceof CallWireError) throw e;
    throw new CallWireError("call_key", "the signing key could not be parsed");
  }
  if (k.asymmetricKeyType !== "ed25519") throw new CallWireError("call_key", "not Ed25519");
  return k;
}

/**
 * Signs and seals an envelope: HPKE base to the call key, AAD = v ‖ kid ‖ id ‖ kind,
 * pt = skid ‖ Ed25519(sk, "memory-calls request sig v1" ‖ aad ‖ enc ‖ json) ‖ json. Random bytes in this order: the nonce
 * (16), the ikm of the one-time HPKE key (32). A plaintext off the contract — call_input; an envelope over 524 288 bytes —
 * call_too_large (the edge answers invalid_argument itself).
 */
export function sealCall(input: SealCallInput, deps: CallWireDeps = {}): SealedCall {
  const random = deps.random ?? randomBytes;
  const kind = callKindId(input.kind);
  const id = idBytes(input.id);
  const pub = checkKey(input.key);
  const kid = input.key.kid;
  checkSigner(input.signer);

  const nonce = b64u(random(16));
  const ts = (deps.now ?? Date.now)();
  let payload: CallRequest;
  try {
    payload = validateCallRequest({ ...input.fields, v: 1, kind: input.kind, ts, nonce }, input.kind, input.fields.body !== undefined);
  } catch (e) {
    if (e instanceof CallWireError) throw new CallWireError("call_input", e.detail);
    throw e;
  }
  const json = serializeCallOrdered(payload as unknown as Record<string, unknown>, CALL_REQUEST_FIELDS);

  const { enc, ctx } = setupBaseS(pub, CALL_REQUEST_INFO, { random });
  const aad = callRequestAad(kid, id, kind);
  let ct: Buffer;
  let key: Buffer;
  let pt: Buffer | undefined;
  let toSign: Buffer | undefined;
  try {
    toSign = callRequestSignatureInput(aad, enc, json);
    pt = encodeCallSigned(input.signer.skid, sign(null, toSign, input.signer.key), json);
    ct = ctx.seal(aad, pt);
    key = ctx.export(CALL_ANSWER_EXPORT_LABEL, CALL_ANSWER_KEY_BYTES);
  } finally {
    ctx.destroy();
    wipe(pt);
    wipe(toSign);
    wipe(json);
  }
  let blob: Buffer;
  try {
    blob = encodeCallEnvelope(kid, enc, ct);
  } catch (e) {
    wipe(key);
    throw e;
  }
  const pending: PendingCall = Object.freeze({ id: input.id, kind, kid, nonce, sentAt: ts, key });
  return { blob: blob as SealedCallEnvelope, kind, kid, pending };
}

/**
 * Opens the answer to its call. An answer changed by the bridge, of another call, or off the schema — call_answer_bad,
 * never a success. The answer key is wiped on any outcome: a second answer does not open.
 */
export function openCallAnswer(pending: PendingCall, blob: Uint8Array): CallAnswer {
  try {
    const { iv, ct } = parseCallAnswer(blob);
    const id = uuidBytes(pending.id);
    const nonce = fromB64u(pending.nonce, 16);
    if (!id || !nonce || pending.key.length !== CALL_ANSWER_KEY_BYTES || pending.key.every((b) => b === 0)) throw new CallWireError("call_answer_bad", "key");
    const pt = callAnswerOpen(pending.key, iv, callAnswerAad(id, pending.kind, nonce), ct);
    try {
      return validateCallAnswer(parseCallAnswerJson(pt));
    } finally {
      wipe(pt);
    }
  } catch (e) {
    if (e instanceof CallWireError) throw new CallWireError("call_answer_bad", e.detail);
    throw new CallWireError("call_answer_bad");
  } finally {
    wipe(pending.key);
  }
}

/** Forgets a pending call: the answer key is overwritten (the wait ended, the request is gone). */
export function forgetCall(pending: PendingCall): void {
  wipe(pending.key);
}

/** Serialisation of an answer in the order of the schema (for tests and fixtures of the edge). */
export function serializeCallAnswer(answer: CallAnswer): Buffer {
  return serializeCallOrdered(validateCallAnswer(answer) as unknown as Record<string, unknown>, CALL_ANSWER_FIELDS);
}

// ---------------------------------------------------------------- the body

export interface StartCallBodyInput {
  key: CallPublicKey;
  signer: CallSigner;
  /** uuid of the call the body belongs to */
  id: string;
}

export interface SealedCallBodySummary {
  /** the trailer record */
  trailer: SealedCallBodyRecord;
  /** chunks */
  chunks: number;
  /** plaintext bytes of the body */
  bytes: number;
  /** records with the trailer (calls.queue.body_records) */
  records: number;
  /** sealed bytes of all records (calls.queue.body_bytes) */
  sealedBytes: number;
}

/**
 * A body sealer: start, then chunk() for each piece in order, then finish(). It holds no plaintext of its own: chunk()
 * seals the piece and overwrites the caller's buffer with zeros before it returns. Every chunk but the last is exactly
 * 262 144 bytes; an empty chunk only as the one chunk of an empty body; at most 200 chunks.
 */
export interface CallBodySealer {
  /** the body header v ‖ kid ‖ enc_b (calls.queue.body_head) */
  readonly head: SealedCallBodyHead;
  /** seals the next chunk; the plaintext buffer is zeroed */
  chunk(plain: Uint8Array): SealedCallBodyRecord;
  /** seals the trailer and ends the stream */
  finish(): SealedCallBodySummary;
  /** ends the stream without a trailer (an upload that broke off): the context is destroyed */
  abort(): void;
}

/**
 * Starts the body of a call: a second HPKE context to the same call key, made when the first byte of the body arrives.
 * Random bytes: the ikm of the one-time HPKE key (32). Records are sealed with the context's own message counter: record i
 * opens only as the i-th message.
 */
export function startCallBody(input: StartCallBodyInput, deps: CallWireDeps = {}): CallBodySealer {
  const random = deps.random ?? randomBytes;
  const now = deps.now ?? Date.now;
  const id = idBytes(input.id);
  const pub = checkKey(input.key);
  checkSigner(input.signer);
  const signer = input.signer;
  const { enc, ctx } = setupBaseS(pub, CALL_BODY_INFO, { random });
  const head = encodeCallBodyHead(input.key.kid, enc);
  let live: HpkeContext | null = ctx;
  let chunks = 0;
  let bytes = 0;
  let sealedBytes = 0;
  let lastShort = false;
  const hash: Hash = createHash("sha256");

  const fail = (detail: string): never => {
    live?.destroy();
    live = null;
    throw new CallWireError("call_input", detail);
  };
  const context = (): HpkeContext => live ?? fail("the body is closed");

  return {
    head: head as SealedCallBodyHead,
    chunk(plain: Uint8Array): SealedCallBodyRecord {
      const c = context();
      try {
        if (plain.length > CALL_CHUNK_BYTES) fail("chunk size");
        if (lastShort) fail("a short chunk was not the last");
        if (plain.length === 0 && chunks > 0) fail("an empty chunk after another");
        if (chunks >= MAX_CALL_CHUNKS) {
          live?.destroy();
          live = null;
          throw new CallWireError("call_too_large", "chunks");
        }
        hash.update(plain);
        const rec = c.seal(callBodyRecordAad(id, chunks, false), plain);
        lastShort = plain.length < CALL_CHUNK_BYTES;
        chunks += 1;
        bytes += plain.length;
        sealedBytes += rec.length;
        return rec as SealedCallBodyRecord;
      } finally {
        wipe(plain);
      }
    },
    finish(): SealedCallBodySummary {
      const c = context();
      if (chunks === 0) fail("no chunk");
      const tjson = encodeCallTrailerJson({ chunks, bytes, sha256: hash.digest("hex"), ts: now() });
      const toSign = callBodySignatureInput(id, head, tjson);
      const pt = encodeCallSigned(signer.skid, sign(null, toSign, signer.key), tjson);
      try {
        if (pt.length > MAX_CALL_TRAILER_PLAINTEXT_BYTES) fail("trailer size");
        const trailer = c.seal(callBodyRecordAad(id, chunks, true), pt);
        sealedBytes += trailer.length;
        return { trailer: trailer as SealedCallBodyRecord, chunks, bytes, records: chunks + 1, sealedBytes };
      } finally {
        wipe(pt);
        wipe(toSign);
        c.destroy();
        live = null;
      }
    },
    abort(): void {
      live?.destroy();
      live = null;
    },
  };
}
