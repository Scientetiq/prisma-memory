// Start settings file of the inner services that sync with the edge: only paths and addresses, no secrets and no
// values from the panel (settings are in the settings table, view v_edge_inner_settings). The path is the argument
// --config (in a container a mounted file, on a host /etc/memory/edge-sync.json). No environment variables:
// the process needs only CREDENTIALS_DIRECTORY, set by systemd or compose.
//
//   {
//     "format": "memory-edge-sync-config/1",
//     "pg": { "host": "db", "port": 5432 },
//     "anchors": { "dir": "/etc/memory/anchors", "signers_file": "/etc/memory/anchor-signers.pub", "state_dir": "/var/lib/memory/edge-sync" },
//     "bridge_plain_http": false,                       // stand only: bridge without TLS; never set on a server
//     "originals": { "endpoint": "http://…", "bucket": "…" }   // reading the open bucket; absent: originals not sent
//   }
import { readFileSync } from "node:fs";

export const CONFIG_FORMAT = "memory-edge-sync-config/1";
export const DEFAULT_CONFIG_PATH = "/etc/memory/edge-sync.json";
/** The settings file is kilobytes; a larger one is not it. */
const MAX_CONFIG_BYTES = 64 * 1024;

export interface SyncConfig {
  pg: { host: string; port: number };
  anchors: { dir: string; signersFile: string; stateDir: string };
  bridgePlainHttp: boolean;
  originals: { endpoint: string; bucket: string; region: string } | null;
}

export type ConfigResult = { ok: true; config: SyncConfig } | { ok: false; problem: string };

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v: unknown, max = 1024): v is string => typeof v === "string" && v.length > 0 && v.length <= max && !/[\0\r\n]/.test(v);
const onlyKeys = (o: Record<string, unknown>, keys: string[]): boolean => Object.keys(o).every((k) => keys.includes(k));
const absPath = (v: unknown): v is string => str(v) && v.startsWith("/");

/** Parses the file text: an extra key, a wrong format, a relative path give a refusal with a problem code. */
export function parseConfig(text: string): ConfigResult {
  let doc: unknown;
  try {
    doc = JSON.parse(text);
  } catch {
    return { ok: false, problem: "config_json" };
  }
  if (!isObj(doc)) return { ok: false, problem: "config_json" };
  if (doc.format !== CONFIG_FORMAT) return { ok: false, problem: "config_format" };
  if (!onlyKeys(doc, ["format", "pg", "anchors", "bridge_plain_http", "originals"])) return { ok: false, problem: "config_extra_key" };
  const pg = doc.pg, anchors = doc.anchors;
  if (!isObj(pg) || !onlyKeys(pg, ["host", "port"]) || !str(pg.host, 255) || !Number.isInteger(pg.port) || (pg.port as number) < 1 || (pg.port as number) > 65535)
    return { ok: false, problem: "config_pg" };
  if (!isObj(anchors) || !onlyKeys(anchors, ["dir", "signers_file", "state_dir"]) || !absPath(anchors.dir) || !absPath(anchors.signers_file) || !absPath(anchors.state_dir))
    return { ok: false, problem: "config_anchors" };
  if (doc.bridge_plain_http !== undefined && typeof doc.bridge_plain_http !== "boolean") return { ok: false, problem: "config_bridge" };
  let originals: SyncConfig["originals"] = null;
  if (doc.originals !== undefined && doc.originals !== null) {
    const o = doc.originals;
    if (!isObj(o) || !onlyKeys(o, ["endpoint", "bucket", "region"]) || !str(o.endpoint, 2048) || !/^https?:\/\//.test(o.endpoint) || !str(o.bucket, 255)
        || (o.region !== undefined && !str(o.region, 64)))
      return { ok: false, problem: "config_originals" };
    originals = { endpoint: o.endpoint, bucket: o.bucket, region: (o.region as string | undefined) ?? "us-east-1" };
  }
  return {
    ok: true,
    config: {
      pg: { host: pg.host as string, port: pg.port as number },
      anchors: { dir: anchors.dir as string, signersFile: anchors.signers_file as string, stateDir: anchors.state_dir as string },
      bridgePlainHttp: doc.bridge_plain_http === true,
      originals,
    },
  };
}

export function loadConfig(path: string): ConfigResult {
  let buf: Buffer;
  try {
    buf = readFileSync(path);
  } catch {
    return { ok: false, problem: "config_missing" };
  }
  if (buf.length > MAX_CONFIG_BYTES) return { ok: false, problem: "config_too_large" };
  return parseConfig(buf.toString("utf8"));
}

export interface Args {
  config: string;
  /** Subcommand and its arguments (reconciler: --once light|full, restore-rebase --since, volume-report). */
  rest: string[];
}

/** Start arguments: --config <path> anywhere; the rest goes to the subcommand. */
export function parseArgs(argv: readonly string[]): Args {
  let config = DEFAULT_CONFIG_PATH;
  const rest: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--config" && i + 1 < argv.length) config = argv[++i]!;
    else if (a.startsWith("--config=")) config = a.slice("--config=".length);
    else rest.push(a);
  }
  return { config, rest };
}
