// Edge tokens and codes: opaque strings — a prefix and 43 base64url characters (32 random bytes).
// The edge database holds only the SHA-256 of the text. The next-generation refresh key is not stored but computed from
// the previous one: rt[n+1] = "edge_rt_" + base64url(HMAC-SHA256(k_rt, rt[n])). This way a replay within the window gets
// the same successor without storing it.
import { createHash, createHmac, randomBytes } from "node:crypto";

export const CODE_PREFIX = "edge_ac_";
export const ACCESS_PREFIX = "edge_at_";
export const REFRESH_PREFIX = "edge_rt_";
export type TokenPrefix = typeof CODE_PREFIX | typeof ACCESS_PREFIX | typeof REFRESH_PREFIX;

const BODY = /^[A-Za-z0-9_-]{43}$/;

/** A new code or token: prefix and 32 random bytes base64url. */
export function newToken(prefix: TokenPrefix, random: (n: number) => Uint8Array = randomBytes): string {
  return prefix + Buffer.from(random(32)).toString("base64url");
}

/** The string is a code or token of this kind (prefix and exactly 43 base64url characters). */
export function isToken(prefix: TokenPrefix, s: unknown): s is string {
  return typeof s === "string" && s.length === prefix.length + 43 && s.startsWith(prefix) && BODY.test(s.slice(prefix.length));
}

/** SHA-256 of the text (ASCII) — how the code and tokens are kept in the edge database. */
export function sha256(text: string): Buffer {
  return createHash("sha256").update(text, "utf8").digest();
}

/** Successor of a refresh key: HMAC-SHA256 with key k_rt over the text of the current key. */
export function successor(rt: string, key: Uint8Array): string {
  return REFRESH_PREFIX + createHmac("sha256", key).update(rt, "utf8").digest("base64url");
}

/** 32 random bytes base64url without a prefix: the transaction cookie secret, CSRF. */
export function randomSecret(random: (n: number) => Uint8Array = randomBytes): string {
  return Buffer.from(random(32)).toString("base64url");
}
