// Edge anchors at the inner services: trust-anchors.json with two signatures from the release directory inside
// (~/memory/anchors or /etc/memory/anchors), root of trust anchor-signers.pub, the accepted serial in a state file of
// each service (no rollback). A service needs from the anchors: edge settings bounds (edge_bounds: the exporter sends
// no values outside them), bridge certificate fingerprints (bridge.relay_cert_sha256: bridge authenticity), the intake
// the sign-in names (hosts: issuer, resources) and programs (clients: kind, label) to accept connections, the exporter
// also the second-factor floor (mfa_mode_min): the edge mode is stricter than the database one and this floor. Without
// valid anchors a service does not start (code 78), like the edge and bridge processes.
import { randomBytes } from "node:crypto";
import { closeSync, existsSync, fsyncSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, rmSync, writeSync } from "node:fs";
import { join } from "node:path";
import {
  ANCHORS_KINDS,
  AnchorsError,
  anchorsSignatureFiles,
  formatStoredSerial,
  parseStoredSerial,
  serialNeedsStore,
  verifyAnchors,
  type AnchorsClient,
  type AnchorsHost,
  type EdgeBounds,
} from "@memory/wire/common";

export interface InnerAnchorPaths {
  dir: string;
  signersFile: string;
  /** the accepted serial file of this service */
  serialFile: string;
}

export function anchorPaths(cfg: { dir: string; signersFile: string; stateDir: string }, proc: string): InnerAnchorPaths {
  return { dir: cfg.dir, signersFile: cfg.signersFile, serialFile: join(cfg.stateDir, `${proc}.anchors.serial`) };
}

export interface InnerAnchors {
  serial: number;
  /** fingerprint of the root of trust that accepted the anchors (anchors_root_sha256 in the exporter heartbeat) */
  rootSha256: string;
  bounds: EdgeBounds;
  /** SHA-256 fingerprints of the bridge certificate, lower case */
  relayPins: readonly string[];
  /** edge names: sign-in issuer and MCP resources (accepting connections) */
  hosts: readonly AnchorsHost[];
  /** connecting programs: client_id, kind, label (accepting connections) */
  clients: readonly AnchorsClient[];
  /**
   * Second-factor floor from the checked document (mfa_mode_min): the exporter sends the edge a mode not weaker than
   * it, even if the gateway did not store the floor. A value off the form is required (the closed side).
   */
  mfaModeMin: MfaFloor;
  /** bridge calls each client certificate may make (bridge.client_certs: cn → calls) */
  clientCalls?: Readonly<Record<string, readonly string[]>>;
}

/** The second-factor mode as the anchors floor. */
export type MfaFloor = "off" | "optional" | "required";
const MFA_FLOORS: readonly string[] = ["off", "optional", "required"];
/** Floor from the document: a value off the form is required (the closed side, as in authcheck). */
export const mfaFloorOf = (v: unknown): MfaFloor => (typeof v === "string" && MFA_FLOORS.includes(v) ? (v as MfaFloor) : "required");

export type AnchorsLoad = { ok: true; anchors: InnerAnchors; signers: number } | { ok: false; code: string };

function writeState(file: string, text: string): void {
  const dir = join(file, "..");
  mkdirSync(dir, { recursive: true });
  const tmp = join(dir, `.anchors.${process.pid}.${randomBytes(6).toString("hex")}.tmp`);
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
}

/** Reads, checks (two signatures, serial not below the accepted one), accepts; the new serial is stored before work. */
export function loadInnerAnchors(p: InnerAnchorPaths): AnchorsLoad {
  const docFile = join(p.dir, ANCHORS_KINDS.edge.file);
  if (!existsSync(docFile) || !existsSync(p.signersFile)) return { ok: false, code: "anchors_missing" };
  try {
    const stored = existsSync(p.serialFile) ? parseStoredSerial(readFileSync(p.serialFile, "utf8")) : null;
    const sigs = anchorsSignatureFiles("edge", readdirSync(p.dir)).map((f) => readFileSync(join(p.dir, f), "utf8"));
    const v = verifyAnchors({ kind: "edge", document: readFileSync(docFile), signatures: sigs, trustedSigners: readFileSync(p.signersFile, "utf8"), stored });
    if (serialNeedsStore(stored, v)) {
      try {
        writeState(p.serialFile, formatStoredSerial(v));
      } catch {
        return { ok: false, code: "anchors_state" };
      }
    }
    const a = v.anchors;
    return {
      ok: true,
      signers: v.signers.length,
      anchors: { serial: a.serial, rootSha256: v.rootSha256, bounds: a.edge_bounds as EdgeBounds, relayPins: a.bridge.relay_cert_sha256.map((s) => s.toLowerCase()),
                 hosts: a.hosts ?? [], clients: a.clients ?? [], mfaModeMin: mfaFloorOf(a.mfa_mode_min),
                 clientCalls: Object.fromEntries((a.bridge.client_certs ?? []).map((c) => [c.cn, [...c.calls]])) },
    };
  } catch (e) {
    return { ok: false, code: e instanceof AnchorsError ? e.code : "anchors_unreadable" };
  }
}
