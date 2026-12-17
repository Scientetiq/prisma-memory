// Service secrets — only files of the credentials directory ($CREDENTIALS_DIRECTORY: LoadCredential, a compose mount).
// Values are never printed and never reach the log: the log gets only which files exist.
//   authcheck-x25519-<kid>   private X25519 request key (PEM PKCS#8, 32 bytes or base64url) — up to two during a swap;
//   settings-key-<n>         settings encryption key, kid cred-<n> (32 bytes: raw, base64 or hex; put by the installer);
//   settings-key             old key kid app-v1, derived from PG_APP_PASSWORD (older installs only);
//   pg-memory_authcheck      password of role memory_authcheck (the installer puts it so; pg-password too);
//   bridge-client.crt, .key  bridge client cert (CN memory-authcheck).
// Read by the shared helper of @memory/shared/credentials — an empty file or a key shorter than 32 bytes is an error
// with the file name, not an empty key. The directory is explicit (main and rekey use CREDENTIALS_DIRECTORY unless given another).
import type { KeyObject } from "node:crypto";
import { credentialNames, credentialsDir, readCredential, readCredentialText } from "@memory/shared/credentials";
import { credKid, ENC_KID, parseKey32, SETTINGS_KEY_PREFIX } from "@memory/shared/crypto";
import { importX25519PrivateKey } from "@memory/wire/login-inner";

export interface Credentials {
  /** request private keys by kid */
  x25519: Map<number, KeyObject>;
  /** old settings key app-v1 (file settings-key); null — no file */
  settingsKey: Buffer | null;
  /** all settings keys by kid: cred-<n> of settings-key-<n>, app-v1 of settings-key */
  settingsKeys: Map<string, Buffer>;
  pgPassword: string | null;
  bridgeCert: Buffer | null;
  bridgeKey: Buffer | null;
  /** names of files that did not parse (without content) */
  bad: string[];
}

const X25519_PREFIX = "authcheck-x25519-";

/** Settings key from 32 raw bytes, base64/base64url or hex of 32 bytes; else null. */
export const parseSettingsKey = (raw: Buffer): Buffer | null => parseKey32(raw);

/**
 * The shared helper reads CREDENTIALS_DIRECTORY; the service's directory is given explicitly — for the synchronous read
 * the variable points to it and then goes back (no other code runs between reads: all synchronous).
 */
function inDir<T>(dir: string, read: () => T): T {
  const prev = process.env.CREDENTIALS_DIRECTORY;
  process.env.CREDENTIALS_DIRECTORY = dir;
  try { return read(); } finally {
    if (prev === undefined) delete process.env.CREDENTIALS_DIRECTORY; else process.env.CREDENTIALS_DIRECTORY = prev;
  }
}

/** Key file or null; unreadable, empty or under minBytes — null, name into bad. */
function safe<T>(bad: string[], name: string, read: () => T | null): T | null {
  try { return read(); } catch { bad.push(name); return null; }
}

export function readCredentials(dir: string): Credentials {
  return inDir(dir, () => {
    const out: Credentials = { x25519: new Map(), settingsKey: null, settingsKeys: new Map(), pgPassword: null, bridgeCert: null, bridgeKey: null, bad: [] };
    if (!credentialsDir()) return out;
    // each file of the set is read on its own: a broken key of one kid does not hide good keys of others
    const names = safe(out.bad, "credentials directory", () => credentialNames()) ?? [];
    const each = (prefix: string): [string, Buffer][] => names.filter((n) => n.startsWith(prefix) && n.length > prefix.length)
      .flatMap((n) => { const b = safe(out.bad, n, () => readCredential(n, { minBytes: 32 })); return b ? [[n.slice(prefix.length), b] as [string, Buffer]] : []; });
    for (const [v, raw] of each(X25519_PREFIX)) {
      const kid = /^\d{1,5}$/.test(v) ? Number(v) : NaN;
      if (!(kid >= 1 && kid <= 0xffff)) { out.bad.push(`${X25519_PREFIX}${v}`); continue; }
      try { out.x25519.set(kid, importX25519PrivateKey(raw.length === 32 ? raw : raw.toString("utf8"))); }
      catch { out.bad.push(`${X25519_PREFIX}${v}`); }
    }
    for (const [v, raw] of each(SETTINGS_KEY_PREFIX)) {
      const key = /^[0-9]{1,6}$/.test(v) ? parseKey32(raw) : null;
      if (key) out.settingsKeys.set(credKid(v), key); else out.bad.push(`${SETTINGS_KEY_PREFIX}${v}`);
    }
    const sk = safe(out.bad, "settings-key", () => readCredential("settings-key", { minBytes: 32 }));
    if (sk) {
      out.settingsKey = parseKey32(sk);
      if (out.settingsKey) out.settingsKeys.set(ENC_KID, out.settingsKey); else out.bad.push("settings-key");
    }
    out.pgPassword = safe(out.bad, "pg-memory_authcheck", () => readCredentialText("pg-memory_authcheck") ?? readCredentialText("pg-password"));
    out.bridgeCert = safe(out.bad, "bridge-client.crt", () => readCredential("bridge-client.crt"));
    out.bridgeKey = safe(out.bad, "bridge-client.key", () => readCredential("bridge-client.key"));
    return out;
  });
}
