#!/usr/bin/env node
// Skill package description for the edge and its tools (contracts/skills/bundle.json): name, folder, signing namespace.
// The description is the only hand-edited place of the skill name; two files are derived from it and written here:
//   - packages/edge-mcp/src/skill-bundle.gen.ts — the edge processes do not import @memory/shared (edge isolation,
//     pnpm edge:check), so edge-mcp gets the name and the namespace from this generated module, and with them the YAML
//     header of the skill's SKILL.md as JSON and the SHA-256 of that SKILL.md: the edge has no YAML parser, so it serves
//     the header (skills/list over MCP) only for a signed copy whose SKILL.md has this digest. A change of SKILL.md makes
//     the module stale;
//   - packages/admin/src/lib/skill-bundle.json — a byte copy for the workplace (its image is built without contracts/).
// The tools that pack, sign and verify the skill read the description here or through @memory/shared.
// The full field rules are those of packages/shared/src/skill-bundle.ts
// (parseSkillBundle); the maintainers' contract checks compare the description with the contracts and the copies.
//   node tools/edge/skill-bundle.mjs --write          write the derived files from the description
//   node tools/edge/skill-bundle.mjs --check          compare them with the description and SKILL.md (exit 1 on a difference)
//   node tools/edge/skill-bundle.mjs --field <name>   print one field of the description (for shell scripts)
import { createHash } from "node:crypto";
import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { relative } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("../../", import.meta.url));
export const BUNDLE_FILE = `${ROOT}contracts/skills/bundle.json`;
export const EDGE_GEN_FILE = `${ROOT}packages/edge-mcp/src/skill-bundle.gen.ts`;
export const ADMIN_COPY_FILE = `${ROOT}packages/admin/src/lib/skill-bundle.json`;
const KEYS = ["name", "dir", "signature_namespace", "uri_prefix", "default_locale"];

/** Check the description (same rules as parseSkillBundle in packages/shared/src/skill-bundle.ts). */
export function parseSkillBundle(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("skill bundle: not a JSON object");
  const extra = Object.keys(data).filter((k) => k !== "$comment" && !KEYS.includes(k));
  if (extra.length) throw new Error(`skill bundle: unknown fields ${extra.join(", ")}`);
  for (const k of KEYS) if (typeof data[k] !== "string") throw new Error(`skill bundle: ${k} is not a string`);
  const b = Object.fromEntries(KEYS.map((k) => [k, data[k]]));
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(b.name) || b.name.length > 64) throw new Error("skill bundle: name — lowercase letters, digits and hyphens, up to 64");
  const segs = b.dir.split("/");
  if (segs[0] !== "contracts" || segs.length < 2 || !segs.slice(1).every((s) => /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(s) && s !== "." && s !== ".."))
    throw new Error("skill bundle: dir — a folder under contracts/, plain segments only");
  if (!/^[A-Za-z0-9][A-Za-z0-9._@-]{0,127}$/.test(b.signature_namespace)) throw new Error("skill bundle: signature_namespace — letters, digits, . _ @ -");
  if (b.uri_prefix !== `skill://${b.name}/`) throw new Error("skill bundle: uri_prefix — skill://<name>/");
  if (!/^[a-z]{2,3}(-[A-Z]{2})?$/.test(b.default_locale)) throw new Error("skill bundle: default_locale — a language code such as en or en-US");
  return b;
}

/** Read and check a description file (by default the one of the repository): missing or not JSON — an error naming it. */
export function readSkillBundle(file = BUNDLE_FILE) {
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    throw new Error(`skill bundle: no ${file}`);
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw new Error(`skill bundle: ${file} is not valid JSON (${e instanceof Error ? e.message : e})`);
  }
  return parseSkillBundle(data);
}

let repo;
/** The description of the repository, read and checked on first use: importing this module reads nothing, so a tool that
 * does not need the skill keeps working with a broken description. */
export const skillBundle = () => (repo ??= Object.freeze(readSkillBundle()));

/**
 * The YAML header of a SKILL.md as an object — the rules of parseSkillFrontmatter in packages/shared/src/skill.ts (the
 * header between the first two --- lines, a mapping with name and description); the name must be the description's.
 * The YAML parser is loaded here, on use: the tools that only read the description need no packages.
 */
