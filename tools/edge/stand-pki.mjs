// A small CA. Bridge mTLS certificates: the CA of the "internal services → bridge" link, the bridge server certificate
// (serverAuth, name = the host of edge.bridge_url: memory-relay in basic mode) and the clients (clientAuth, CN = service:
// memory-exporter, memory-intake, memory-reconciler, memory-authcheck); and a separate CA of the "proxy → edge" link:
// pathLen 0, name constraints limited to the edge host name (and its address), TLS leaves of 8480, 8481 and edge-pg for keys
// generated on the edge host: this CA never creates or sees a leaf key. ECDSA keys on prime256v1, SHA-256 signatures. In basic mode the
// product's own CA is used (its key is kept by the signers next to the anchor signing keys, not on a server); in advanced mode, the
// organisation's CA. The default organisation name is TEST ONLY; for real hosts use --org. The fingerprints go into the anchors.
// Edge keys come from the preparation manifest memory-edge-keys/2 of the edge host: a CSR for each TLS key is only a
// proof of possession (the CSR signature is checked against its own key); names, EKU and lifetime of a leaf come from this CA's
// policy, not from the CSR. The manifest is authentic when its SHA-256 equals the fingerprint the operator received over a second
// channel (anyone could have altered the installation log), and when the copy delivered by the release channel of that host
// equals the checked manifest byte for byte. Order of the first issue:
//   1) edge-certs --manifest <installation log> --fingerprint <fingerprint> — check, edge known_hosts for the delivery and
//      certificates; the delivered copy is still "pending", and no release archive may be built from them yet (64);
//   2) the release channel delivers the manifest again, checked with this known_hosts — the delivered copy;
//   3) edge-certs --out <the same folder> --manifest-b7 <copy> — byte for byte with the checked one; on a difference the
//      certificates are removed (the CA has already issued them for this manifest: treat it as compromised and make a new one).
// A refusal with 64 before the issue (a typo in the fingerprint, a wrong copy, a foreign CSR signature) does not compromise the CA.
// A renewal for the same key is step 1 into the same folder: the verification of the same delivered manifest is kept.
// Key rotation (the edge_keys field of a release): the edge host writes the new key manifest itself, it is taken only through
// the release channel — edge-certs --rotation <delivered copy> into the folder of the first issue: SSH host keys
// and host name equal those of the preparation manifest, CSR signatures match, one or two request signing keys; no fingerprint needed.
// Command line (CA keys are 0600, nothing secret in the output):
//   node tools/edge/stand-pki.mjs edge-ca --out <folder> --name <edge host name> [--ip <edge address>] [--org <name>]
//   node tools/edge/stand-pki.mjs edge-certs --ca <CA folder> --manifest <file> --fingerprint <fingerprint>
//        --name <edge host name> --ip <edge address> --out <folder> [--manifest-b7 <delivered copy>]
//        → edge-mcp.crt, edge-auth.crt, edge-pg.crt (365 days), known_hosts, keys-manifest.json (the checked one),
//          edge-certs.verified.json (the mark that the release archive is allowed) and the sums for the anchors
//   node tools/edge/stand-pki.mjs edge-certs --out <folder of step 1> --manifest-b7 <delivered copy>
//   node tools/edge/stand-pki.mjs edge-certs --rotation <delivered copy of the key manifest> --ca <CA folder> --name <edge host name>
//        --ip <edge address> --out <folder of the first issue> [--switch "<names>"]   → the same files from the rotation manifest
//        (and renewals after a rotation). A CSR for a next key (the csr_next field of the manifest) gets a certificate only with
//        --switch (a switch, not a renewal: the release switches the same names); without it the earlier one stays
// Lifetimes: edge leaves 365 days, roots (edge-ca, bridge-ca, proxy-ca, the bridge CA) 3 years, bridge roles and
// relay-cert 825 days, the proxy client 365; a leaf never outlives its root — it is cut at the root's end (a line on stderr); a root
// that has expired or ends before the leaf starts — refusal 64.
//   node tools/edge/stand-pki.mjs bridge-ca --out <folder> [--org <name>]     → CA of the edge-pg clients (bridge roles): ca.crt is
//        the bridge clients CA of the edge host's preparation (required); the CA key (ca.key) is kept by the signers next to the key
//        of the "proxy → edge" CA, like the proxy clients CA
//   node tools/edge/stand-pki.mjs role-certs --ca <bridge-ca folder> --edge-ca <edge-ca folder> --out <folder>
//        [--roles edge_writer,edge_logship,edge_backchannel] → edge-pg-<role>.crt and .key (CN = role, clientAuth; key 0600 —
//        into the bridge key folder, basic: credentials/memory-relay/) and edge-pg-ca.crt (the edge-ca root: the bridge
//        checks the edge-pg certificate with it); edge pg_hba — hostssl … clientcert=verify-full
//   node tools/edge/stand-pki.mjs proxy-ca --out <folder> [--org <name>]      → the "proxy clients" CA
//   node tools/edge/stand-pki.mjs proxy-cert --ca <proxy clients CA folder> --csr <proxy CSR> --out <folder>
//        → proxy-client.crt: clientAuth, CN memory-edge-proxy, no SAN, 1 year (the key is generated on the proxy and never leaves it)
//   node tools/edge/stand-pki.mjs relay-cert --ca <bridge CA folder> --name <host of edge.bridge_url> --out <folder>
//        → relay.crt, relay.key (on the bridge host), SHA-256 goes into bridge.relay_cert_sha256; the name is DNS or IPv4 (SAN)
// Own DER codec (as packages/mocks/src/der.ts): openssl differs between hosts and containers, and test runs need identical keys.
// A certificate fingerprint is the SHA-256 of its DER (hex, lower case): the bridge (mtls.ts) and the clients compute it this way
// (edge-sync bridge-client.ts) and the anchors store it this way (bridge.client_certs[].sha256, bridge.relay_cert_sha256).
import { createHash, createPublicKey, generateKeyPairSync, randomBytes, sign, verify, X509Certificate } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { isIP } from "node:net";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ORG = "memory stand TEST ONLY";
const OID_ECDSA_SHA256 = "1.2.840.10045.4.3.2";
export const OID_SERVER_AUTH = "1.3.6.1.5.5.7.3.1";
export const OID_CLIENT_AUTH = "1.3.6.1.5.5.7.3.2";

