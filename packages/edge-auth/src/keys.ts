// HMAC keys of the refresh key successor k_rt from the service key directory ($CREDENTIALS_DIRECTORY,
// read only): files k_rt-<kid>, kid 1–32767 (column edge_tokens.k_rt_kid is smallint), up to two during a change.
// Format as for k_link of edge-mcp: base64url text without "=", at least 43 characters
// (32 bytes), one line; the key is the decoded bytes. Raw bytes in the file are a refusal, not silently another key. Issuing uses
// the highest kid; rotation and reuse are checked with the key named in the token row (k_rt_kid).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const FILE = /^k_rt-([1-9][0-9]{0,4})$/;
const TEXT = /^[A-Za-z0-9_-]{43,1024}\r?\n?$/;
const KID_MAX = 32767;
const KEY_MIN_BYTES = 32;

export interface RtKeys {
  /** the highest kid — the successor on rotation is computed with it */
  current: { kid: number; key: Buffer };
  byKid(kid: number): Buffer | null;
  kids: readonly number[];
}

/** Keys from ready bytes (tests and directory parsing). Empty — null. */
export function rtKeys(entries: ReadonlyArray<[number, Uint8Array]>): RtKeys | null {
  const map = new Map<number, Buffer>();
  for (const [kid, key] of entries) {
    if (!Number.isInteger(kid) || kid < 1 || kid > KID_MAX || key.byteLength < KEY_MIN_BYTES) continue;
    map.set(kid, Buffer.from(key));
  }
  if (!map.size) return null;
  const kids = [...map.keys()].sort((a, b) => a - b);
  const top = kids[kids.length - 1]!;
  return { current: { kid: top, key: map.get(top)! }, byKid: (kid) => map.get(kid) ?? null, kids };
}

/** A key from the file text, or null. */
export function parseKeyText(raw: Buffer): Buffer | null {
  const text = raw.toString("latin1");
  if (!TEXT.test(text)) return null;
  const key = Buffer.from(text.trimEnd(), "base64url");
  return key.byteLength >= KEY_MIN_BYTES ? key : null;
}

/** k_rt keys from the service key directory; no directory or no usable key — null. */
export function readRtKeys(dir: string | null): RtKeys | null {
  if (!dir) return null;
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch {
    return null;
  }
  const entries: Array<[number, Uint8Array]> = [];
  for (const name of names) {
    const m = FILE.exec(name);
    if (!m) continue;
    const kid = Number(m[1]);
    if (kid > KID_MAX) continue;
    let raw: Buffer;
    try {
      raw = readFileSync(join(dir, name));
    } catch {
      continue;
    }
    const key = parseKeyText(raw);
    if (key) entries.push([kid, key]);
  }
  return rtKeys(entries);
}