export function skillFrontmatter(markdown, b) {
  const head = /^---\n([\s\S]*?)\n---\n/.exec(markdown)?.[1];
  if (head === undefined) throw new Error("skill bundle: SKILL.md has no front matter between the --- lines");
  const data = createRequire(import.meta.url)("yaml").parse(head);
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("skill bundle: the front matter of SKILL.md is not a YAML mapping");
  if (typeof data.name !== "string" || typeof data.description !== "string") throw new Error("skill bundle: the front matter of SKILL.md is missing name and description");
  if (data.name !== b.name) throw new Error(`skill bundle: the front matter name of SKILL.md must be ${b.name}`);
  return data;
}

/** Text of packages/edge-mcp/src/skill-bundle.gen.ts for a description and the bytes of its SKILL.md. */
export function genEdgeSkillBundle(b, md) {
  return [
    "// Generated by tools/edge/skill-bundle.mjs from contracts/skills/bundle.json and the skill's SKILL.md — do not edit by",
    "// hand: node tools/edge/skill-bundle.mjs --write (pnpm edge:check compares the file with both).",
    "/** Skill name: the archive file of the skill folder and the segment of the skill routes. */",
    `export const SKILL_NAME = ${JSON.stringify(b.name)};`,
    "/** Namespace of the manifest signature (SSHSIG, ssh-keygen -Y verify -n). */",
    `export const SKILL_NAMESPACE = ${JSON.stringify(b.signature_namespace)};`,
    "/** The YAML header of the SKILL.md below as JSON: the `frontmatter` of the skill entry over MCP (the edge has no YAML parser). */",
    `export const SKILL_FRONTMATTER: Readonly<Record<string, unknown>> = ${JSON.stringify(skillFrontmatter(Buffer.from(md).toString("utf8"), b), null, 2)};`,
    "/** SHA-256 (hex) of the SKILL.md the header comes from: the edge serves the header only for a signed SKILL.md with this digest. */",
    `export const SKILL_MD_SHA256 = ${JSON.stringify(createHash("sha256").update(md).digest("hex"))};`,
    "",
  ].join("\n");
}

/** SKILL.md of the skill folder of a description, read from the repository root. */
export const skillMarkdownBytes = (b, root = ROOT) => readFileSync(`${root}${b.dir}/SKILL.md`);

/** Files derived from the description of the repository → their wanted bytes (an invalid description is never copied). */
export function derivedFiles() {
  const b = skillBundle();
  return new Map([[EDGE_GEN_FILE, Buffer.from(genEdgeSkillBundle(b, skillMarkdownBytes(b)))], [ADMIN_COPY_FILE, readFileSync(BUNDLE_FILE)]]);
}

/** Derived files that differ from the description (missing ones too), as paths from the repository root. */
export function staleDerivedFiles() {
  const stale = [];
  for (const [file, want] of derivedFiles()) {
    let have = null;
    try { have = readFileSync(file); } catch { /* missing: stale */ }
    if (!have || !have.equals(want)) stale.push(relative(ROOT, file));
  }
  return stale;
}

const runAsMain = () => { try { return realpathSync(process.argv[1] ?? "") === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } };
if (runAsMain()) {
  const argv = process.argv.slice(2);
  try {
    if (argv[0] === "--write" && argv.length === 1) {
      for (const [file, want] of derivedFiles()) writeFileSync(file, want);
      console.log(`written ${[...derivedFiles().keys()].map((f) => relative(ROOT, f)).join(", ")}`);
    } else if (argv[0] === "--check" && argv.length === 1) {
      const stale = staleDerivedFiles();
      if (stale.length) {
        console.error(`${stale.join(", ")} differ from contracts/skills/bundle.json and the skill's SKILL.md — node tools/edge/skill-bundle.mjs --write`);
        process.exit(1);
      }
      console.log(`${[...derivedFiles().keys()].map((f) => relative(ROOT, f)).join(", ")} = contracts/skills/bundle.json`);
    } else if (argv[0] === "--field" && argv.length === 2 && KEYS.includes(argv[1])) {
      process.stdout.write(skillBundle()[argv[1]]);
    } else {
      console.error(`skill-bundle: --write | --check | --field <${KEYS.join("|")}>`);
      process.exit(2);
    }
  } catch (e) {
    console.error(`skill-bundle: ${e instanceof Error ? e.message : e}`);
    process.exit(1);
  }
}
