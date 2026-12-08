// @memory/wire/calls-inner: the memory-callexec side of a call from outside — opens an envelope and its body, seals the
// answer. Open side only, inside only: neither the edge nor the bridge builds this module (the maintainers' isolation
// checks hold this). The check order (the calls contract, Deadlines and check order): 1 parse v and kid — 2 open with the
// AAD — 3 the edge-mcp signature, before the JSON is parsed — 4 the strict plaintext — 5 the age; 6 the body record by
// record, then its trailer. Each step fails with its own code; steps 1–4 and 6 mean "no answer", step 5 is an answer.
import { createHash, createPrivateKey, randomBytes, verify, type Hash, type KeyObject } from "node:crypto";
import { equalBytes, fromB64u, uuidBytes, wipe } from "./common/bytes.ts";
import {
  CALL_ANSWER_EXPORT_LABEL,
  CALL_ANSWER_FIELDS,
  CALL_ANSWER_KEY_BYTES,
  CALL_BODY_HEAD_BYTES,
  CALL_BODY_INFO,
  CALL_CHUNK_BYTES,
  CALL_LINK_MAX_AGE_MS,
  CALL_MAX_AGE_MS,
  CALL_REQUEST_INFO,
  callAgeProblem,
  callAnswerAad,
  callAnswerSeal,
  callBodyRecordAad,
  callBodySignatureInput,
  callKindName,
  callRequestAad,
  callRequestSha256,
  callRequestSignatureInput,
  CallWireError,
  encodeCallAnswer,
  MAX_CALL_BODY_RECORDS,
  MAX_CALL_BODY_SEALED_BYTES,
  MAX_CALL_RECORD_BYTES,
  MAX_CALL_TRAILER_BYTES,
  parseCallBodyHead,
  parseCallEnvelope,
  parseCallRequestJson,
  parseCallSigned,
  parseCallTrailerJson,
  serializeCallOrdered,
  validateCallAnswer,
  validateCallRequest,
  type CallAnswer,
  type CallBodyTrailer,
  type CallKindId,
  type CallRequest,
  type CallSignKey,
} from "./common/calls.ts";
import { HpkeError, setupBaseR, x25519PrivateKey, type HpkeContext } from "./common/hpke.ts";
import { ed25519KeyObject } from "./common/sshsig.ts";

export {
  callAgeProblem,
  CallWireError,
  CALL_MAX_AGE_MS,
  CALL_MAX_FUTURE_MS,
  CALL_LINK_MAX_AGE_MS,
  type CallAnswer,
  type CallRequest,
  type CallSignKey,
} from "./common/calls.ts";

/** The private call key by kid; none gives undefined (the call is for another key: no answer and an alert). */
export type CallKeyLookup = (kid: number) => KeyObject | Uint8Array | undefined;

/** A pull item of /v1/inbox/pull: id and kind are columns, blob is opaque; body is present when the call has one. */
export interface CallRow {
  id: string;
  kind: number;
  blob: Uint8Array;
  body?: { head: Uint8Array; records: number; bytes: number };
}

/** Everything needed for the answer. The key is secret and never logged; sealCallAnswer wipes it. */
export interface CallReplyContext {
  readonly id: string;
  readonly kind: CallKindId;
  readonly kid: number;
  readonly nonce: string;
  readonly key: Buffer;
}

export interface OpenedCall {
  kid: number;
  /** the edge-mcp signing key that signed the envelope */
  skid: number;
  request: CallRequest;
  reply: CallReplyContext;
  /** SHA-256 of the sealed envelope (edge_calls.request_sha256) */
  requestSha256: Buffer;
  /**
   * Step 5: null — fresh; expired — older than 120 s (1 020 s for a body that came by a link): answer refused expired;
   * clock — more than 10 s from the future: answer retry unreachable and raise call_edge_clock.
   */
  age: "expired" | "clock" | null;
}

