// Start of the bridge processes: without valid edge anchors they do not start. The bridge takes from the anchors only
// bridge.* (certificates and allowed calls). The layout is the same on a bridge host (advanced) and in the memory-relay container
// on the memory server (basic: a host folder is mounted read-only at /etc/memory-bridge,
// the anchors are copied there by the deployment; the state is a named volume /var/lib/memory-bridge):
//   /etc/memory-bridge/anchor-signers.pub                 the trust root (root, 0644; put by root when the host is prepared);
//   /etc/memory-bridge/anchors/trust-anchors.json(.sig.<n>) the edge anchors document and signatures;
//   /var/lib/memory-bridge/anchors.serial                 «<serial> <sha256>» of the last accepted one.
// MEMORY_ANCHORS_DIR (stand) moves only the document folder; the trust root and the state are always in their places.
// The bridge's own code — without @memory/edge-core (the bridge may use only pg, hono and @memory/wire/common): state
// parsing, signature names and the log line are shared from @memory/wire/common, only the files are here.
// runScaffold — the guard alone: anchors checked, there is no work in it, exit with code 78 (memory-logship has nothing more yet).
import { randomBytes } from "node:crypto";
import { closeSync, existsSync, fsyncSync, openSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, writeSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import {
  ANCHORS_KINDS,
  AnchorsError,
  anchorsSignatureFiles,
  formatStoredSerial,
  logLine,
  parseStoredSerial,
  serialNeedsStore,
  verifyAnchors,
  type LogLevel,
  type VerifiedAnchors,
} from "@memory/wire/common";

export const EX_CONFIG = 78;
export const BRIDGE_ETC = "/etc/memory-bridge";
export const BRIDGE_STATE = "/var/lib/memory-bridge";
/** The bridge trust root — only here, regardless of MEMORY_ANCHORS_DIR. */
export const BRIDGE_SIGNERS_FILE = join(BRIDGE_ETC, "anchor-signers.pub");
export const BRIDGE_SERIAL_FILE = join(BRIDGE_STATE, "anchors.serial");

export interface AnchorsPaths {
  anchorsDir: string;
  signersFile: string;
  serialFile: string;
}

export function bridgeAnchorsPaths(anchorsDirOverride: string | undefined = process.env.MEMORY_ANCHORS_DIR): AnchorsPaths {
  const anchorsDir = anchorsDirOverride?.trim() || join(BRIDGE_ETC, "anchors");
  return { anchorsDir, signersFile: BRIDGE_SIGNERS_FILE, serialFile: BRIDGE_SERIAL_FILE };
}

/** Atomic state write: temporary file → fsync → rename → fsync of the folder (as edge-core writeStateFile). */
function writeStateFile(file: string, text: string): void {
  const dir = dirname(file);
  const tmp = join(dir, `.${basename(file)}.${process.pid}.${randomBytes(6).toString("hex")}.tmp`);
  const fd = openSync(tmp, "wx", 0o644);
  try {
    writeSync(fd, text);
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
  try {
    renameSync(tmp, file);
  } catch (e) {
    rmSync(tmp, { force: true });
    throw e;
  }
  let dfd: number | undefined;
  try {
    dfd = openSync(dir, "r");
    fsyncSync(dfd);
  } catch {
    // fsync of a folder is not available everywhere; the rename is already done.
  } finally {
    if (dfd !== undefined) closeSync(dfd);
  }
}

export type LoadResult = { ok: true; verified: VerifiedAnchors<"edge"> } | { ok: false; code: string };

/** Read, check and accept the anchors; the new serial is written before work, not written — anchors_state. */
export function loadBridgeAnchors(paths: AnchorsPaths): LoadResult {
  const docFile = join(paths.anchorsDir, ANCHORS_KINDS.edge.file);
  if (!existsSync(docFile) || !existsSync(paths.signersFile)) return { ok: false, code: "anchors_missing" };
  try {
    const stored = existsSync(paths.serialFile) ? parseStoredSerial(readFileSync(paths.serialFile, "utf8")) : null;
    const sigs = anchorsSignatureFiles("edge", readdirSync(paths.anchorsDir)).map((f) => readFileSync(join(paths.anchorsDir, f), "utf8"));
    const verified = verifyAnchors({ kind: "edge", document: readFileSync(docFile), signatures: sigs, trustedSigners: readFileSync(paths.signersFile, "utf8"), stored });
    if (serialNeedsStore(stored, verified)) {
      try {
        writeStateFile(paths.serialFile, formatStoredSerial(verified));
      } catch {
        return { ok: false, code: "anchors_state" };
      }
    }
    return { ok: true, verified };
  } catch (e) {
    return { ok: false, code: e instanceof AnchorsError ? e.code : "anchors_unreadable" };
  }
}

export type LogSink = (line: string) => void;
const stderr: LogSink = (l) => void process.stderr.write(l + "\n");

/** A log line by code: fields from the closed list LOG_FIELDS, service keys are not replaced. */
export function log(proc: string, level: LogLevel, code: string, fields: Record<string, unknown> = {}, sink: LogSink = stderr): void {
  sink(logLine(proc, level, code, fields));
}

export function runScaffold(proc: string, deps: { paths?: AnchorsPaths; log?: LogSink } = {}): number {
  const r = loadBridgeAnchors(deps.paths ?? bridgeAnchorsPaths());
  if (!r.ok) log(proc, "error", r.code, {}, deps.log);
  else {
    log(proc, "info", "anchors_accepted", { serial: r.verified.serial, signers: r.verified.signers.length, rejected: r.verified.rejected.length }, deps.log);
    log(proc, "warn", "process_not_implemented", {}, deps.log);
  }
  return EX_CONFIG;
}

export function isMainModule(metaUrl: string): boolean {
  const argv1 = process.argv[1];
  if (!argv1) return false;
  // Node loads the main module by its real path (no links: /var → /private/var on macOS) — compare the same way.
  try {
    return pathToFileURL(realpathSync(argv1)).href === metaUrl;
  } catch {
    return false;
  }
}