const len = (n) => {
  if (n < 0x80) return Buffer.from([n]);
  const bytes = [];
  for (let v = n; v > 0; v >>= 8) bytes.unshift(v & 0xff);
  return Buffer.from([0x80 | bytes.length, ...bytes]);
};
const tlv = (tag, content) => Buffer.concat([Buffer.from([tag]), len(content.length), content]);
const seq = (...parts) => tlv(0x30, Buffer.concat(parts));
const set = (...parts) => tlv(0x31, Buffer.concat(parts));
const octets = (v, tag = 0x04) => tlv(tag, typeof v === "string" ? Buffer.from(v, "utf8") : v);
const bool = (b) => tlv(0x01, Buffer.from([b ? 0xff : 0x00]));
const bitString = (bytes, unused = 0) => tlv(0x03, Buffer.concat([Buffer.from([unused]), bytes]));
function intBytes(v) {
  const out = [];
  do {
    out.unshift(Number(v & 0xffn));
    v >>= 8n;
  } while (v !== 0n);
  if (out[0] & 0x80) out.unshift(0);
  return Buffer.from(out);
}
const int = (v) => tlv(0x02, intBytes(BigInt(v)));
function oid(dotted) {
  const xs = dotted.split(".").map(Number);
  const out = [40 * xs[0] + xs[1]];
  for (const x of xs.slice(2)) {
    const enc = [];
    let v = x;
    do {
      enc.unshift(v & 0x7f);
      v = Math.floor(v / 128);
    } while (v > 0);
    for (let i = 0; i < enc.length - 1; i++) enc[i] |= 0x80;
    out.push(...enc);
  }
  return tlv(0x06, Buffer.from(out));
}
const utcTime = (d) => tlv(0x17, Buffer.from(d.toISOString().replace(/[-:T]/g, "").slice(2, 14) + "Z", "ascii"));
const name = (cn, org = ORG) => seq(set(seq(oid("2.5.4.10"), tlv(0x0c, Buffer.from(org, "utf8")))), set(seq(oid("2.5.4.3"), tlv(0x0c, Buffer.from(cn, "utf8")))));
const ext = (id, critical, value) => seq(oid(id), ...(critical ? [bool(true)] : []), octets(value));
const pem = (label, der) => `-----BEGIN ${label}-----\n${der.toString("base64").replace(/(.{64})/g, "$1\n").replace(/\n$/, "")}\n-----END ${label}-----\n`;
const ipBytes = (ip) => (isIP(ip) === 4 ? Buffer.from(ip.split(".").map(Number)) : (() => { throw new Error(`stand-pki: IPv4 only (${ip})`); })());

/** Key identifier (RFC 5280 4.2.1.2, method 1): SHA-1 of the public key bits. */
function keyId(publicKey) {
  const spki = publicKey.export({ type: "spki", format: "der" });
  // SPKI = SEQUENCE { AlgorithmIdentifier, BIT STRING }: the BIT STRING is the last element; for prime256v1 the last 66 bytes
  return createHash("sha1").update(spki.subarray(spki.length - 65)).digest();
}

function issue({ cn, publicKey, issuerCn, issuerKey, issuerPub, ca, eku, dns = [], ips = [], days, pathLen = null, permitDns = [], permitIps = [], org = ORG, issuerOrg = ORG, notBefore = null, notAfter = null }) {
  const now = Date.now();
  // the lifetime starts an hour ago (clocks drift); notBefore is for checks only (a certificate "not yet valid")
  const nb = notBefore ? notBefore.getTime() : now - 3600_000;
  const exts = [
    ext("2.5.29.19", true, ca ? seq(bool(true), ...(pathLen === null ? [] : [int(pathLen)])) : seq()), // basicConstraints
    ext("2.5.29.15", true, ca ? bitString(Buffer.from([0x06]), 1) : bitString(Buffer.from([0x80]), 7)), // keyUsage
    ext("2.5.29.14", false, octets(keyId(publicKey))), // subjectKeyIdentifier
  ];
  // nameConstraints (RFC 5280 4.2.1.10): only the listed edge host names; the address as /32
  if (ca && (permitDns.length || permitIps.length)) {
    const subtrees = [...permitDns.map((d) => seq(octets(d, 0x82))), ...permitIps.map((ip) => seq(octets(Buffer.concat([ipBytes(ip), Buffer.from([255, 255, 255, 255])]), 0x87)))];
    exts.push(ext("2.5.29.30", true, seq(tlv(0xa0, Buffer.concat(subtrees)))));
  }
  if (!ca) {
    exts.push(ext("2.5.29.35", false, seq(octets(keyId(issuerPub), 0x80)))); // authorityKeyIdentifier
    exts.push(ext("2.5.29.37", false, seq(oid(eku)))); // extKeyUsage: serverAuth | clientAuth
    if (dns.length || ips.length) exts.push(ext("2.5.29.17", false, seq(...dns.map((d) => octets(d, 0x82)), ...ips.map((ip) => octets(ipBytes(ip), 0x87)))));
  }
  const tbs = seq(
    tlv(0xa0, int(2)),
    int(BigInt("0x" + randomBytes(12).toString("hex"))),
    seq(oid(OID_ECDSA_SHA256)),
    name(issuerCn, issuerOrg),
    seq(utcTime(new Date(nb)), utcTime(new Date(notAfter ?? now + days * 86_400_000))),
    name(cn, org),
    publicKey.export({ type: "spki", format: "der" }),
    tlv(0xa3, seq(...exts)),
  );
  const der = seq(tbs, seq(oid(OID_ECDSA_SHA256)), bitString(sign("sha256", tbs, issuerKey)));
  return der;
}

