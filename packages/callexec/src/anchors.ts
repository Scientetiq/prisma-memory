// Anchors inside, as memory-authcheck loads them: the signed edge document (memory-anchors/2) checked by two signatures
// of different trust-root signers, no serial rollback. The executor takes its call keys (call_keys), the edge-mcp signing
// keys (edge_mcp_sign_keys) and the relay fingerprints (bridge.relay_cert_sha256). No accepted anchors — no start; SIGHUP
// rereads: a failed reread keeps the old ones.
//   /etc/memory/anchor-signers.pub                  trust root;
//   /etc/memory/anchors/trust-anchors.json(.sig.N)  document and signatures (MEMORY_ANCHORS_DIR moves only the folder);
//   /var/lib/memory-callexec/anchors.serial         last accepted serial and the document sha256.
import { randomBytes } from "node:crypto";
import { closeSync, existsSync, fsyncSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, rmSync, writeSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import {
  ANCHORS_KINDS,
  AnchorsError,
  anchorsSignatureFiles,
  formatStoredSerial,
  parseStoredSerial,
  serialNeedsStore,
  verifyAnchors,
  type EdgeAnchors,
} from "@memory/wire/common";
import type { CallSignKey } from "@memory/wire/calls-inner";

export interface AnchorsPaths { anchorsDir: string; signersFile: string; serialFile: string }

export const INNER_ETC = "/etc/memory";
export const CALLEXEC_STATE = "/var/lib/memory-callexec";

export function callexecAnchorsPaths(anchorsDir: string | null): AnchorsPaths {
  return { anchorsDir: anchorsDir ?? join(INNER_ETC, "anchors"), signersFile: join(INNER_ETC, "anchor-signers.pub"), serialFile: join(CALLEXEC_STATE, "anchors.serial") };
}

export type LoadAnchorsResult = { ok: true; anchors: EdgeAnchors; serial: number; rootSha256: string } | { ok: false; code: string };

function writeStateFile(file: string, text: string): void {
  const dir = dirname(file);
  mkdirSync(dir, { recursive: true });
  const tmp = join(dir, `.${basename(file)}.${process.pid}.${randomBytes(6).toString("hex")}.tmp`);
  const fd = openSync(tmp, "wx", 0o644);
  try { writeSync(fd, text); fsyncSync(fd); } finally { closeSync(fd); }
  try { renameSync(tmp, file); } catch (e) { rmSync(tmp, { force: true }); throw e; }
}

/** Read, verify and accept anchors. Throws nothing: a refusal is a code. */
export function loadAnchors(paths: AnchorsPaths): LoadAnchorsResult {
  const docFile = join(paths.anchorsDir, ANCHORS_KINDS.edge.file);
  if (!existsSync(docFile) || !existsSync(paths.signersFile)) return { ok: false, code: "anchors_missing" };
  try {
    const stored = existsSync(paths.serialFile) ? parseStoredSerial(readFileSync(paths.serialFile, "utf8")) : null;
    const v = verifyAnchors({
      kind: "edge",
      document: readFileSync(docFile),
      signatures: anchorsSignatureFiles("edge", readdirSync(paths.anchorsDir)).map((f) => readFileSync(join(paths.anchorsDir, f), "utf8")),
      trustedSigners: readFileSync(paths.signersFile, "utf8"),
      stored,
    });
    if (serialNeedsStore(stored, v)) {
      try { writeStateFile(paths.serialFile, formatStoredSerial(v)); } catch { return { ok: false, code: "anchors_state" }; }
    }
    return { ok: true, anchors: v.anchors, serial: v.serial, rootSha256: v.rootSha256 };
  } catch (e) {
    return { ok: false, code: e instanceof AnchorsError ? e.code : "anchors_unreadable" };
  }
}

/** The call key kids the executor opens with: in the anchors, not expired, and its private key held. */
export function usableCallKids(a: EdgeAnchors | null, have: ReadonlyMap<number, unknown>, now: number): number[] {
  return (a?.call_keys ?? []).filter((k) => have.has(k.kid) && Date.parse(k.not_after) > now).map((k) => k.kid).sort((x, y) => x - y);
}

/** The edge-mcp signing keys of the anchors that have not expired. */
export function liveSignKeys(a: EdgeAnchors | null, now: number): CallSignKey[] {
  return (a?.edge_mcp_sign_keys ?? []).filter((k) => Date.parse(k.not_after) > now).map((k) => ({ skid: k.skid, pub: k.pub, not_after: k.not_after }));
}
