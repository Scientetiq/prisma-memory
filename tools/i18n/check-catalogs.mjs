#!/usr/bin/env node
// Checks the translated interface catalogues against the English ones, key by key.
//
//   node tools/i18n/check-catalogs.mjs [--dir <messages dir>] [--lang de,fr] [--area a,b] [--errors-only]
//                                      [--out <file.tsv>] [--allow <file>] [--registry <file>|none] [--quiet]
//
// TSV rows (area, lang, key, level, rule, en, text) go to stdout or to --out; the summary per language goes to stderr.
// Exit code: 0 without errors, 1 with errors, 2 when the tool cannot run.
// A function parameter named `product` carries the name of the system: a translation may leave it out (a language that
// cannot put an arbitrary name after a preposition says the sentence without it); English must show it.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_DIR, ToolError, areaLangs, languageList, listAreas, loadArea } from "./lib/catalogs.mjs";
import { functionParams } from "./lib/params.mjs";
import { compareCatalog, countLeaves, loadAllowList } from "./lib/rules.mjs";
import { SETTING_LABELS_AREA, readSettingLabels, settingLabelsSource } from "./lib/setting-labels-source.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_ALLOW = path.join(here, "same-as-english.txt");
export const TSV_HEADER = ["area", "lang", "key", "level", "rule", "en", "text"];

export function parseArgs(argv) {
  const o = { dir: DEFAULT_DIR, lang: null, area: null, errorsOnly: false, out: null, allow: DEFAULT_ALLOW, quiet: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => {
      const v = argv[++i];
      if (v === undefined) throw new ToolError(`${a} needs a value`);
      return v;
    };
    if (a === "--dir") o.dir = path.resolve(val());
    else if (a === "--lang") o.lang = val().split(",").map((s) => s.trim()).filter(Boolean);
    else if (a === "--area") o.area = val().split(",").map((s) => s.trim()).filter(Boolean);
    else if (a === "--errors-only") o.errorsOnly = true;
    else if (a === "--out") o.out = path.resolve(val());
    else if (a === "--allow") o.allow = path.resolve(val());
    else if (a === "--registry") { const v = val(); o.registry = v === "none" ? false : path.resolve(v); }
    else if (a === "--quiet") o.quiet = true;
    else if (a === "-h" || a === "--help") o.help = true;
    else throw new ToolError(`unknown option: ${a}`);
  }
  return o;
}

function newStats() {
  return { areas: 0, withFile: 0, loadFailed: 0, keys: 0, functions: 0, probed: 0, unprobed: 0, errors: 0, warnings: 0, rules: {} };
}

/**
 * Runs the check. Returns { langs, areas, issues: [{area, lang, ...issue}], stats: {lang: stats}, missingFiles: {lang: [area]} }.
 */
