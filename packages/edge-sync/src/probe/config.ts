// Start settings file of the probe memory-probe: only paths and addresses, no secrets and no panel values
// (enabling, external address, external listener of the shared proxy, frequency, the account are in the settings table,
// views v_probe_settings and v_probe_connect). The path is the start argument --config (a file in the
// service key directory). No environment variables: the process needs only CREDENTIALS_DIRECTORY (compose).
//
//   {
//     "format": "memory-probe-config/1",
//     "pg": { "host": "db", "port": 5432 },
//     "anchors": { "dir": "/run/credentials/memory-probe/anchors", "signers_file": "…/anchor-signers.pub", "state_dir": "/var/lib/memory/probe" },
//     "tls_ca_file": "/run/credentials/memory-probe/edge-ca.pem",   // optional: own CA of the external address (stand); else system
//     "release_manifest": "/opt/memory-edge/manifest.json",        // optional: edge release sums; absent: skill sums not checked
//     "stand": false                                               // optional: stand, external listener on an internal address
//   }                                                              //   (only for edge hosts *.localhost, *.test; connect.ts)
import { readFileSync } from "node:fs";

export const PROBE_CONFIG_FORMAT = "memory-probe-config/1";
export const DEFAULT_PROBE_CONFIG_PATH = "/etc/memory/probe.json";
const MAX_CONFIG_BYTES = 64 * 1024;

export interface ProbeConfig {
  pg: { host: string; port: number };
  anchors: { dir: string; signersFile: string; stateDir: string };
  /** Extra CA for TLS of the external address (stand); null: only the system root certificates. */
  tlsCaFile: string | null;
  /** Edge release sums file (manifest.json of the build, skill/* entries); null: the skill check is skipped. */
  releaseManifest: string | null;
  /** Stand: the connect address may be internal, only for a stand edge host (connect.ts). Never set on a server. */
  stand: boolean;
}

export type ProbeConfigResult = { ok: true; config: ProbeConfig } | { ok: false; problem: string };

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v: unknown, max = 1024): v is string => typeof v === "string" && v.length > 0 && v.length <= max && !/[\0\r\n]/.test(v);
const onlyKeys = (o: Record<string, unknown>, keys: string[]): boolean => Object.keys(o).every((k) => keys.includes(k));
const absPath = (v: unknown): v is string => str(v) && v.startsWith("/") && !v.split("/").includes("..");

/** Parses the file text: an extra key, a wrong format, a relative path: a refusal with a problem code (no values). */
export function parseProbeConfig(text: string): ProbeConfigResult {
  let doc: unknown;
  try {
    doc = JSON.parse(text);
  } catch {
    return { ok: false, problem: "config_json" };
  }
  if (!isObj(doc)) return { ok: false, problem: "config_json" };
  if (doc.format !== PROBE_CONFIG_FORMAT) return { ok: false, problem: "config_format" };
  if (!onlyKeys(doc, ["format", "pg", "anchors", "tls_ca_file", "release_manifest", "stand"])) return { ok: false, problem: "config_extra_key" };
  const pg = doc.pg, anchors = doc.anchors;
  if (!isObj(pg) || !onlyKeys(pg, ["host", "port"]) || !str(pg.host, 255) || !Number.isInteger(pg.port) || (pg.port as number) < 1 || (pg.port as number) > 65535)
    return { ok: false, problem: "config_pg" };
  if (!isObj(anchors) || !onlyKeys(anchors, ["dir", "signers_file", "state_dir"]) || !absPath(anchors.dir) || !absPath(anchors.signers_file) || !absPath(anchors.state_dir))
    return { ok: false, problem: "config_anchors" };
  for (const k of ["tls_ca_file", "release_manifest"] as const)
    if (doc[k] !== undefined && doc[k] !== null && !absPath(doc[k])) return { ok: false, problem: `config_${k}` };
  if (doc.stand !== undefined && typeof doc.stand !== "boolean") return { ok: false, problem: "config_stand" };
  return {
    ok: true,
    config: {
      pg: { host: pg.host as string, port: pg.port as number },
      anchors: { dir: anchors.dir as string, signersFile: anchors.signers_file as string, stateDir: anchors.state_dir as string },
      tlsCaFile: (doc.tls_ca_file as string | undefined) ?? null,
      releaseManifest: (doc.release_manifest as string | undefined) ?? null,
      stand: doc.stand === true,
    },
  };
}

export function loadProbeConfig(path: string): ProbeConfigResult {
  let buf: Buffer;
  try {
    buf = readFileSync(path);
  } catch {
    return { ok: false, problem: "config_missing" };
  }
  if (buf.length > MAX_CONFIG_BYTES) return { ok: false, problem: "config_too_large" };
  return parseProbeConfig(buf.toString("utf8"));
}
