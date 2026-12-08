// Start settings of the edge processes: the file /etc/memory-edge/edge.json — ports, the edge-pg address, folders. No
// secrets in it — the role password (network login only, SCRAM over TCP) is $CREDENTIALS_DIRECTORY/pg-<role>, keys too.
// File path: the start argument `--config <path>`; else /etc/memory-edge/edge.json. The file is required: the image
// carries it (deploy/compose-edge/edge.json), a test setup mounts its own. No file — refusal (code 78,
// config_invalid, problem missing): defaults silently used in another layout make a process listen on the wrong address and
// miss the database, without a log line. Fields absent from the file get the defaults. No settings in the environment:
// variables are not read. The process picks its database role itself (edge-mcp — edge_mcp, edge-auth — edge_auth); the
// file lacks it: editing the file cannot give the process another role.
//
// Format memory-edge-config/1 (unknown fields are refused: a mistyped name must not quietly enable a default):
//   {
//     "format": "memory-edge-config/1",
//     "listen": { "host": "127.0.0.1", "mcp_port": 8480, "auth_port": 8481 },
//     "pg": { "host": "/run/postgresql", "port": 5432, "database": "memory_edge", "pool_max": 8 },
//     "anchors_dir": "/etc/memory-edge/anchors",       // optional: only the anchors document folder
//     "skill_dir": "/opt/memory-edge/skill",           // default: the signed skill files in the release folder
//     "tls": { "client_ca": "/etc/memory-edge/tls/proxy-clients-ca.crt" }   // optional: the proxy's client
//                                         // certificate — on top of the IT firewall; set by the host
//                                         // preparation, off by default
//   }
// pg.host starting with "/" — socket folder (peer login, no password); else a host (network login, SCRAM over TCP).
// Stand: { "format": "memory-edge-config/1", "listen": { "host": "0.0.0.0" }, "pg": { "host": "edge-pg" } }.
import { existsSync, readFileSync } from "node:fs";

export const EDGE_CONFIG_FORMAT = "memory-edge-config/1";
export const EDGE_CONFIG_FILE = "/etc/memory-edge/edge.json";
/** Largest settings file; larger is not settings. */
const MAX_CONFIG_BYTES = 64 * 1024;

export interface EdgeListen { host: string; mcp_port: number; auth_port: number }
export interface EdgePgConfig { host: string; port: number; database: string; pool_max: number }
export interface EdgeConfig {
  format: typeof EDGE_CONFIG_FORMAT;
  listen: EdgeListen;
  pg: EdgePgConfig;
  anchors_dir?: string;
  /** skill folder; default: the skill folder of the release (the signed skill is put there) */
  skill_dir: string;
  /** TLS of listeners 8480/8481: the root of client (proxy) certificates; null — no client certificate is asked */
  tls: { client_ca: string | null };
}

/** Settings error: problem — a short log code (config_invalid), no values from the file. */
export class EdgeConfigError extends Error {
  constructor(readonly problem: string) {
    super(`edge.json: ${problem}`);
    this.name = "EdgeConfigError";
  }
}

const DEFAULTS = {
  listen: { host: "127.0.0.1", mcp_port: 8480, auth_port: 8481 },
  pg: { host: "/run/postgresql", port: 5432, database: "memory_edge", pool_max: 8 },
  skill_dir: "/opt/memory-edge/skill",
} as const;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const HOST = /^[A-Za-z0-9.:_-]{1,253}$/;
const ABS_PATH = /^\/[^\0]{0,1023}$/;
const DB_NAME = /^[a-z_][a-z0-9_]{0,62}$/;

function only(o: Record<string, unknown>, keys: readonly string[], where: string): void {
  for (const k of Object.keys(o)) if (!keys.includes(k)) throw new EdgeConfigError(`${where}_unknown_field`);
}
function port(v: unknown, where: string): number {
  if (typeof v !== "number" || !Number.isInteger(v) || v < 1 || v > 65535) throw new EdgeConfigError(`${where}_port`);
  return v;
}

