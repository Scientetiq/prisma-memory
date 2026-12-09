// The signed memory skill at the edge. The files come from the skill_dir folder of the settings (the edge kit puts them
// there, signed by tools/release/edge-keys.mjs): prisma-memory.zip, SKILL.md, manifest.json and manifest.json.sig. At start:
//   - the manifest.json signature: SSHSIG ed25519, namespace prisma-memory-skill, checked with skill_signing_pub of the anchors;
//   - the archive and SKILL.md digests match the signed manifest (archive.digest and size, files[SKILL.md].digest and size).
// Anything wrong: the skill routes answer 503 and the event skill_sig_bad {file}; /mcp works. An archive swapped at the edge with
// a matching digest fails: the digest is in the signed manifest, signed with the owner's key, which the edge does not hold.
// Serving as at the gateway (packages/gateway/src/skill-routes.ts): ETag "sha256-…", no-cache, nosniff, CSP sandbox, version.
// The skill over MCP (skillMcp, once at start, after those checks): every member of the verified archive is read and checked
// against the file list of the signed manifest (size and SHA-256), and the YAML header generated from the repository's SKILL.md
// (skill-bundle.gen.ts: the edge has no YAML parser) is used only when the signed SKILL.md has the digest it was generated
// from. The texts stay in memory by skill:// address: resources/read and skills/* (mcp.ts) serve only these, never a read
// from disk per request. Anything wrong here switches only the skill over MCP off: the skill routes keep serving.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { inflateRawSync } from "node:zlib";
import type { EdgeEvents } from "@memory/edge-core";
import { parsePublicKeyLine, SshSigError, verifySshSig } from "@memory/wire/common";
import { SKILL_FRONTMATTER, SKILL_MD_SHA256, SKILL_NAME, SKILL_NAMESPACE } from "./skill-bundle.gen.ts";
import { sha256hex } from "./util.ts";

// Name and signing namespace — from the skill package description (contracts/skills/bundle.json), generated into
// skill-bundle.gen.ts by tools/edge/skill-bundle.mjs: the edge does not import @memory/shared.
export { SKILL_NAME, SKILL_NAMESPACE };
/** Files of the skill folder. */
export const SKILL_FILES = { zip: `${SKILL_NAME}.zip`, md: "SKILL.md", manifest: "manifest.json", sig: "manifest.json.sig" } as const;
/** The largest skill file the process reads (the archive is hundreds of KiB). */
const MAX_FILE = 8 * 1024 * 1024;

export interface SkillBytes { zip: Uint8Array; md: Uint8Array; manifest: Uint8Array; sig: Uint8Array }
/** The skill entry of the Skills extension (SEP-2640): the address of SKILL.md, its YAML header as JSON, every file. */
export interface SkillEntry {
  uri: string;
  frontmatter: Readonly<Record<string, unknown>>;
  resources: ReadonlyArray<{ uri: string; digest: string; size: number }>;
}
/** The skill over MCP: the entry and the text of every file by address — or why it is off (the file and a code). */
export type SkillMcp = { ok: true; entry: SkillEntry; texts: ReadonlyMap<string, string> } | { ok: false; file: string; problem: string };
export type SkillState = { ok: true; version: string; bytes: SkillBytes; mcp: SkillMcp } | { ok: false; file: string; problem: string };
/** Address prefix of the skill's files over MCP (contracts/skills/bundle.json uri_prefix). */
export const SKILL_URI_PREFIX = `skill://${SKILL_NAME}/`;
/** Address of the skill core over MCP. */
export const SKILL_URI = `${SKILL_URI_PREFIX}SKILL.md`;
/** The limits of one skill of the extension (SEP-2640): files and bytes. */
export const SKILL_MAX_FILES = 512;
export const SKILL_MAX_BYTES = 16 * 1024 * 1024;
/** A file path of the skill folder (packages/shared/src/skill.ts SKILL_PATH_RE): plain segments, a .md file. */
const SKILL_PATH_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*(\/[A-Za-z0-9][A-Za-z0-9._-]*)*\.md$/;
const DIGEST_RE = /^sha256:[0-9a-f]{64}$/;

