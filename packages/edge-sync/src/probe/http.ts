// The probe network: only to the external listener of the shared proxy, only
// https, no redirects. The connection goes to the connect point (connect.ts: edge.probe_connect_addr, always IP), and
// the host name goes in SNI and Host:
//   - for anchors edge hosts (anchors.ts) the certificate is checked by host name: a swapped connect address gets
//     a TLS refusal, not the password;
//   - negative checks (internal names on the external address, checks.ts) skip the certificate check: no
//     password, no token, and we must see what the proxy serves a foreign name even with a wrong certificate. A
//     handshake refusal (the proxy did not take the name) is the separate code handshake.
//
// The answer is read up to maxBytes; body and headers are never logged (tokens, cookies). A request has two terms:
// idle (timeoutMs, 15 s without data) and whole request (totalMs, 30 s): a slow drip of bytes cannot hold the probe.
import { request as httpsRequest } from "node:https";
import { isIP } from "node:net";
import { checkServerIdentity, rootCertificates, type TLSSocket } from "node:tls";
import type { ConnectPoint } from "./connect.ts";

export interface HttpRequest {
  method: "GET" | "POST" | "HEAD" | "DELETE";
  /** path with the query string, from the host root */
  path: string;
  headers?: Record<string, string>;
  body?: string;
  /** limit of the answer body, bytes (256 KiB by default) */
  maxBytes?: number;
}

export interface HttpResponse {
  status: number;
  headers: Record<string, string | string[] | undefined>;
  body: Buffer;
}

/** Transport to one name: path and method; it sets the connect point, TLS and Host itself. */
export type Transport = (req: HttpRequest) => Promise<HttpResponse>;

/** Name in SNI and Host, and whether to check the certificate by it. */
export interface TransportName { host: string; port: number; verify: boolean }
/** Factory of transports to one connect point: each has its own name. */
export type TransportFor = (name: TransportName) => Transport;

/** A network or TLS failure: only a code, no exception text (it may hold addresses). */
export class ProbeHttpError extends Error {
  constructor(readonly code: "timeout" | "too_large" | "tls" | "handshake" | "connect" | "bad_path") {
    super(code);
    this.name = "ProbeHttpError";
  }
}

export const DEFAULT_MAX_BYTES = 256 * 1024;
export const DEFAULT_TIMEOUT_MS = 15_000;
/** Term of the whole request: from connecting to the last byte of the answer. */
export const DEFAULT_TOTAL_MS = 30_000;

const TLS_CODES = new Set(["CERT_HAS_EXPIRED", "DEPTH_ZERO_SELF_SIGNED_CERT", "SELF_SIGNED_CERT_IN_CHAIN", "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
  "UNABLE_TO_GET_ISSUER_CERT_LOCALLY", "ERR_TLS_CERT_ALTNAME_INVALID", "CERT_NOT_YET_VALID", "ERR_SSL_WRONG_VERSION_NUMBER"]);

/** Host: name and port if it is not 443; IPv6 in brackets. */
export const hostHeaderOf = (host: string, port: number): string => {
  const h = isIP(host) === 6 ? `[${host}]` : host;
  return port === 443 ? h : `${h}:${port}`;
};

/**
 * Transport to the connect point with a name in SNI and Host. ca: an extra root certificate (stand), added to the system
 * ones, not instead. Redirects are not followed: a 30x is returned as is, the caller decides.
 */
export function tlsTransport(o: { name: TransportName; point: ConnectPoint; ca: Buffer | null; timeoutMs?: number; totalMs?: number }): Transport {
  const { name, point } = o;
  const hostHeader = hostHeaderOf(name.host, name.port);
  const ca = o.ca ? [...rootCertificates, o.ca.toString("utf8")] : undefined;
  return (req) => new Promise<HttpResponse>((resolve, reject) => {
    if (!req.path.startsWith("/") || req.path.startsWith("//")) return reject(new ProbeHttpError("bad_path"));
    const max = req.maxBytes ?? DEFAULT_MAX_BYTES;
    const body = req.body === undefined ? undefined : Buffer.from(req.body, "utf8");
    let tcp = false, secured = false;
    const r = httpsRequest({
      host: point.address, port: point.port, method: req.method, path: req.path, agent: false,
      servername: isIP(name.host) ? undefined : name.host,
      ...(name.verify ? { rejectUnauthorized: true, checkServerIdentity: (_n: string, cert: Parameters<typeof checkServerIdentity>[1]) => checkServerIdentity(name.host, cert) }
                      : { rejectUnauthorized: false }),
      ...(ca ? { ca } : {}),
      headers: { ...(req.headers ?? {}), host: hostHeader, ...(body ? { "content-length": String(body.length) } : {}) },
    }, (res) => {
      const chunks: Buffer[] = [];
      let n = 0;
      res.on("data", (d: Buffer) => {
        n += d.length;
        if (n > max) { res.destroy(); r.destroy(new ProbeHttpError("too_large")); return; }
        chunks.push(d);
      });
      res.on("end", () => { clearTimeout(total); resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks) }); });
      res.on("error", (e) => { clearTimeout(total); reject(e instanceof ProbeHttpError ? e : new ProbeHttpError("connect")); });
    });
    r.on("socket", (sock: TLSSocket) => {
      sock.once("connect", () => { tcp = true; });
      sock.once("secureConnect", () => { secured = true; });
    });
    r.setTimeout(o.timeoutMs ?? DEFAULT_TIMEOUT_MS, () => r.destroy(new ProbeHttpError("timeout")));
    const total = setTimeout(() => r.destroy(new ProbeHttpError("timeout")), o.totalMs ?? DEFAULT_TOTAL_MS);
    r.on("close", () => clearTimeout(total));
    r.on("error", (e: Error & { code?: string }) => {
      clearTimeout(total);
      if (e instanceof ProbeHttpError) reject(e);
      else if (e.code && TLS_CODES.has(e.code)) reject(new ProbeHttpError("tls"));
      else reject(new ProbeHttpError(tcp && !secured ? "handshake" : "connect"));
    });
    r.end(body);
  });
}

/** Factory of transports to one connect point. */
export const transportsAt = (point: ConnectPoint, ca: Buffer | null, timeoutMs?: number, totalMs?: number): TransportFor =>
  (name) => tlsTransport({ name, point, ca, ...(timeoutMs ? { timeoutMs } : {}), ...(totalMs ? { totalMs } : {}) });

/** Value of an answer header as one line (the first of repeats). */
export function header(res: HttpResponse, name: string): string | null {
  const v = res.headers[name.toLowerCase()];
  if (v === undefined) return null;
  return Array.isArray(v) ? (v[0] ?? null) : v;
}

/** All values of a header (Set-Cookie). */
export function headerAll(res: HttpResponse, name: string): string[] {
  const v = res.headers[name.toLowerCase()];
  return v === undefined ? [] : Array.isArray(v) ? v : [v];
}

/** Failure code for an event: ProbeHttpError gives its code, the rest error. */
export function failCode(e: unknown): string {
  return e instanceof ProbeHttpError ? e.code : "error";
}
