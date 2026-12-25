#!/usr/bin/env node
// edge-keys.mjs — the key ceremony of the external server, run on the internal server by
// `deploy/compose/setup edge-link init` (inside a one-shot container: no network, read-only root, only the key folder
// writable). It generates every key, certificate and password the link needs, signs the trust anchors with two of the
// three signers and verifies the result with the same code the services use.
//
//   node --import tsx tools/release/edge-keys.mjs init --dir DIR --edge-name NAME --link-mode network|address
//        --link-host IPv4 [--link-port N] [--relay-pg-host IPv4 --relay-pg-port N] --relay-api-ip IPv4
//        --front builtin | --front own --proxy-cidr CIDR [--proxy-cidr CIDR]…  [--clients FILE]
//        [--mfa-min required|optional|off] [--password-source directory|agents]
//        [--originals-endpoint URL --originals-bucket NAME]
//        --password-source: where the external server's sign-in checks the password — directory (the company directory,
//        the default; the anchors then carry no password_source) or agents (the password for agents
//        each person gets in the workplace: the anchors say password_source "agents" and their factor floor is
//        required, the only value allowed then). A link keeps the source it was made with: init again with the other one
//        is refused, and every re-sign carries it.
//   node --import tsx tools/release/edge-keys.mjs anchors --dir DIR [--clients FILE] [--mfa-min required|optional] [--without-calls]
//        sign the anchors again with the same keys: serial + 1, new terms; with --clients the agent clients change
//        (link.json records them); the replaced document and signatures are kept under etc/anchors-history/.
//        --mfa-min raises the second-factor floor (mfa_mode_min, and mfa_min in link.json); the same floor signs as
//        without it; a lower one is refused (exit 3) and nothing is signed. Without it the floor is kept.
//        A link made before calls from outside gets the keys of that lane here (below); --without-calls signs anchors
//        without the lane (no call_keys, edge_mcp_sign_keys, memory-callexec): the form a build before the lane accepts,
//        for a rollback to it
//   node --import tsx tools/release/edge-keys.mjs show --dir DIR
//   node --import tsx tools/release/edge-keys.mjs sign --dir DIR --namespace prisma-edge-kit|prisma-memory-skill --file FILE
//   node --import tsx tools/release/edge-keys.mjs verify --dir DIR --namespace prisma-edge-kit|prisma-memory-skill --file FILE
//   node --import tsx tools/release/edge-keys.mjs scram --file PASSWORD_FILE --role ROLE     (one verifier line, stdout)
//
//   node --import tsx tools/release/edge-keys.mjs rotate --dir DIR --key authcheck-x25519|edge-auth-sign|k_rt|mfa-key|mfa-recovery-key|callexec-x25519|edge-mcp-sign
//        add the next generation NAME-(N+1) of a key beside the old ones; the four anchored keys (authcheck-x25519,
//        edge-auth-sign, callexec-x25519, edge-mcp-sign) are signed into the anchors at once (serial + 1). A newest
//        generation of such a key that the anchors do not carry yet is signed in, and no other is made
//   node --import tsx tools/release/edge-keys.mjs retire --dir DIR --file NAME-N [--check]
//        move an old generation out of its service folder into DIR/retired/ (kept, never deleted); never the newest;
//        an anchored key leaves the anchors at once (serial + 1). A file that is in DIR/retired/ already is not moved
//        again: the anchors are signed without it when they still carry it. --check makes the checks and writes nothing
//
// Calls from outside (contracts/edge/calls.md 3): the call key callexec-x25519-N (svc/callexec, anchors call_keys), the
// edge-mcp signing key edge-mcp-sign-N (edge/calls, carried by the kit into secrets/edge-mcp/, anchors
// edge_mcp_sign_keys), the bridge client memory-callexec (inbox, health; inbox is not memory-intake's), the
// executor's gateway token calls-token (svc/callexec) and its verifier calls-token-verifier (svc/gateway), the database
// role memory_callexec, and the relay's edge-pg role edge_calls (password, client certificate, its verifier in
// edge/calls/calls.verifiers). The edge-side files live in edge/calls, not in the process folders: a kit made by a build
// before the lane copies the process folders whole, and its external server refuses a file it does not know.
// A link made before the lane (anchors without call_keys) gets these files from the next "anchors" run, which signs
// them in; init on such a link refuses and names that command.
//
// Rules: a file that exists is never written again; a value is never printed (output names files and prints only
// public keys and fingerprints); a file that exists in the wrong form, a certificate that does not belong to its key or
// CA, or anchors that no longer match the keys are refusals (exit 3), never repairs. The same call twice changes
// nothing. Keys with generations (NAME-N) are discovered in their folders and every generation is used and signed.
// Once the anchors exist, a missing key, secret, certificate or signer is a refusal that names it: files are made
// by the first run (before the anchors), by the "anchors" run that brings in the lane, and by rotate, on request.
//
// A new file gets its name by a rename once it is written whole.
//
// Exit codes: 0 done; 1 failed; 2 wrong call; 3 refused. anchors, rotate and retire refuse only before their first
// write, a folder included; whatever stops their work after it is 1, and the last line then says what exists and what
// is left: "edge-keys: state: FACT. Left: LEFT." A 1 after the work (the report was not printed) has no such line. A
// refusal of init can come after files were made: they are complete and are reused, unchanged, by the next run.
import { createHash, createHmac, createPrivateKey, createPublicKey, generateKeyPairSync, pbkdf2Sync, randomBytes, sign, X509Certificate } from "node:crypto";
import { closeSync, fsyncSync, lstatSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, rmSync, writeSync } from "node:fs";
import { isIP } from "node:net";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { realpathSync } from "node:fs";
import { certSha256, issueLeaf, makeCa } from "../edge/stand-pki.mjs";
import { parsePublicKeyLine, verifySshSig } from "../../packages/wire/src/common/sshsig.ts";
import { anchorsDocumentProblems, verifyAnchors } from "../../packages/wire/src/common/anchors.ts";

export class Refused extends Error {}
export class Usage extends Error {}
/** anchors, rotate or retire ended after its first write, or by an error that is no refusal: state is the last line. */
export class Stopped extends Error {
  constructor(cause, state) { super(cause?.message ?? String(cause), { cause }); this.state = state; }
}
const refuse = (msg) => { throw new Refused(msg); };

export const ORG = "Prisma Memory";
export const ANCHORS_NS = "memory-anchors";
export const KIT_NS = "prisma-edge-kit";
export const SKILL_NS = "prisma-memory-skill";
export const RELAY_NAME = "memory-relay";
export const RELAY_PORT = 8445;
/** The three edge-pg roles of the relay (packages/bridge: lanes publish/revoke, logs, sign-in checks and back channel). */
export const RELAY_ROLES = ["edge_writer", "edge_logship", "edge_backchannel"];
/** Inner services: service folder → database role. */
export const INNER_ROLES = { authcheck: "memory_authcheck", exporter: "memory_exporter", intake: "memory_intake", reconciler: "memory_reconciler", probe: "memory_probe", callexec: "memory_callexec" };
/** Clients of the relay API: service folder → certificate CN (= the anchors' bridge.client_certs[].cn). */
export const BRIDGE_CLIENTS = { exporter: "memory-exporter", intake: "memory-intake", reconciler: "memory-reconciler", authcheck: "memory-authcheck", callexec: "memory-callexec" };
export const CLIENT_CALLS = {
  "memory-exporter": ["revoke", "trees", "remove", "links", "refs", "projection", "originals", "meta", "watermark", "health", "login_links"],
  "memory-intake": ["revoke", "logs", "backchannel", "health"],
  "memory-reconciler": ["revoke", "inventory", "canary_scan", "health"],
  "memory-authcheck": ["revoke", "login_checks", "health"],
  "memory-callexec": ["inbox", "health"],
};
/** The parts of the calls lane (calls from outside): the edge-pg role of the relay, the client CN, the folders. */
export const CALLS_RELAY_ROLE = "edge_calls";
export const CALLS_CN = "memory-callexec";
/** The edge-side files of the lane: the kit copies edge-mcp-sign-N into secrets/edge-mcp/ and calls.verifiers into secrets/edge-pg/. */
export const EDGE_CALLS_DIR = "edge/calls";
export const CALLS_TOKEN = "calls-token";
export const CALLS_VERIFIER = "calls-token-verifier";
const TOKEN_RE = /^mem_cex_[A-Za-z0-9_-]{43}\n?$/;
const MFA = new Set(["required", "optional", "off"]);
/** Where the external server's sign-in checks the password (anchors password_source; absent = directory). */
const PASSWORD_SOURCES = new Set(["directory", "agents"]);
/** The address the built-in front of deploy/compose-edge has on its network serve: the only proxy the edge trusts then. */
export const BUILTIN_FRONT_CIDR = "172.31.250.2/32";
/** Agent clients signed into the anchors of a new ceremony unless the operator gives a file (--clients): Claude Code and
 * Codex (loopback redirects only), and Claude (the app and claude.ai) and ChatGPT, which look for sign-in only at the
 * host root (discovery root): the product makes company addresses for those two only while the second factor is
 * required for every sign-in from outside (contracts/edge/links.md, "Default links"). A re-sign keeps the clients the
 * link has. */
export const DEFAULT_CLIENTS = [
  { client_id: "memory-claude-code", kind: "claude_code", title: "Claude Code", enabled: true, redirects: [{ scheme: "http", host: "localhost", port: "any", path: "/callback" }, { scheme: "http", host: "127.0.0.1", port: "any", path: "/callback" }, { scheme: "http", host: "[::1]", port: "any", path: "/callback" }] },
  { client_id: "memory-codex", kind: "codex", title: "Codex", enabled: true, redirects: [{ scheme: "http", host: "127.0.0.1", port: "any", path_regex: "^/callback(/[A-Za-z0-9_-]{8,32})?$" }] },
  { client_id: "memory-claude-desktop", kind: "claude_desktop", title: "Claude", enabled: true, discovery: "root", redirects: [{ scheme: "https", host: "claude.ai", port: 443, path: "/api/mcp/auth_callback" }] },
  { client_id: "memory-chatgpt", kind: "chatgpt", title: "ChatGPT", enabled: true, discovery: "root", redirects: [{ scheme: "https", host: "chatgpt.com", port: 443, path: "/connector_platform_oauth_redirect" }] },
];
const MAX_CLIENTS_BYTES = 64 * 1024;
/** Where the relay reads its canary list (a folder mount, so a new list replaces the file by rename). */
export const CANARIES_FILE = "/etc/memory-bridge/canaries/canaries.json";
const CA_DAYS = 1095;
const LEAF_DAYS = 825;
const KEY_TERM_DAYS = 365;

// ---------------------------------------------------------------- files
/** Whether this run has begun to change the folder: every change goes through change(), which notes it first, and
 * refuses while a pass runs that only checks. */
