// The executor's secrets — only files of its credentials directory ($CREDENTIALS_DIRECTORY: LoadCredential, a compose
// mount). Values are never printed and never reach the log: the log gets only which files did not parse.
//   callexec-x25519-<kid>   the private X25519 call key (PEM PKCS#8, 32 bytes or base64url) — up to two during a rotation;
//   pg-memory_callexec      the password of the database role memory_callexec (pg-password too);
//   bridge-client.crt, .key the bridge client certificate (CN memory-callexec, calls inbox and health);
//   calls-token             the gateway token mem_cex_<43 base64url> (the gateway holds only its SHA-256).
import type { KeyObject } from "node:crypto";
import { credentialNames, credentialsDir, readCredential, readCredentialText } from "@memory/shared/credentials";
import { importCallPrivateKey } from "@memory/wire/calls-inner";

export interface Credentials {
  /** call private keys by kid */
  callKeys: Map<number, KeyObject>;
  pgPassword: string | null;
  bridgeCert: Buffer | null;
  bridgeKey: Buffer | null;
  /** the bearer token of the calls listener */
  gatewayToken: string | null;
  /** names of files that did not parse (without content) */
  bad: string[];
}

export const CALL_KEY_PREFIX = "callexec-x25519-";
export const TOKEN_FILE = "calls-token";
const TOKEN = /^mem_cex_[A-Za-z0-9_-]{43}$/;

function inDir<T>(dir: string, read: () => T): T {
  const prev = process.env.CREDENTIALS_DIRECTORY;
  process.env.CREDENTIALS_DIRECTORY = dir;
  try { return read(); } finally {
    if (prev === undefined) delete process.env.CREDENTIALS_DIRECTORY; else process.env.CREDENTIALS_DIRECTORY = prev;
  }
}

function safe<T>(bad: string[], name: string, read: () => T | null): T | null {
  try { return read(); } catch { bad.push(name); return null; }
}

export function readCredentials(dir: string): Credentials {
  return inDir(dir, () => {
    const out: Credentials = { callKeys: new Map(), pgPassword: null, bridgeCert: null, bridgeKey: null, gatewayToken: null, bad: [] };
    if (!credentialsDir()) return out;
    const names = safe(out.bad, "credentials directory", () => credentialNames()) ?? [];
    for (const n of names.filter((x) => x.startsWith(CALL_KEY_PREFIX) && x.length > CALL_KEY_PREFIX.length)) {
      const v = n.slice(CALL_KEY_PREFIX.length);
      const kid = /^\d{1,5}$/.test(v) ? Number(v) : NaN;
      const raw = safe(out.bad, n, () => readCredential(n, { minBytes: 32 }));
      if (!raw) continue;
      if (!(kid >= 1 && kid <= 0xffff)) { out.bad.push(n); continue; }
      try { out.callKeys.set(kid, importCallPrivateKey(raw.length === 32 ? raw : raw.toString("utf8"))); }
      catch { out.bad.push(n); }
      finally { raw.fill(0); }
    }
    out.pgPassword = safe(out.bad, "pg-memory_callexec", () => readCredentialText("pg-memory_callexec") ?? readCredentialText("pg-password"));
    out.bridgeCert = safe(out.bad, "bridge-client.crt", () => readCredential("bridge-client.crt"));
    out.bridgeKey = safe(out.bad, "bridge-client.key", () => readCredential("bridge-client.key"));
    const token = safe(out.bad, TOKEN_FILE, () => readCredentialText(TOKEN_FILE));
    if (token !== null) {
      if (TOKEN.test(token.trim())) out.gatewayToken = token.trim();
      else out.bad.push(TOKEN_FILE);
    }
    return out;
  });
}
