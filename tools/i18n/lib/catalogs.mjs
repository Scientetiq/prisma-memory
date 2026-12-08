// Discovery and loading of the interface catalogues: packages/admin/src/messages/<area>/<lang>.ts.
//
// Every area is bundled with esbuild (the one in the repository's node_modules) and imported from a data: URL, so
// nothing is written to disk. If the core of the catalogues does not export pluralOf yet, the bundle gets a shim of it
// built on Intl.PluralRules.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(here, "../../..");
export const DEFAULT_DIR = path.join(REPO_ROOT, "packages/admin/src/messages");

const require = createRequire(import.meta.url);

export class ToolError extends Error {}

export function loadEsbuild() {
  try {
    return require("esbuild");
  } catch {
    throw new ToolError(`the "esbuild" package is not installed next to ${REPO_ROOT}: run pnpm install --frozen-lockfile --offline`);
  }
}

export function loadTypeScript() {
  try {
    return require("typescript");
  } catch {
    throw new ToolError(`the "typescript" package is not installed next to ${REPO_ROOT}: run pnpm install --frozen-lockfile --offline`);
  }
}

const LANG_FILE = /^([a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*)\.ts$/;

function readRegistry(f) {
  const data = JSON.parse(fs.readFileSync(f, "utf8"));
  if (!data || !Array.isArray(data.languages)) throw new ToolError(`${f}: "languages" is not a list`);
  return { file: f, default: data.default ?? "en", languages: data.languages.filter((l) => l && typeof l.code === "string") };
}

/**
 * The language registry. registry: a file path; false or "none" for no registry; undefined to look for
 * contracts/i18n/languages.json in dir and the directories above it. Returns null when there is none.
 */
export function findRegistry(dir, registry) {
  if (registry === false || registry === "none") return null;
  if (typeof registry === "string") {
    if (!fs.existsSync(registry)) throw new ToolError(`no such registry: ${registry}`);
    return readRegistry(registry);
  }
  let d = path.resolve(dir);
  for (;;) {
    const f = path.join(d, "contracts/i18n/languages.json");
    if (fs.existsSync(f)) return readRegistry(f);
    const up = path.dirname(d);
    if (up === d) return null;
    d = up;
  }
}

/** Areas (directories with en.ts) in name order. */
export function listAreas(dir) {
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) throw new ToolError(`not a directory: ${dir}`);
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && fs.existsSync(path.join(dir, e.name, "en.ts")))
    .map((e) => e.name)
    .sort();
}

/** Language files of one area, as codes. */
export function areaLangs(dir, area) {
  return fs.readdirSync(path.join(dir, area))
    .map((f) => LANG_FILE.exec(f)?.[1])
    .filter((c) => c && c !== "index");
}

/**
 * The language list: the registry's order when there is a registry. Otherwise en, then the languages the index.ts
 * files already import in the order they import them, then every other language that has a file, alphabetically.
 */
export function languageList(dir, areas, registry) {
  const reg = findRegistry(dir, registry);
  if (reg) return { registry: reg, codes: reg.languages.map((l) => l.code) };
  const wired = [], found = new Set();
  for (const a of areas) {
    for (const c of areaLangs(dir, a)) found.add(c);
    const index = path.join(dir, a, "index.ts");
    if (!fs.existsSync(index)) continue;
    for (const m of fs.readFileSync(index, "utf8").matchAll(/^import \* as ([A-Za-z_$][\w$]*) from "\.\/([a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*)";/gm)) {
      if (m[1] === m[2] && m[2] !== "en" && found.has(m[2]) && !wired.includes(m[2])) wired.push(m[2]);
    }
  }
  const rest = [...found].filter((c) => c !== "en" && !wired.includes(c)).sort();
  return { registry: null, codes: ["en", ...wired, ...rest] };
}

const PLURAL_OF_SHIM = `
export function pluralOf(lang: string, n: number, forms: { one: string; other: string; few?: string; many?: string; zero?: string; two?: string }): string {
  let cat = "other";
  try { cat = new Intl.PluralRules(lang).select(n); } catch { cat = "other"; }
  const f = forms as Record<string, string | undefined>;
  return f[cat] ?? forms.other;
}
`;

const shimPlugin = {
  name: "plural-of-shim",
  setup(build) {
    build.onLoad({ filter: /[\\/]i18n[\\/]core\.ts$/ }, (args) => {
      let src = fs.readFileSync(args.path, "utf8");
      if (!/export\s+(?:function|const)\s+pluralOf\b/.test(src)) src += PLURAL_OF_SHIM;
      return { contents: src, loader: "ts" };
    });
  },
};

function bundleError(e) {
  const first = e?.errors?.[0];
  if (!first) return String(e?.message ?? e).split("\n")[0];
  const loc = first.location ? `${path.basename(first.location.file)}:${first.location.line}: ` : "";
  return `${loc}${first.text}`;
}

async function importBundle(esbuild, areaDir, langs) {
  const contents = langs.map((l) => `export * as ${ident(l)} from ${JSON.stringify(`./${l}.ts`)};`).join("\n");
  const out = await esbuild.build({
    stdin: { contents, resolveDir: areaDir, loader: "ts", sourcefile: "catalogs.ts" },
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    target: "node22",
    logLevel: "silent",
    plugins: [shimPlugin],
  });
  const code = out.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);
}

function ident(lang) {
  return `L_${lang.replace(/[^A-Za-z0-9]/g, "_")}`;
}

/**
 * Loads en and the given languages of one area. Returns { modules: {lang: module}, errors: {lang: message} }. When the
 * joint bundle fails, every language is bundled alone (with en) so that a broken file does not hide the others.
 */
export async function loadArea(dir, area, langs) {
  const esbuild = loadEsbuild();
  const areaDir = path.join(dir, area);
  const want = ["en", ...langs.filter((l) => l !== "en")];
  const modules = {}, errors = {};
  try {
    const m = await importBundle(esbuild, areaDir, want);
    for (const l of want) modules[l] = plain(m[ident(l)]);
    return { modules, errors };
  } catch (e) {
    try {
      modules.en = plain((await importBundle(esbuild, areaDir, ["en"]))[ident("en")]);
    } catch (e2) {
      errors.en = bundleError(e2);
      return { modules, errors };
    }
    for (const l of want.slice(1)) {
      try {
        modules[l] = plain((await importBundle(esbuild, areaDir, [l]))[ident(l)]);
      } catch (e3) {
        errors[l] = bundleError(e3);
      }
    }
    if (!Object.keys(errors).length) errors._ = bundleError(e);
    return { modules, errors };
  }
}

function plain(ns) {
  const o = {};
  for (const k of Object.keys(ns)) o[k] = ns[k];
  return o;
}