let changed = false, checking = false;
const change = (f, ...args) => {
  if (checking) refuse(`a checking pass writes nothing (${f.name}): nothing was changed`);
  changed = true;
  return f(...args);
};
const checkingPass = (work, was = checking) => { checking = true; try { return work(); } finally { checking = was; } };
/** Path must not be a symbolic link; returns its kind or null when absent. */
function kind(path) {
  let st;
  try { st = lstatSync(path); } catch (e) { if (e.code === "ENOENT") return null; throw e; }
  if (st.isSymbolicLink()) refuse(`${path} is a symbolic link: the key folder holds only files this tool made`);
  if (st.isDirectory()) return "dir";
  if (st.isFile()) return "file";
  refuse(`${path} is neither a file nor a directory`);
}
/** With dry nothing is made: a folder that is missing is left to the run itself. */
function ensureDir(path, dry = false) {
  const k = kind(path);
  if (k === "file") refuse(`${path} exists and is not a directory`);
  if (k === null && !dry) change(mkdirSync, path, { mode: 0o700 });
}
/** The name a file has until it is whole: no service, kit or key list reads a name that begins with a dot. */
const unfinishedName = (path) => join(dirname(path), `.${basename(path)}.new`);
/** Writes a file under a temporary name (exclusive create), fsynced, with the mode; a leftover of that name goes. */
function writeTemp(temp, data, mode) {
  if (kind(temp) === "file") change(rmSync, temp);
  const fd = change(openSync, temp, "wx", mode);
  try {
    const buf = Buffer.isBuffer(data) ? data : Buffer.from(data, "utf8");
    let off = 0;
    while (off < buf.length) off += writeSync(fd, buf, off);
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
}
/** Writes NEW files, each [path, data, mode]: all of them whole under temporary names first, then each gets its own in
 * the order given; an existing file is never touched. */
function writeAll(...files) {
  for (const [path] of files) if (kind(path) !== null) throw new Error(`${path} exists: it is never replaced`);
  for (const [path, data, mode] of files) writeTemp(unfinishedName(path), data, mode);
  for (const [path] of files) change(renameSync, unfinishedName(path), path);
}
const writeNew = (path, data, mode = 0o400) => writeAll([path, data, mode]);
/** A pair whose private half is in place while the public one still has its temporary name: a run stopped between the
 * two renames. Before the anchors exist it is finished when the half belongs to the private one (belongs throws or
 * answers false otherwise); returns whether it was. */
function finishPair(key, pub, created, belongs) {
  if (kind(key) !== "file" || kind(pub) !== null) return false;
  const temp = unfinishedName(pub);
  if (created.sealed || kind(temp) !== "file") return false;
  try { if (!belongs(readFileSync(temp, "utf8"))) return false; } catch { return false; }
  change(renameSync, temp, pub);
  created.push(pub);
  return true;
}
/** Before the anchors exist every missing file is made; once they exist a missing file is a refusal by name. */
function mayCreate(path, created) {
  if (created.sealed) refuse(`${path} is missing: the anchors exist, so it is never made again; restore it from backup (rotation: docs/external-server.md, "Rotation")`);
}
const readText = (path) => { if (kind(path) !== "file") refuse(`${path} is missing`); return readFileSync(path, "utf8"); };

/** A random secret: 32 bytes base64url plus a line feed. */
const RANDOM_RE = /^[A-Za-z0-9_-]{43}\n?$/;
function ensureRandom(path, created) {
  const k = kind(path);
  if (k === "file") {
    if (!RANDOM_RE.test(readFileSync(path, "utf8"))) refuse(`${path} exists but is not a 32-byte base64url value; restore it from backup, it is never replaced`);
    return;
  }
  if (k === "dir") refuse(`${path} is a directory`);
  mayCreate(path, created);
  writeNew(path, randomBytes(32).toString("base64url") + "\n");
  created.push(path);
}

/** The executor's gateway token (contracts/edge/calls.md 8.3): mem_cex_ and 32 random bytes base64url, plus a line feed. */
function ensureToken(path, created) {
  const k = kind(path);
  if (k === "file") {
    if (!TOKEN_RE.test(readFileSync(path, "utf8"))) refuse(`${path} exists but is not a token mem_cex_<43 characters>; restore it from backup, it is never replaced`);
    return readFileSync(path, "utf8").trim();
  }
  if (k === "dir") refuse(`${path} is a directory`);
  mayCreate(path, created);
  writeNew(path, `mem_cex_${randomBytes(32).toString("base64url")}\n`);
  created.push(path);
  return readFileSync(path, "utf8").trim();
}
/** What the gateway holds of the token: 64 hexadecimal characters, the SHA-256 of the token; written once, then it must match. */
function ensureTokenVerifier(path, token, created) {
  const want = createHash("sha256").update(token).digest("hex") + "\n";
  const k = kind(path);
  if (k === null) {
    mayCreate(path, created);
    writeNew(path, want);
    created.push(path);
    return;
  }
  if (readText(path) !== want) refuse(`${path} is not the verifier of the executor token next to it: restore both from backup (never replaced)`);
}

// ---------------------------------------------------------------- SSH ed25519 keys (OpenSSH format, so ssh-keygen reads them)
const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; };
const sshStr = (b) => Buffer.concat([u32(b.length), Buffer.from(b)]);
const ED_SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");
const ED_PKCS8_PREFIX = Buffer.from("302e020100300506032b657004220420", "hex");

function edRawPub(pubKeyObj) {
  const der = pubKeyObj.export({ format: "der", type: "spki" });
  return der.subarray(der.length - 32);
}
const sshPubBlob = (raw) => Buffer.concat([sshStr("ssh-ed25519"), sshStr(raw)]);
export const sshFingerprint = (blob) => "SHA256:" + createHash("sha256").update(blob).digest("base64").replace(/=+$/, "");

/** OpenSSH private key file (unencrypted) of an ed25519 seed. */
export function opensshPrivate(seed, pubRaw, comment) {
  const check = randomBytes(4);
  let priv = Buffer.concat([check, check, sshStr("ssh-ed25519"), sshStr(pubRaw), sshStr(Buffer.concat([seed, pubRaw])), sshStr(comment)]);
  for (let i = 1; priv.length % 8 !== 0; i++) priv = Buffer.concat([priv, Buffer.from([i])]);
  const body = Buffer.concat([Buffer.from("openssh-key-v1\0", "latin1"), sshStr("none"), sshStr("none"), sshStr(Buffer.alloc(0)), u32(1), sshStr(sshPubBlob(pubRaw)), sshStr(priv)]);
  const b64 = body.toString("base64").match(/.{1,70}/g).join("\n");
  return `-----BEGIN OPENSSH PRIVATE KEY-----\n${b64}\n-----END OPENSSH PRIVATE KEY-----\n`;
}

/** Reads an unencrypted OpenSSH ed25519 private key file → { seed, pubRaw }. Anything else is a refusal. */
export function readOpensshPrivate(text, what) {
  const m = /^-----BEGIN OPENSSH PRIVATE KEY-----\n([A-Za-z0-9+/=\n]+)\n-----END OPENSSH PRIVATE KEY-----\n?$/.exec(text);
  if (!m) refuse(`${what} is not an OpenSSH private key`);
  const b = Buffer.from(m[1].replace(/\n/g, ""), "base64");
  let o = 0;
  const take = (n) => { if (o + n > b.length) refuse(`${what} is truncated`); const s = b.subarray(o, o + n); o += n; return s; };
  const str = () => take(take(4).readUInt32BE(0));
  if (take(15).toString("latin1") !== "openssh-key-v1\0") refuse(`${what} is not an OpenSSH private key`);
  if (str().toString() !== "none" || str().toString() !== "none") refuse(`${what} is encrypted: this tool signs only with keys it made itself`);
  str();
  if (take(4).readUInt32BE(0) !== 1) refuse(`${what} holds more than one key`);
  const pubBlob = str();
  const priv = str();
  let p = 0;
  const ptake = (n) => { if (p + n > priv.length) refuse(`${what} is truncated`); const s = priv.subarray(p, p + n); p += n; return s; };
  const pstr = () => ptake(ptake(4).readUInt32BE(0));
  const c1 = ptake(4), c2 = ptake(4);
  if (!c1.equals(c2)) refuse(`${what} is damaged`);
  if (pstr().toString() !== "ssh-ed25519") refuse(`${what} is not an ed25519 key`);
  const pubRaw = pstr();
  const sk = pstr();
  if (pubRaw.length !== 32 || sk.length !== 64 || !sk.subarray(32).equals(pubRaw) || !pubBlob.equals(sshPubBlob(pubRaw))) refuse(`${what} is damaged`);
  const seed = Buffer.from(sk.subarray(0, 32));
  // the seed must produce the stored public key
  const derived = edRawPub(createPublicKey(createPrivateKey({ key: Buffer.concat([ED_PKCS8_PREFIX, seed]), format: "der", type: "pkcs8" })));
  if (!derived.equals(pubRaw)) refuse(`${what}: the private part does not match the public key`);
  return { seed, pubRaw };
}

/** Ensures an SSH ed25519 key pair NAME and NAME.pub; returns { pubLine, blob, fingerprint, hasPrivate }. With
 * publicOnly (the anchor signers), once the anchors exist the private file may be kept elsewhere (offline): the public
 * key alone is then used, and signing names the missing private file. */
function ensureSshKey(path, comment, created, { publicOnly = false } = {}) {
  const k = kind(path);
  let kp = kind(`${path}.pub`);
  if (publicOnly && created.sealed && k === null && kp === "file") {
    const parsed = parsePublicKeyLine(readText(`${path}.pub`).trim());
    return { pubLine: `ssh-ed25519 ${parsed.blob.toString("base64")}`, blob: parsed.blob, raw: parsed.raw, fingerprint: sshFingerprint(parsed.blob), hasPrivate: false };
  }
  if (k === null && kp === null) {
    mayCreate(path, created);
    const { publicKey, privateKey } = generateKeyPairSync("ed25519");
    const pkcs8 = privateKey.export({ format: "der", type: "pkcs8" });
    const seed = Buffer.from(pkcs8.subarray(pkcs8.length - 32));
    const pubRaw = edRawPub(publicKey);
    const line = `ssh-ed25519 ${sshPubBlob(pubRaw).toString("base64")} ${comment}\n`;
    writeAll([path, opensshPrivate(seed, pubRaw, comment), 0o400], [`${path}.pub`, line, 0o444]);
    seed.fill(0); pkcs8.fill(0);
    created.push(path, `${path}.pub`);
    kp = "file";
  } else if (finishPair(path, `${path}.pub`, created, (line) => {
    const own = readOpensshPrivate(readText(path), path);
    own.seed.fill(0);
    return parsePublicKeyLine(line.trim()).raw.equals(own.pubRaw);
  })) {
    kp = "file";
  } else if (k === null || kp === null) {
    refuse(`${k === null ? path : path + ".pub"} is missing but its pair exists: restore it from backup (a key is never made again over half a pair)`);
  }
  const { seed, pubRaw } = readOpensshPrivate(readText(path), path);
  seed.fill(0);
  const line = readText(`${path}.pub`).trim();
  const parsed = parsePublicKeyLine(line);
  if (!parsed.raw.equals(pubRaw)) refuse(`${path}.pub does not belong to ${path}`);
  return { pubLine: `ssh-ed25519 ${parsed.blob.toString("base64")}`, blob: parsed.blob, raw: parsed.raw, fingerprint: sshFingerprint(parsed.blob), hasPrivate: true };
}

