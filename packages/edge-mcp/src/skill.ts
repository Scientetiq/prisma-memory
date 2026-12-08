// The signed memory skill at the edge. The files come from the skill_dir folder of the settings (the edge kit puts them
// there, signed by tools/release/edge-keys.mjs): prisma-memory.zip, SKILL.md, manifest.json and manifest.json.sig. At start:
//   - the manifest.json signature: SSHSIG ed25519, namespace prisma-memory-skill, checked with skill_signing_pub of the anchors;
//   - the archive and SKILL.md digests match the signed manifest (archive.digest and size, files[SKILL.md].digest and size).
// Anything wrong: the skill routes answer 503 and the event skill_sig_bad {file}; /mcp works. An archive swapped at the edge with
// a matching digest fails: the digest is in the signed manifest, signed with the owner's key, which the edge does not hold.
// Serving as at the gateway (packages/gateway/src/skill-routes.ts): ETag "sha256-…", no-cache, nosniff, CSP sandbox, version.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parsePublicKeyLine, SshSigError, verifySshSig } from "@memory/wire/common";
import { SKILL_NAME, SKILL_NAMESPACE } from "./skill-bundle.gen.ts";
import { sha256hex } from "./util.ts";

// Name and signing namespace — from the skill package description (contracts/skills/bundle.json), generated into
// skill-bundle.gen.ts by tools/edge/skill-bundle.mjs: the edge does not import @memory/shared.
export { SKILL_NAME, SKILL_NAMESPACE };
/** Files of the skill folder. */
export const SKILL_FILES = { zip: `${SKILL_NAME}.zip`, md: "SKILL.md", manifest: "manifest.json", sig: "manifest.json.sig" } as const;
/** The largest skill file the process reads (the archive is hundreds of KiB). */
const MAX_FILE = 8 * 1024 * 1024;

export interface SkillBytes { zip: Uint8Array; md: Uint8Array; manifest: Uint8Array; sig: Uint8Array }
export type SkillState = { ok: true; version: string; bytes: SkillBytes } | { ok: false; file: string; problem: string };

interface Manifest {
  name?: unknown; version?: unknown;
  files?: Array<{ path?: unknown; size?: unknown; digest?: unknown }>;
  archive?: { name?: unknown; size?: unknown; digest?: unknown };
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
  return { ok: true, version: m.version, bytes: b };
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
