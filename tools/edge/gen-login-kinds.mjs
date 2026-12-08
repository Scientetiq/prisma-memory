#!/usr/bin/env node
// Generates packages/wire/src/common/login-kinds.ts from the two registry tables of contracts/edge/login-check.md
// («Request kind registry»: number, name, stage; «`mfa_level` registry»). The contract checks compare them with
// contracts/schema/enums.json; here only «generated = contract» is checked.
// Run: node tools/edge/gen-login-kinds.mjs [--check]. With --check nothing is written and a difference fails.
import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SRC = `${ROOT}contracts/edge/login-check.md`;
const OUT = `${ROOT}packages/wire/src/common/login-kinds.ts`;

/** Markdown section from the heading «## <title>» to the next «## ». */
function section(md, title) {
  const start = md.indexOf(`## ${title}`);
  if (start < 0) throw new Error(`login-check.md: no section "${title}"`);
  const rest = md.slice(start + 3 + title.length);
  const end = rest.search(/^## /m);
  return end < 0 ? rest : rest.slice(0, end);
}

/** Parses the registries of the contract. */
export function parseLoginCheck(md) {
  const kinds = [];
  for (const m of section(md, "Request kind registry").matchAll(/^\|\s*(\d+)\s*\|\s*`([a-z_]+)`\s*\|\s*([^|]+?)\s*\|/gm)) {
    kinds.push({ id: Number(m[1]), name: m[2], stage: m[3] });
  }
  const levels = [...section(md, "`mfa_level` registry").matchAll(/^\|\s*`([a-z_]+)`\s*\|/gm)].map((m) => m[1]);
  if (kinds.length === 0 || levels.length === 0) throw new Error("login-check.md: the registry is empty");
  kinds.forEach((k, i) => {
    if (k.id !== i + 1) throw new Error(`login-check.md: kind numbers run consecutively from 1 (kind ${k.name} — ${k.id})`);
    if (k.id > 255) throw new Error("login-check.md: the kind number is one byte of AAD");
  });
  if (new Set(kinds.map((k) => k.name)).size !== kinds.length) throw new Error("login-check.md: a kind name repeats");
  if (new Set(levels).size !== levels.length) throw new Error("login-check.md: an mfa_level value repeats");
  return { kinds, levels };
}

export function genLoginKinds({ kinds, levels }) {
  return [
    "// Generated from the login-check contract by the maintainers' generator. Do not edit by hand: a new request kind or",
    "// factor level is added to the contract registry (and to contracts/schema/enums.json) and this file is regenerated.",
    "",
    "/** Registry of login-check request kinds: the number is the AAD byte and the login.checks.kind column value. */",
    `export const LOGIN_KINDS = [\n${kinds.map((k) => `  { id: ${k.id}, name: ${JSON.stringify(k.name)}, stage: ${JSON.stringify(k.stage)} },`).join("\n")}\n] as const;`,
    "export type LoginKindName = (typeof LOGIN_KINDS)[number][\"name\"];",
    "export type LoginKindId = (typeof LOGIN_KINDS)[number][\"id\"];",
    "",
    "/** Kind name to number. */",
    `export const LOGIN_KIND_IDS = { ${kinds.map((k) => `${k.name}: ${k.id}`).join(", ")} } as const satisfies Record<LoginKindName, LoginKindId>;`,
    "",
    "/** Registry of second-factor levels. */",
    `export const MFA_LEVELS = ${JSON.stringify(levels)} as const;`,
    "export type MfaLevel = (typeof MFA_LEVELS)[number];",
    "",
  ].join("\n");
}

// Run as a script: compare the realpath of both paths (a symlinked install directory, /var -> /private/var).
const runAsMain = () => { try { return realpathSync(process.argv[1] ?? "") === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } };
if (runAsMain()) {
  const want = genLoginKinds(parseLoginCheck(readFileSync(SRC, "utf8")));
  if (process.argv.includes("--check")) {
    let have = "";
    try {
      have = readFileSync(OUT, "utf8");
    } catch {}
    if (have !== want) {
      console.error("login-kinds.ts is stale: pnpm wire:gen");
      process.exit(1);
    }
    console.log("login-kinds.ts = login-check.md");
  } else {
    writeFileSync(OUT, want);
    console.log("wrote packages/wire/src/common/login-kinds.ts");
  }
}
