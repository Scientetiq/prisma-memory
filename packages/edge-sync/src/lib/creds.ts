// Service secrets from the credentials directory (LoadCredential on a host, compose secrets in a container): the password
// of its database role, key and client certificate of the bridge mTLS, the bridge CA, the open bucket read key. Values
// are never printed or logged; an error holds only the file name. The common readCredential of @memory/shared is
// elsewhere; here is only what these three services need.
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/** File names in the service credentials directory. */
export const CRED = {
  /** database role password: pg-memory_exporter, pg-memory_intake, pg-memory_reconciler */
  pg: (role: string) => `pg-${role}`,
  bridgeCert: "bridge-client.crt",
  bridgeKey: "bridge-client.key",
  bridgeCa: "bridge-ca.crt",
  s3Access: "s3-open-read-access",
  s3Secret: "s3-open-read-secret",
} as const;

const NAME = /^[a-z0-9][a-z0-9_.-]{0,63}$/;
const MAX_BYTES = 64 * 1024;

export class CredentialMissing extends Error {
  constructor(readonly file: string) {
    super(`credentials file missing: ${file}`);
  }
}

/** The credentials directory or null. */
export function credentialsDirectory(env: NodeJS.ProcessEnv = process.env): string | null {
  const d = env.CREDENTIALS_DIRECTORY;
  return d && d.trim() ? d : null;
}

/** File content as it is (certificates, keys). */
export function readCredBytes(dir: string, name: string): Buffer {
  if (!NAME.test(name)) throw new CredentialMissing(name);
  const file = join(dir, name);
  try {
    if (!statSync(file).isFile() || statSync(file).size > MAX_BYTES) throw new CredentialMissing(name);
    return readFileSync(file);
  } catch (e) {
    if (e instanceof CredentialMissing) throw e;
    throw new CredentialMissing(name);
  }
}

/** A password or key as one line: the final line end is dropped; empty counts as no file. */
export function readCredText(dir: string, name: string): string {
  const v = readCredBytes(dir, name).toString("utf8").replace(/\r?\n$/, "");
  if (!v) throw new CredentialMissing(name);
  return v;
}

/** An optional secret: no file gives null. */
export function readCredOptional(dir: string, name: string): string | null {
  try {
    return readCredText(dir, name);
  } catch {
    return null;
  }
}