/** The X25519 private call key from the credential of memory-callexec: PEM PKCS#8, 32 raw bytes or their base64url. */
export function importCallPrivateKey(input: string | Uint8Array): KeyObject {
  try {
    if (typeof input === "string") {
      const s = input.trim();
      if (s.startsWith("-----BEGIN PRIVATE KEY-----")) {
        const k = createPrivateKey({ key: s, format: "pem" });
        if (k.asymmetricKeyType !== "x25519") throw new CallWireError("call_key", "not X25519");
        return k;
      }
      const raw = fromB64u(s, 32);
      if (!raw) throw new CallWireError("call_key", "format");
      return x25519PrivateKey(raw);
    }
    if (input.length !== 32) throw new CallWireError("call_key", "length");
    return x25519PrivateKey(input);
  } catch (e) {
    if (e instanceof CallWireError) throw e;
    throw new CallWireError("call_key", "the call key could not be parsed");
  }
}

/** The signing key by skid from the anchors (edge_mcp_sign_keys[]): present, not expired, the public key parses. */
function signKeyFor(keys: readonly CallSignKey[] | undefined, skid: number, now: number, code: "call_unsigned" | "call_body_bad"): KeyObject {
  const k = (keys ?? []).find((x) => x.skid === skid);
  if (!k) throw new CallWireError(code, "skid");
  if (!(Date.parse(k.not_after) > now)) throw new CallWireError(code, "expired");
  const raw = fromB64u(k.pub, 32);
  if (!raw) throw new CallWireError(code, "key");
  try {
    return ed25519KeyObject(raw);
  } catch {
    throw new CallWireError(code, "key");
  }
}

function verifyOrThrow(input: Buffer, pub: KeyObject, sig: Uint8Array, code: "call_unsigned" | "call_body_bad"): void {
  let ok = false;
  try {
    ok = verify(null, input, pub, sig);
  } catch {
    ok = false;
  } finally {
    wipe(input);
  }
  if (!ok) throw new CallWireError(code, "sig");
}

function openContext(enc: Uint8Array, sk: KeyObject | Uint8Array, info: Uint8Array, code: "call_open_failed" | "call_body_bad"): HpkeContext {
  try {
    return setupBaseR(enc, sk, info);
  } catch (e) {
    if (e instanceof HpkeError) throw new CallWireError(code, "open");
    throw e;
  }
}

/**
 * Opens an envelope (steps 1–5). Unknown kid — call_wrong_key; a malformed blob or one that does not open with the AAD
 * (another id, kind, kid or content) — call_open_failed; no signature, a skid not in the anchors or expired, a wrong
 * signature — call_unsigned (before the JSON is parsed); a plaintext off the contract, a kind other than the column's,
 * a body that the pull item does not have or the other way round — call_bad_payload. In all these cases: no answer.
 * signKeys is edge_mcp_sign_keys of the applied anchors.
 */
export function openCall(row: CallRow, lookup: CallKeyLookup, signKeys: readonly CallSignKey[] | undefined, now: number = Date.now()): OpenedCall {
  const id = uuidBytes(row.id);
  if (!id) throw new CallWireError("call_open_failed", "id");
  let kind: CallKindId;
  let name: ReturnType<typeof callKindName>;
  try {
    name = callKindName(row.kind);
    kind = row.kind as CallKindId;
  } catch {
    throw new CallWireError("call_open_failed", "kind");
  }
  const { kid, enc, ct } = parseCallEnvelope(row.blob);
  const sk = lookup(kid);
  if (!sk) throw new CallWireError("call_wrong_key", "kid");

  const aad = callRequestAad(kid, id, kind);
  let pt: Buffer;
  let key: Buffer;
  const ctx = openContext(enc, sk, CALL_REQUEST_INFO, "call_open_failed");
  try {
    pt = ctx.open(aad, ct);
    key = ctx.export(CALL_ANSWER_EXPORT_LABEL, CALL_ANSWER_KEY_BYTES);
  } catch (e) {
    if (e instanceof HpkeError) throw new CallWireError("call_open_failed", "open");
    throw e;
  } finally {
    ctx.destroy();
  }
  let request: CallRequest;
  let skid: number;
  try {
    // 3. The edge-mcp signature over aad ‖ enc ‖ json, before the JSON is parsed.
    const signed = parseCallSigned(pt, "call_unsigned");
    skid = signed.skid;
    const pub = signKeyFor(signKeys, signed.skid, now, "call_unsigned");
    verifyOrThrow(callRequestSignatureInput(aad, enc, signed.json), pub, signed.sig, "call_unsigned");
    // 4. The strict plaintext.
    request = validateCallRequest(parseCallRequestJson(signed.json), name, row.body !== undefined);
  } catch (e) {
    wipe(key);
    throw e;
  } finally {
    wipe(pt);
  }
  // 5. The age; for a body that came by a link the envelope may be older, the trailer then holds the 120 s rule.
  const maxAge = request.body?.by === "link" ? CALL_LINK_MAX_AGE_MS : CALL_MAX_AGE_MS;
  const problem = callAgeProblem(request.ts, now, maxAge);
  const reply: CallReplyContext = Object.freeze({ id: row.id, kind, kid, nonce: request.nonce, key });
  return {
    kid,
    skid,
    request,
    reply,
    requestSha256: callRequestSha256(row.blob),
    age: problem === "too_old" ? "expired" : problem === "from_future" ? "clock" : null,
  };
}