/** Parse the settings text: defaults for absent fields; an unknown field or a wrong type — EdgeConfigError. */
export function parseEdgeConfig(text: string): EdgeConfig {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new EdgeConfigError("json");
  }
  if (!isObj(raw)) throw new EdgeConfigError("json");
  only(raw, ["format", "listen", "pg", "anchors_dir", "skill_dir", "tls"], "root");
  if (raw.format !== EDGE_CONFIG_FORMAT) throw new EdgeConfigError("format");

  const l = raw.listen ?? {};
  if (!isObj(l)) throw new EdgeConfigError("listen");
  only(l, ["host", "mcp_port", "auth_port"], "listen");
  const listenHost = l.host ?? DEFAULTS.listen.host;
  if (typeof listenHost !== "string" || !HOST.test(listenHost)) throw new EdgeConfigError("listen_host");
  const listen: EdgeListen = {
    host: listenHost,
    mcp_port: l.mcp_port === undefined ? DEFAULTS.listen.mcp_port : port(l.mcp_port, "mcp"),
    auth_port: l.auth_port === undefined ? DEFAULTS.listen.auth_port : port(l.auth_port, "auth"),
  };
  if (listen.mcp_port === listen.auth_port) throw new EdgeConfigError("ports_same");

  const p = raw.pg ?? {};
  if (!isObj(p)) throw new EdgeConfigError("pg");
  only(p, ["host", "port", "database", "pool_max"], "pg");
  const pgHost = p.host ?? DEFAULTS.pg.host;
  if (typeof pgHost !== "string" || !(ABS_PATH.test(pgHost) || HOST.test(pgHost))) throw new EdgeConfigError("pg_host");
  const database = p.database ?? DEFAULTS.pg.database;
  if (typeof database !== "string" || !DB_NAME.test(database)) throw new EdgeConfigError("pg_database");
  const poolMax = p.pool_max ?? DEFAULTS.pg.pool_max;
  if (typeof poolMax !== "number" || !Number.isInteger(poolMax) || poolMax < 1 || poolMax > 64) throw new EdgeConfigError("pg_pool_max");
  const pg: EdgePgConfig = { host: pgHost, port: p.port === undefined ? DEFAULTS.pg.port : port(p.port, "pg"), database, pool_max: poolMax };

  const t = raw.tls ?? {};
  if (!isObj(t)) throw new EdgeConfigError("tls");
  only(t, ["client_ca"], "tls");
  const clientCa = t.client_ca ?? null;
  if (clientCa !== null && (typeof clientCa !== "string" || !ABS_PATH.test(clientCa) || clientCa.split("/").includes(".."))) throw new EdgeConfigError("tls_client_ca");
  const out: EdgeConfig = { format: EDGE_CONFIG_FORMAT, listen, pg, skill_dir: DEFAULTS.skill_dir, tls: { client_ca: clientCa } };
  for (const k of ["anchors_dir", "skill_dir"] as const) {
    const v = raw[k];
    if (v === undefined) continue;
    if (typeof v !== "string" || !ABS_PATH.test(v) || v.split("/").includes("..")) throw new EdgeConfigError(k);
    out[k] = v;
  }
  return out;
}

/** The start arguments name a settings file (`--config <path>` or `--config=<path>`). */
export function hasConfigArg(argv: readonly string[]): boolean {
  return argv.some((a) => a === "--config" || a.startsWith("--config="));
}

/** Settings file path from the start arguments: `--config <path>` or `--config=<path>`; else the default. */
export function configPathFromArgs(argv: readonly string[]): string {
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--config" && argv[i + 1]) return argv[i + 1]!;
    if (a.startsWith("--config=") && a.length > "--config=".length) return a.slice("--config=".length);
  }
  return EDGE_CONFIG_FILE;
}

// tls.client_ca of the settings last read from a file (undefined — no file read): by it listenEdge asks for a client
// certificate when the caller passed no tls of its own — what edge.json sets must not be skipped silently
let loadedClientCa: string | null | undefined;

/** tls.client_ca of the last settings from a file (loadEdgeConfig); undefined — no settings file was read. */
export function loadedTlsClientCa(): string | null | undefined {
  return loadedClientCa;
}

/** Read and parse the settings file. No file — EdgeConfigError("missing"). */
export function loadEdgeConfig(file: string): EdgeConfig {
  if (!existsSync(file)) throw new EdgeConfigError("missing");
  let buf: Buffer;
  try {
    buf = readFileSync(file);
  } catch {
    throw new EdgeConfigError("unreadable");
  }
  if (buf.length > MAX_CONFIG_BYTES) throw new EdgeConfigError("too_large");
  const c = parseEdgeConfig(buf.toString("utf8"));
  loadedClientCa = c.tls.client_ca;
  return c;
}

/** Settings by the start arguments: --config — that file, else the default file; no file — EdgeConfigError("missing"). */
export function loadEdgeConfigFromArgs(argv: readonly string[], defaultFile: string = EDGE_CONFIG_FILE): EdgeConfig {
  return loadEdgeConfig(hasConfigArg(argv) ? configPathFromArgs(argv) : defaultFile);
}
