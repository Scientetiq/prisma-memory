// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. The frame layer of the result channel between a single-use child process and its parent: the
// constants of the channel and of the child's exits, ChannelError, the canonical JSON, the frame writer and the frame
// reader. It knows nothing of what a payload means. Loading it has no effect, and it imports only node: modules.

import { writeSync } from "node:fs";
import { createHash } from "node:crypto";

export const VERSION = 1;
export const TYPE = Object.freeze({ RESULT: 1, FAILURE: 2, LAB_RESULT: 3, LAB_FAILURE: 4, LAB_ENTRY: 5 });
export const HEADER_LENGTH = 16;
export const HASH_LENGTH = 32;
export const SMALL_PAYLOAD_LIMIT = 4096;
export const EXIT = Object.freeze({ SUCCESS: 0, NOT_READY: 80, RESOURCE_LIMIT: 81, LATE_ACTIVITY: 82, ABANDONED_REJECTION: 83, DEADLINE: 84 });

const sha256 = b => createHash("sha256").update(b).digest();

export class ChannelError extends Error {
  constructor(code, detail) {
    super(`${code}: ${detail}`);
    this.name = "ChannelError";
    this.code = code;
  }
}
const protocol = detail => { throw new ChannelError("protocol_error", detail); };
const buildError = detail => { throw new ChannelError("build_error", detail); };

// --- Canonical JSON ------------------------------------------------------------------------------------------------------

const NON_ASCII = new RegExp("[\\u007f-\\uffff]", "g");

/** Sorted keys, no insignificant whitespace, every character outside printable ASCII escaped. */
export function canonicalJSON(value) {
  const str = s => JSON.stringify(s).replace(NON_ASCII, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
  const enc = v => {
    if (v === null || typeof v === "boolean") return JSON.stringify(v);
    if (typeof v === "number") {
      if (!Number.isFinite(v)) buildError("a non-finite number");
      return JSON.stringify(v);
    }
    if (typeof v === "string") return str(v);
    if (Array.isArray(v)) return "[" + v.map(enc).join(",") + "]";
    if (typeof v === "object") return "{" + Object.keys(v).sort().map(k => str(k) + ":" + enc(v[k])).join(",") + "}";
    return buildError("a value JSON cannot hold");
  };
  return enc(value);
}

// --- Frames ----------------------------------------------------------------------------------------------------------------

export function encodeFrame(type, payloadObject, { maxPayload = Infinity } = {}) {
  if (!Object.values(TYPE).includes(type)) buildError("unknown frame type");
  return frameBytes(type, Buffer.from(canonicalJSON(payloadObject), "utf8"), { maxPayload });
}

/**
 * Frames a payload that is already serialised: `payload` is the UTF-8 bytes of the payload's canonical JSON, framed as
 * they are (the header, those bytes, the digest of both), without a second serialisation.
 */
export function frameBytes(type, payload, { maxPayload = Infinity } = {}) {
  if (!Object.values(TYPE).includes(type)) buildError("unknown frame type");
  if (!Buffer.isBuffer(payload)) buildError("the payload is not serialised bytes");
  const limit = type === TYPE.RESULT || type === TYPE.LAB_RESULT ? maxPayload : SMALL_PAYLOAD_LIMIT;
  if (payload.length > limit) buildError("payload over its limit");
  const header = Buffer.alloc(HEADER_LENGTH);
  header.set([0x50, 0x4d, 0x52, 0x46, VERSION, type, 0, 0], 0);
  header.writeUInt32BE(payload.length, 8);
  const body = Buffer.concat([header, payload]);
  return Buffer.concat([body, sha256(body)]);
}

/** Appends bytes with writeSync loops; three zero-length writes or any error abandon the frame (returns false). */
export function writeAll(fd, bytes, write = writeSync) {
  let offset = 0, zeros = 0;
  while (offset < bytes.length) {
    let n;
    try {
      n = write(fd, bytes, offset, bytes.length - offset);
    } catch {
      return false;
    }
    if (n === 0) {
      zeros += 1;
      if (zeros >= 3) return false;
      continue;
    }
    offset += n;
  }
  return true;
}

/** Splits a whole channel file into frames; anything but a clean sequence of well-formed frames is a protocol error. */
export function readFrames(bytes) {
  const frames = [];
  let at = 0;
  while (at < bytes.length) {
    if (bytes.length - at < HEADER_LENGTH + HASH_LENGTH) protocol("truncated frame");
    const h = bytes.subarray(at, at + HEADER_LENGTH);
    if (h[0] !== 0x50 || h[1] !== 0x4d || h[2] !== 0x52 || h[3] !== 0x46) protocol("wrong magic");
    if (h[4] !== VERSION) protocol("wrong version");
    if (!Object.values(TYPE).includes(h[5])) protocol("wrong type");
    if (h[6] !== 0 || h[7] !== 0 || h.readUInt32BE(12) !== 0) protocol("non-zero reserved bytes");
    const len = h.readUInt32BE(8);
    const end = at + HEADER_LENGTH + len;
    if (end + HASH_LENGTH > bytes.length) protocol("truncated frame");
    const body = bytes.subarray(at, end);
    if (!sha256(body).equals(bytes.subarray(end, end + HASH_LENGTH))) protocol("wrong hash");
    const text = body.subarray(HEADER_LENGTH).toString("utf8");
    if (Buffer.byteLength(text, "utf8") !== len) protocol("payload is not UTF-8");
    let payload;
    try {
      payload = JSON.parse(text);
    } catch {
      protocol("payload is not JSON");
    }
    frames.push({ type: h[5], payload, bytes: bytes.subarray(at, end + HASH_LENGTH) });
    at = end + HASH_LENGTH;
  }
  return frames;
}
