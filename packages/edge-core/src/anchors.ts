// Edge anchors: reading the files, the check by verifyAnchors() of @memory/wire/common, saving the accepted serial.
// Layout on the edge host:
//   /etc/memory-edge/anchor-signers.pub            trust root — the signers' three public keys (root, 0644); placed by
//                                                  root at host setup; upgrades and the bridge keep it;
//   /etc/memory-edge/anchors/trust-anchors.json    edge anchors document (memory-anchors/2);
//   /etc/memory-edge/anchors/trust-anchors.json.sig.<n>   SSHSIG files (ssh-keygen -Y sign -n memory-anchors);
//   /var/lib/memory-edge/anchors.serial            last accepted serial and document sha256: «<serial> <sha256>».
// MEMORY_ANCHORS_DIR (contracts/env-allowlist.json, test setups) moves only the document folder. The trust root and the
// state file always stay in place: whoever sets the unit's environment does not choose the signer keys. Tests
// pass whole paths (GuardDeps.paths); in a container the trust root is mounted at /etc/memory-edge.
// The inner document (trust-anchors-inner.json) is never put on the edge — it is not read here.
import { randomBytes } from "node:crypto";
import { closeSync, existsSync, fsyncSync, openSync, readdirSync, readFileSync, renameSync, rmSync, writeSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import {
  ANCHORS_KINDS,
  AnchorsError,
  anchorsSignatureFiles,
  formatStoredSerial,
  parseStoredSerial,
  serialNeedsStore,
  verifyAnchors,
  type VerifiedAnchors,
} from "@memory/wire/common";

export interface AnchorsPaths {
  anchorsDir: string;
  signersFile: string;
  serialFile: string;
}

export const EDGE_ETC = "/etc/memory-edge";
export const EDGE_STATE = "/var/lib/memory-edge";
/** The edge trust root — only here, regardless of MEMORY_ANCHORS_DIR. */
export const EDGE_SIGNERS_FILE = join(EDGE_ETC, "anchor-signers.pub");
export const EDGE_SERIAL_FILE = join(EDGE_STATE, "anchors.serial");

/** Edge anchors paths; only the document folder may be overridden (stand). */
export function edgeAnchorsPaths(anchorsDirOverride: string | undefined = process.env.MEMORY_ANCHORS_DIR): AnchorsPaths {
  const anchorsDir = anchorsDirOverride?.trim() || join(EDGE_ETC, "anchors");
  return { anchorsDir, signersFile: EDGE_SIGNERS_FILE, serialFile: EDGE_SERIAL_FILE };
}

/** The saved serial: no file — null (first start); corrupt or without sha256 — AnchorsError anchors_state. */
export function readStoredSerial(file: string): { serial: number; sha256: string } | null {
  if (!existsSync(file)) return null;
  return parseStoredSerial(readFileSync(file, "utf8"));
}

/**
 * Write the state atomically: temp file beside it → fsync → rename → fsync of the folder. A failure midway keeps
 * the old file intact. A write error throws (the caller refuses: no state, no protection from rollback).
 */
export function writeStateFile(file: string, text: string): void {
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
    // folder fsync is not everywhere; the rename is done.
  } finally {
    if (dfd !== undefined) closeSync(dfd);
  }
}

export type LoadResult = { ok: true; verified: VerifiedAnchors<"edge"> } | { ok: false; code: string };

/**
 * Read, check and accept the edge anchors. Throws nothing: no file — anchors_missing, else the AnchorsError code.
 * Signatures: all <document>.sig.<n> files of the folder, by n. An accepted document with a new serial goes into
 * the state file before the process starts using it; not saved — anchors_state, the anchors are not accepted.
 */
export function loadEdgeAnchors(paths: AnchorsPaths): LoadResult {
  const docFile = join(paths.anchorsDir, ANCHORS_KINDS.edge.file);
  if (!existsSync(docFile) || !existsSync(paths.signersFile)) return { ok: false, code: "anchors_missing" };
  try {
    const stored = readStoredSerial(paths.serialFile);
    const verified = verifyAnchors({
      kind: "edge",
      document: readFileSync(docFile),
      signatures: anchorsSignatureFiles("edge", readdirSync(paths.anchorsDir)).map((f) => readFileSync(join(paths.anchorsDir, f), "utf8")),
      trustedSigners: readFileSync(paths.signersFile, "utf8"),
      stored,
    });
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