const ecPair = () => generateKeyPairSync("ec", { namedCurve: "prime256v1" });

/** Certificate fingerprint: SHA-256 of the DER (hex). */
export function certSha256(certPem) {
  return createHash("sha256").update(new X509Certificate(certPem).raw).digest("hex");
}

/** Certificate expiry (Date). */
export function certNotAfter(certPem) {
  return new Date(new X509Certificate(certPem).validTo);
}

/**
 * A new link CA: { certPem, keyPem }. pathLen is the chain length below it (0 — leaves only); permitDns, permitIps are
 * name constraints (nameConstraints, critical): the leaves of this CA are valid only for these names.
 */
export function makeCa({ cn = "memory stand bridge CA", days = 1095, pathLen = null, permitDns = [], permitIps = [], org = ORG } = {}) {
  const { publicKey, privateKey } = ecPair();
  const der = issue({ cn, publicKey, issuerCn: cn, issuerKey: privateKey, issuerPub: publicKey, ca: true, days, pathLen, permitDns, permitIps, org, issuerOrg: org });
  return { certPem: pem("CERTIFICATE", der), keyPem: privateKey.export({ type: "pkcs8", format: "pem" }).toString() };
}

/** CA of the "proxy → edge" link: pathLen 0, names limited to the edge host name (and its address). Lifetime 3 years. */
export function makeEdgeTlsCa({ edgeName, edgeIp = null, days = 1095, org = ORG }) {
  if (!edgeName || isIP(edgeName)) throw new Error("stand-pki: the edge host name must be a DNS name");
  return makeCa({ cn: "memory edge TLS CA", days, pathLen: 0, permitDns: [edgeName], permitIps: edgeIp ? [edgeIp] : [], org });
}

/** A public key from PEM, DER (Buffer) or base64 DER SPKI as a KeyObject; a private key is not accepted here. */
function publicKeyOf(k) {
  if (typeof k === "object" && k !== null && !Buffer.isBuffer(k) && k.type === "public") return k;
  if (typeof k === "string" && /PRIVATE KEY/.test(k)) throw new Error("stand-pki: a public key is required, not a private one");
  if (typeof k === "string" && k.includes("-----BEGIN")) return createPublicKey(k);
  return createPublicKey({ key: Buffer.isBuffer(k) ? k : Buffer.from(String(k), "base64"), format: "der", type: "spki" });
}

/**
 * A leaf signed by the CA: usage server — serverAuth and the dns/ips names (SAN); client — clientAuth, CN = unit.
 * A leaf never outlives its root: the end of its lifetime is the smaller of "now + days" and the end of
 * the root; when cut, clamped: true and not_after (the command line writes a line on stderr). A root that has already expired or
 * ends before the leaf starts — refusal (StandPkiRefused, 64), no certificate.
 * Returns { certPem, keyPem, sha256, not_after, clamped }.
 */
export function issueLeaf({ ca, cn, usage, dns = [], ips = [], days = 825, publicKey: given = null, notBefore = null }) {
  if (usage !== "server" && usage !== "client") throw new Error("stand-pki: usage must be server or client");
  const caCert = new X509Certificate(ca.certPem);
  const issuerCn = /(?:^|\n)CN=([^\n]+)/.exec(caCert.subject)?.[1];
  if (!issuerCn) throw new Error("stand-pki: the CA has no CN");
  const caOrg = /(?:^|\n)O=([^\n]+)/.exec(caCert.subject)?.[1] ?? ORG;
  const issuerKey = ca.keyPem;
  const issuerPub = createPublicKey(ca.certPem);
  // a given public key (the key is generated where it will live): a leaf without a private key
  const pair = given ? null : ecPair();
  const publicKey = given ? publicKeyOf(given) : pair.publicKey;
  if (publicKey.asymmetricKeyType !== "ec") throw new Error("stand-pki: the leaf key must be ECDSA on prime256v1");
  const now = Date.now();
  const start = notBefore ? notBefore.getTime() : now - 3600_000;
  // the end of the root's lifetime, to the second (UTCTime); the leaf ends no later
  const caEnd = Date.parse(caCert.validTo);
  if (!(caEnd > now) || !(caEnd > start))
    refuse(`root ${issuerCn} ends ${new Date(caEnd).toISOString()} — already expired or before the leaf starts: no certificate (make a new CA)`);
  const want = now + days * 86_400_000;
  const clamped = want > caEnd;
  const der = issue({ cn, publicKey, issuerCn, issuerKey, issuerPub, ca: false, eku: usage === "server" ? OID_SERVER_AUTH : OID_CLIENT_AUTH, dns, ips, days, org: caOrg, issuerOrg: caOrg, notBefore, notAfter: clamped ? caEnd : null });
  const certPem = pem("CERTIFICATE", der);
  const sha256 = createHash("sha256").update(der).digest("hex");
  const notAfterIso = new Date(new X509Certificate(certPem).validTo).toISOString();
  const meta = { sha256, not_after: notAfterIso, clamped, ...(clamped ? { ca_not_after: new Date(caEnd).toISOString() } : {}) };
  return pair ? { certPem, keyPem: pair.privateKey.export({ type: "pkcs8", format: "pem" }).toString(), ...meta } : { certPem, ...meta };
}

