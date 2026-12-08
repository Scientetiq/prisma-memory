// Bridge mTLS: a client certificate is required (without it, or not from the bridge CA, the handshake does not
// complete), and only a SHA-256 fingerprint from the anchors (bridge.client_certs[].sha256) with the same CN as in the
// anchors lets it further. The CN defines the allowed calls (calls). The map comes only from the signed anchors; the CA is only the first barrier:
// a certificate issued by the same CA but not named in the anchors gets 403 relay_cn_denied.
//
// Files in the keys folder of the memory-relay unit (CREDENTIALS_DIRECTORY; LoadCredential under systemd, a folder in a container):
//   relay.crt       the bridge server certificate (with the chain), its fingerprint — bridge.relay_cert_sha256 in the anchors;
//   relay.key       the server private key;
//   client-ca.crt   the CA that issued the client certificates (exporter, intake, reconciler, authcheck).
// The tls module is not allowed for the bridge: the peer certificate is read from the request socket, the fingerprint — node:crypto.
import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { BridgeCall, VerifiedAnchors } from "@memory/wire/common";

export const TLS_FILES = { cert: "relay.crt", key: "relay.key", clientCa: "client-ca.crt" } as const;
const MAX_CRED_BYTES = 64 * 1024;
const NAME = /^[a-z0-9][a-z0-9_.-]{0,63}$/;

export class CredentialMissing extends Error {
  constructor(readonly file: string) {
    super(`no key file ${file}`);
    this.name = "CredentialMissing";
  }
}

/** A file from the unit's keys folder: exists, a regular file, at most 64 KiB, not empty. The value is never printed. */
export function readCred(dir: string, name: string): Buffer {
  if (!NAME.test(name)) throw new CredentialMissing(name);
  const file = join(dir, name);
  try {
    const st = statSync(file);
    if (!st.isFile() || st.size === 0 || st.size > MAX_CRED_BYTES) throw new CredentialMissing(name);
    return readFileSync(file);
  } catch (e) {
    if (e instanceof CredentialMissing) throw e;
    throw new CredentialMissing(name);
  }
}

/** A password as one line (a trailing newline is dropped). */
export function readCredText(dir: string, name: string): string {
  const v = readCred(dir, name).toString("utf8").replace(/\r?\n$/, "");
  if (!v) throw new CredentialMissing(name);
  return v;
}

export interface ServerTls {
  cert: Buffer;
  key: Buffer;
  ca: Buffer;
}

export function readServerTls(credsDir: string): ServerTls {
  return { cert: readCred(credsDir, TLS_FILES.cert), key: readCred(credsDir, TLS_FILES.key), ca: readCred(credsDir, TLS_FILES.clientCa) };
}

/** https.createServer parameters: a client certificate is required and checked by the bridge CA. */
export function serverTlsOptions(t: ServerTls): Record<string, unknown> {
  return { cert: t.cert, key: t.key, ca: t.ca, requestCert: true, rejectUnauthorized: true, minVersion: "TLSv1.2" };
}

export interface ClientEntry {
  cn: string;
  calls: ReadonlySet<BridgeCall>;
}
/** Fingerprint (hex, lower case) → CN and calls. */
export type ClientMap = ReadonlyMap<string, ClientEntry>;

export function clientMap(anchors: VerifiedAnchors<"edge">["anchors"]): ClientMap {
  const m = new Map<string, ClientEntry>();
  for (const c of anchors.bridge.client_certs) m.set(c.sha256.toLowerCase(), { cn: c.cn, calls: new Set(c.calls as BridgeCall[]) });
  return m;
}

/** The peer certificate as the TLS socket gives it (getPeerCertificate): only the needed fields. */
export interface PeerCert {
  raw?: Buffer;
  subject?: { CN?: string | string[] } | null;
}

export type Identity = { ok: true; cn: string; calls: ReadonlySet<BridgeCall> } | { ok: false; cn: string | null };

const CN = /^[A-Za-z0-9._-]{1,64}$/;

/** Who calls: a fingerprint from the anchors and the same CN in the certificate. Otherwise — refused; cn — for the log (if it looks like a name). */
export function identify(cert: PeerCert | null | undefined, map: ClientMap): Identity {
  const raw = cert?.raw;
  const cnRaw = cert?.subject?.CN;
  const cn = typeof cnRaw === "string" && CN.test(cnRaw) ? cnRaw : null;
  if (!raw || !Buffer.isBuffer(raw) || raw.length === 0) return { ok: false, cn };
  const entry = map.get(createHash("sha256").update(raw).digest("hex"));
  if (!entry || entry.cn !== cn) return { ok: false, cn };
  return { ok: true, cn: entry.cn, calls: entry.calls };
}

/** The request socket as TLS: the peer certificate and whether the CA accepted it. */
export interface PeerSocket {
  authorized?: boolean;
  getPeerCertificate?: (detailed?: boolean) => PeerCert | null;
}

export function peerOf(socket: unknown): PeerCert | null {
  const s = socket as PeerSocket | null;
  if (!s || s.authorized !== true || typeof s.getPeerCertificate !== "function") return null;
  const c = s.getPeerCertificate(false);
  return c && typeof c === "object" ? c : null;
}
