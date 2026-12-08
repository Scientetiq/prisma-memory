// Second-factor keys — only from the service's credentials directory
// (LoadCredential, @memory/shared/credentials); no fallback from a shared secret. Files:
//   mfa-key-<v>           AES-256-GCM for TOTP secrets in mfa_factors.secret_enc; current: top v, old ones for
//                         reads until rekey (rekey.ts);
//   mfa-recovery-key-<v>  HMAC-SHA-256 of recovery codes; HMAC cannot be recomputed without the codes, so an old
//                         key is kept while someone has unused codes of its version.
// Value: 32 bytes, raw, base64 (base64url) or hex. A file that won't parse or a non-number version — the set
// is not used (closed on unknown): the factor is unavailable, not checked with the wrong key. The log gets only
// file names and versions, never values.
//
// Secret ciphertext: iv (12 random bytes) ‖ ciphertext ‖ tag (16 bytes). AAD = "memory-mfa-v1|<factor_id>|<person_id>":
// one person's or factor's row cannot be moved to another — it will not open. Ids in AAD and in the HMAC of recovery
// codes are canonical uuids (lower case, with hyphens), as the DB gives them: sealed with ABCD… it would not
// open with the row from the DB, and recovery codes would silently fail.
//
// Unversioned files (mfa-key, mfa-recovery-key) are skipped: name them like mfa-key-1. They are listed in
// unversioned and in log line mfa_key_unversioned at start (name only): else the factor is unavailable with no reason.
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";
import { credentialNames, latestVersion, readCredentialSet } from "@memory/shared/credentials";
import { parseSettingsKey } from "../credentials.ts";
import type { Logger } from "../log.ts";

export const MFA_KEY_PREFIX = "mfa-key-";
export const MFA_RECOVERY_KEY_PREFIX = "mfa-recovery-key-";
export const SECRET_AAD_PREFIX = "memory-mfa-v1|";
const IV_BYTES = 12, TAG_BYTES = 16;
const VERSION = /^[1-9][0-9]{0,8}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** A canonical uuid (lower case, with hyphens); else null. Braces and hyphen-less forms are refused. */
export function canonicalUuid(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.toLowerCase();
  return UUID.test(s) ? s : null;
}

function mustUuid(v: string, what: string): string {
  const s = canonicalUuid(v);
  if (!s) throw new TypeError(`second factor: ${what} is not a uuid`);
  return s;
}

export interface MfaKeySet {
  /** key by version number */
  byVersion: ReadonlyMap<number, Buffer>;
  /** highest version; null — no keys */
  current: number | null;
}

export interface MfaKeys {
  secret: MfaKeySet;
  recovery: MfaKeySet;
  /** what did not parse: file names or <prefix>* (no values) */
  bad: string[];
  /** files without a version number (mfa-key, mfa-recovery-key): not read, only named */
  unversioned?: string[];
}

/** No key of the needed version (or no keys at all): outward — factor unavailable, not wrong code. */
export class FactorKeyMissing extends Error {
  constructor(readonly set: "secret" | "recovery", readonly version: number | null) {
    super(version === null
      ? `no ${set === "secret" ? MFA_KEY_PREFIX : MFA_RECOVERY_KEY_PREFIX}<v> key in the service credentials directory`
      : `no ${set === "secret" ? MFA_KEY_PREFIX : MFA_RECOVERY_KEY_PREFIX}${version} key in the service credentials directory`);
    this.name = "FactorKeyMissing";
  }
}

const EMPTY: MfaKeySet = Object.freeze({ byVersion: new Map(), current: null });

function setFrom(prefix: string, raw: ReadonlyMap<string, Buffer>, bad: string[]): MfaKeySet {
  const byVersion = new Map<number, Buffer>();
  for (const [v, value] of raw) {
    const key = VERSION.test(v) ? parseSettingsKey(value) : null;
    if (!key) { bad.push(`${prefix}${v}`); continue; }
    byVersion.set(Number(v), key);
  }
  if (bad.some((n) => n.startsWith(prefix))) return EMPTY;
  const cur = latestVersion(new Map([...byVersion].map(([v, k]) => [String(v), k])));
  return { byVersion, current: cur === null ? null : Number(cur) };
}

/** Key sets from ready values (name without prefix → value) — for checks and tools. */
export function mfaKeysFrom(raw: { secret?: ReadonlyMap<string, Buffer>; recovery?: ReadonlyMap<string, Buffer> }): MfaKeys {
  const bad: string[] = [];
  return {
    secret: setFrom(MFA_KEY_PREFIX, raw.secret ?? new Map(), bad),
    recovery: setFrom(MFA_RECOVERY_KEY_PREFIX, raw.recovery ?? new Map(), bad),
    bad,
  };
}

