// Signing key of sign-in check requests: the edge-auth Ed25519 private key comes only from the service key directory
// ($CREDENTIALS_DIRECTORY, mounted read-only: the unit's LoadCredential=edge-auth-sign-<skid> and the same
// path in compose). No environment variables, no settings files. Which one signs is decided by pickEdgeAuthSigner
// (@memory/wire/login-edge): the highest skid from the anchors (edge_auth_sign_keys) with not_after in the future that has a file
// whose public key matches the anchors. None — the request is not sealed, sign-in answers "try later"
// (instead of signing with a key memory-authcheck would not accept).
//
// The file is parsed here, not by importEd25519SigningKey of @memory/wire: that function holds a PEM private key header line,
// and the edge build check (tools/edge/check_isolation.mjs, "looks like a private key") would take it for a key in the release.
import { createPrivateKey, type KeyObject } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { EdgeAnchors } from "@memory/wire/common";
import { LoginWireError, pickEdgeAuthSigner, type EdgeAuthSigner } from "@memory/wire/login-edge";

const FILE = /^edge-auth-sign-([1-9][0-9]{0,4})$/;
// PKCS#8 DER of an Ed25519 private key — the RFC 8410 prefix before the 32 seed bytes.
const PKCS8_PREFIX = Buffer.from("302e020100300506032b657004220420", "hex");
const B64U_SEED = /^[A-Za-z0-9_-]{43}$/;

/**
 * Ed25519 private key from file content: 32 raw seed bytes, PEM PKCS#8 text or base64url of the seed (43 characters).
 * Not parsed or not Ed25519 — an exception (the caller treats the file as bad). Seed and DER are wiped.
 */
export function parseSigningKey(raw: Buffer): KeyObject {
  let seed: Buffer | null = null;
  let der: Buffer | null = null;
  try {
    let k: KeyObject;
    const text = raw.length === 32 ? null : raw.toString("utf8").trim();
    if (text !== null && text.startsWith("-----BEGIN ")) {
      k = createPrivateKey({ key: text, format: "pem" });
    } else {
      if (text !== null && !B64U_SEED.test(text)) throw new Error("format");
      seed = text === null ? Buffer.from(raw) : Buffer.from(text, "base64url");
      if (seed.length !== 32 || (text !== null && seed.toString("base64url") !== text)) throw new Error("format");
      der = Buffer.concat([PKCS8_PREFIX, seed]);
      k = createPrivateKey({ key: der, format: "der", type: "pkcs8" });
    }
    if (k.asymmetricKeyType !== "ed25519") throw new Error("type");
    return k;
  } finally {
    seed?.fill(0);
    der?.fill(0);
  }
}

export interface SignerRead {
  signers: EdgeAuthSigner[];
  /** files with a key name that did not parse (only the number goes into the log) */
  bad: number;
}

/** Signing keys from the service key directory. No directory — empty. */
export function readSigners(dir: string | null): SignerRead {
  const out: SignerRead = { signers: [], bad: 0 };
  if (!dir) return out;
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of names.sort()) {
    const m = FILE.exec(name);
    if (!m) continue;
    const skid = Number(m[1]);
    if (skid > 0xffff) {
      out.bad++;
      continue;
    }
    let raw: Buffer | null = null;
    try {
      raw = readFileSync(join(dir, name));
      // 32 bytes — a raw seed; otherwise text: PEM PKCS#8 or base64url of the seed
      out.signers.push({ skid, key: parseSigningKey(raw) });
    } catch {
      out.bad++;
    } finally {
      raw?.fill(0);
    }
  }
  return out;
}

/** Signing key for a new request by the anchors; none usable — null (the sign-in check is closed). */
export function chooseSigner(anchors: Pick<EdgeAnchors, "edge_auth_sign_keys">, signers: readonly EdgeAuthSigner[], now: number): EdgeAuthSigner | null {
  try {
    return pickEdgeAuthSigner(anchors.edge_auth_sign_keys ?? [], signers, now);
  } catch (e) {
    if (e instanceof LoginWireError) return null;
    throw e;
  }
}