/** SSHSIG (PROTOCOL.sshsig) with sha512, armored as ssh-keygen -Y sign writes it. */
export function sshsigSign(keyPath, namespace, message) {
  const { seed, pubRaw } = readOpensshPrivate(readText(keyPath), keyPath);
  const key = createPrivateKey({ key: Buffer.concat([ED_PKCS8_PREFIX, seed]), format: "der", type: "pkcs8" });
  seed.fill(0);
  const h = createHash("sha512").update(message).digest();
  const signed = Buffer.concat([Buffer.from("SSHSIG"), sshStr(namespace), sshStr(Buffer.alloc(0)), sshStr("sha512"), sshStr(h)]);
  const sig = sign(null, signed, key);
  const blob = Buffer.concat([Buffer.from("SSHSIG"), u32(1), sshStr(sshPubBlob(pubRaw)), sshStr(namespace), sshStr(Buffer.alloc(0)), sshStr("sha512"), sshStr(Buffer.concat([sshStr("ssh-ed25519"), sshStr(sig)]))]);
  return `-----BEGIN SSH SIGNATURE-----\n${blob.toString("base64").match(/.{1,70}/g).join("\n")}\n-----END SSH SIGNATURE-----\n`;
}

// ---------------------------------------------------------------- X25519 and Ed25519 service keys
function ensureX25519(path, created) {
  const k = kind(path);
  if (k === null) {
    mayCreate(path, created);
    const { privateKey } = generateKeyPairSync("x25519");
    writeNew(path, privateKey.export({ format: "pem", type: "pkcs8" }));
    created.push(path);
  }
  let key;
  try { key = createPrivateKey(readText(path)); } catch { refuse(`${path} is not a private key`); }
  if (key.asymmetricKeyType !== "x25519") refuse(`${path} is not an X25519 key`);
  const der = createPublicKey(key).export({ format: "der", type: "spki" });
  return der.subarray(der.length - 32).toString("base64url");
}
/** edge-auth request signing key: the 32-byte seed as base64url (packages/edge-auth reads it so). Returns the public key. */
function ensureEd25519Seed(path, created) {
  const k = kind(path);
  if (k === null) {
    mayCreate(path, created);
    const { privateKey } = generateKeyPairSync("ed25519");
    const der = privateKey.export({ format: "der", type: "pkcs8" });
    writeNew(path, der.subarray(der.length - 32).toString("base64url") + "\n");
    der.fill(0);
    created.push(path);
  }
  const text = readText(path);
  if (!RANDOM_RE.test(text)) refuse(`${path} is not a 32-byte base64url seed`);
  const seed = Buffer.from(text.trim(), "base64url");
  const der = Buffer.concat([ED_PKCS8_PREFIX, seed]);
  const pub = edRawPub(createPublicKey(createPrivateKey({ key: der, format: "der", type: "pkcs8" })));
  seed.fill(0); der.fill(0);
  return pub.toString("base64url");
}

// ---------------------------------------------------------------- keys with generations (NAME-N)
/** The keys that rotate: NAME-N files side by side in one folder; the services use every generation (the newest to
 * make, the older ones to read what they made). The four anchored ones go into the anchors (two generations each). */
export const KEY_FAMILIES = {
  "authcheck-x25519": { folder: "svc/authcheck", anchored: true, ensure: (p, c) => ensureX25519(p, c) },
  "mfa-key": { folder: "svc/authcheck", anchored: false, ensure: (p, c) => ensureRandom(p, c) },
  "mfa-recovery-key": { folder: "svc/authcheck", anchored: false, ensure: (p, c) => ensureRandom(p, c) },
  "edge-auth-sign": { folder: "edge/edge-auth", anchored: true, ensure: (p, c) => ensureEd25519Seed(p, c) },
  "k_rt": { folder: "edge/edge-auth", anchored: false, ensure: (p, c) => ensureRandom(p, c) },
  "callexec-x25519": { folder: "svc/callexec", anchored: true, calls: true, ensure: (p, c) => ensureX25519(p, c) },
  "edge-mcp-sign": { folder: EDGE_CALLS_DIR, anchored: true, calls: true, ensure: (p, c) => ensureEd25519Seed(p, c) },
};
const MAX_KID = 65535;
const MAX_ANCHORED = 2;
const genRe = (name) => new RegExp(`^${name}-([1-9][0-9]{0,4})$`); // names hold only [a-z0-9_-]
/** The generation numbers of NAME in its folder, ascending; a file that looks like one but is not named so is refused. */
function generations(d, name) {
  const { folder } = KEY_FAMILIES[name];
  const dir = join(d, folder);
  const re = genRe(name), out = [];
  if (kind(dir) === null) return out;
  for (const f of readdirSync(dir)) {
    if (!f.startsWith(`${name}-`)) continue;
    const m = re.exec(f);
    if (!m || Number(m[1]) > MAX_KID) refuse(`${join(dir, f)}: a generation is named ${name}-N, N from 1 to ${MAX_KID} without leading zeros`);
    if (kind(join(dir, f)) !== "file") refuse(`${join(dir, f)} is not a file`);
    out.push(Number(m[1]));
  }
  return out.sort((a, b) => a - b);
}
/** Every generation of NAME, each checked (a missing first generation is made only before the anchors exist). Returns
 * [{ n, pub }] (pub for the anchored keys). */
function keyGenerations(d, name, created) {
  const fam = KEY_FAMILIES[name];
  let gens = generations(d, name).filter((n) => `${name}-${n}` !== created.leaving);
  if (!gens.length) gens = [1];
  if (fam.anchored && gens.length > MAX_ANCHORED) {
    refuse(`${join(d, fam.folder)} holds ${gens.length} generations of ${name}; the anchors take ${MAX_ANCHORED}: retire the oldest (setup edge-link retire ${name}-${gens[0]})`);
  }
  return gens.map((n) => ({ n, pub: fam.ensure(join(d, fam.folder, `${name}-${n}`), created) }));
}

// ---------------------------------------------------------------- PKI
function ensureCa(dir, name, opts, created) {
  const key = join(dir, `${name}.key`), crt = join(dir, `${name}.crt`);
  const k = kind(key), c = kind(crt);
  if (k === null && c === null) {
    mayCreate(key, created);
    const ca = makeCa({ ...opts, org: ORG, days: CA_DAYS });
    writeAll([key, ca.keyPem, 0o400], [crt, ca.certPem, 0o444]);
    created.push(key, crt);
  } else if ((k === null || c === null) && !finishPair(key, crt, created, (pem) => matchKey(pem, readText(key), crt))) {
    refuse(`${k === null ? key : crt} is missing but its pair exists: restore it from backup`);
  }
  const ca = { keyPem: readText(key), certPem: readText(crt) };
  matchKey(ca.certPem, ca.keyPem, crt);
  return ca;
}
function matchKey(certPem, keyPem, what) {
  let cert, priv;
  try { cert = new X509Certificate(certPem); priv = createPrivateKey(keyPem); } catch { refuse(`${what} or its key cannot be read`); }
  const a = cert.publicKey.export({ format: "der", type: "spki" });
  const b = createPublicKey(priv).export({ format: "der", type: "spki" });
  if (!a.equals(b)) refuse(`${what} does not belong to its key`);
  return cert;
}
const issuedBy = (cert, ca) => cert.verify(new X509Certificate(ca.certPem).publicKey);
/** A leaf pair crt/key issued by ca; an existing pair must belong together and to this CA. Returns the sha256 of the DER. */
function ensureLeaf(crt, key, ca, opts, created) {
  const k = kind(key), c = kind(crt);
  if (k === null && c === null) {
    mayCreate(key, created);
    const l = issueLeaf({ ca, days: LEAF_DAYS, ...opts });
    writeAll([key, l.keyPem, 0o400], [crt, l.certPem, 0o444]);
    created.push(key, crt);
  } else if ((k === null || c === null)
    && !finishPair(key, crt, created, (pem) => issuedBy(matchKey(pem, readText(key), crt), ca))) {
    refuse(`${k === null ? key : crt} is missing but its pair exists: restore it from backup`);
  }
  const certPem = readText(crt);
  const cert = matchKey(certPem, readText(key), crt);
  if (!issuedBy(cert, ca)) refuse(`${crt} was not issued by this installation's CA`);
  return certSha256(certPem);
}
/** A public copy of a file (a CA certificate): written once, later it must be byte-equal. */
function ensureCopy(path, text, created) {
  const k = kind(path);
  if (k === null && created.dry) return;
  if (k === null) { writeNew(path, text, 0o444); created.push(path); return; }
  if (readText(path) !== text) refuse(`${path} differs from the file it copies: restore it, it is never replaced`);
}
/** A non-secret configuration document: written once, later it must be equal. */
function ensureJson(path, doc, created, mode = 0o444) {
  const text = JSON.stringify(doc, null, 2) + "\n";
  const k = kind(path);
  if (k === null && created.dry) return;
  if (k === null) { writeNew(path, text, mode); created.push(path); return; }
  if (readText(path) !== text) refuse(`${path} differs from what these options produce: the link was set up with other values (rotate or restore)`);
}

// ---------------------------------------------------------------- SCRAM-SHA-256 verifier (PostgreSQL format)
export function scramVerifier(password, salt = randomBytes(16), iterations = 4096) {
  const salted = pbkdf2Sync(Buffer.from(password, "utf8"), salt, iterations, 32, "sha256");
  const clientKey = createHmac("sha256", salted).update("Client Key").digest();
  const storedKey = createHash("sha256").update(clientKey).digest();
  const serverKey = createHmac("sha256", salted).update("Server Key").digest();
  salted.fill(0); clientKey.fill(0);
  return `SCRAM-SHA-256$${iterations}:${salt.toString("base64")}$${storedKey.toString("base64")}:${serverKey.toString("base64")}`;
}