/** Lifetime of the edge TLS leaves: 365 days, renewed once a year. */
export const EDGE_TLS_DAYS = 365;
export const EDGE_TLS_LEAVES = ["edge-mcp", "edge-auth", "edge-pg"];

/** An input check error (manifest, fingerprint, CSR): exit code 64, no certificates. */
export class StandPkiRefused extends Error {}
const refuse = (msg) => {
  throw new StandPkiRefused(`stand-pki: ${msg}`);
};

// ---------------------------------------------------------------- DER parsing (CSR only)
function derAt(buf, pos) {
  if (pos + 2 > buf.length) throw new Error("short DER");
  const tag = buf[pos];
  let n = buf[pos + 1];
  let hdr = 2;
  if (n & 0x80) {
    const k = n & 0x7f;
    if (k < 1 || k > 3 || pos + 2 + k > buf.length) throw new Error("DER length");
    n = 0;
    for (let i = 0; i < k; i++) n = n * 256 + buf[pos + 2 + i];
    hdr = 2 + k;
  }
  const end = pos + hdr + n;
  if (end > buf.length) throw new Error("DER longer than the data");
  return { tag, start: pos, body: pos + hdr, end };
}
function derKids(buf, el) {
  const out = [];
  let p = el.body;
  while (p < el.end) {
    const c = derAt(buf, p);
    out.push(c);
    p = c.end;
  }
  return out;
}
const ECDSA_SHA256_DER = oid(OID_ECDSA_SHA256);

/**
 * CSR (PKCS#10, PEM): the signature must match its own public key (proof of possession). Returns the SPKI DER.
 * The CSR name, extensions and attributes are not read: the CA policy defines the leaf. Signature ECDSA SHA-256 only, key on prime256v1.
 */
export function csrPublicKey(csrPem, what = "CSR") {
  const m = /^\s*-----BEGIN CERTIFICATE REQUEST-----\s*([A-Za-z0-9+/=\s]+?)\s*-----END CERTIFICATE REQUEST-----\s*$/.exec(String(csrPem ?? ""));
  if (!m) refuse(`${what}: not a PEM CSR`);
  const der = Buffer.from(m[1].replace(/\s+/g, ""), "base64");
  let spki, cri, sig;
  try {
    const top = derAt(der, 0);
    if (top.tag !== 0x30 || top.end !== der.length) throw new Error("not a SEQUENCE");
    const kids = derKids(der, top);
    if (kids.length !== 3 || kids[0].tag !== 0x30 || kids[1].tag !== 0x30 || kids[2].tag !== 0x03) throw new Error("not a CertificationRequest");
    const alg = derKids(der, kids[1]);
    if (!alg.length || !der.subarray(alg[0].start, alg[0].end).equals(ECDSA_SHA256_DER)) refuse(`${what}: the signature is not ECDSA SHA-256`);
    const info = derKids(der, kids[0]);
    if (info.length < 3 || info[0].tag !== 0x02 || !der.subarray(info[0].start, info[0].end).equals(Buffer.from([2, 1, 0])) || info[2].tag !== 0x30) throw new Error("not a CertificationRequestInfo");
    spki = der.subarray(info[2].start, info[2].end);
    cri = der.subarray(kids[0].start, kids[0].end);
    const bits = der.subarray(kids[2].body, kids[2].end);
    if (bits[0] !== 0) throw new Error("the signature is not whole bytes");
    sig = bits.subarray(1);
  } catch (e) {
    if (e instanceof StandPkiRefused) throw e;
    refuse(`${what}: the CSR does not parse (${e.message})`);
  }
  let key;
  try {
    key = createPublicKey({ key: spki, format: "der", type: "spki" });
  } catch {
    refuse(`${what}: the CSR public key cannot be read`);
  }
  if (key.asymmetricKeyType !== "ec" || key.asymmetricKeyDetails?.namedCurve !== "prime256v1") refuse(`${what}: the key is not ECDSA on prime256v1`);
  if (!verify("sha256", cri, { key, dsaEncoding: "der" }, sig)) refuse(`${what}: the CSR signature does not match its key`);
  return Buffer.from(spki);
}

/** Preparation fingerprint: SHA-256 of the manifest file; input as 16 groups of 4, spaces, colons and case do not matter. */
export function fingerprintOf(text) {
  const v = String(text ?? "").replace(/[\s:-]+/g, "").toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(v)) refuse("the preparation fingerprint must be 64 hex digits (16 groups of 4)");
  return v;
}
const groups = (hex) => hex.match(/.{4}/g).join(" ");
const sha256hex = (b) => createHash("sha256").update(b).digest("hex");
const SSH_TYPES = /^(ssh-ed25519|ecdsa-sha2-nistp(256|384|521)|ssh-rsa|sk-ssh-ed25519@openssh\.com|sk-ecdsa-sha2-nistp256@openssh\.com)$/;

/**
 * The preparation manifest memory-edge-keys/2 (file bytes), checked before any issue: SHA-256 equals the confirmed fingerprint,
 * one line with LF, the address equals --ip, the SSH host keys match their fingerprints, exactly one ed25519 signing key with
 * skid 1, CSRs of the three TLS keys with valid signatures. Returns the parsed parts: { doc, spki: {edge-mcp: DER, …}, hostKeys }.
 */