export async function checkCatalogs(opts) {
  const all = listAreas(opts.dir);
  const areas = opts.area ? all.filter((a) => opts.area.includes(a)) : all;
  if (opts.area) for (const a of opts.area) if (!all.includes(a)) throw new ToolError(`no area ${a} in ${opts.dir}`);
  const { codes, registry } = languageList(opts.dir, all, opts.registry);
  const langs = (opts.lang ?? codes).filter((l) => l !== "en");
  const allow = loadAllowList(opts.allow);
  const stats = Object.fromEntries(langs.map((l) => [l, newStats()]));
  const missingFiles = Object.fromEntries(langs.map((l) => [l, []]));
  const issues = [];
  const enTexts = {};

  for (const area of areas) {
    const present = new Set(areaLangs(opts.dir, area));
    const todo = langs.filter((l) => present.has(l));
    for (const l of langs) {
      stats[l].areas++;
      if (!present.has(l)) missingFiles[l].push(area);
    }
    if (!todo.length && !opts.countEnglish) continue;
    const { modules, errors } = await loadArea(opts.dir, area, todo);
    // setting labels: the English source is the table of lib/setting-labels.ts; an overlay may hold any subset of it
    const labelsSource = area === SETTING_LABELS_AREA ? settingLabelsSource(opts.dir) : null;
    if (labelsSource) modules.en = readSettingLabels(labelsSource);
    if (modules.en) enTexts[area] = countLeaves(modules.en);
    const params = modules.en && !labelsSource ? functionParams(path.join(opts.dir, area, "en.ts")) : new Map();
    for (const l of todo) {
      const s = stats[l];
      s.withFile++;
      const loadErr = errors[l] ?? errors.en ?? (!modules[l] ? errors._ : undefined);
      if (loadErr || !modules[l] || !modules.en) {
        s.loadFailed++;
        (s.loadFailedAreas ??= []).push(area);
        issues.push({ area, lang: l, key: `${l}.ts`, level: "error", rule: "load", en: errors.en ? `en.ts: ${errors.en}` : "", text: loadErr ?? "not loaded" });
        continue;
      }
      for (const i of compareCatalog({ lang: l, en: modules.en, tr: modules[l], params, allow, stats: s })) {
        // a label or option an overlay leaves out is shown in English: a warning, not an error
        issues.push({ area, lang: l, ...i, ...(labelsSource && i.rule === "missing" ? { level: "warning" } : {}) });
      }
    }
  }
  for (const i of issues) {
    const s = stats[i.lang];
    if (i.level === "error") s.errors++;
    else s.warnings++;
    const r = (s.rules[i.rule] ??= { error: 0, warning: 0 });
    r[i.level]++;
  }
  return { langs, areas, registry, issues, stats, missingFiles, enTexts };
}

const cell = (v) => String(v ?? "").replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r?\n/g, "\\n");

export function toTsv(issues) {
  return [TSV_HEADER.join("\t"), ...issues.map((i) => TSV_HEADER.map((h) => cell(i[h])).join("\t"))].join("\n") + "\n";
}

export function summaryText(res) {
  const lines = [];
  for (const l of res.langs) {
    const s = res.stats[l];
    const rules = Object.entries(s.rules).sort((a, b) => b[1].error + b[1].warning - a[1].error - a[1].warning)
      .map(([r, c]) => `${r} ${c.error ? `${c.error}E` : ""}${c.error && c.warning ? "/" : ""}${c.warning ? `${c.warning}W` : ""}`);
    lines.push(`${l}: ${s.withFile}/${s.areas} areas with a file${s.loadFailed ? ` (${s.loadFailed} not loadable)` : ""}, ${s.keys} keys, `
      + `${s.functions} functions (${s.probed} probed, ${s.unprobed} not probed): ${s.errors} errors, ${s.warnings} warnings`
      + (rules.length ? `\n    ${rules.join("; ")}` : ""));
  }
  if (!res.registry) lines.push("(no contracts/i18n/languages.json found: languages taken from the files)");
  return lines.join("\n");
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (e) {
    process.stderr.write(`check-catalogs: ${e.message}\n`);
    process.exit(2);
  }
  if (opts.help) {
    process.stdout.write(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 9).map((l) => l.replace(/^\/\/ ?/, "")).join("\n") + "\n");
    return;
  }
  const res = await checkCatalogs(opts);
  const shown = opts.errorsOnly ? res.issues.filter((i) => i.level === "error") : res.issues;
  const tsv = toTsv(shown);
  if (opts.out) fs.writeFileSync(opts.out, tsv);
  else if (!opts.quiet) process.stdout.write(tsv);
  process.stderr.write(summaryText(res) + "\n");
  process.exitCode = res.issues.some((i) => i.level === "error") ? 1 : 0;
}

if ((() => { try { return fs.realpathSync(process.argv[1] ?? "") === fs.realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } })()) {
  main().catch((e) => {
    process.stderr.write(`check-catalogs: ${e instanceof ToolError ? e.message : e?.stack ?? e}\n`);
    process.exit(2);
  });
}