// ---------------------------------------------------------------- arguments
const NAME_RE = /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
function cidrOk(c) {
  const m = /^([^/]+)\/(\d{1,3})$/.exec(c);
  if (!m) return false;
  const fam = isIP(m[1]), len = Number(m[2]);
  return (fam === 4 && len >= 8 && len <= 32) || (fam === 6 && len >= 32 && len <= 128);
}
export function parseInitArgs(argv) {
  const o = { proxyCidrs: [], linkPort: 5432, mfaMin: "required", relayApiIp: null, originals: null, linkMode: null, front: null, clientsFile: null, relayPgHost: null, relayPgPort: null, passwordSource: "directory" };
  let endpoint = null, bucket = null;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], v = argv[i + 1];
    const need = () => { if (v === undefined || v.startsWith("--")) throw new Usage(`${a} needs a value`); i++; return v; };
    switch (a) {
      case "--dir": o.dir = need(); break;
      case "--edge-name": o.edgeName = need().toLowerCase(); break;
      case "--link-host": o.linkHost = need(); break;
      case "--link-port": o.linkPort = Number(need()); break;
      case "--link-mode": o.linkMode = need(); break;
      case "--relay-pg-host": o.relayPgHost = need(); break;
      case "--relay-pg-port": o.relayPgPort = Number(need()); break;
      case "--front": o.front = need(); break;
      case "--clients": o.clientsFile = need(); break;
      case "--proxy-cidr": o.proxyCidrs.push(need()); break;
      case "--mfa-min": o.mfaMin = need(); break;
      case "--password-source": o.passwordSource = need(); break;
      case "--relay-api-ip": o.relayApiIp = need(); break;
      case "--originals-endpoint": endpoint = need(); break;
      case "--originals-bucket": bucket = need(); break;
      default: throw new Usage(`unknown argument ${a}`);
    }
  }
  if (!o.dir || !o.dir.startsWith("/")) throw new Usage("--dir needs an absolute folder");
  if (!o.edgeName || !NAME_RE.test(o.edgeName)) throw new Usage("--edge-name needs a DNS name with a dot (the public name of the external server)");
  if (o.linkMode !== "network" && o.linkMode !== "address") throw new Usage("--link-mode: network (one host, a shared internal network) or address (two hosts)");
  if (!o.linkHost || isIP(o.linkHost) !== 4) throw new Usage("--link-host needs the IPv4 address of the external server's database: on the link network, or the address of the external host");
  const portOk = (n) => Number.isInteger(n) && n >= 1 && n <= 65535;
  if (!portOk(o.linkPort)) throw new Usage("--link-port needs a port");
  if (o.linkMode === "network" && o.linkPort !== 5432) throw new Usage("--link-port: on a shared network the external server's database listens on 5432");
  if ((o.relayPgHost === null) !== (o.relayPgPort === null)) throw new Usage("--relay-pg-host and --relay-pg-port go together");
  if (o.relayPgHost !== null && (isIP(o.relayPgHost) !== 4 || !portOk(o.relayPgPort))) throw new Usage("--relay-pg-host needs an IPv4 address and --relay-pg-port a port");
  if (o.linkMode === "address" && o.relayPgHost === null) throw new Usage("--link-mode address: --relay-pg-host and --relay-pg-port name the link's way out (link-egress), which the relay connects to");
  if (o.relayPgHost === null) { o.relayPgHost = o.linkHost; o.relayPgPort = o.linkPort; }
  // the proxy the edge trusts for client addresses: no silent default when the operator brings their own
  if (o.front === "builtin") {
    if (o.proxyCidrs.length) throw new Usage("--front builtin trusts only the built-in front (" + BUILTIN_FRONT_CIDR + "): drop --proxy-cidr, or use --front own");
    o.proxyCidrs.push(BUILTIN_FRONT_CIDR);
  } else if (o.front === "own") {
    if (!o.proxyCidrs.length) throw new Usage("--front own needs --proxy-cidr: the address (or network) of your own reverse proxy in front of the external server");
  } else throw new Usage("--front: builtin (the front of deploy/compose-edge) or own (your reverse proxy, with --proxy-cidr)");
  for (const c of o.proxyCidrs) if (!cidrOk(c)) throw new Usage(`--proxy-cidr ${c}: an IPv4 or IPv6 network`);
  if (o.clientsFile !== null && !o.clientsFile.startsWith("/")) throw new Usage("--clients needs an absolute path to a JSON file");
  if (!MFA.has(o.mfaMin)) throw new Usage("--mfa-min: required, optional or off");
  if (!PASSWORD_SOURCES.has(o.passwordSource)) throw new Usage("--password-source: directory or agents");
  if (o.passwordSource === "agents" && o.mfaMin !== "required") throw new Usage(AGENTS_FLOOR);
  if (!o.relayApiIp || isIP(o.relayApiIp) !== 4) throw new Usage("--relay-api-ip needs the relay's IPv4 address on the relay API network");
  if ((endpoint === null) !== (bucket === null)) throw new Usage("--originals-endpoint and --originals-bucket go together");
  if (endpoint !== null) {
    if (!/^https?:\/\/[A-Za-z0-9.-]+(:\d{1,5})?$/.test(endpoint)) throw new Usage("--originals-endpoint: http(s)://host[:port]");
    if (!/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(bucket)) throw new Usage("--originals-bucket: a bucket name");
    o.originals = { endpoint, bucket };
  }
  return o;
}

/** The agent clients of a JSON file: an array of "clients" entries of the anchors (the whole document is then checked
 * against the anchors schema of @memory/wire, redirect rules included, before anything is signed). */
export function loadClients(path) {
  if (kind(path) !== "file") refuse(`${path} is missing`);
  const buf = readFileSync(path);
  if (buf.length > MAX_CLIENTS_BYTES) refuse(`${path} is larger than 64 KiB`);
  let v;
  try { v = JSON.parse(buf.toString("utf8")); } catch { refuse(`${path} is not JSON`); }
  if (!Array.isArray(v) || v.length < 1 || v.length > 32 || v.some((c) => !c || typeof c !== "object" || Array.isArray(c))) {
    refuse(`${path}: expected a JSON array of 1 to 32 client objects (the "clients" entries of the anchors)`);
  }
  return v;
}

// ---------------------------------------------------------------- the anchors document
/** With password_source agents the second factor is the wall of the sign-in from outside, and the external part chooses its
 * screens by the anchors' floor: a lower floor would show a screen whose every sign-in is refused. */
const AGENTS_FLOOR = "--password-source agents: the second factor is required there (--mfa-min required, the default); optional or off is refused";
const yearAhead = (now) => new Date(now + KEY_TERM_DAYS * 86_400_000).toISOString().replace(/\.\d+Z$/, "Z");
/** calls: { callKeys: [{kid, pub}], edgeMcpSignKeys: [{skid, pub}] } — the calls lane; null — anchors without it (the form
 * a build before the lane accepts: no call_keys, edge_mcp_sign_keys or memory-callexec client). */
export function anchorsDoc({ serial, now, edgeName, signers, authcheckKeys, edgeAuthSignKeys, mfaMin, proxyCidrs, relayPin, clientPins, edgePgPin, skillSigningPub, clients = DEFAULT_CLIENTS, calls = null, passwordSource = "directory" }) {
  const issuer = `https://${edgeName}`;
  return {
    format: "memory-anchors/2",
    serial,
    issued_at: new Date(now).toISOString().replace(/\.\d+Z$/, "Z"),
    hosts: [{ host: edgeName, issuer, resource: `${issuer}/mcp`, roles: ["auth", "mcp"] }],
    clients,
    authcheck_keys: authcheckKeys.map(({ kid, pub }) => ({ kid, alg: "X25519", pub, not_after: yearAhead(now) })),
    edge_auth_sign_keys: edgeAuthSignKeys.map(({ skid, pub }) => ({ skid, pub, not_after: yearAhead(now) })),
    ...(calls ? {
      call_keys: calls.callKeys.map(({ kid, pub }) => ({ kid, alg: "X25519", pub, not_after: yearAhead(now) })),
      edge_mcp_sign_keys: calls.edgeMcpSignKeys.map(({ skid, pub }) => ({ skid, pub, not_after: yearAhead(now) })),
    } : {}),
    mfa_mode_min: mfaMin,
    // written only for agents: a directory link's document keeps the shape it always had
    ...(passwordSource === "agents" ? { password_source: "agents" } : {}),
    edge_bounds: {
      access_token_min: [5, 60], connection_max_days: [1, 90], deadman_theta_sec: [60, 600], refresh_reuse_action: ["revoke_connection", "reject_only"],
      originals_max_mib: [1, 20], max_concurrent_per_connection: [1, 8], connection_expiry_warn_days: [1, 14], original_link_ttl_sec: [60, 900],
    },
    proxy_cidrs: proxyCidrs,
    bridge: {
      relay_cert_sha256: [relayPin],
      client_certs: Object.values(BRIDGE_CLIENTS).filter((cn) => calls || cn !== CALLS_CN).map((cn) => ({ cn, sha256: clientPins[cn], calls: CLIENT_CALLS[cn] })),
      edge_pg_cert_sha256: edgePgPin,
    },
    skill_signing_pub: skillSigningPub,
    signers,
  };
}
/** The part of the document that the keys and options decide (no serial, time or key terms). */
export function anchorsCore(doc) {
  const { serial: _s, issued_at: _i, ...rest } = doc;
  const noTerm = (xs) => (xs ?? []).map(({ not_after: _n, ...k }) => k);
  return JSON.stringify({ ...rest, authcheck_keys: noTerm(rest.authcheck_keys), edge_auth_sign_keys: noTerm(rest.edge_auth_sign_keys),
    ...(rest.call_keys ? { call_keys: noTerm(rest.call_keys) } : {}), ...(rest.edge_mcp_sign_keys ? { edge_mcp_sign_keys: noTerm(rest.edge_mcp_sign_keys) } : {}) });
}

// ---------------------------------------------------------------- init
/**
 * Layout under dir (every folder 0700, secrets 0400, public files 0444):
 *   link.json                         the options of this link (non-secret), the agent clients included
 *   etc/anchors-history/serial-N/     the anchors a re-sign replaced (public)
 *   signers/signer-{1,2,3}(.pub)      anchor signers; skill-signing(.pub)
 *   kit/kit-signing(.pub)             kit signing key
 *   pki/{bridge-ca,edge-tls-ca,edge-pg-ca,bridge-clients-ca}.{crt,key}
 *   etc/anchor-signers.pub, etc/anchors/trust-anchors.json(.sig.1,.sig.2), etc/edge-tls-ca.crt   public, for every side
 *   svc/<service>/…                   the secrets folder of each inside service (mounted read-only into it);
 *                                     svc/gateway holds only calls-token-verifier (setup links it into the gateway's own)
 *   edge/<proc>/…                     what the kit carries in secrets/<proc>/
 *   edge/calls/                       edge-mcp-sign-N (the kit puts it into secrets/edge-mcp/) and calls.verifiers
 *                                     (into secrets/edge-pg/)
 * o.withoutCalls (re-sign only): anchors without the calls lane, and no file of the lane is made.
 * dry (re-sign only): every check a re-sign makes before its first write, and no write; leaving names a generation that
 * the re-sign will not find any more (retire); laneIn: whether the anchors in place carry the lane, as read.
 */