export interface Manifest {
  name?: unknown; version?: unknown;
  files?: Array<{ path?: unknown; uri?: unknown; size?: unknown; digest?: unknown }>;
  archive?: { name?: unknown; size?: unknown; digest?: unknown };
}

class ZipProblem extends Error {}

const u16 = (b: Uint8Array, o: number): number => b[o]! | (b[o + 1]! << 8);
const u32 = (b: Uint8Array, o: number): number => (b[o]! | (b[o + 1]! << 8) | (b[o + 2]! << 16)) + b[o + 3]! * 0x1000000;

/**
 * The files of a zip archive by name: the central directory, then each member from its local header — stored or deflated
 * (node:zlib), at most `maxFiles` members and `maxBytes` declared bytes, each inflated to at most its declared size. No
 * encryption, no zip64, no member twice; folder entries are skipped. Any other shape: ZipProblem. The bytes are checked by
 * their signed digests afterwards: a reader error can refuse an archive, never put other content in.
 */
export function zipFiles(zip: Uint8Array, maxFiles: number, maxBytes: number): Map<string, Uint8Array> {
  const need = (ok: boolean, what: string): void => { if (!ok) throw new ZipProblem(what); };
  let end = -1;
  for (let i = zip.byteLength - 22; i >= Math.max(0, zip.byteLength - 22 - 0xffff); i--) if (u32(zip, i) === 0x06054b50) { end = i; break; }
  need(end >= 0, "no end of central directory");
  const count = u16(zip, end + 10), cdSize = u32(zip, end + 12), cdAt = u32(zip, end + 16);
  need(u16(zip, end + 4) === 0 && u16(zip, end + 6) === 0 && u16(zip, end + 8) === count, "a multi-part archive");
  need(count <= maxFiles && cdAt + cdSize <= end, "central directory");
  const out = new Map<string, Uint8Array>();
  let at = cdAt, declared = 0;
  const names = new TextDecoder("utf-8", { fatal: true });
  for (let n = 0; n < count; n++) {
    need(at + 46 <= cdAt + cdSize && u32(zip, at) === 0x02014b50, "central directory entry");
    const flags = u16(zip, at + 8), method = u16(zip, at + 10), packed = u32(zip, at + 20), size = u32(zip, at + 24);
    const nameLen = u16(zip, at + 28), local = u32(zip, at + 42);
    need(at + 46 + nameLen <= cdAt + cdSize, "entry name");
    const name = names.decode(zip.subarray(at + 46, at + 46 + nameLen));
    at += 46 + nameLen + u16(zip, at + 30) + u16(zip, at + 32);
    if (name.endsWith("/")) continue;
    need((flags & 1) === 0 && (method === 0 || method === 8), "an encrypted member or an unknown method");
    need(packed !== 0xffffffff && size !== 0xffffffff && local !== 0xffffffff, "zip64");
    need(!out.has(name), "a member twice");
    declared += size;
    need(declared <= maxBytes, "too large");
    need(local + 30 <= cdAt && u32(zip, local) === 0x04034b50, "local header");
    const from = local + 30 + u16(zip, local + 26) + u16(zip, local + 28);
    need(from + packed <= cdAt, "member data");
    const data = zip.subarray(from, from + packed);
    let bytes: Uint8Array;
    try {
      bytes = method === 0 ? data : inflateRawSync(data, { maxOutputLength: Math.max(1, size) });
    } catch {
      throw new ZipProblem("inflate");
    }
    need(bytes.byteLength === size, "member size");
    out.set(name, new Uint8Array(bytes));
  }
  return out;
}