export function verifyEdgeManifest({ bytes, fingerprint, ip, rotation = null }) {
  const buf = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
  const got = sha256hex(buf);
  // key rotation (rotation: { hostKeys, hostname } of the preparation manifest): the delivered copy only, no fingerprint needed
  if (!rotation) {
    const want = fingerprintOf(fingerprint);
    if (got !== want) refuse(`the manifest SHA-256 ${groups(got)} does not match the fingerprint ${groups(want)} — no certificates; ask for the fingerprint again over a second channel`);
  }
  const text = buf.toString("utf8");
  if (!text.endsWith("\n") || text.indexOf("\n") !== text.length - 1) refuse("the manifest is not one line with LF (the whole file /etc/memory-edge/keys-manifest.json)");
  let doc;
  try {
    doc = JSON.parse(text);
  } catch {
    refuse("the manifest is not JSON");
  }
  if (doc?.format !== "memory-edge-keys/2") refuse(`manifest format ${JSON.stringify(doc?.format)}: memory-edge-keys/2 is required`);
  if (!ip || doc.listen_addr !== ip) refuse(`the address in the manifest ${JSON.stringify(doc.listen_addr)} does not equal --ip ${JSON.stringify(ip ?? null)}`);
  if (!/^[0-9a-f]{32}$/.test(String(doc.run_id ?? ""))) refuse("the manifest has no run number run_id");
  const sk = doc.edge_auth_sign_keys;
  const pubOk = (k) => Buffer.from(String(k?.pub ?? ""), "base64url").length === 32 && /^[A-Za-z0-9_-]{43}$/.test(String(k?.pub ?? ""));
  if (rotation) {
    if (!Array.isArray(sk) || sk.length < 1 || sk.length > 2 || new Set(sk.map((k) => k?.skid)).size !== sk.length || !sk.every((k) => Number.isInteger(k?.skid) && k.skid >= 1 && pubOk(k)))
      refuse("edge_auth_sign_keys after a rotation must be one or two ed25519 keys (32 bytes) with different skids");
    if (doc.hostname !== rotation.hostname) refuse(`the host name in the rotation manifest ${JSON.stringify(doc.hostname)} is not the one in the preparation manifest`);
  } else if (!Array.isArray(sk) || sk.length !== 1 || sk[0]?.skid !== 1 || !pubOk(sk[0]))
    refuse("edge_auth_sign_keys is not exactly one ed25519 key (32 bytes) with skid 1");
  const hostKeys = [];
  for (const h of Array.isArray(doc.ssh_host_keys) ? doc.ssh_host_keys : []) {
    const [type, b64, ...rest] = String(h?.key ?? "").split(" ");
    if (rest.length || !SSH_TYPES.test(type ?? "") || !/^[A-Za-z0-9+/]+={0,2}$/.test(b64 ?? "")) refuse(`SSH host key ${JSON.stringify(h?.key)} does not parse`);
    const fp = "SHA256:" + createHash("sha256").update(Buffer.from(b64, "base64")).digest("base64").replace(/=+$/, "");
    if (!String(h?.fingerprint ?? "").split(" ").includes(fp)) refuse(`the host key fingerprint of ${type} does not match the key`);
    hostKeys.push(`${type} ${b64}`);
  }
  if (!hostKeys.length) refuse("the manifest has no SSH host keys");
  if (rotation && [...hostKeys].sort().join("\n") !== [...rotation.hostKeys].sort().join("\n"))
    refuse("the SSH host keys in the rotation manifest are not those of the preparation manifest — no certificates");
  const csr = doc.csr ?? {};
  if (Object.keys(csr).sort().join(",") !== [...EDGE_TLS_LEAVES].sort().join(",")) refuse("the manifest does not hold exactly three CSRs: edge-mcp, edge-auth, edge-pg");
  // CSRs for a next key (.next) are marked by the csr_next field: only in a rotation manifest
  const csrNext = doc.csr_next ?? [];
  if (!Array.isArray(csrNext) || new Set(csrNext).size !== csrNext.length || !csrNext.every((n) => EDGE_TLS_LEAVES.includes(n)))
    refuse(`csr_next ${JSON.stringify(doc.csr_next)} must be a list of names from ${EDGE_TLS_LEAVES.join(", ")} without repeats`);
  if (csrNext.length && !rotation) refuse("the manifest has csr_next (CSRs for next keys): this is a key rotation manifest — use edge-certs --rotation with the delivered copy");
  const spki = {};
  for (const leaf of EDGE_TLS_LEAVES) spki[leaf] = csrPublicKey(csr[leaf], `CSR ${leaf}`);
  if (new Set(Object.values(spki).map((b) => b.toString("hex"))).size !== 3) refuse("the edge CSRs use one key for two processes");
  return { doc, spki, hostKeys, sha256: got, csrNext };
}

/**
 * Edge TLS leaves from a checked manifest: the public key from the CSR, the names are the edge host name and its address, serverAuth,
 * 365 days (CA policy). only — just these leaves (rotation: a CSR for .next without --switch is not reissued). Returns
 * { edge-mcp: { certPem, sha256, not_after, clamped }, … }.
 */
export function issueEdgeLeaves({ ca, spki, edgeName, edgeIp, days = EDGE_TLS_DAYS, only = EDGE_TLS_LEAVES }) {
  const out = {};
  for (const leaf of EDGE_TLS_LEAVES) {
    if (!only.includes(leaf)) continue;
    out[leaf] = issueLeaf({ ca, cn: edgeName, usage: "server", dns: [edgeName], ips: edgeIp ? [edgeIp] : [], days, publicKey: spki[leaf] });
  }
  return out;
}

/** The "proxy clients" CA: pathLen 0, the key is kept next to the link CA. Lifetime 3 years. */
export function makeProxyClientCa({ days = 1095, org = ORG } = {}) {
  return makeCa({ cn: "memory edge proxy clients CA", days, pathLen: 0, org });
}
/** The proxy client leaf for the proxy CSR: clientAuth, CN memory-edge-proxy, no SAN, 1 year. */
export function issueProxyClient({ ca, csrPem, days = 365 }) {
  return issueLeaf({ ca, cn: "memory-edge-proxy", usage: "client", days, publicKey: csrPublicKey(csrPem, "proxy CSR") });
}