export function init(o, { now = Date.now(), resign = false, dry = false, leaving = null, laneIn = null } = {}) {
  const created = [];
  created.dry = dry;
  created.leaving = leaving;
  const d = o.dir;
  if (kind(d) !== "dir") refuse(`${d} is not a directory`);
  // once the anchors exist nothing is made again: a missing file is a refusal that names it
  created.sealed = kind(join(d, "etc", "anchors")) === "dir";
  const withCalls = !o.withoutCalls;
  if (o.withoutCalls && !resign) throw new Usage("--without-calls belongs to a re-sign of the anchors");
  // a link whose anchors do not carry the calls lane yet gets its files from a re-sign
  // (and only then; init again on such a link refuses and names the command). Once the anchors carry call_keys, the
  // lane's files are sealed like every other.
  const laneSigned = created.sealed && (laneIn ?? hasLane(documentInPlace(d)));
  if (created.sealed && !resign && !laneSigned) {
    refuse(`this link was set up before calls from outside (its anchors carry no call_keys): run "setup edge-link sign-anchors", which makes the keys of that lane and signs them in; nothing was changed`);
  }
  if (dry && !created.sealed) refuse(`${join(d, "etc", "anchors")} is missing: run init first`);
  const lane = { push: (...xs) => created.push(...xs), sealed: created.sealed && laneSigned, dry, leaving };
  const inner = Object.keys(INNER_ROLES).filter((s) => s !== "callexec").map((s) => `svc/${s}`);
  const folders = ["signers", "kit", "pki", "etc", "svc", "edge", ...inner, "svc/relay", "edge/edge-mcp",
    "edge/edge-auth", "edge/edge-pg", ...(withCalls ? ["svc/callexec", "svc/gateway", EDGE_CALLS_DIR] : [])];
  for (const sub of folders) ensureDir(join(d, sub), dry);

  const linkPath = join(d, "link.json");
  const old = kind(linkPath) === "file" ? readLink(d) : null;
  // the password source of a link is chosen once: the anchors (or, before them, link.json) say which it is
  const source = o.passwordSource ?? "directory";
  if (source === "agents" && o.mfaMin !== "required") throw new Usage(AGENTS_FLOOR);
  const docPath = join(d, "etc", "anchors", "trust-anchors.json");
  const was = created.sealed ? sourceOf(documentInPlace(d), docPath) : old !== null ? sourceOf(old, linkPath) : null;
  if (was !== null && was !== source) {
    refuse(`${created.sealed ? docPath : linkPath} was made for the password source ${was}, not ${source}: a link keeps the source it was made with (another one is a new key ceremony in a new folder); nothing was changed`);
  }
  const clients = o.clientsFile !== null ? loadClients(o.clientsFile) : (old?.clients ?? DEFAULT_CLIENTS);
  const link = {
    format: "prisma-edge-link/1", edge_name: o.edgeName, link_mode: o.linkMode, link_host: o.linkHost, link_port: o.linkPort,
    relay_pg: { host: o.relayPgHost, port: o.relayPgPort }, front: o.front, proxy_cidrs: o.proxyCidrs, mfa_min: o.mfaMin,
    relay_api_ip: o.relayApiIp, originals: o.originals, clients,
    // written only for agents: a directory link's file stays byte for byte what it was
    ...(o.passwordSource === "agents" ? { password_source: "agents" } : {}),
  };
  if (resign) {
    if (old === null) refuse(`${linkPath} is missing: run init first`);
  } else {
    if (old !== null && JSON.stringify(old.clients) !== JSON.stringify(clients)) refuse(`the agent clients of --clients differ from ${linkPath}: change them with "setup edge-link sign-anchors --clients FILE"`);
    ensureJson(linkPath, link, created);
  }

  // signers and signing keys
  const signers = [1, 2, 3].map((i) => ensureSshKey(join(d, "signers", `signer-${i}`), `prisma-memory anchor signer ${i}`, created, { publicOnly: true }));
  const skill = ensureSshKey(join(d, "signers", "skill-signing"), "prisma-memory skill signing", created);
  const kit = ensureSshKey(join(d, "kit", "kit-signing"), "prisma-memory edge kit signing", created);

  // inside: authcheck
  const authcheckKeys = keyGenerations(d, "authcheck-x25519", created).map(({ n, pub }) => ({ kid: n, pub }));
  keyGenerations(d, "mfa-key", created);
  keyGenerations(d, "mfa-recovery-key", created);
  for (const [svc, role] of Object.entries(INNER_ROLES)) if (svc !== "callexec") ensureRandom(join(d, "svc", svc, `pg-${role}`), created);

  // edge processes
  const edgeAuthSignKeys = keyGenerations(d, "edge-auth-sign", created).map(({ n, pub }) => ({ skid: n, pub }));
  keyGenerations(d, "k_rt", created);
  ensureRandom(join(d, "edge", "edge-auth", "k_dev"), created);
  ensureRandom(join(d, "edge", "edge-mcp", "k_link"), created);

  // relay ↔ edge-pg
  const relay = join(d, "svc", "relay");
  for (const r of RELAY_ROLES) ensureRandom(join(relay, `pg-${r}`), created);
  const pki = join(d, "pki");
  const edgePgCa = ensureCa(pki, "edge-pg-ca", { cn: "Prisma Memory edge database CA", pathLen: 0, permitDns: ["edge-pg"], permitIps: [o.linkHost] }, created);
  const edgePgPin = ensureLeaf(join(d, "edge", "edge-pg", "server.crt"), join(d, "edge", "edge-pg", "server.key"), edgePgCa, { cn: "edge-pg", usage: "server", dns: ["edge-pg"], ips: [o.linkHost] }, created);
  ensureCopy(join(relay, "edge-pg-ca.crt"), edgePgCa.certPem, created);
  const clientsCa = ensureCa(pki, "bridge-clients-ca", { cn: "Prisma Memory relay database clients CA", pathLen: 0 }, created);
  for (const r of RELAY_ROLES) ensureLeaf(join(relay, `edge-pg-${r}.crt`), join(relay, `edge-pg-${r}.key`), clientsCa, { cn: r, usage: "client" }, created);
  ensureCopy(join(d, "edge", "edge-pg", "bridge-clients-ca.crt"), clientsCa.certPem, created);
  const verifiersPath = join(d, "edge", "edge-pg", "roles.verifiers");
  if (kind(verifiersPath) === null) {
    mayCreate(verifiersPath, created);
    const lines = RELAY_ROLES.map((r) => `${r} ${scramVerifier(readText(join(relay, `pg-${r}`)).trim())}\n`).join("");
    writeNew(verifiersPath, lines);
    created.push(verifiersPath);
  } else {
    checkVerifiers(verifiersPath, relay);
  }

  // relay API (mTLS between the inside services and the relay)
  const bridgeCa = ensureCa(pki, "bridge-ca", { cn: "Prisma Memory relay API CA", pathLen: 0 }, created);
  const relayPin = ensureLeaf(join(relay, "relay.crt"), join(relay, "relay.key"), bridgeCa, { cn: RELAY_NAME, usage: "server", dns: [RELAY_NAME], ips: [o.relayApiIp] }, created);
  ensureCopy(join(relay, "client-ca.crt"), bridgeCa.certPem, created);
  const clientPins = {};
  for (const [svc, cn] of Object.entries(BRIDGE_CLIENTS)) {
    if (cn === CALLS_CN) continue;
    clientPins[cn] = ensureLeaf(join(d, "svc", svc, "bridge-client.crt"), join(d, "svc", svc, "bridge-client.key"), bridgeCa, { cn, usage: "client" }, created);
    ensureCopy(join(d, "svc", svc, "bridge-ca.crt"), bridgeCa.certPem, created);
  }

  // calls from outside (contracts/edge/calls.md 3, 8.3, 18): made with the rest at the first init, or by the re-sign
  // that first signs the lane in; sealed like the rest once the anchors carry it
  let calls = null;
  if (withCalls) {
    const ce = join(d, "svc", "callexec");
    const callKeys = keyGenerations(d, "callexec-x25519", lane).map(({ n, pub }) => ({ kid: n, pub }));
    const edgeMcpSignKeys = keyGenerations(d, "edge-mcp-sign", lane).map(({ n, pub }) => ({ skid: n, pub }));
    ensureRandom(join(ce, `pg-${INNER_ROLES.callexec}`), lane);
    clientPins[CALLS_CN] = ensureLeaf(join(ce, "bridge-client.crt"), join(ce, "bridge-client.key"), bridgeCa, { cn: CALLS_CN, usage: "client" }, lane);
    ensureCopy(join(ce, "bridge-ca.crt"), bridgeCa.certPem, lane);
    ensureTokenVerifier(join(d, "svc", "gateway", CALLS_VERIFIER), ensureToken(join(ce, CALLS_TOKEN), lane), lane);
    ensureRandom(join(relay, `pg-${CALLS_RELAY_ROLE}`), lane);
    ensureLeaf(join(relay, `edge-pg-${CALLS_RELAY_ROLE}.crt`), join(relay, `edge-pg-${CALLS_RELAY_ROLE}.key`), clientsCa, { cn: CALLS_RELAY_ROLE, usage: "client" }, lane);
    const callsVerifiers = join(d, EDGE_CALLS_DIR, "calls.verifiers");
    if (kind(callsVerifiers) === null) {
      mayCreate(callsVerifiers, lane);
      writeNew(callsVerifiers, `${CALLS_RELAY_ROLE} ${scramVerifier(readText(join(relay, `pg-${CALLS_RELAY_ROLE}`)).trim())}\n`);
      lane.push(callsVerifiers);
    } else {
      checkVerifiers(callsVerifiers, relay, [CALLS_RELAY_ROLE]);
    }
    calls = { callKeys, edgeMcpSignKeys };
  }

  // listeners of the external server (the front checks them with etc/edge-tls-ca.crt)
  const edgeTlsCa = ensureCa(pki, "edge-tls-ca", { cn: "Prisma Memory external server TLS CA", pathLen: 0, permitDns: ["edge-mcp", "edge-auth", o.edgeName] }, created);
  for (const proc of ["edge-mcp", "edge-auth"]) ensureLeaf(join(d, "edge", proc, "tls.crt"), join(d, "edge", proc, "tls.key"), edgeTlsCa, { cn: proc, usage: "server", dns: [proc, o.edgeName] }, created);
  ensureCopy(join(d, "etc", "edge-tls-ca.crt"), edgeTlsCa.certPem, created);

  // start settings of the inside services (no secrets)
  const anchorsAt = (base) => ({ dir: `${base}/anchors`, signers_file: `${base}/anchor-signers.pub`, state_dir: "/var/lib/memory/edge-sync" });
  for (const svc of ["exporter", "intake", "reconciler"]) {
    ensureJson(join(d, "svc", svc, "edge-sync.json"), { format: "memory-edge-sync-config/1", pg: { host: "db", port: 5432 }, anchors: anchorsAt("/etc/memory"), ...(svc === "exporter" && o.originals ? { originals: o.originals } : {}) }, created, 0o400);
  }
  ensureJson(join(d, "svc", "probe", "probe.json"), { format: "memory-probe-config/1", pg: { host: "db", port: 5432 }, anchors: anchorsAt("/etc/memory") }, created, 0o400);
  ensureJson(join(d, "svc", "relay", "bridge.json"), { format: "memory-bridge-config/1", listen: { host: o.relayApiIp, port: RELAY_PORT }, pg: { host: o.relayPgHost, port: o.relayPgPort, database: "memory_edge", tls: true }, canaries_file: CANARIES_FILE }, created, 0o400);

  // trust root and anchors
  const signersPub = signers.map((s) => s.pubLine).join("\n") + "\n";
  ensureCopy(join(d, "etc", "anchor-signers.pub"), signersPub, created);
  const input = {
    edgeName: o.edgeName, signers: signers.map((s) => s.fingerprint), authcheckKeys, edgeAuthSignKeys,
    mfaMin: o.mfaMin, proxyCidrs: o.proxyCidrs, relayPin, clientPins, edgePgPin, skillSigningPub: skill.pubLine, clients, calls, passwordSource: source,
  };
  const anchorsDir = join(d, "etc", "anchors");
  const docFile = join(anchorsDir, "trust-anchors.json");
  let serial;
  // the signers and the new document are judged before anything is written
  const judged = (n) => {
    const by = signingSigners(d, signers);
    const text = JSON.stringify(anchorsDoc({ serial: n, now, ...input }), null, 2) + "\n";
    const problems = anchorsDocumentProblems("edge", text);
    if (problems.length) refuse(`the anchors document would be invalid (${problems.map((p) => `${p.code} ${p.detail}`).join(", ")}): check the clients file`);
    return { by, text };
  };
  // a new document is signed into a staging folder and verified there before it is put in place
  const signStaged = (n) => {
    const { by, text } = judged(n);
    const stage = join(d, "etc", "anchors.new");
    if (kind(stage) === "dir") change(rmSync, stage, { recursive: true });
    change(mkdirSync, stage, { mode: 0o700 });
    writeNew(join(stage, "trust-anchors.json"), text, 0o444);
    by.forEach((i, j) => writeNew(join(stage, `trust-anchors.json.sig.${j + 1}`), sshsigSign(join(d, "signers", `signer-${i}`), ANCHORS_NS, Buffer.from(text)), 0o444));
    verifyDir(stage, signersPub);
    return stage;
  };
  if (kind(anchorsDir) === "dir") {
    const v = verifyInPlace(d, signersPub);
    if (dry) {
      judged(v.serial + 1);
      return { created, summary: summary(d, signersPub), serial: v.serial };
    }
    if (resign) {
      serial = v.serial + 1;
      const stage = signStaged(serial);
      keepHistory(d, anchorsDir, v.serial);
      // the link options first (clients), then the anchors: an interrupted re-sign is finished by running it again
      const tmp = join(d, ".link.json.new");
      writeTemp(tmp, JSON.stringify(link, null, 2) + "\n", 0o444);
      change(renameSync, tmp, linkPath);
      replaceInPlace(stage, anchorsDir);
      change(rmSync, stage, { recursive: true });
      verifyInPlace(d, signersPub);
      created.push(docFile);
    } else {
      if (anchorsCore(v.document) !== anchorsCore(anchorsDoc({ serial: v.serial, now, ...input }))) refuse(`${docFile} no longer matches the keys and options of this link: run "setup edge-link sign-anchors" after a deliberate change, or restore the changed files`);
      serial = v.serial;
    }
  } else {
    if (resign) refuse(`${anchorsDir} is missing: run init first`);
    serial = 1;
    change(renameSync, signStaged(serial), anchorsDir);
    created.push(docFile);
  }
  return { created, summary: summary(d), serial };
}

