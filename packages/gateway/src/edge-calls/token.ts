// The credential of memory-callexec on the `calls` listener (contracts/edge/calls.md 8.3): a bearer token
// mem_cex_<43 base64url characters> whose SHA-256 equals the verifier the gateway reads from its credentials directory.
// The gateway holds only the verifier; without the file the listener is not opened and the lane is dark.
import { createHash, timingSafeEqual } from "node:crypto";
import { readCredentialText } from "@memory/shared";

export const CALLS_TOKEN_PREFIX = "mem_cex_";
/** Name of the verifier file in the gateway's credentials directory: 64 hexadecimal characters, SHA-256 of the token. */
export const CALLS_VERIFIER_FILE = "calls-token-verifier";
const TOKEN = /^mem_cex_[A-Za-z0-9_-]{43}$/;

export class CallsVerifierError extends Error {
  readonly code = "calls_verifier_invalid";
}

/** The verifier, or null without the file. A file that is not 64 hexadecimal characters stops the start. */
export function loadCallsVerifier(read: (name: string) => string | null = readCredentialText): Buffer | null {
  const text = read(CALLS_VERIFIER_FILE);
  if (text === null) return null;
  const hex = text.trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(hex)) throw new CallsVerifierError(`${CALLS_VERIFIER_FILE}: expected 64 hexadecimal characters (SHA-256 of the executor token)`);
  return Buffer.from(hex, "hex");
}

/** The Authorization header carries the executor token whose SHA-256 equals the verifier (constant-time comparison). */
export function callsTokenMatches(header: string | null | undefined, verifier: Buffer): boolean {
  const token = /^Bearer\s+(\S+)$/i.exec(header ?? "")?.[1] ?? "";
  const shaped = TOKEN.test(token);
  const digest = createHash("sha256").update(shaped ? token : "-").digest();
  return timingSafeEqual(digest, verifier) && shaped;
}