/** Bridge roles towards edge-pg (edge pg_hba: hostssl … clientcert=verify-full, CN = role). */
export const BRIDGE_PG_ROLES = ["edge_writer", "edge_logship", "edge_backchannel"];
/** CA of the edge-pg clients: pathLen 0, the key is kept next to the link CA. Lifetime 3 years. */
export function makeBridgeClientsCa({ days = 1095, org = ORG } = {}) {
  return makeCa({ cn: "memory edge-pg clients CA", days, pathLen: 0, org });
}
/** Bridge role certificates: clientAuth, CN = role, no SAN, 825 days; the prime256v1 key is generated here (as for relay-cert). */
export function issueBridgeRoleCerts({ ca, roles = BRIDGE_PG_ROLES, days = 825 }) {
  for (const r of roles) if (!BRIDGE_PG_ROLES.includes(r)) throw new Error(`stand-pki: bridge role ${r} is not one of ${BRIDGE_PG_ROLES.join(", ")}`);
  return Object.fromEntries(roles.map((r) => [r, issueLeaf({ ca, cn: r, usage: "client", days })]));
}

const VERIFIED = "edge-certs.verified.json";
function writeAtomic(f, data, mode = 0o644) {
  writeFileSync(`${f}.new`, data, { mode });
  renameSync(`${f}.new`, f);
}

