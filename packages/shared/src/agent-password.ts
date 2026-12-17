// The password for agents (installations whose sign-in from outside is checked by the memory itself, anchors
// password_source "agents"): ONE module for the gateway that makes and shows it and the sign-in check service that
// compares it. The person never chooses it.
//  * 20 symbols of a 32-symbol alphabet without look-alikes (no 0/O, no 1/I): 100 bits from the system's random source.
//    Each symbol is one random byte masked to its low five bits: 256 is a multiple of 32, so there is no modulo bias.
//  * Shown as XXXXX-XXXXX-XXXXX-XXXXX. Typed back in any case, with or without spaces and hyphens.
//  * The verifier: sha256("memory-agent-password-v1|" || person_id || "|" || normalised password), hex. A fast hash is
//    enough for 100 random bits; the person id inside makes a row copied to another person useless.
// Nothing here logs, and no function returns the password inside an error text.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const AGENT_PASSWORD_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const AGENT_PASSWORD_SYMBOLS = 20;
const GROUP = 5;
/** Longer raw input is never normalised: no 20-symbol password with separators comes near it. */
export const AGENT_PASSWORD_RAW_MAX = 64;
const NORMAL_RE = new RegExp(`^[${AGENT_PASSWORD_ALPHABET}]{${AGENT_PASSWORD_SYMBOLS}}$`);
const VERIFIER_RE = /^[0-9a-f]{64}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const VERIFIER_TAG = "memory-agent-password-v1";

if (AGENT_PASSWORD_ALPHABET.length !== 32 || new Set(AGENT_PASSWORD_ALPHABET).size !== 32) throw new Error("the alphabet of the password for agents must be 32 distinct symbols");

/** A new password in its normalised form (20 symbols, no separators). `random` — an optional randomness source; production uses randomBytes. */
export function generateAgentPassword(random: (n: number) => Buffer = randomBytes): string {
  const bytes = random(AGENT_PASSWORD_SYMBOLS);
  if (!Buffer.isBuffer(bytes) || bytes.length !== AGENT_PASSWORD_SYMBOLS) throw new Error("the random source gave a wrong number of bytes");
  let out = "";
  for (const b of bytes) out += AGENT_PASSWORD_ALPHABET[b & 31];
  return out;
}

/** The normalised form of what a person typed, or null when it cannot be a password for agents: not a string, too long,
 *  or not exactly 20 symbols of the alphabet once upper-cased and stripped of spaces and hyphens. */
export function normalizeAgentPassword(raw: unknown): string | null {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > AGENT_PASSWORD_RAW_MAX) return null;
  const s = raw.toUpperCase().replace(/[\s-]+/g, "");
  return NORMAL_RE.test(s) ? s : null;
}

/** The display form XXXXX-XXXXX-XXXXX-XXXXX of a normalised password. */
export function displayAgentPassword(normalised: string): string {
  if (!NORMAL_RE.test(normalised)) throw new Error("not a normalised password for agents");
  const parts: string[] = [];
  for (let i = 0; i < normalised.length; i += GROUP) parts.push(normalised.slice(i, i + GROUP));
  return parts.join("-");
}

/** The verifier of a person's normalised password (hex sha256). */
export function agentPasswordVerifier(personId: string, normalised: string): string {
  const id = typeof personId === "string" ? personId.toLowerCase() : "";
  if (!UUID_RE.test(id)) throw new Error("the person id of a password for agents must be a UUID");
  if (!NORMAL_RE.test(normalised)) throw new Error("not a normalised password for agents");
  return createHash("sha256").update(`${VERIFIER_TAG}|${id}|${normalised}`, "utf8").digest("hex");
}

/** Whether what was typed is this person's password for agents, by the stored verifier. Constant time in the verifier;
 *  an input that is not a password for agents is compared against a value that never matches, so both ways cost the
 *  same hash and the same comparison. */
export function agentPasswordMatches(personId: string, raw: unknown, verifier: string | null | undefined): boolean {
  const want = typeof verifier === "string" && VERIFIER_RE.test(verifier) ? verifier : null;
  const norm = normalizeAgentPassword(raw);
  let got: string;
  try { got = agentPasswordVerifier(personId, norm ?? "2".repeat(AGENT_PASSWORD_SYMBOLS)); } catch { return false; }
  const a = Buffer.from(got, "hex");
  const b = Buffer.from(want ?? "0".repeat(64), "hex");
  const same = timingSafeEqual(a, b);
  return same && norm !== null && want !== null;
}