/** What the body opener gives at the end. */
export interface OpenedCallBody {
  chunks: number;
  /** plaintext bytes */
  bytes: number;
  /** hex SHA-256 of the plaintext */
  sha256: string;
  /** the edge clock when the trailer was sealed */
  ts: number;
  skid: number;
}

/**
 * The body opener (step 6): fed record by record in order from record 0, as /v1/inbox/chunks returns them. Each chunk is
 * opened as it arrives and its plaintext returned; the last record must be the trailer. Any failure — call_body_bad
 * (call_wrong_key for a head that is not for a key we hold): wrong order, a repeated or missing record, more records or
 * bytes than the pull item said, a chunk of the wrong size, a trailer in the middle or a chunk in its place, a trailer of
 * another call, a wrong signature, count, byte count or hash, a trailer older than 120 s or from the future. After a failure
 * the opener is dead.
 *
 * NOT AUTHENTICATED UNTIL finish() RETURNS. A chunk's plaintext is handed out before the trailer is verified: the HPKE layer
 * only proves the records were sealed to our public call key, which anyone with the anchors — the bridge included — can do.
 * Who sealed the body (edge-mcp's signature), its length, count and hash are known only when the trailer has been pushed
 * and finish() has returned without throwing. Until then a caller MUST only keep the chunks in its own memory (the
 * contract holds the whole body there) and MUST NOT pass them on (to the gateway, a file, a log, another process), parse,
 * decode, decompress, hash for any decision, or store them. On any throw — from push() or finish() — it discards every chunk
 * it kept (overwrite the buffers) and answers nothing for the body.
 */
export interface CallBodyOpener {
  /** the next record; returns the plaintext of a chunk — UNAUTHENTICATED until finish() returns (see above) — or null for the
   *  trailer */
  push(seq: number, data: Uint8Array): Buffer | null;
  /** after the trailer: the checked summary of the body; only when it returns are the chunks pushed out authenticated */
  finish(): OpenedCallBody;
  /** drops the context (the call is abandoned) */
  abort(): void;
}