// ---------------------------------------------------------------- command line
function argsOf(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) throw new Error(`stand-pki: extra argument ${a}`);
    const v = argv[i + 1];
    if (v === undefined || v.startsWith("--")) throw new Error(`stand-pki: ${a} without a value`);
    o[a.slice(2)] = v;
    i++;
  }
  return o;
}
function writeKeyFile(f, text) {
  writeFileSync(f, text, { mode: 0o600 });
  chmodSync(f, 0o600);
}
function loadCa(dir) {
  return { certPem: readFileSync(join(dir, "ca.crt"), "utf8"), keyPem: readFileSync(join(dir, "ca.key"), "utf8") };
}
// noteClamp <leaf> <issueLeaf result> — the leaf was cut at the root's end: a line on stderr, the exit code stays 0
function noteClamp(name, l) {
  if (!l?.clamped) return;
  const left = Math.max(0, Math.floor((Date.parse(l.ca_not_after) - Date.now()) / 86_400_000));
  process.stderr.write(`stand-pki: ${name}: the leaf lifetime is cut at the end of the root ${l.ca_not_after}: the root has ${left} days left\n`);
}
export function main(argv) {
  const [cmd, ...rest] = argv;
  const o = argsOf(rest);
  const need = (k) => {
    if (!o[k]) throw new Error(`stand-pki ${cmd}: no --${k}`);
    return o[k];
  };
  const out = resolve(need("out"));
  mkdirSync(out, { recursive: true, mode: 0o700 });
  if (cmd === "edge-ca") {
    if (existsSync(join(out, "ca.key"))) throw new Error(`stand-pki: ${out} already has ca.key — a new CA goes only into an empty folder`);
    const ca = makeEdgeTlsCa({ edgeName: need("name"), edgeIp: o.ip ?? null, org: o.org ?? ORG });
    writeKeyFile(join(out, "ca.key"), ca.keyPem);
    writeFileSync(join(out, "ca.crt"), ca.certPem, { mode: 0o644 });
    return { ca_crt: join(out, "ca.crt"), ca_sha256: certSha256(ca.certPem) };
  }
  if (cmd === "edge-certs") {
    // key rotation: the delivered copy of the key manifest is the only way in; the base is the folder's preparation manifest
    if (o.rotation) {
      const ca = loadCa(need("ca"));
      const edgeName = need("name");
      const ip = need("ip");
      const markF = join(out, VERIFIED);
      if (!existsSync(markF) || !existsSync(join(out, "keys-manifest.json"))) refuse(`${out} has no checked preparation manifest — key rotation only after the first issue (steps 1–3)`);
      const mark = JSON.parse(readFileSync(markF, "utf8"));
      if (mark.b7 !== "verified") refuse("the first issue is not finished: the delivered copy of the manifest is not verified (step 3)");
      const kept = readFileSync(join(out, "keys-manifest.json"));
      if (sha256hex(kept) !== mark.manifest_sha256) refuse(`${join(out, "keys-manifest.json")} changed after the check — no certificates issued`);
      const setupF = join(out, "keys-manifest.setup.json");
      const setup = existsSync(setupF) ? readFileSync(setupF) : kept;
      if (mark.setup_sha256 && sha256hex(setup) !== mark.setup_sha256) refuse(`${setupF} changed after the check — no certificates issued`);
      const setupDoc = JSON.parse(setup.toString("utf8"));
      const bytes = readFileSync(o.rotation);
      const v = verifyEdgeManifest({ bytes, ip, rotation: { hostname: setupDoc.hostname, hostKeys: (setupDoc.ssh_host_keys ?? []).map((h) => String(h.key)) } });
      // a switch, not a renewal: a certificate for the CSR of a next key (csr_next) is issued only with
      // --switch "<names>", and the release then switches the same names (tls:<name>); without --switch that
      // certificate is not reissued (the earlier one stays in the folder), otherwise the edge-pg rotation step would carry a certificate for .next
      const sw = String(o.switch ?? "").split(/[\s,]+/).filter(Boolean).map((n) => n.replace(/^tls:/, ""));
      for (const n of sw) {
        if (!EDGE_TLS_LEAVES.includes(n)) refuse(`--switch ${n} is not one of ${EDGE_TLS_LEAVES.join(", ")}`);
        if (!v.csrNext.includes(n)) refuse(`--switch ${n}: the rotation manifest's CSR ${n} is not for a next key (not in csr_next) — nothing to switch`);
      }
      const keep = v.csrNext.filter((n) => !sw.includes(n));
      for (const n of keep) if (!existsSync(join(out, `${n}.crt`))) refuse(`CSR ${n} is for a next key and --switch ${n} is not set; there is no earlier ${n}.crt in ${out} — no certificates issued`);
      const leaves = issueEdgeLeaves({ ca, spki: v.spki, edgeName, edgeIp: ip, only: EDGE_TLS_LEAVES.filter((n) => !keep.includes(n)) });
      rmSync(markF, { force: true });
      const res = {};
      for (const [leaf, l] of Object.entries(leaves)) {
        noteClamp(leaf, l);
        writeAtomic(join(out, `${leaf}.crt`), l.certPem);
        res[leaf] = { file: join(out, `${leaf}.crt`), sha256: l.sha256, not_after: certNotAfter(l.certPem).toISOString(), ...(sw.includes(leaf) ? { switch: true } : {}) };
      }
      for (const leaf of keep) {
        const pemText = readFileSync(join(out, `${leaf}.crt`), "utf8");
        res[leaf] = { file: join(out, `${leaf}.crt`), sha256: certSha256(pemText), not_after: certNotAfter(pemText).toISOString(), kept: true };
      }
      if (!existsSync(setupF)) writeAtomic(setupF, setup);
      writeAtomic(join(out, "keys-manifest.json"), bytes);
      writeAtomic(markF, JSON.stringify({
        format: "memory-edge-certs/1", manifest_sha256: v.sha256, setup_sha256: sha256hex(setup), run_id: v.doc.run_id, listen_addr: ip,
        edge_name: edgeName, b7: "verified", rotation: true,
        certs: Object.fromEntries(Object.entries(res).map(([k, r]) => [k, r.sha256])),
      }, null, 2) + "\n");
      return {
        certs: res,
        b7: "verified",
        rotation: true,
        ...(sw.length ? { switch: sw.map((n) => `tls:${n}`), note: `a switch to the next key (${sw.join(", ")}), not a renewal: the release switches "${sw.map((n) => `tls:${n}`).join(" ")}" too` } : {}),
        ...(keep.length ? { kept: keep, kept_note: `CSR ${keep.join(", ")} for a next key without --switch: the certificate is not reissued, the earlier one stays in the folder` } : {}),
        next: "the release takes the certificates of " + out + (sw.length ? ` and switches "${sw.map((n) => `tls:${n}`).join(" ")}"` : ""),
        anchors: {
          "bridge.edge_pg_cert_sha256": res["edge-pg"].sha256,
          "bridge.edge_pg_spki_sha256": sha256hex(v.spki["edge-pg"]),
          edge_auth_sign_keys: v.doc.edge_auth_sign_keys,
        },
      };
    }
    // step 3 of the first issue: only the comparison of the delivered copy with the checked manifest of the step 1 folder
    if (!o.manifest) {
      const b7 = readFileSync(need("manifest-b7"));
      const markF = join(out, VERIFIED);
      if (!existsSync(markF) || !existsSync(join(out, "keys-manifest.json"))) refuse(`${out} has no checked manifest — first run edge-certs --manifest … --fingerprint …`);
      const mark = JSON.parse(readFileSync(markF, "utf8"));
      const kept = readFileSync(join(out, "keys-manifest.json"));
      if (sha256hex(kept) !== mark.manifest_sha256) refuse(`${join(out, "keys-manifest.json")} changed after the check — no certificates issued`);
      if (!b7.equals(kept)) {
        for (const leaf of EDGE_TLS_LEAVES) rmSync(join(out, `${leaf}.crt`), { force: true });
        rmSync(markF, { force: true });
        refuse("the delivered copy of the manifest differs from the checked one — certificates removed. This edge CA has already issued them for this manifest: treat it as compromised (destroy the CA key, make a new CA, install its root on the proxy)");
      }
      mark.b7 = "verified";
      writeAtomic(markF, JSON.stringify(mark, null, 2) + "\n");
      return { b7: "verified", manifest_sha256: mark.manifest_sha256, fingerprint: groups(mark.manifest_sha256) };
    }
    const ca = loadCa(need("ca"));
    const bytes = readFileSync(need("manifest"));
    const edgeName = need("name");
    const ip = need("ip");
    const v = verifyEdgeManifest({ bytes, fingerprint: need("fingerprint"), ip });
    let b7 = "pending";
    if (o["manifest-b7"]) {
      if (!readFileSync(o["manifest-b7"]).equals(bytes)) refuse("the delivered copy of the manifest differs from the manifest from the log — no certificates (the CA is not compromised: find the cause)");
      b7 = "verified";
    }
    // a renewal into the same folder: the verification of the same delivered manifest stays valid
    const markF = join(out, VERIFIED);
    if (b7 === "pending" && existsSync(markF)) {
      try {
        const prev = JSON.parse(readFileSync(markF, "utf8"));
        if (prev.manifest_sha256 === v.sha256 && prev.b7 === "verified") b7 = "verified";
      } catch {
        /* a damaged mark counts as no mark */
      }
    }
    const leaves = issueEdgeLeaves({ ca, spki: v.spki, edgeName, edgeIp: ip });
    rmSync(markF, { force: true });
    const res = {};
    for (const [leaf, l] of Object.entries(leaves)) {
      noteClamp(leaf, l);
      writeAtomic(join(out, `${leaf}.crt`), l.certPem);
      res[leaf] = { file: join(out, `${leaf}.crt`), sha256: l.sha256, not_after: certNotAfter(l.certPem).toISOString() };
    }
    writeAtomic(join(out, "keys-manifest.json"), bytes);
    writeAtomic(join(out, "known_hosts"), v.hostKeys.map((k) => `${ip} ${k}\n`).join(""));
    const mark = {
      format: "memory-edge-certs/1",
      manifest_sha256: v.sha256,
      run_id: v.doc.run_id,
      listen_addr: ip,
      edge_name: edgeName,
      b7,
      certs: Object.fromEntries(Object.entries(res).map(([k, r]) => [k, r.sha256])),
    };
    writeAtomic(markF, JSON.stringify(mark, null, 2) + "\n");
    return {
      certs: res,
      known_hosts: join(out, "known_hosts"),
      fingerprint: groups(v.sha256),
      b7,
      next: b7 === "verified" ? "the release takes the certificates of " + out : "deliver the key manifest through the release channel with this known_hosts, then edge-certs --out " + out + " --manifest-b7 <copy>",
      // edge trust roots: compare with the signers' keys using this (checked) manifest, not the log
      trust_roots: v.doc.trust_roots ?? {},
      anchors: {
        "bridge.edge_pg_cert_sha256": res["edge-pg"].sha256,
        // bridge pinning by key: SHA-256 of the SPKI of the edge-pg key from the CSR of the checked manifest
        "bridge.edge_pg_spki_sha256": sha256hex(v.spki["edge-pg"]),
        edge_auth_sign_keys: v.doc.edge_auth_sign_keys,
      },
    };
  }
  if (cmd === "bridge-ca") {
    if (existsSync(join(out, "ca.key"))) throw new Error(`stand-pki: ${out} already has ca.key — a new CA goes only into an empty folder`);
    const ca = makeBridgeClientsCa({ org: o.org ?? ORG });
    writeKeyFile(join(out, "ca.key"), ca.keyPem);
    writeFileSync(join(out, "ca.crt"), ca.certPem, { mode: 0o644 });
    return { ca_crt: join(out, "ca.crt"), ca_sha256: certSha256(ca.certPem), next: "ca.crt is the bridge clients CA of the edge host's preparation" };
  }
  if (cmd === "role-certs") {
    const ca = loadCa(need("ca"));
    const edgeCa = readFileSync(join(need("edge-ca"), "ca.crt"), "utf8");
    new X509Certificate(edgeCa);
    const roles = (o.roles ?? BRIDGE_PG_ROLES.join(",")).split(",").map((x) => x.trim()).filter(Boolean);
    const res = {};
    for (const [r, l] of Object.entries(issueBridgeRoleCerts({ ca, roles }))) {
      noteClamp(r, l);
      writeKeyFile(join(out, `edge-pg-${r}.key`), l.keyPem);
      writeFileSync(join(out, `edge-pg-${r}.crt`), l.certPem, { mode: 0o644 });
      res[r] = { crt: join(out, `edge-pg-${r}.crt`), sha256: l.sha256, not_after: certNotAfter(l.certPem).toISOString() };
    }
    writeFileSync(join(out, "edge-pg-ca.crt"), edgeCa, { mode: 0o644 });
    return { roles: res, edge_pg_ca: join(out, "edge-pg-ca.crt"), next: "the files go into the bridge key folder (basic: credentials/memory-relay/)" };
  }
  if (cmd === "proxy-ca") {
    if (existsSync(join(out, "ca.key"))) throw new Error(`stand-pki: ${out} already has ca.key — a new CA goes only into an empty folder`);
    const ca = makeProxyClientCa({ org: o.org ?? ORG });
    writeKeyFile(join(out, "ca.key"), ca.keyPem);
    writeFileSync(join(out, "ca.crt"), ca.certPem, { mode: 0o644 });
    return { ca_crt: join(out, "ca.crt"), ca_sha256: certSha256(ca.certPem), next: "ca.crt is the proxy clients CA of the edge host's preparation" };
  }
  if (cmd === "proxy-cert") {
    const ca = loadCa(need("ca"));
    const l = issueProxyClient({ ca, csrPem: readFileSync(need("csr"), "utf8") });
    noteClamp("proxy-client", l);
    writeAtomic(join(out, "proxy-client.crt"), l.certPem);
    return { proxy_client_crt: join(out, "proxy-client.crt"), sha256: l.sha256, not_after: certNotAfter(l.certPem).toISOString() };
  }
  if (cmd === "relay-cert") {
    const ca = loadCa(need("ca"));
    const host = need("name");
    const ip = isIP(host) === 4;
    if (!ip && isIP(host)) throw new Error("stand-pki: the bridge address must be IPv4 or a DNS name");
    if (host === "bridge") throw new Error("stand-pki: the name bridge is reserved for test runs (the bridge allows plain HTTP to it under its test flag)");
    const l = issueLeaf({ ca, cn: host, usage: "server", dns: ip ? [] : [host], ips: ip ? [host] : [], days: Number(o.days ?? 825) });
    noteClamp("relay", l);
    writeKeyFile(join(out, "relay.key"), l.keyPem);
    writeFileSync(join(out, "relay.crt"), l.certPem, { mode: 0o644 });
    return { relay_crt: join(out, "relay.crt"), "bridge.relay_cert_sha256": l.sha256 };
  }
  throw new Error("stand-pki: the command is edge-ca, edge-certs, bridge-ca, role-certs, proxy-ca, proxy-cert or relay-cert");
}

// Whether the file runs by itself — through realpath of both paths: started through a symbolic link (a deploy folder,
// /var → /private/var) a plain comparison of the module path with process.argv[1] would not call main and exit 0 silently
// (tools/secrets/test/cli-entry.test.mjs).
const runAsMain = () => { try { return realpathSync(process.argv[1] ?? "") === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } };
if (runAsMain()) {
  try {
    process.stdout.write(JSON.stringify(main(process.argv.slice(2)), null, 2) + "\n");
  } catch (e) {
    process.stderr.write(`${e.message}\n`);
    process.exit(64);   // both StandPkiRefused and argument errors give 64: no certificates
  }
}