/** The two signers that sign (the first two whose private key is in place); fewer than two is a refusal by name. */
function signingSigners(d, signers) {
  const ready = [1, 2, 3].filter((i) => signers[i - 1].hasPrivate);
  if (ready.length < 2) {
    const missing = [1, 2, 3].filter((i) => !signers[i - 1].hasPrivate).map((i) => join(d, "signers", `signer-${i}`));
    refuse(`signing the anchors needs two of the three signer keys in place; missing: ${missing.join(", ")} (bring one back from offline storage while it runs)`);
  }
  return ready.slice(0, 2);
}

/** The list of the anchors that holds a family of keys, and the name of the number in it. */
const ANCHORED_LISTS = {
  "authcheck-x25519": ["authcheck_keys", "kid"], "edge-auth-sign": ["edge_auth_sign_keys", "skid"],
  "callexec-x25519": ["call_keys", "kid"], "edge-mcp-sign": ["edge_mcp_sign_keys", "skid"],
};
/** Whether a document of the anchors carries the generation n of an anchored key. */
function carries(document, name, n) {
  const [list, number] = ANCHORED_LISTS[name];
  return Array.isArray(document?.[list]) && document[list].some((k) => k?.[number] === n);
}
/** The document in place, read before it is verified; one that is missing or no JSON object does not verify. */
function documentInPlace(dir) {
  let v, failed;
  try {
    v = JSON.parse(readFileSync(join(dir, "etc", "anchors", "trust-anchors.json"), "utf8"));
  } catch (e) { failed = readFailure(e.code); }
  if (!v || typeof v !== "object" || Array.isArray(v)) notVerified(dir, null, failed ?? "anchors_json");
  return v;
}
const hasLane = (document) => Array.isArray(document.call_keys);
// only sign-anchors changes whether the calls lane is in the anchors: laneIn is what the command read, once
function signAgain(dir, laneIn, opts = {}) {
  return init(resignOptions({ dir, withoutCalls: !laneIn }), { ...opts, resign: true, laneIn });
}
/** What a rotation or a retirement reads before its first write: the anchors in place verify, the answer can be made
 * and the re-sign, if one follows (laneIn is not null), would not be refused. The answer is of a run without one. */
const checkFirst = (dir, laneIn, leaving = null) => checkingPass(() => {
  if (laneIn !== null) return signAgain(dir, laneIn, { dry: true, leaving });
  const { serial } = verifyInPlace(dir, signersRoot(dir));
  return { created: [], serial, summary: summary(dir) };
});
/** Every generation of a key that the anchors carry, but for the file that leaves, is in its folder with the public
 * half that is signed; otherwise a refusal by name. */
function signedInPlace(dir, name, document, leaving = null) {
  const { folder, ensure } = KEY_FAMILIES[name], [list, number] = ANCHORED_LISTS[name];
  for (const { [number]: n, pub } of document[list] ?? []) {
    const file = `${name}-${n}`, at = `${folder}/${file}`, signed = `${file} is signed in the anchors`;
    if (file === leaving) continue;
    if (kind(join(dir, at)) !== null) {
      if (ensure(join(dir, at), { sealed: true }) === pub) continue;
      refuse(`${signed} with another public key than ${at} holds: restore that file from backup`);
    }
    if (kind(join(dir, "retired", at)) === null) refuse(`${signed} and ${at} is missing: restore it from backup`);
    newerSigned(document, name, n);
    refuse(`${signed} and lies in retired/${folder}: finish its retirement first `
      + `(deploy/compose/setup edge-link retire ${file})`);
  }
}
/** The same for every anchored key: a signature is made from the folders of all of them. */
const allInPlace = (dir, document, leaving) => {
  for (const name of Object.keys(ANCHORED_LISTS)) signedInPlace(dir, name, document, leaving);
};
/** The newest generation that the anchors carry is never signed out. */
function newerSigned(document, name, n) {
  const [list, number] = ANCHORED_LISTS[name];
  if (document[list].some((k) => k[number] > n)) return;
  refuse(`the anchors carry no generation of ${name} newer than ${name}-${n}, and the newest signed one is never `
    + `signed out: put ${name}-${n} back into ${KEY_FAMILIES[name].folder} if it was moved, then rotate`);
}

/** rotate: the next generation of a key, beside the old ones; an anchored key is signed in at once. A newest generation
 * of an anchored key that the anchors do not carry is signed in and no other is made. run.file: the generation of this
 * run (for the state line); say: a line for the operator. */
export function rotate({ dir, key }, { run = {}, say = () => {} } = {}) {
  const fam = KEY_FAMILIES[key];
  if (!fam) throw new Usage(`--key: ${Object.keys(KEY_FAMILIES).join(", ")}`);
  readLink(dir);
  if (kind(join(dir, "etc", "anchors")) !== "dir") refuse(`${join(dir, "etc", "anchors")} is missing: run init first`);
  const document = fam.anchored ? verifyInPlace(dir, signersRoot(dir)).document : null;
  const laneIn = document && hasLane(document);
  if (fam.calls && !laneIn) refuse(`the anchors carry no calls lane yet: run "setup edge-link sign-anchors" first`);
  const gens = generations(dir, key);
  if (!gens.length) refuse(`${join(dir, fam.folder, `${key}-1`)} is missing: restore it from backup before a rotation`);
  const newest = gens[gens.length - 1];
  if (fam.anchored) allInPlace(dir, document);
  const adopt = fam.anchored && !carries(document, key, newest);
  if (!adopt && fam.anchored && gens.length >= MAX_ANCHORED) {
    const oldest = `${key}-${gens[0]}`;
    refuse(`${key}-${newest} is in place and the anchors carry it; ${key} has ${gens.length} generations and the `
      + `anchors take ${MAX_ANCHORED}. What a rotation that stopped after its signature leaves: ${leftReload(key)}. `
      + `A further rotation needs ${oldest} retired first (deploy/compose/setup edge-link retire ${oldest}), `
      + "once no kit in use needs it");
  }
  const n = adopt ? newest : newest + 1;
  if (n > MAX_KID) refuse(`${key}: no generation number is left`);
  run.file = `${key}-${n}`;
  const path = join(dir, fam.folder, run.file);
  const answer = checkFirst(dir, laneIn);
  const created = [];
  if (adopt) {
    say(`rotate: ${run.file} is in place and the anchors do not carry it: `
      + "this run signs it in and makes no other generation");
  } else fam.ensure(path, created);
  if (!fam.anchored) return { ...answer, created, file: path };
  const r = signAgain(dir, laneIn);
  return { ...r, created: [...created, ...r.created], file: path };
}
/** retire: an old generation leaves its service folder for DIR/retired/ (never the newest, never deleted). One that is
 * there already is not moved again: the anchors are signed without it when they still carry it. With check: the checks
 * only, and null. */
export function retire({ dir, file, check = false }, { say = () => {} } = {}) {
  const name = Object.keys(KEY_FAMILIES).find((k) => genRe(k).test(file));
  if (!name) throw new Usage(`--file: a key generation NAME-N, NAME one of ${Object.keys(KEY_FAMILIES).join(", ")}`);
  const fam = KEY_FAMILIES[name];
  const n = Number(genRe(name).exec(file)[1]);
  readLink(dir);
  if (kind(join(dir, "etc", "anchors")) !== "dir") refuse(`${join(dir, "etc", "anchors")} is missing: run init first`);
  const from = join(dir, fam.folder, file);
  const folders = ["retired", ...fam.folder.split("/")].map((_, i, all) => join(dir, ...all.slice(0, i + 1)));
  for (const f of folders) ensureDir(f, true);
  const to = join(folders[folders.length - 1], file);
  const moved = kind(from) === null && kind(to) === "file";
  if (!moved) {
    if (kind(from) !== "file") refuse(`${from} is missing`);
    const gens = generations(dir, name);
    if (n === gens[gens.length - 1]) {
      refuse(`${file} is the newest generation of ${name}: it is never retired (rotate first)`);
    }
    if (kind(to) !== null) refuse(`${to} exists: a retired key is never replaced`);
  }
  const document = fam.anchored ? verifyInPlace(dir, signersRoot(dir)).document : null;
  const laneIn = document && hasLane(document);
  const carried = fam.anchored && carries(document, name, n);
  if (carried) newerSigned(document, name, n);
  if (fam.anchored && (carried || !moved)) allInPlace(dir, document, file);
  const answer = checkFirst(dir, carried || !moved ? laneIn : null, file);
  if (check) return null;
  if (moved && !carried) {
    say(`retire: ${file} is in retired/${fam.folder} already: nothing is moved`);
    return { ...answer, file: to };
  }
  if (moved) {
    say(`retire: ${file} is in retired/${fam.folder} already and the anchors still carry it: `
      + "this run signs them without it");
  } else {
    for (const f of folders) ensureDir(f);
    change(renameSync, from, to);
  }
  if (!fam.anchored) return { ...answer, file: to };
  return { ...signAgain(dir, laneIn), file: to };
}

