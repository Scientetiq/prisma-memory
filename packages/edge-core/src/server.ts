// Listener of an edge process: @hono/node-server, server only (the edge has no HTTP clients). The handler
// gets the Request and socket address; hygiene (hygiene.ts) is its first part. An unexpected handler error — 500, no
// details: the exception text goes neither out nor to the log (it could hold anything).
// TLS: 8480 and 8481 listen only over TLS 1.2+. The key tls.key is created on the edge host, the certificate
// tls.crt comes from the proxy-to-edge link CA with the release; both are in the process's key folder
// ($CREDENTIALS_DIRECTORY). One missing — no listener (EdgeTlsMissing; the process logs credentials_missing and exits with
// code 78). There is no «no TLS» switch. The client (proxy) certificate is asked for only when edge.json sets
// tls.client_ca, the client root: an extra source check on top of the IT firewall when other services also call from
// the proxy address; it does not replace the firewall. The host preparation turns it on (a proxy clients CA), by
// default off. A process that passed no tls of its own gets the root from the edge.json read at start
// (loadedTlsClientCa): a client_ca set there is not lost silently on 8480 or 8481.
import { readFileSync } from "node:fs";
import { createServer as createHttpsServer } from "node:https";
import { join } from "node:path";
import { serve, type ServerType } from "@hono/node-server";
import { loadedTlsClientCa } from "./config.ts";

export type EdgeFetch = (req: Request, peer: string | null) => Promise<Response>;

export interface EdgeListener { port: number; close(): Promise<void> }

/** Handler wrapper: an exception — 500 without details (and a mark for the caller's log). */
export function guarded(handle: EdgeFetch, onError: () => void = () => undefined): EdgeFetch {
  return async (req, peer) => {
    try {
      return await handle(req, peer);
    } catch {
      onError();
      return new Response("Internal Server Error\n", { status: 500, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
    }
  };
}

/** Listener TLS key and certificate and the client root (null — no client certificate is asked). */
export interface EdgeTls { cert: Buffer; key: Buffer; clientCa: Buffer | null }

/** No tls.crt or tls.key in the key folder (or not PEM): no start, credentials_missing. */
export class EdgeTlsMissing extends Error {
  constructor() {
    super("no tls.crt or tls.key in CREDENTIALS_DIRECTORY");
    this.name = "EdgeTlsMissing";
  }
}

const readPem = (path: string, kind: RegExp): Buffer | null => {
  try {
    const b = readFileSync(path);
    return b.length > 0 && b.length <= 64 * 1024 && kind.test(b.toString("latin1")) ? b : null;
  } catch {
    return null;
  }
};

/**
 * Process TLS keys: tls.crt and tls.key of the key folder; client root by the tls.client_ca path of edge.json. No
 * certificate or key — null; a root path set without a file — null too (never skip the client check silently).
 */
export function readEdgeTls(credentialsDir: string | null | undefined, clientCaFile: string | null = null): EdgeTls | null {
  if (!credentialsDir) return null;
  const cert = readPem(join(credentialsDir, "tls.crt"), /-----BEGIN CERTIFICATE-----/);
  const key = readPem(join(credentialsDir, "tls.key"), /-----BEGIN (EC |)PRIVATE KEY-----/);
  if (!cert || !key) return null;
  if (clientCaFile === null) return { cert, key, clientCa: null };
  const clientCa = readPem(clientCaFile, /-----BEGIN CERTIFICATE-----/);
  return clientCa ? { cert, key, clientCa } : null;
}

/**
 * Listen on host:port over TLS. Global Request/Response are not replaced: hygiene builds a plain Request. tls — ready
 * keys; without them — from the key folder credentialsDir (default $CREDENTIALS_DIRECTORY), the client root — clientCaFile,
 * else tls.client_ca of the edge.json read at start (loadedTlsClientCa). No keys, or a root set without a file —
 * EdgeTlsMissing before anything listens. A mismatched pair is a Node error (the process does not start).
 */
export function listenEdge(o: { host: string; port: number; fetch: EdgeFetch; onError?: () => void; tls?: EdgeTls; credentialsDir?: string | null; clientCaFile?: string | null }): Promise<EdgeListener> {
  const handler = guarded(o.fetch, o.onError);
  const clientCa = o.clientCaFile !== undefined ? o.clientCaFile : loadedTlsClientCa() ?? null;
  const tls = o.tls ?? readEdgeTls(o.credentialsDir !== undefined ? o.credentialsDir : process.env.CREDENTIALS_DIRECTORY ?? null, clientCa);
  if (!tls) return Promise.reject(new EdgeTlsMissing());
  return new Promise((resolve, reject) => {
    let server: ServerType;
    try {
      server = serve({
        hostname: o.host,
        port: o.port,
        overrideGlobalObjects: false,
        createServer: createHttpsServer,
        serverOptions: {
          cert: tls.cert, key: tls.key, minVersion: "TLSv1.2",
          ...(tls.clientCa ? { ca: tls.clientCa, requestCert: true, rejectUnauthorized: true } : {}),
        },
        fetch: (req, env) => handler(req, (env as { incoming?: { socket?: { remoteAddress?: string } } })?.incoming?.socket?.remoteAddress ?? null),
      }, (info: { port: number }) => resolve({
        port: info.port,
        close: () => new Promise<void>((done) => { server.close(() => done()); }),
      }));
      server.on("error", reject);
    } catch (e) {
      reject(e);
    }
  });
}
