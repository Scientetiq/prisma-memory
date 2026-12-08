// Keys of the calls lane on the edge (contracts/edge/calls.md 3):
//   - the call key: the public X25519 key of the inner executor from the anchors (call_keys), the entry with the highest kid
//     whose not_after is in the future — envelopes and bodies are sealed to it;
//   - the signing key: the Ed25519 private key edge-mcp-sign-<skid> from the service key folder ($CREDENTIALS_DIRECTORY,
//     read once at start) — the highest skid of the anchors' edge_mcp_sign_keys whose not_after is in the future, whose file
//     exists and whose public key equals pub of the anchors.
// Either missing: no write tool is listed or served (calls.md 9.1) and, while writing is on, calls_key_missing {kind} is
// raised once per loss (again only after the keys were usable in between). The sign-in keys (edge-auth-sign-*) are never
// read here: the process that reads passwords and the process that carries writes do not hold each other's keys.
//
// The file is parsed here, not by a helper that holds a PEM private key header line: the edge build check
// (tools/edge/check_isolation.mjs, "looks like a private key") would take such a line for a key in the release.
import { createPrivateKey, createPublicKey, type KeyObject } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { EdgeEvents } from "@memory/edge-core";
import type { AuthcheckKey, EdgeAuthSignKey } from "@memory/wire/common";

const FILE = /^edge-mcp-sign-([1-9][0-9]{0,4})$/;
// PKCS#8 DER of an Ed25519 private key — the RFC 8410 prefix before the 32 seed bytes.
const PKCS8_PREFIX = Buffer.from("302e020100300506032b657004220420", "hex");
const B64U_SEED = /^[A-Za-z0-9_-]{43}$/;
const PEM_START = "-----" + "BEGIN ";

export interface CallSigner { readonly skid: number; readonly key: KeyObject }
export interface CallKeyPick { readonly callKey: AuthcheckKey; readonly signer: CallSigner }
export type CallKeyMissing = "call_key" | "signer";

/** Ed25519 private key from file content: 32 raw seed bytes, PEM PKCS#8 text or base64url of the seed. Otherwise an exception. */
export function parseCallSigningKey(raw: Buffer): KeyObject {
  let seed: Buffer | null = null;
  let der: Buffer | null = null;
  try {
    let k: KeyObject;
    const text = raw.length === 32 ? null : raw.toString("utf8").trim();
    if (text !== null && text.startsWith(PEM_START)) k = createPrivateKey({ key: text, format: "pem" });
    else {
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

/** The signing keys edge-mcp-sign-<skid> of the service key folder; bad files are counted, never logged by content. */
export function readCallSigners(dir: string | null): { signers: CallSigner[]; bad: number } {
  const out = { signers: [] as CallSigner[], bad: 0 };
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
      out.signers.push({ skid, key: parseCallSigningKey(raw) });
    } catch {
      out.bad++;
    } finally {
      raw?.fill(0);
    }
  }
  return out;
}

const publicOf = (k: KeyObject): string => (createPublicKey(k).export({ format: "jwk" }) as { x: string }).x;

/** The call key the edge seals to: the highest kid with not_after in the future; none — null. */
export function pickCallKey(keys: readonly AuthcheckKey[], now: number): AuthcheckKey | null {
  let best: AuthcheckKey | null = null;
  for (const k of keys) {
    if (!(Date.parse(k.not_after) > now)) continue;
    if (!best || k.kid > best.kid) best = k;
  }
  return best;
}

/** The signer: the highest skid of the anchors with not_after in the future, with a file whose public key is pub; none — null. */
export function pickCallSigner(keys: readonly EdgeAuthSignKey[], signers: readonly CallSigner[], now: number): CallSigner | null {
  let best: CallSigner | null = null;
  for (const k of keys) {
    if (!(Date.parse(k.not_after) > now)) continue;
    const s = signers.find((x) => x.skid === k.skid);
    if (!s || (best && best.skid > k.skid)) continue;
    let pub: string;
    try {
      pub = publicOf(s.key);
    } catch {
      continue;
    }
    if (pub === k.pub) best = s;
  }
  return best;
}

/** The key state of the process: which keys are usable now, and the event calls_key_missing once per loss. */
export class CallKeys {
  private reported: CallKeyMissing | null = null;
  constructor(private readonly anchors: { call_keys?: AuthcheckKey[]; edge_mcp_sign_keys?: EdgeAuthSignKey[] },
              private readonly signers: readonly CallSigner[], private readonly events: Pick<EdgeEvents, "emit">) {}

  /** Usable keys now; writingOn — writing is switched on (only then a loss is an event). */
  pick(now: number, writingOn: boolean): ({ ok: true } & CallKeyPick) | { ok: false; kind: CallKeyMissing } {
    const callKey = pickCallKey(this.anchors.call_keys ?? [], now);
    const signer = callKey ? pickCallSigner(this.anchors.edge_mcp_sign_keys ?? [], this.signers, now) : null;
    if (callKey && signer) {
      this.reported = null;
      return { ok: true, callKey, signer };
    }
    const kind: CallKeyMissing = callKey ? "signer" : "call_key";
    if (writingOn && this.reported !== kind) {
      this.reported = kind;
      this.events.emit("error", "calls_key_missing", { kind });
    }
    return { ok: false, kind };
  }
}
