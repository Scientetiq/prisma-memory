#!/usr/bin/env node
// Wires every language file of the interface catalogues into its area's index.ts. Idempotent.
//
//   node tools/i18n/wire-catalogs.mjs [--dir <messages dir>] [--registry <file>|none] [--check] [--quiet]
//
// For every area and every language whose <lang>.ts exists, index.ts gets `import * as <lang> from "./<lang>";`
// (in registry order, after the languages before it) and `<lang>: <lang>.X` in every `localized({ en: en.X, … })`
// call and every object literal keyed by language (`{ en: en.a.b, ru: ru.a.b }`), a line in every language-keyed
// list (lines that differ from the English line only by the language) and a term in every `v === en.P || v === ru.P`
// chain. A file with anything else that names a language namespace and still needs a change is left as it is and
// printed with the reason. --check changes nothing and exits 1 when a file would change or cannot be wired.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_DIR, ToolError, areaLangs, languageList, listAreas } from "./lib/catalogs.mjs";

const ID = "[A-Za-z_$][A-Za-z0-9_$]*";
const LOCALIZED = /localized\(\{([^{}()]*)\}\)/g;
const LANG_OBJECT = new RegExp(`\\{(\\s*en:\\s*en\\.${ID}(?:\\.${ID})*\\s*(?:,\\s*${ID}:\\s*${ID}\\.${ID}(?:\\.${ID})*\\s*)*,?\\s*)\\}`, "g");
const CHAIN = new RegExp(`(${ID}) === en\\.([\\w$.\\[\\]]+)((?:\\s*\\|\\|\\s*\\1 === ${ID}\\.\\2)+)`, "g");

export function parseArgs(argv) {
  const o = { dir: DEFAULT_DIR, check: false, quiet: false, registry: undefined };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => {
      const v = argv[++i];
      if (v === undefined) throw new ToolError(`${a} needs a value`);
      return v;
    };
    if (a === "--dir") o.dir = path.resolve(val());
    else if (a === "--registry") { const v = val(); o.registry = v === "none" ? false : path.resolve(v); }
    else if (a === "--check") o.check = true;
    else if (a === "--quiet") o.quiet = true;
    else if (a === "-h" || a === "--help") o.help = true;
    else throw new ToolError(`unknown option: ${a}`);
  }
  return o;
}

const nsOf = (lang) => lang.replace(/[^A-Za-z0-9_$]/g, "_");
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Rewrites one index.ts. order: all language codes in registry order (en first); present: codes with a file.
 * Returns { text, changed } or { unsafe: reason }.
 */
export function wireIndex(src, order, present) {
  const langs = order.filter((l) => l === "en" || present.has(l));
  const extra = langs.filter((l) => l !== "en");
  let text = src;

  // 1. Imports.
  const importRe = (l) => new RegExp(`^import \\* as ${escapeRe(nsOf(l))} from "\\./${escapeRe(l)}";[ \\t]*$`, "m");
  if (!importRe("en").test(text)) return { unsafe: 'no line `import * as en from "./en";`' };
  for (const l of extra) {
    if (importRe(l).test(text)) continue;
    const before = langs.slice(0, langs.indexOf(l)).reverse().find((p) => importRe(p).test(text));
    const m = importRe(before).exec(text);
    const at = m.index + m[0].length;
    text = `${text.slice(0, at)}\nimport * as ${nsOf(l)} from "./${l}";${text.slice(at)}`;
  }

  // 2. localized({ en: en.X, ru: ru.X }) calls, then every other object literal keyed by language ({ en: en.a.b, … }).
  let bad = null;
  text = text.replace(LOCALIZED, (whole, body) => {
    const r = rewriteEntries(body, langs);
    if (r.bad) { bad ??= `a localized() call ${r.bad}: ${whole.replace(/\s+/g, " ")}`; return whole; }
    return r.body === null ? whole : `localized({${r.body}})`;
  });
  if (bad) return { unsafe: bad };
  text = text.replace(LANG_OBJECT, (whole, body) => {
    const r = rewriteEntries(body, langs);
    return r.bad || r.body === null ? whole : `{${r.body}}`;
  });

  // 3. Language-keyed lists: lines right after an English line that equal it with "en"/en. replaced by a language.
  const lines = text.split("\n");
  const others = order.filter((l) => l !== "en");
  for (let i = 0; i < lines.length; i++) {
    const enLine = lines[i];
    if (!/"en"/.test(enLine) || !/(?<![\w$.])en\./.test(enLine)) continue;
    const block = [];
    let j = i + 1;
    for (; j < lines.length; j++) {
      const l = others.find((k) => lines[j] === variant(enLine, k));
      if (!l) break;
      block.push(l);
    }
    if (!block.length) continue;
    const want = [...extra, ...block.filter((l) => !extra.includes(l))];
    lines.splice(i + 1, block.length, ...want.map((l) => variant(enLine, l)));
    i += want.length;
  }
  text = lines.join("\n");

  // 4. Comparison chains: `v === en.P || v === ru.P` gets `|| v === de.P` for every other language.
  text = text.replace(CHAIN, (whole, v, p, rest) => {
    const has = [...rest.matchAll(new RegExp(`\\|\\|\\s*${escapeRe(v)} === (${ID})\\.`, "g"))].map((m) => m[1]);
    const missing = extra.map(nsOf).filter((l) => !has.includes(l));
    if (!missing.length) return whole;
    const ordered = [...extra.map(nsOf), ...has.filter((h) => !extra.map(nsOf).includes(h))];
    return `${v} === en.${p}${ordered.map((l) => ` || ${v} === ${l}.${p}`).join("")}`;
  });

  // 5. Anything else that names a language namespace is not ours to guess: such a file is left as it is.
  if (text !== src) {
    const stray = strayRef(text, order);
    if (stray) return { unsafe: stray };
  }
  return { text, changed: text !== src };
}