/** Unversioned factor key names in the directory — they are not read. */
const UNVERSIONED = new Set([MFA_KEY_PREFIX.slice(0, -1), MFA_RECOVERY_KEY_PREFIX.slice(0, -1)]);

/**
 * Factor keys from the service credentials directory (CREDENTIALS_DIRECTORY). Read at start; new ones on restart.
 * log — the mfa_key_unversioned line if an unversioned file lies alongside (names only).
 */
export function loadMfaKeys(log?: Pick<Logger, "warn">): MfaKeys {
  const bad: string[] = [];
  const read = (prefix: string): Map<string, Buffer> => {
    try {
      return readCredentialSet(prefix, { minBytes: 32 });
    } catch {
      bad.push(`${prefix}*`);                            // empty or short set file: error text has the name, not the value
      return new Map();
    }
  };
  const secretRaw = read(MFA_KEY_PREFIX), recoveryRaw = read(MFA_RECOVERY_KEY_PREFIX);
  const keys = mfaKeysFrom({ secret: secretRaw, recovery: recoveryRaw });
  for (const b of bad) {
    keys.bad.push(b);
    if (b.startsWith(MFA_KEY_PREFIX)) keys.secret = EMPTY;
    else keys.recovery = EMPTY;
  }
  let names: string[] = [];
  try { names = credentialNames(); } catch { /* directory unreadable — the empty sets already show it */ }
  keys.unversioned = names.filter((n) => UNVERSIONED.has(n));
  if (keys.unversioned.length) log?.warn("mfa_key_unversioned", { names: keys.unversioned.join("+"), expected: `${MFA_KEY_PREFIX}1` });
  return keys;
}

/** Key versions, no values — for the log and health. */
export function keysSummary(k: MfaKeys): { secret_current: number | null; secret_versions: number; recovery_current: number | null; recovery_versions: number; bad: number; unversioned: number } {
  return {
    secret_current: k.secret.current, secret_versions: k.secret.byVersion.size,
    recovery_current: k.recovery.current, recovery_versions: k.recovery.byVersion.size, bad: k.bad.length,
    unversioned: k.unversioned?.length ?? 0,
  };
}

const aad = (factorId: string, personId: string): Buffer =>
  Buffer.from(`${SECRET_AAD_PREFIX}${mustUuid(factorId, "factor_id")}|${mustUuid(personId, "person_id")}`, "utf8");

/** Seal a TOTP secret with the current key. No keys — FactorKeyMissing. */
export function sealSecret(keys: MfaKeys, factorId: string, personId: string, secret: Uint8Array): { secretEnc: Buffer; keyVersion: number } {
  const v = keys.secret.current;
  const key = v === null ? undefined : keys.secret.byVersion.get(v);
  if (v === null || !key) throw new FactorKeyMissing("secret", null);
  return { secretEnc: sealWith(key, factorId, personId, secret), keyVersion: v };
}

/** Seal with the key of a given version (rekey). */
export function sealWith(key: Buffer, factorId: string, personId: string, secret: Uint8Array): Buffer {
  const iv = randomBytes(IV_BYTES);
  const c = createCipheriv("aes-256-gcm", key, iv);
  c.setAAD(aad(factorId, personId));
  return Buffer.concat([iv, c.update(secret), c.final(), c.getAuthTag()]);
}

export interface SealedRow { id: string; person_id: string; key_version: number; secret_enc: Buffer }

/**
 * Open a mfa_factors row secret. No key of its version — FactorKeyMissing; ciphertext failed to open (wrong person
 * or factor, a broken row) — Error. The caller zeroes the secret after use.
 */
export function openSecret(keys: MfaKeys, row: SealedRow): Buffer {
  const key = keys.secret.byVersion.get(Number(row.key_version));
  if (!key) throw new FactorKeyMissing("secret", Number(row.key_version));
  const enc = Buffer.from(row.secret_enc);
  if (enc.length < IV_BYTES + TAG_BYTES + 1) throw new Error("factor secret: ciphertext shorter than allowed");
  const d = createDecipheriv("aes-256-gcm", key, enc.subarray(0, IV_BYTES));
  d.setAAD(aad(row.id, row.person_id));
  d.setAuthTag(enc.subarray(enc.length - TAG_BYTES));
  try {
    return Buffer.concat([d.update(enc.subarray(IV_BYTES, enc.length - TAG_BYTES)), d.final()]);
  } catch {
    throw new Error("factor secret did not open");
  }
}

/** Recovery code HMAC: HMAC-SHA-256(version key, person_id ‖ ":" ‖ normalized code); person_id — canonical. */
export function recoveryHmac(key: Buffer, personId: string, normalized: string): Buffer {
  return createHmac("sha256", key).update(`${mustUuid(personId, "person_id")}:${normalized}`, "utf8").digest();
}