export function openCallBody(callId: string, body: NonNullable<CallRow["body"]>, lookup: CallKeyLookup, signKeys: readonly CallSignKey[] | undefined,
                             now: number = Date.now()): CallBodyOpener {
  const id = uuidBytes(callId);
  if (!id) throw new CallWireError("call_body_bad", "id");
  const records = body.records;
  if (!Number.isInteger(records) || records < 2 || records > MAX_CALL_BODY_RECORDS) throw new CallWireError("call_body_bad", "records");
  if (!Number.isSafeInteger(body.bytes) || body.bytes < 1 || body.bytes > MAX_CALL_BODY_SEALED_BYTES) throw new CallWireError("call_body_bad", "bytes");
  if (body.head.length !== CALL_BODY_HEAD_BYTES) throw new CallWireError("call_body_bad", "head");
  const head = Buffer.from(body.head);
  const { kid, enc } = parseCallBodyHead(head);
  const sk = lookup(kid);
  if (!sk) throw new CallWireError("call_wrong_key", "kid");
  let ctx: HpkeContext | null = openContext(enc, sk, CALL_BODY_INFO, "call_body_bad");
  const chunks = records - 1;
  const hash: Hash = createHash("sha256");
  let next = 0;
  let plainBytes = 0;
  let sealedBytes = 0;
  let trailer: (CallBodyTrailer & { skid: number }) | null = null;

  const dead = (detail: string): never => {
    ctx?.destroy();
    ctx = null;
    // a failure after a good trailer (a record pushed after it) leaves no summary for finish(): the body is bad as a whole
    trailer = null;
    throw new CallWireError("call_body_bad", detail);
  };

  return {
    push(seq: number, data: Uint8Array): Buffer | null {
      if (!ctx || trailer) return dead("closed");
      const c = ctx;
      if (seq !== next) return dead("order");
      const isTrailer = seq === chunks;
      if (data.length > (isTrailer ? MAX_CALL_TRAILER_BYTES : MAX_CALL_RECORD_BYTES)) return dead("record size");
      sealedBytes += data.length;
      if (sealedBytes > body.bytes) return dead("bytes");
      let pt: Buffer;
      try {
        pt = c.open(callBodyRecordAad(id, seq, isTrailer), data);
      } catch {
        return dead("open");
      }
      next += 1;
      if (!isTrailer) {
        const lastChunk = seq === chunks - 1;
        if (lastChunk ? pt.length > CALL_CHUNK_BYTES || (pt.length === 0 && chunks > 1) : pt.length !== CALL_CHUNK_BYTES) {
          wipe(pt);
          return dead("chunk size");
        }
        hash.update(pt);
        plainBytes += pt.length;
        return pt;
      }
      try {
        const signed = parseCallSigned(pt, "call_body_bad");
        const pub = signKeyFor(signKeys, signed.skid, now, "call_body_bad");
        verifyOrThrow(callBodySignatureInput(id, head, signed.json), pub, signed.sig, "call_body_bad");
        const t = parseCallTrailerJson(signed.json);
        if (t.chunks !== chunks) dead("chunks");
        if (t.bytes !== plainBytes) dead("bytes");
        if (!equalBytes(Buffer.from(t.sha256, "hex"), hash.digest())) dead("sha256");
        if (callAgeProblem(t.ts, now, CALL_MAX_AGE_MS) !== null) dead("age");
        trailer = { ...t, skid: signed.skid };
      } catch (e) {
        ctx?.destroy();
        ctx = null;
        if (e instanceof CallWireError) throw e.code === "call_body_bad" ? e : new CallWireError("call_body_bad", e.detail);
        throw new CallWireError("call_body_bad", "trailer");
      } finally {
        wipe(pt);
      }
      c.destroy();
      ctx = null;
      return null;
    },
    finish(): OpenedCallBody {
      if (!trailer) return dead("no trailer");
      if (sealedBytes !== body.bytes) return dead("bytes");
      return { chunks: trailer.chunks, bytes: trailer.bytes, sha256: trailer.sha256, ts: trailer.ts, skid: trailer.skid };
    },
    abort(): void {
      ctx?.destroy();
      ctx = null;
    },
  };
}

/**
 * Seals the answer: AES-256-GCM with the Export key, AAD = id ‖ kind ‖ nonce. One answer per opened envelope; the key is
 * wiped. An answer off the schema — call_answer_bad; over 262 144 bytes — call_too_large (the gateway replaces such a tool
 * answer by the refusal answer_too_large before it gets here).
 */
export function sealCallAnswer(reply: CallReplyContext, answer: Omit<CallAnswer, "v">, deps: { random?: (n: number) => Uint8Array } = {}): Buffer {
  try {
    const id = uuidBytes(reply.id);
    const nonce = fromB64u(reply.nonce, 16);
    if (!id || !nonce || reply.key.length !== CALL_ANSWER_KEY_BYTES || reply.key.every((b) => b === 0)) throw new CallWireError("call_key", "the answer key has already been used");
    const payload = validateCallAnswer({ ...answer, v: 1 });
    const pt = serializeCallOrdered(payload as unknown as Record<string, unknown>, CALL_ANSWER_FIELDS);
    const iv = Buffer.from((deps.random ?? randomBytes)(12));
    try {
      return encodeCallAnswer(iv, callAnswerSeal(reply.key, iv, callAnswerAad(id, reply.kind, nonce), pt));
    } finally {
      wipe(pt);
    }
  } finally {
    wipe(reply.key);
  }
}
