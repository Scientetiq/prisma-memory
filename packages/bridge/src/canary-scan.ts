// Canary search in the copy: the markers live only in the bridge configuration — /etc/memory-bridge/canaries.json
// (deployed together with the anchors, not in the repository, 0600); they never go to the edge. The reconciler sends only SHA-256
// of the markers; the bridge finds its own markers by them and calls edge_canary_scan(markers); only the id and kind of a hit go inside.
// The file is read on every call (no restart is needed after new canaries are deployed) and is never written.
//
//   { "format": "memory-bridge-canaries/1", "markers": ["<marker>", …] }      // ≤ 256 markers
//
// If even one sent fingerprint is missing from the file, the bridge list is stale (new canaries after they were recreated
// or first switched on are not deployed to the bridge yet): 503 canaries_stale without a search, log line relay_canaries_missing
// (problem stale — none present, partial — some missing). The answer «no hits» means that all sent markers were searched:
// otherwise the reconciler would record a clean search in which the new canaries were not searched for. How to deploy the list —
// docs/external-server.md, "Canaries".
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { RelayError } from "./errors.ts";
import type { BridgeDb } from "./pg.ts";
import type { RelayLog } from "./routes/types.ts";

export const CANARIES_FORMAT = "memory-bridge-canaries/1";
const MAX_FILE_BYTES = 64 * 1024;
const MAX_MARKERS = 256;
const MARKER = /^[A-Za-z0-9_-]{8,128}$/;

export type CanaryLoad = { ok: true; bySha: ReadonlyMap<string, string> } | { ok: false; problem: string };
/** Where the bridge takes the markers from: a file (the process) or a given list (tests). */
export type CanarySource = () => CanaryLoad;

export function parseCanaries(text: string): CanaryLoad {
  let doc: unknown;
  try {
    doc = JSON.parse(text);
  } catch {
    return { ok: false, problem: "json" };
  }
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) return { ok: false, problem: "json" };
  const d = doc as Record<string, unknown>;
  if (d.format !== CANARIES_FORMAT) return { ok: false, problem: "format" };
  if (Object.keys(d).some((k) => k !== "format" && k !== "markers")) return { ok: false, problem: "extra_key" };
  if (!Array.isArray(d.markers) || d.markers.length > MAX_MARKERS || !d.markers.every((m) => typeof m === "string" && MARKER.test(m))) return { ok: false, problem: "markers" };
  const bySha = new Map<string, string>();
  for (const m of d.markers as string[]) bySha.set(createHash("sha256").update(m, "utf8").digest("hex"), m);
  return { ok: true, bySha };
}

export function fileCanaries(file: string): CanarySource {
  return () => {
    let buf: Buffer;
    try {
      buf = readFileSync(file);
    } catch {
      return { ok: false, problem: "missing" };
    }
    if (buf.length > MAX_FILE_BYTES) return { ok: false, problem: "too_large" };
    return parseCanaries(buf.toString("utf8"));
  };
}

export interface ScanResult {
  hits: { id: string; kind: string }[];
  matched: number;
}

/** POST /v1/canary-scan: reconciler fingerprints → own markers → edge_canary_scan. */
export async function canaryScan(db: BridgeDb, source: CanarySource, hashes: readonly string[], log: RelayLog): Promise<ScanResult> {
  const c = source();
  if (!c.ok) {
    log("warn", "relay_canaries_missing", { problem: c.problem });
    throw new RelayError(503, "canaries_missing", "the bridge has no canary list");
  }
  const markers: string[] = [];
  for (const h of hashes) {
    const m = c.bySha.get(h.toLowerCase());
    if (m !== undefined) markers.push(m);
  }
  if (markers.length < hashes.length) {
    log("warn", "relay_canaries_missing", { problem: markers.length ? "partial" : "stale", count: hashes.length - markers.length });
    throw new RelayError(503, "canaries_stale", "the bridge canary list does not match the reconciler's list");
  }
  const rows = await db.query<{ id: string; kind: string }>("publish", "SELECT id, kind FROM edge_canary_scan($1::text[])", [markers]);
  return { hits: rows.map((r) => ({ id: String(r.id), kind: String(r.kind) })), matched: markers.length };
}
