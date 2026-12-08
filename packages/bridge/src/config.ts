// The memory-relay start settings file: /etc/memory-bridge/bridge.json — port, edge-pg address, the path to the canary
// list; no secrets and no values from the panel (settings live in the settings table and reach the edge through
// edge_meta). The file is required: without it the process does not start (config_invalid, problem missing, code 78) — as edge.json for
// the edge processes. The key ceremony writes it (tools/release/edge-keys.mjs); test setups write their own.
//
//   {
//     "format": "memory-bridge-config/1",
//     "listen": { "host": "0.0.0.0", "port": 8445 },
//     "pg": { "host": "edge-pg", "port": 5432, "database": "memory_edge", "tls": true },
//     "canaries_file": "/etc/memory-bridge/canaries.json"
//   }
//
// pg.host with «/» — a socket folder (sign-in without a password); otherwise over the network, the role password is file pg-<role> in the keys folder.
// pg.tls (default true): TLS to edge-pg with the role's client certificate and the server fingerprint from the anchors
// (bridge.edge_pg_cert_sha256). false — only to a stand address (service edge-pg, localhost, *.localhost, *.test, 127.0.0.0/8,
// ::1): on a stand the bridge-link network is internal. To any other address — refused config_invalid, problem pg_tls: a flag
// carried over from a stand to a host does not switch off TLS and the fingerprint check silently. A start without TLS logs relay_pg_plain.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BRIDGE_ETC } from "./guard.ts";

export const BRIDGE_CONFIG_FORMAT = "memory-bridge-config/1";
export const BRIDGE_CONFIG_FILE = join(BRIDGE_ETC, "bridge.json");
export const DEFAULT_CANARIES_FILE = join(BRIDGE_ETC, "canaries.json");
export const RELAY_PORT = 8445;
const MAX_CONFIG_BYTES = 64 * 1024;

export interface BridgeConfig {
  listen: { host: string; port: number };
  pg: { host: string; port: number; database: string; tls: boolean };
  canariesFile: string;
}

export type ConfigResult = { ok: true; config: BridgeConfig } | { ok: false; problem: string };

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const onlyKeys = (o: Record<string, unknown>, keys: readonly string[]): boolean => Object.keys(o).every((k) => keys.includes(k));
const HOST = /^[A-Za-z0-9.:_-]{1,253}$/;
const DB = /^[a-z_][a-z0-9_]{0,62}$/;
const port = (v: unknown, dflt: number): number | null => (v === undefined ? dflt : Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 65535 ? (v as number) : null);
const absPath = (v: unknown): v is string => typeof v === "string" && v.startsWith("/") && v.length <= 1024 && !/[\0\r\n]/.test(v);

/** An edge-pg test address allowed without TLS: the test service name, localhost, *.localhost, *.test, 127.0.0.0/8, ::1. */
export function isStandPgHost(host: string): boolean {
  const h = host.toLowerCase();
  if (h === "edge-pg" || h === "localhost" || h.endsWith(".localhost") || h.endsWith(".test") || h === "::1") return true;
  const m = /^127\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
  return !!m && m.slice(1).every((o) => Number(o) <= 255);
}

/** Parse the file text. An extra key, a wrong format, a bad field — refused with the field name, without values. */
export function parseBridgeConfig(text: string): ConfigResult {
  let doc: unknown;
  try {
    doc = JSON.parse(text);
  } catch {
    return { ok: false, problem: "json" };
  }
  if (!isObj(doc)) return { ok: false, problem: "json" };
  if (doc.format !== BRIDGE_CONFIG_FORMAT) return { ok: false, problem: "format" };
  if (!onlyKeys(doc, ["format", "listen", "pg", "canaries_file"])) return { ok: false, problem: "extra_key" };
  const listen = doc.listen, pg = doc.pg;
  if (!isObj(listen) || !onlyKeys(listen, ["host", "port"]) || typeof listen.host !== "string" || !HOST.test(listen.host)) return { ok: false, problem: "listen" };
  const lport = port(listen.port, RELAY_PORT);
  if (lport === null) return { ok: false, problem: "listen" };
  if (!isObj(pg) || !onlyKeys(pg, ["host", "port", "database", "tls"]) || typeof pg.host !== "string" || !(HOST.test(pg.host) || absPath(pg.host)))
    return { ok: false, problem: "pg" };
  const pport = port(pg.port, 5432);
  if (pport === null) return { ok: false, problem: "pg" };
  if (pg.database !== undefined && (typeof pg.database !== "string" || !DB.test(pg.database))) return { ok: false, problem: "pg" };
  if (pg.tls !== undefined && typeof pg.tls !== "boolean") return { ok: false, problem: "pg" };
  if (pg.tls === false && !absPath(pg.host) && !isStandPgHost(pg.host)) return { ok: false, problem: "pg_tls" };
  if (doc.canaries_file !== undefined && !absPath(doc.canaries_file)) return { ok: false, problem: "canaries_file" };
  return {
    ok: true,
    config: {
      listen: { host: listen.host, port: lport },
      pg: { host: pg.host, port: pport, database: (pg.database as string | undefined) ?? "memory_edge", tls: pg.tls !== false && !absPath(pg.host) },
      canariesFile: (doc.canaries_file as string | undefined) ?? DEFAULT_CANARIES_FILE,
    },
  };
}

export function loadBridgeConfig(file: string = BRIDGE_CONFIG_FILE): ConfigResult {
  let buf: Buffer;
  try {
    buf = readFileSync(file);
  } catch {
    return { ok: false, problem: "missing" };
  }
  if (buf.length > MAX_CONFIG_BYTES) return { ok: false, problem: "too_large" };
  return parseBridgeConfig(buf.toString("utf8"));
}