/**
 * Entries `lang: lang.path` of an object literal body put in language order. Returns { body } (null when nothing
 * changes) or { bad: reason }.
 */
function rewriteEntries(body, langs) {
  const entries = body.split(",").map((s) => s.trim()).filter(Boolean);
  const parsed = entries.map((e) => new RegExp(`^(${ID}):\\s*(${ID})\\.(${ID}(?:\\.${ID})*)$`).exec(e));
  if (parsed.some((p) => !p)) return { bad: "that is not { lang: lang.X, … }" };
  const member = parsed[0][3];
  if (parsed.some((p) => p[1] !== p[2] || p[3] !== member)) return { bad: "that mixes constants or namespaces" };
  const have = parsed.map((p) => p[1]);
  if (have[0] !== "en") return { bad: "that does not start with en" };
  const ns = langs.map(nsOf);
  const want = [...ns, ...have.filter((h) => !ns.includes(h))];
  if (want.length === have.length && want.every((w, i) => w === have[i])) return { body: null };
  if (!body.includes("\n")) return { body: ` ${want.map((w) => `${w}: ${w}.${member}`).join(", ")} ` };
  const indent = /\n([ \t]*)\S/.exec(body)?.[1] ?? "  ";
  const close = /\n([ \t]*)$/.exec(body)?.[1] ?? "";
  const trailing = /,\s*$/.test(body);
  return { body: `\n${want.map((w) => `${indent}${w}: ${w}.${member}`).join(",\n")}${trailing ? "," : ""}\n${close}` };
}

function variant(line, l) {
  return line.replace(/"en"/g, `"${l}"`).replace(/(?<![\w$.])en\./g, `${nsOf(l)}.`);
}

/** The first reference to a non-English namespace outside the shapes this tool rewrites, or null. */
function strayRef(text, order) {
  const others = order.filter((l) => l !== "en").map(nsOf);
  const lineSet = new Set(text.split("\n"));
  const rest = text.replace(LOCALIZED, "").replace(LANG_OBJECT, "").replace(CHAIN, "").split("\n");
  for (const [n, line] of rest.entries()) {
    if (/^\s*(\/\/|\*|\/\*)/.test(line) || /^import /.test(line)) continue;
    const named = others.filter((ns) => new RegExp(`(?<![\\w$.])${escapeRe(ns)}\\.`).test(line));
    if (!named.length) continue;
    const enLine = named.reduce((acc, ns) => acc.replace(new RegExp(`"${escapeRe(ns)}"`, "g"), '"en"').replace(new RegExp(`(?<![\\w$.])${escapeRe(ns)}\\.`, "g"), "en."), line);
    if (named.length === 1 && lineSet.has(enLine)) continue;
    return `line ${n + 1} names a language namespace in a shape this tool does not rewrite: ${line.trim()}`;
  }
  return null;
}

export function wireAll(opts) {
  const areas = listAreas(opts.dir);
  const { codes } = languageList(opts.dir, areas, opts.registry);
  const order = ["en", ...codes.filter((c) => c !== "en")];
  const res = { changed: [], unsafe: [], unchanged: 0, noIndex: [] };
  for (const area of areas) {
    const file = path.join(opts.dir, area, "index.ts");
    if (!fs.existsSync(file)) { res.noIndex.push(area); continue; }
    const present = new Set(areaLangs(opts.dir, area));
    for (const l of present) if (!order.includes(l)) order.push(l);
    const src = fs.readFileSync(file, "utf8");
    const r = wireIndex(src, order, present);
    if (r.unsafe) { res.unsafe.push({ area, file, reason: r.unsafe }); continue; }
    if (!r.changed) { res.unchanged++; continue; }
    res.changed.push({ area, file });
    if (!opts.check) fs.writeFileSync(file, r.text);
  }
  return res;
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (e) {
    process.stderr.write(`wire-catalogs: ${e.message}\n`);
    process.exit(2);
  }
  if (opts.help) {
    process.stdout.write(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 12).map((l) => l.replace(/^\/\/ ?/, "")).join("\n") + "\n");
    return;
  }
  const res = wireAll(opts);
  const rel = (f) => {
    const r = path.relative(process.cwd(), f);
    return r && !r.startsWith("..") ? r : f;
  };
  if (!opts.quiet) for (const c of res.changed) process.stdout.write(`${opts.check ? "would change" : "changed"}\t${rel(c.file)}\n`);
  for (const u of res.unsafe) process.stdout.write(`not wired\t${rel(u.file)}\t${u.reason}\n`);
  process.stderr.write(`wire-catalogs: ${res.changed.length} ${opts.check ? "to change" : "changed"}, ${res.unchanged} up to date, ${res.unsafe.length} not wired\n`);
  process.exitCode = res.unsafe.length || (opts.check && res.changed.length) ? 1 : 0;
}

if ((() => { try { return fs.realpathSync(process.argv[1] ?? "") === fs.realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } })()) {
  try {
    main();
  } catch (e) {
    process.stderr.write(`wire-catalogs: ${e instanceof ToolError ? e.message : e?.stack ?? e}\n`);
    process.exit(2);
  }
}
