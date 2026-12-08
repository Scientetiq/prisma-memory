#!/usr/bin/env node
// Coverage of the interface languages as Markdown, for release notes.
//
//   node tools/i18n/coverage.mjs [--dir <messages dir>] [--lang de,fr] [--registry <file>|none] [--allow <file>]
//                                [--out <file.md>]
//
// Per language: areas with a file and without, texts covered out of the English total, errors, warnings by rule.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_ALLOW, checkCatalogs } from "./check-catalogs.mjs";
import { DEFAULT_DIR, ToolError } from "./lib/catalogs.mjs";

export function parseArgs(argv) {
  const o = { dir: DEFAULT_DIR, lang: null, area: null, allow: DEFAULT_ALLOW, out: null, registry: undefined };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => {
      const v = argv[++i];
      if (v === undefined) throw new ToolError(`${a} needs a value`);
      return v;
    };
    if (a === "--dir") o.dir = path.resolve(val());
    else if (a === "--lang") o.lang = val().split(",").map((s) => s.trim()).filter(Boolean);
    else if (a === "--registry") { const v = val(); o.registry = v === "none" ? false : path.resolve(v); }
    else if (a === "--allow") o.allow = path.resolve(val());
    else if (a === "--out") o.out = path.resolve(val());
    else if (a === "-h" || a === "--help") o.help = true;
    else throw new ToolError(`unknown option: ${a}`);
  }
  return o;
}

const pct = (a, b) => (b ? `${Math.floor((1000 * a) / b) / 10} %` : "–");

export function coverageMarkdown(res) {
  const names = Object.fromEntries((res.registry?.languages ?? []).map((l) => [l.code, l.name]));
  const enTotal = Object.values(res.enTexts).reduce((a, b) => a + b, 0);
  const out = ["# Interface languages: coverage", "",
    `English: ${res.areas.length} areas, ${enTotal} texts (strings, functions and plural forms).`, "",
    "| Language | Areas with a file | Texts covered | Errors | Warnings |", "|---|---:|---:|---:|---:|"];
  const detail = [];
  for (const l of res.langs) {
    const s = res.stats[l];
    const failed = new Set(s.loadFailedAreas ?? []);
    const missingKeys = res.issues.filter((i) => i.lang === l && i.rule === "missing").reduce((n, i) => n + (i.texts ?? 0), 0);
    const covered = res.areas.filter((a) => !res.missingFiles[l].includes(a) && !failed.has(a))
      .reduce((n, a) => n + (res.enTexts[a] ?? 0), 0) - missingKeys;
    const label = names[l] ? `${names[l]} (\`${l}\`)` : `\`${l}\``;
    out.push(`| ${label} | ${s.withFile} / ${s.areas} | ${covered} / ${enTotal} (${pct(covered, enTotal)}) | ${s.errors} | ${s.warnings} |`);
    detail.push("", `## ${label}`, "");
    const without = res.missingFiles[l];
    detail.push(without.length ? `Areas without a file (${without.length}): ${without.map((a) => `\`${a}\``).join(", ")}.` : "Every area has a file.");
    if (failed.size) detail.push("", `Files that do not load (${failed.size}): ${[...failed].map((a) => `\`${a}\``).join(", ")}.`);
    const rules = Object.entries(s.rules).sort((a, b) => a[0].localeCompare(b[0]));
    if (rules.length) {
      detail.push("", "| Rule | Errors | Warnings |", "|---|---:|---:|");
      for (const [r, c] of rules) detail.push(`| ${r} | ${c.error} | ${c.warning} |`);
    } else detail.push("", "No errors and no warnings.");
  }
  return [...out, ...detail, ""].join("\n");
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (e) {
    process.stderr.write(`coverage: ${e.message}\n`);
    process.exit(2);
  }
  if (opts.help) {
    process.stdout.write(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 8).map((l) => l.replace(/^\/\/ ?/, "")).join("\n") + "\n");
    return;
  }
  const res = await checkCatalogs({ ...opts, countEnglish: true });
  const md = coverageMarkdown(res);
  if (opts.out) fs.writeFileSync(opts.out, md);
  else process.stdout.write(md);
}

if ((() => { try { return fs.realpathSync(process.argv[1] ?? "") === fs.realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } })()) {
  main().catch((e) => {
    process.stderr.write(`coverage: ${e instanceof ToolError ? e.message : e?.stack ?? e}\n`);
    process.exit(2);
  });
}