/** What is left once a rotation or a retirement is made: the services, and the kit for a key that one carries. */
const leftReload = (name) => "the link services read the keys at their start: deploy/compose/setup edge-link down, "
  + "then up (up --probe where the probe ran; a link stopped on purpose: at its next up); "
  + (name === "mfa-key" || name === "mfa-recovery-key" ? "no kit: this key is in none"
    : "then a new kit (sign-anchors first while the anchors lack the keys of calls from outside) and its setup on the "
      + "external server: DIR/compose-edge/setup upgrade --kit DIR (with its --home DIR, if it has one)");
/** The key folder by the name the host has for it (--dir is a path of the tool's container). */
const HOME = "the key folder (MEMORY_HOME/secrets/edge-link)";
/** The code of a read that failed; null for another error and for a file that is missing. */
const readFailure = (code) => (/^E[A-Z0-9]+$/.test(code ?? "") && code !== "ENOENT" ? code : null);
/** The last line of a run of anchors, rotate or retire that stopped, read from the folder as it is now. file: the
 * generation the run was about (null: it did not come so far). */
function stateLine(cmd, dir, file) {
  const name = file === null ? null : Object.keys(KEY_FAMILIES).find((k) => genRe(k).test(file));
  const fam = name ? KEY_FAMILIES[name] : null;
  let lost = false; // a look that fails is no absence
  const there = (...at) => { try { return kind(join(dir, ...at)) === "file"; } catch { lost = true; return false; } };
  const isMade = cmd === "rotate" && fam !== null && there(fam.folder, file);
  const isMoved = cmd === "retire" && fam !== null && !there(fam.folder, file) && there("retired", fam.folder, file);
  const key = cmd === "anchors" ? "" : lost ? `where ${file} is could not be read` : isMade ? `${file} is in place`
    : cmd === "rotate" ? "no generation was made" : `${file} is in ${isMoved ? "retired/" : ""}${fam?.folder}`;
  const line = (fact, left) => `edge-keys: state: ${fact}. Left: ${left}.`;
  const again = "the same command again";
  let v;
  try { v = verifyDir(join(dir, "etc", "anchors"), signersRoot(dir)); } catch (e) {
    const and = key && `${key} and `, failed = readFailure(e.code);
    if (failed) return line(`${and}the anchors could not be read (${failed})`, again);
    return line(`${and}the anchors do not verify`, `in ${HOME}: ${putRight(dir)}; then ${again}`);
  }
  const at = `the anchors are at serial ${v.serial}`;
  if (!key) return line(at, again);
  if (lost || (!isMade && !isMoved)) return line(`${key} and ${at}`, again);
  if (!fam.anchored) return line(`${key} and ${at}`, leftReload(name));
  const carried = carries(v.document, name, Number(genRe(name).exec(file)[1]));
  const fact = `${key} and the anchors (serial ${v.serial})`;
  if (isMade && !carried) {
    return line(`${fact} do not carry it`, `${again}: it signs ${file} in and makes no other generation`);
  }
  if (isMoved && carried) {
    return line(`${fact} still carry it`, `${again}: it signs the anchors without ${file} and moves nothing`);
  }
  return line(`${fact} ${isMade ? "carry it" : "no longer carry it"}`, leftReload(name));
}
/** Runs anchors, rotate or retire: a refusal before the first write stays one; whatever else ends it is Stopped. */
function stateful(cmd, dir, run, work) {
  changed = false;
  try { return work(); } catch (e) {
    if (e instanceof Usage || (e instanceof Refused && !changed)) throw e;
    throw new Stopped(e, stateLine(cmd, dir, run.file ?? null));
  }
}

/** The password source link.json records (absent = directory); another value is a refusal. */
function sourceOf(link, path) {
  const s = link.password_source ?? "directory";
  if (!PASSWORD_SOURCES.has(s)) refuse(`${path}: password_source is neither directory nor agents`);
  return s;
}
/** link.json as written by init; anything else is a refusal. */
function readLink(d) {
  const path = join(d, "link.json");
  let v;
  try { v = JSON.parse(readText(path)); } catch (e) { if (e instanceof Refused) throw e; refuse(`${path} is not JSON`); }
  if (v?.format !== "prisma-edge-link/1" || !Array.isArray(v.clients)) refuse(`${path} is not a link file of this release`);
  return v;
}
/** The second-factor floors a re-sign may carry, lowest first ("off" is never asked for: it is never a raise). */
export const RESIGN_MFA = ["optional", "required"];
const FLOOR_RANK = { off: 0, optional: 1, required: 2 };
/**
 * Re-sign with the options of link.json (clients from the file when given): serial + 1. mfaMin (optional or required)
 * raises the second-factor floor of the anchors and of link.json; the same floor is a plain re-sign; a lower one is
 * refused before anything is signed. Without it the floor is kept.
 */
export function resign(args, opts = {}) {
  const o = resignOptions(args);
  const laneIn = kind(join(o.dir, "etc", "anchors")) === "dir" && hasLane(documentInPlace(o.dir));
  // the checks first; a lane that this run brings in is left out of them: its folders and files are made after them
  const pass = { ...opts, resign: true, laneIn };
  checkingPass(() => init({ ...o, withoutCalls: o.withoutCalls || !laneIn }, { ...pass, dry: true }));
  return init(o, pass);
}
function resignOptions({ dir, clientsFile = null, withoutCalls = false, mfaMin = null }) {
  if (mfaMin !== null && !RESIGN_MFA.includes(mfaMin)) throw new Usage("--mfa-min: required or optional (a re-sign never lowers the floor)");
  const l = readLink(dir);
  const was = MFA.has(l.mfa_min) ? l.mfa_min : null;
  if (was === null) refuse(`${join(dir, "link.json")} names no second-factor floor this release knows`);
  if (mfaMin !== null && FLOOR_RANK[mfaMin] < FLOOR_RANK[was]) refuse(`the second-factor floor is never lowered by a re-sign: it is ${was}`);
  return {
    dir, edgeName: l.edge_name, linkMode: l.link_mode, linkHost: l.link_host, linkPort: l.link_port, relayPgHost: l.relay_pg.host,
    relayPgPort: l.relay_pg.port, front: l.front, proxyCidrs: l.proxy_cidrs, mfaMin: mfaMin ?? was, relayApiIp: l.relay_api_ip,
    originals: l.originals, clientsFile, withoutCalls, passwordSource: sourceOf(l, join(dir, "link.json")),
  };
}
const ANCHOR_FILE_RE = /^trust-anchors\.json(\.sig\.\d+)?$/;
/** A copy of the anchors a re-sign replaces: etc/anchors-history/serial-N (made complete under a temporary name). */
function keepHistory(d, anchorsDir, serial) {
  const hist = join(d, "etc", "anchors-history");
  ensureDir(hist);
  const to = join(hist, `serial-${serial}`);
  if (kind(to) === "dir") return;
  const tmp = `${to}.new`;
  if (kind(tmp) === "dir") change(rmSync, tmp, { recursive: true });
  change(mkdirSync, tmp, { mode: 0o700 });
  for (const f of readdirSync(anchorsDir).filter((f) => ANCHOR_FILE_RE.test(f))) writeNew(join(tmp, f), readFileSync(join(anchorsDir, f)), 0o444);
  change(renameSync, tmp, to);
}
/** The staged files take the place of the old ones INSIDE the folder (it is bind-mounted into the services): signatures
 * first, the document last; a signature file the new document does not have is removed. */
function replaceInPlace(stage, anchorsDir) {
  const names = readdirSync(stage).filter((f) => ANCHOR_FILE_RE.test(f)).sort().reverse(); // sig.2, sig.1, then the document
  for (const f of names) writeTemp(unfinishedName(join(anchorsDir, f)), readFileSync(join(stage, f)), 0o444);
  for (const f of names) change(renameSync, unfinishedName(join(anchorsDir, f)), join(anchorsDir, f));
  const gone = readdirSync(anchorsDir).filter((f) => ANCHOR_FILE_RE.test(f) && !names.includes(f));
  for (const f of gone) change(rmSync, join(anchorsDir, f));
}

function checkVerifiers(path, relayDir, want = RELAY_ROLES) {
  const lines = readText(path).split("\n").filter(Boolean);
  const roles = lines.map((l) => l.split(" ")[0]);
  if (roles.join(",") !== want.join(",")) refuse(`${path} does not list the relay roles ${want.join(", ")}`);
  for (const l of lines) {
    const [role, v] = l.split(" ");
    const m = /^SCRAM-SHA-256\$(\d+):([A-Za-z0-9+/=]+)\$([A-Za-z0-9+/=]+):([A-Za-z0-9+/=]+)$/.exec(v ?? "");
    if (!m) refuse(`${path}: the line of ${role} is not a SCRAM verifier`);
    const again = scramVerifier(readText(join(relayDir, `pg-${role}`)).trim(), Buffer.from(m[2], "base64"), Number(m[1]));
    if (again !== v) refuse(`${path}: the verifier of ${role} does not match the relay's password file`);
  }
}

function verifyDir(dir, signersPub) {
  try {
    const document = readFileSync(join(dir, "trust-anchors.json"));
    const signatures = readdirSync(dir).filter((f) => /^trust-anchors\.json\.sig\.\d+$/.test(f)).sort().map((f) => readFileSync(join(dir, f), "utf8"));
    const v = verifyAnchors({ kind: "edge", document, signatures, trustedSigners: signersPub, stored: null });
    if (v.rejected.length) throw Object.assign(new Error("a signature does not verify"), { code: v.rejected[0].code });
    return { serial: v.serial, document: JSON.parse(document.toString("utf8")) };
  } catch (e) {
    const code = e?.code ?? e?.name ?? "error";
    throw Object.assign(new Refused(`the anchors in ${dir} do not verify (${code})`), { code });
  }
}
/** The trust root of the link: etc/anchor-signers.pub. */
const signersRoot = (d) => readText(join(d, "etc", "anchor-signers.pub"));
/** verifyDir for the set in place: its refusal says how to put it right. */
function verifyInPlace(d, signersPub) {
  try { return verifyDir(join(d, "etc", "anchors"), signersPub); } catch (e) {
    return notVerified(d, signersPub, e.code);
  }
}
function notVerified(d, signersPub, code) {
  const at = `the anchors in etc/anchors of ${HOME}`;
  if (readFailure(code)) refuse(`${at} could not be read (${code})`); // it says nothing of them: no repair is named
  refuse(`${at} do not verify (${code}): ${putRight(d, signersPub)}`);
}
/** How anchors that do not verify are put right. A signature that stops between its renames leaves the old document
 * under newer signature files: the history then holds that document, byte for byte, with the signatures it had. */
