// Anchors inside: memory-authcheck takes from the signed edge document (memory-anchors/2) its kid
// (authcheck_keys), login addresses (hosts), programs (clients), edge-auth signing keys (edge_auth_sign_keys),
// mfa_mode_min and bridge fingerprints (bridge.relay_cert_sha256). verifyAnchors() of @memory/wire/common checks
// 2 signatures by different trust-root signers, no serial rollback. No accepted anchors — no start; SIGHUP rereads:
// failed — old ones stay and an alert is logged.
// Layout (system mode):
//   /etc/memory/anchor-signers.pub                 trust root (put by root at host setup);
//   /etc/memory/anchors/trust-anchors.json(.sig.N) document, signatures (MEMORY_ANCHORS_DIR moves only the folder);
//   /var/lib/memory-authcheck/anchors.serial       last accepted serial and the document sha256.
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

export interface AnchorsPaths { anchorsDir: string; signersFile: string; serialFile: string }

export const INNER_ETC = "/etc/memory";
export const AUTHCHECK_STATE = "/var/lib/memory-authcheck";

/** Default paths; anchorsDir — the document folder of a test setup (MEMORY_ANCHORS_DIR via readServiceEnv). */
export function authcheckAnchorsPaths(anchorsDir: string | null): AnchorsPaths {
  return { anchorsDir: anchorsDir ?? join(INNER_ETC, "anchors"), signersFile: join(INNER_ETC, "anchor-signers.pub"), serialFile: join(AUTHCHECK_STATE, "anchors.serial") };
}

/** rootSha256 — fingerprint of the trust root the anchors were accepted by (heartbeat, anchors_root_sha256). */
export type LoadAnchorsResult = { ok: true; anchors: EdgeAnchors; serial: number; rejected: number; rootSha256: string } | { ok: false; code: string };

function writeStateFile(file: string, text: string): void {
  const dir = dirname(file);
  mkdirSync(dir, { recursive: true });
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
}

/** Read, verify and accept anchors. Throws nothing: refusal is a code (anchors_missing, AnchorsError code, anchors_state). */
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
      try {
        writeStateFile(paths.serialFile, formatStoredSerial(v));
      } catch {
        return { ok: false, code: "anchors_state" };
      }
    }
    return { ok: true, anchors: v.anchors, serial: v.serial, rejected: v.rejected.length, rootSha256: v.rootSha256 };
  } catch (e) {
    return { ok: false, code: e instanceof AnchorsError ? e.code : "anchors_unreadable" };
  }
}

/** Host without port: edge.example.test:443 → edge.example.test. */
export const hostOnly = (h: string): string => h.trim().toLowerCase().replace(/:\d{1,5}$/, "");

/** Anchors login address (role auth) by request host; none — null. */
export function authHost(a: EdgeAnchors, host: string): EdgeAnchors["hosts"][number] | null {
  const h = hostOnly(host);
  return a.hosts.find((x) => x.roles.includes("auth") && x.host.toLowerCase() === h) ?? null;
}

/** Login address issuer: anchors or https://<host>. */
export const issuerOf = (h: EdgeAnchors["hosts"][number]): string => h.issuer ?? `https://${h.host}`;

/** Resources (/mcp addresses) this issuer grants permissions for. */
export function resourcesOf(a: EdgeAnchors, issuer: string): string[] {
  return a.hosts.filter((x) => x.roles.includes("mcp") && x.resource && (x.issuer === undefined || x.issuer === issuer)).map((x) => x.resource!);
}

/** A program from the anchors is on and not turned off by edge.disabled_clients. */
export function clientAllowed(a: EdgeAnchors, clientId: string, disabled: readonly string[]): boolean {
  const c = a.clients.find((x) => x.client_id === clientId);
  return !!c && c.enabled && !disabled.includes(clientId);
}

/** Request key kids the service accepts requests on: in anchors, unexpired, private key held by the service. */
export function usableKids(a: EdgeAnchors | null, have: ReadonlyMap<number, unknown>, now: number): number[] {
  if (!a) return [];
  return a.authcheck_keys.filter((k) => have.has(k.kid) && Date.parse(k.not_after) > now).map((k) => k.kid).sort((x, y) => x - y);
}

/** Is there a valid edge-auth signing key (without it no request passes step 2a). */
export const hasSignKeys = (a: EdgeAnchors | null, now: number): boolean => (a?.edge_auth_sign_keys ?? []).some((k) => Date.parse(k.not_after) > now);