/**
 * The skill over MCP from a skill whose signature and digests passed (verifySkill): the generated header belongs to the
 * signed SKILL.md (its digest is SKILL_MD_SHA256), every member of the archive (`<name>/<path>`) is a file of the signed
 * manifest's list with its size and digest, and the list is every member — at most 512 files and 16 MiB, each a .md
 * file of UTF-8 text. The entry's resources are the manifest's list in its order.
 */
export function skillMcp(m: Readonly<Manifest>, zip: Uint8Array): SkillMcp {
  const list = m.files ?? [];
  const md = list.find((f) => f.path === "SKILL.md");
  if (md?.digest !== `sha256:${SKILL_MD_SHA256}` || SKILL_FRONTMATTER.name !== SKILL_NAME) return { ok: false, file: SKILL_FILES.md, problem: "frontmatter" };
  if (list.length > SKILL_MAX_FILES) return { ok: false, file: SKILL_FILES.manifest, problem: "too_large" };
  for (const f of list) {
    if (typeof f.path !== "string" || !SKILL_PATH_RE.test(f.path) || f.uri !== `${SKILL_URI_PREFIX}${f.path}`
        || typeof f.digest !== "string" || !DIGEST_RE.test(f.digest) || !Number.isSafeInteger(f.size) || (f.size as number) < 0)
      return { ok: false, file: SKILL_FILES.manifest, problem: "format" };
  }
  let members: Map<string, Uint8Array>;
  try {
    members = zipFiles(zip, SKILL_MAX_FILES, SKILL_MAX_BYTES);
  } catch {
    // ZipProblem, or a name that is not UTF-8: the archive is refused, the start goes on
    return { ok: false, file: SKILL_FILES.zip, problem: "archive" };
  }
  const texts = new Map<string, string>();
  const decode = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
  for (const f of list) {
    const bytes = members.get(`${SKILL_NAME}/${f.path as string}`);
    if (!bytes || texts.has(f.uri as string) || bytes.byteLength !== f.size || `sha256:${sha256hex(bytes)}` !== f.digest)
      return { ok: false, file: f.path as string, problem: "digest" };
    try {
      texts.set(f.uri as string, decode.decode(bytes));
    } catch {
      return { ok: false, file: f.path as string, problem: "utf8" };
    }
  }
  if (members.size !== texts.size) return { ok: false, file: SKILL_FILES.zip, problem: "extra_member" };
  return {
    ok: true, texts,
    entry: { uri: SKILL_URI, frontmatter: SKILL_FRONTMATTER, resources: list.map((f) => ({ uri: f.uri as string, digest: f.digest as string, size: f.size as number })) },
  };
}

/** Check the skill files with the signing key of the anchors. An error names the file and why (a code without values). */
export function verifySkill(b: SkillBytes, signingPub: string | null): SkillState {
  if (!signingPub) return { ok: false, file: SKILL_FILES.sig, problem: "no_signing_key" };
  try {
    verifySshSig(b.manifest, Buffer.from(b.sig).toString("utf8"), SKILL_NAMESPACE, [parsePublicKeyLine(signingPub)]);
  } catch (e) {
    return { ok: false, file: SKILL_FILES.sig, problem: e instanceof SshSigError ? e.code : "sshsig" };
  }
  let m: Manifest;
  try {
    m = JSON.parse(Buffer.from(b.manifest).toString("utf8")) as Manifest;
  } catch {
    return { ok: false, file: SKILL_FILES.manifest, problem: "json" };
  }
  if (m.name !== SKILL_NAME || typeof m.version !== "string" || !/^\d+\.\d+\.\d+$/.test(m.version)) return { ok: false, file: SKILL_FILES.manifest, problem: "format" };
  if (m.archive?.digest !== `sha256:${sha256hex(b.zip)}` || m.archive?.size !== b.zip.byteLength) return { ok: false, file: SKILL_FILES.zip, problem: "digest" };
  const md = (m.files ?? []).find((f) => f.path === "SKILL.md");
  if (!md || md.digest !== `sha256:${sha256hex(b.md)}` || md.size !== b.md.byteLength) return { ok: false, file: SKILL_FILES.md, problem: "digest" };
  return { ok: true, version: m.version, bytes: b, mcp: skillMcp(m, b.zip) };
}