function putRight(d, signersPub = null) {
  const restore = "restore etc/anchors from the backup of the secrets";
  try {
    const document = readFileSync(join(d, "etc", "anchors", "trust-anchors.json"));
    const kept = `etc/anchors-history/serial-${Number(JSON.parse(document.toString("utf8")).serial)}`;
    if (!readFileSync(join(d, kept, "trust-anchors.json")).equals(document)) return restore;
    verifyDir(join(d, kept), signersPub ?? signersRoot(d));
    return `the document of etc/anchors is the one of ${kept}: put the signature files of that folder in place of `
      + "those of etc/anchors (a signature that was interrupted left newer ones)";
  } catch { return restore; }
}

/** Non-secret summary: fingerprints, pins, serial. signersPub: the trust root when its file is still to be made. */
export function summary(d, signersPub = null) {
  const fp = (p) => sshFingerprint(parsePublicKeyLine(readText(p).trim()).blob);
  const pin = (p) => certSha256(readText(p));
  const doc = JSON.parse(readText(join(d, "etc", "anchors", "trust-anchors.json")));
  const link = JSON.parse(readText(join(d, "link.json")));
  return {
    format: "prisma-edge-link-summary/1",
    edge_name: link.edge_name,
    link_mode: link.link_mode,
    link: `${link.link_host}:${link.link_port}`,
    relay_connects_to: `${link.relay_pg.host}:${link.relay_pg.port}`,
    front: link.front,
    proxy_cidrs: doc.proxy_cidrs,
    clients: doc.clients.map((c) => c.client_id),
    anchors_serial: doc.serial,
    anchors_sha256: createHash("sha256").update(readFileSync(join(d, "etc", "anchors", "trust-anchors.json"))).digest("hex"),
    signers: [1, 2, 3].map((i) => fp(join(d, "signers", `signer-${i}.pub`))),
    signers_sha256: createHash("sha256").update(signersPub ?? signersRoot(d)).digest("hex"),
    kit_signing: fp(join(d, "kit", "kit-signing.pub")),
    skill_signing: fp(join(d, "signers", "skill-signing.pub")),
    relay_cert_sha256: pin(join(d, "svc", "relay", "relay.crt")),
    edge_pg_cert_sha256: pin(join(d, "edge", "edge-pg", "server.crt")),
    mfa_mode_min: doc.mfa_mode_min,
    // where the external server's sign-in checks the password, as the anchors say it: absent = directory
    ...(doc.password_source !== undefined ? { password_source: doc.password_source } : {}),
    // calls from outside: the key numbers the anchors carry (null: the lane is not signed in)
    calls: doc.call_keys ? { call_kids: doc.call_keys.map((k) => k.kid), edge_mcp_sign_skids: (doc.edge_mcp_sign_keys ?? []).map((k) => k.skid) } : null,
  };
}

// ---------------------------------------------------------------- the signed skill
export const SKILL_FILES = { zip: "prisma-memory.zip", md: "SKILL.md", manifest: "manifest.json", sig: "manifest.json.sig" };
/** Writes the four skill files into the NEW folder out (it must not exist) and signs the manifest. */
export async function packSignedSkill(d, out, { skillDir } = {}) {
  if (kind(out) !== null) refuse(`${out} exists: the skill folder of a kit is made new`);
  const s = await import("../../packages/shared/src/skill.ts");
  const list = s.collectSkillFiles(skillDir ?? s.SKILL_DIR);
  const md = list.find((f) => f.path === "SKILL.md");
  if (!md) throw new Error("the skill has no SKILL.md");
  const version = s.parseSkillVersion(Buffer.from(md.bytes).toString("utf8"));
  const zip = s.buildSkillZip(list);
  const manifest = Buffer.from(s.skillManifestBytes(s.buildSkillManifest(list, version, zip, s.readSkillProvenance(version))));
  const keyPath = join(d, "signers", "skill-signing");
  const trusted = [parsePublicKeyLine(readText(`${keyPath}.pub`).trim())];
  const sig = sshsigSign(keyPath, SKILL_NS, manifest);
  verifySshSig(manifest, sig, SKILL_NS, trusted);
  mkdirSync(out, { mode: 0o755 });
  writeNew(join(out, SKILL_FILES.zip), Buffer.from(zip), 0o444);
  writeNew(join(out, SKILL_FILES.md), Buffer.from(md.bytes), 0o444);
  writeNew(join(out, SKILL_FILES.manifest), manifest, 0o444);
  writeNew(join(out, SKILL_FILES.sig), sig, 0o444);
  return { version, fingerprint: sshFingerprint(trusted[0].blob) };
}

// ---------------------------------------------------------------- main
function argOf(argv, name) {
  const i = argv.indexOf(name);
  if (i < 0 || argv[i + 1] === undefined) throw new Usage(`${name} is required`);
  return argv[i + 1];
}
const NAMESPACE_KEY = { [KIT_NS]: ["kit", "kit-signing"], [SKILL_NS]: ["signers", "skill-signing"] };

/** --mfa-min off is allowed, never silent: every command that makes or signs the anchors says so. */
const MFA_OFF_WARNING = "edge-keys: warning: the anchors allow sign-in on the external server without a second factor (mfa_mode_min off); "
  + "anyone with a directory password can then sign in from the internet. Use required (the default) or optional for production.\n";
const warnMfa = (summary, err) => { if (summary.mfa_mode_min === "off") err.write(MFA_OFF_WARNING); };

export function main(argv, out = process.stdout, err = process.stderr) {
  const [cmd, ...rest] = argv;
  if (cmd === "init") {
    const r = init(parseInitArgs(rest));
    out.write(JSON.stringify({ created: r.created.length, ...r.summary }, null, 2) + "\n");
    warnMfa(r.summary, err);
    return 0;
  }
  if (cmd === "anchors") {
    const withoutCalls = rest.includes("--without-calls");
    const pairs = rest.filter((a) => a !== "--without-calls");
    const i = pairs.indexOf("--clients");
    const clientsFile = i >= 0 ? pairs[i + 1] : null;
    if (clientsFile !== null && (clientsFile === undefined || !clientsFile.startsWith("/"))) throw new Usage("--clients needs an absolute path to a JSON file");
    for (let j = 0; j < pairs.length; j += 2) if (!["--dir", "--clients", "--mfa-min"].includes(pairs[j])) throw new Usage(`unknown argument ${pairs[j]}`);
    const m = pairs.indexOf("--mfa-min");
    const mfaMin = m >= 0 ? (pairs[m + 1] ?? "") : null;
    const dir = argOf(pairs, "--dir");
    const r = stateful(cmd, dir, {}, () => resign({ dir, clientsFile, withoutCalls, mfaMin }));
    out.write(JSON.stringify({ resigned: r.serial, ...r.summary }, null, 2) + "\n");
    warnMfa(r.summary, err);
    return 0;
  }
  if (cmd === "rotate" || cmd === "retire") {
    const flag = cmd === "rotate" ? "--key" : "--file";
    const check = cmd === "retire" && rest.includes("--check");
    const pairs = check ? rest.filter((a) => a !== "--check") : rest;
    for (let j = 0; j < pairs.length; j += 2) {
      if (!["--dir", flag].includes(pairs[j])) throw new Usage(`unknown argument ${pairs[j]}`);
    }
    const dir = argOf(pairs, "--dir"), v = argOf(pairs, flag);
    const say = (text) => err.write(`edge-keys: ${text}\n`);
    const run = cmd === "retire" ? { file: v } : {};
    const work = cmd === "rotate" ? () => rotate({ dir, key: v }, { run, say })
      : () => retire({ dir, file: v, check }, { say });
    const r = stateful(cmd, dir, run, check ? () => checkingPass(work) : work);
    if (r === null) return 0;
    out.write(JSON.stringify({ [cmd === "rotate" ? "added" : "retired"]: r.file.slice(dir.length + 1), anchors_serial: r.serial, ...r.summary }, null, 2) + "\n");
    if (r.summary.anchors_serial !== undefined && KEY_FAMILIES[cmd === "rotate" ? v : Object.keys(KEY_FAMILIES).find((k) => genRe(k).test(v))].anchored) warnMfa(r.summary, err);
    return 0;
  }
  if (cmd === "show") {
    out.write(JSON.stringify(summary(argOf(rest, "--dir")), null, 2) + "\n");
    return 0;
  }
  if (cmd === "sign" || cmd === "verify") {
    const d = argOf(rest, "--dir"), ns = argOf(rest, "--namespace"), file = argOf(rest, "--file");
    const key = NAMESPACE_KEY[ns];
    if (!key) throw new Usage(`--namespace: ${Object.keys(NAMESPACE_KEY).join(" or ")}`);
    const keyPath = join(d, ...key);
    const message = readFileSync(file);
    const trusted = [parsePublicKeyLine(readText(`${keyPath}.pub`).trim())];
    if (cmd === "sign") {
      if (kind(`${file}.sig`) !== null) refuse(`${file}.sig exists: a signature is never replaced`);
      const sig = sshsigSign(keyPath, ns, message);
      verifySshSig(message, sig, ns, trusted);
      writeNew(`${file}.sig`, sig, 0o444);
      out.write(`signed: ${file}.sig (${ns}, ${sshFingerprint(trusted[0].blob)})\n`);
    } else {
      verifySshSig(message, readText(`${file}.sig`), ns, trusted);
      out.write(`verified: ${file}.sig (${ns}, ${sshFingerprint(trusted[0].blob)})\n`);
    }
    return 0;
  }
  if (cmd === "skill") {
    // the signed skill for the external server: the same bytes the gateway serves (packages/shared/src/skill.ts),
    // the manifest signed with the skill key; edge-mcp checks it with skill_signing_pub of the anchors
    return packSignedSkill(argOf(rest, "--dir"), argOf(rest, "--out")).then((r) => { out.write(`skill: ${r.version}, signed (${SKILL_NS}, ${r.fingerprint})\n`); return 0; });
  }
  if (cmd === "scram") {
    const file = argOf(rest, "--file"), role = argOf(rest, "--role");
    if (!/^[a-z_][a-z0-9_]{0,62}$/.test(role)) throw new Usage("--role: a role name");
    out.write(`${role} ${scramVerifier(readText(file).trim())}\n`);
    return 0;
  }
  throw new Usage("command: init, anchors, rotate, retire, show, sign, verify, skill or scram");
}

const runAsMain = () => { try { return realpathSync(process.argv[1] ?? "") === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } };
if (runAsMain()) {
  Promise.resolve()
    .then(() => main(process.argv.slice(2)))
    .then(
      (rc) => { process.exitCode = rc; },
      (e) => {
        // only the message: it names files and never holds a value
        const code = e instanceof Usage ? 2 : e instanceof Refused ? 3 : 1;
        process.stderr.write(`edge-keys: ${code === 2 ? "usage" : code === 3 ? "refused" : "failed"}: ${e?.message ?? e}\n`);
        if (e instanceof Stopped) process.stderr.write(`${e.state}\n`);
        process.exitCode = code;
      },
    );
}