/** Read the skill folder and check it. No folder in the settings, or a missing file: not ok. */
export function loadSkill(dir: string | undefined, signingPub: string | null, read: (file: string) => Uint8Array = (f) => readFileSync(f)): SkillState {
  if (!dir) return { ok: false, file: "skill_dir", problem: "not_configured" };
  const bytes: Partial<SkillBytes> = {};
  for (const [k, name] of Object.entries(SKILL_FILES) as Array<[keyof SkillBytes, string]>) {
    try {
      const got = read(join(dir, name));
      if (got.byteLength > MAX_FILE) return { ok: false, file: name, problem: "too_large" };
      bytes[k] = new Uint8Array(got);
    } catch {
      return { ok: false, file: name, problem: "missing" };
    }
  }
  return verifySkill(bytes as SkillBytes, signingPub);
}

/**
 * The start events of the skill: no signature or a mismatch — skill_sig_bad {file} (the routes answer 503, the on-call is
 * paged); a skill that passed but is not offered over MCP — one log line skill_mcp_off {file, problem}, no alert: the routes
 * and the tools are unaffected.
 */
export function reportSkill(events: Pick<EdgeEvents, "emit">, skill: SkillState): void {
  if (!skill.ok) events.emit("error", "skill_sig_bad", { file: skill.file });
  else if (!skill.mcp.ok) events.emit("warn", "skill_mcp_off", { file: skill.mcp.file, problem: skill.mcp.problem });
}

/** Weak If-None-Match comparison (RFC 9110 §13.1.2), as at the gateway. */
export function etagMatches(header: string | null, etag: string): boolean {
  if (!header) return false;
  const bare = etag.replace(/^W\//, "");
  return header.split(",").map((t) => t.trim()).some((t) => t === "*" || t.replace(/^W\//, "") === bare);
}

const PATHS: Readonly<Record<string, { key: keyof SkillBytes; type: string; disposition?: string }>> = {
  [`/api/v1/skill/${SKILL_NAME}/SKILL.md`]: { key: "md", type: "text/markdown; charset=utf-8" },
  [`/api/v1/skill/${SKILL_NAME}.zip`]: { key: "zip", type: "application/zip", disposition: `attachment; filename="${SKILL_NAME}.zip"` },
  [`/api/v1/skill/${SKILL_NAME}/manifest.json`]: { key: "manifest", type: "application/json; charset=utf-8" },
  [`/api/v1/skill/${SKILL_NAME}/manifest.json.sig`]: { key: "sig", type: "text/plain; charset=utf-8" },
};
export const isSkillPath = (path: string): boolean => Object.hasOwn(PATHS, path);

/** The skill route answer (GET or HEAD) for the inner path (after the link prefix). Signature not verified: 503 without details. */
export function skillResponse(state: SkillState, req: Request, path: string): Response {
  const spec = PATHS[path];
  if (!spec) return new Response("Not Found\n", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  if (!state.ok) return new Response("Service Unavailable\n", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  const bytes = state.bytes[spec.key];
  const etag = `"sha256-${sha256hex(bytes)}"`;
  const headers: Record<string, string> = {
    // the address carries the sign-in link (contracts/edge/links.md 10): no shared cache keeps it, no Referer leaves with it
    ETag: etag, "Cache-Control": "private, no-cache", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox", "X-Skill-Version": state.version,
  };
  if (etagMatches(req.headers.get("if-none-match"), etag)) return new Response(null, { status: 304, headers });
  const full = { ...headers, "Content-Type": spec.type, "Content-Length": String(bytes.byteLength), ...(spec.disposition ? { "Content-Disposition": spec.disposition } : {}) };
  return new Response(req.method === "HEAD" ? null : new Uint8Array(bytes), { status: 200, headers: full });
}
