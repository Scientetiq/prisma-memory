#!/usr/bin/env node
// The list of the production npm packages that pnpm-lock.yaml pins: name, version and licence of each, in
// third_party_licenses/npm-production-packages.md. Node.js standard library only; no network.
//
//   node tools/licenses/npm-packages.mjs                      write the list
//   node tools/licenses/npm-packages.mjs --check              exit 1 when the list differs from what the lock file gives
//   node tools/licenses/npm-packages.mjs --verify-installed   run --check first, then exit 1 unless every production
//                                                             dependency resolves, from where it is needed, to an
//                                                             installed copy with the version and licence listed
//   --root <dir>         the repository to read (default: two folders above this file)
//   --licences <file>    a JSON object of package key ("name", then "@", then "version") to licence, read when writing
//
// --check and --verify-installed are separate modes: given both, the tool refuses to run (--verify-installed includes
// the check). An option without its value, and --licences with a checking mode, are refused too.
//
// The lock file is read as pnpm writes it. In the sections the tool reads (`importers`, `packages`, `snapshots`) every
// line must have one of the forms pnpm writes: the exact indentation, keys plain or in single quotes, one space after a
// colon, no comment. Any other line stops every mode with the number of the line; the other sections are not read. A
// `link:` version must lead from its importer to another importer of the lock file (a workspace package); any other
// link, including any link in `snapshots`, stops every mode with the number of its line.
//
// The production set: the dependencies and optionalDependencies of every importer of the lock file, followed through
// the dependencies and optionalDependencies of its snapshots; workspace links are not packages, and devDependencies are
// not followed. A package is listed once per name and version; the peer suffix of a snapshot key is not part of the version.
// A production package published with other packages inside it (`bundledDependencies` or `bundleDependencies`, not
// empty) stops every mode: the list has no rows for those. The lock file shows the field when pnpm records it there;
// otherwise only --verify-installed sees it, in the installed package.json.
// When writing, the licence of a package comes from OVERRIDES (below), then from the list itself (same name and
// version), then from the --licences file, then from the installed package; a package whose licence is not known stops
// the write and nothing is written. A licence is never guessed: a new package gets its licence from the installed
// package or from a --licences file made from the registry's own data.
//
// --verify-installed first runs the check of the list against the lock file and stops when it fails. Then it follows
// every production dependency the way Node.js resolves it: from the folder of each importer, and from the folder of
// each copy found, the nearest `node_modules/<name>` up to the repository. The copy found must be the package and the
// version the lock file pins, with the licence listed (for an OVERRIDES entry, the licence its package.json declares);
// a workspace link must lead to the folder of its importer. A file in a node_modules folder on that way that Node.js
// can load in place of the package for `require(name)` (`<name>`, `<name>.js`, `.json` or `.node`, scoped names in
// their scope folder) is a problem; other ordinary files, `.cjs` and `.mjs` among them, are not. So is a node_modules
// folder below an importer whose code runs in production (one with production dependencies, or a workspace package
// such an importer links) other than the importer's own, and one inside a production package other than the package's
// own: Node.js looks there first when a file below it loads a package, and the tool does not follow that way. A link
// named node_modules there is a problem too; other links in those folders are not followed. The folders of all
// importers bound the search: another importer is searched only when its own code runs in production.
// Copies that no production dependency resolves to (development tools, say) are not compared. All node_modules
// folders (of the repository, of every importer, nested in packages, and the store `node_modules/.pnpm`) are also read
// once: a package folder or a link that cannot be read, and a package.json that cannot be read, is not JSON or names no
// package, are problems; a node_modules folder that does not exist is not. The lock file restricts some packages to
// systems, processors or C libraries (`os`, `cpu`, `libc`, one-line flow sequences of names, `!` to exclude), such as
// the build binaries of each platform. An optional dependency restricted to another platform is not followed when
// nothing resolves under its name: it and what only it needs are named in the output and not counted as missing. When
// something does resolve, Node.js loads it whatever the lock file restricts, so it is checked like any other: the pinned
// copy (an installation for several platforms) is compared and followed, and any other copy is a problem. A required
// dependency must be installed wherever it is restricted to, and a C library that cannot be told never excuses a
// package. Everything else must resolve and agree, and at least one package must be verified; otherwise the exit code
// is 1.
//
// What the tool does not prove:
// - --check proves that the list agrees with the lock file, not that each licence in it is right; --verify-installed
//   compares the licences of the packages installed here.
// - The licences of packages for other platforms, which are not installed here, rest on the list; checking them needs
//   the registry's data or --verify-installed on those platforms.
// - A package.json states the licence of its package, not the terms of every source file the package incorporates.
// - A nearer package folder with the right package.json but no file Node.js can load is passed over by Node.js for a
//   copy further up; the tool compares the nearer folder only.
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, posix, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LIST = "third_party_licenses/npm-production-packages.md";
const HEAD = [
  "# npm production packages",
  "",
  "Generated by `node tools/licenses/npm-packages.mjs` from `pnpm-lock.yaml`; do not edit it by hand.",
  "`node tools/licenses/npm-packages.mjs --check` fails when this list and the lock file differ.",
  "",
  "The list holds the production set: the `dependencies` and `optionalDependencies` of every package of this repository",
  "and everything they depend on, at the versions the lock file pins. Development tools are not listed. The list covers",
  "all supported platforms; each installation downloads from the public npm registry the subset that applies to its",
  "system and processor (the build binaries of one platform, for example). Each package keeps its own licence and notices.",
  "",
];

// Packages whose own LICENSE file grants more than the "license" field of their package.json states. The list shows
// `licence`, the terms of the LICENSE file, and --check expects it; --verify-installed expects the installed
// package.json to state `declared`. Key: name, "@", version. Each entry was read by hand in the package's LICENSE file.
const OVERRIDES = new Map([
  ["@modelcontextprotocol/client@2.4.0", { licence: "Apache-2.0 AND MIT", declared: "Apache-2.0" }],
  ["@modelcontextprotocol/core@2.4.0", { licence: "Apache-2.0 AND MIT", declared: "Apache-2.0" }],
  ["@modelcontextprotocol/node@2.1.2", { licence: "Apache-2.0 AND MIT", declared: "Apache-2.0" }],
  ["@modelcontextprotocol/server@2.4.0", { licence: "Apache-2.0 AND MIT", declared: "Apache-2.0" }],
]);

function fail(message, code = 1) {
  console.log("npm-packages: " + message);
  process.exit(code);
}

function args(argv) {
  const out = { mode: "write", root: resolve(dirname(fileURLToPath(import.meta.url)), "..", ".."), licences: null };
  const modes = new Set();
  const usage = "(use --check, --verify-installed, --root <dir>, --licences <file>)";
  const value = (i) => {
    const v = argv[i + 1];
    if (v === undefined || v === "" || v.startsWith("--")) fail(`${argv[i]} needs a value ${usage}`, 2);
    return v;
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--check") modes.add("check");
    else if (a === "--verify-installed") modes.add("verify");
    else if (a === "--root") out.root = resolve(value(i++));
    else if (a === "--licences") out.licences = resolve(value(i++));
    else fail("unknown argument " + JSON.stringify(a) + " " + usage, 2);
  }
  if (modes.size > 1) fail("--check and --verify-installed are separate modes: give one (--verify-installed runs the check first)", 2);
  if (modes.size === 1) out.mode = [...modes][0];
  if (out.mode !== "write" && out.licences !== null) fail("--licences is read only when writing the list; it is refused with --check and --verify-installed", 2);
  return out;
}

const plain = (v) => v.split("(")[0];
const key = (name, version) => name + "@" + version;

// ---- the lock file, as pnpm writes it

/** A key as pnpm writes it: plain (a package name, a path, a snapshot key) or in single quotes. */
const KEY = "('(?:[^']|'')+'|[A-Za-z0-9_.][A-Za-z0-9_.@/()+~-]*)";
/** The text of a plain or single-quoted key or scalar. */
const scalar = (s) => (s.length > 1 && s[0] === "'" && s.endsWith("'") ? s.slice(1, -1).replaceAll("''", "'") : s);
/** A resolved version as pnpm writes it in a dependency map: `1.2.3`, `1.2.3(peer@4.5.6)`, `link:../x`. */
const VERSION = /^[A-Za-z0-9_.][A-Za-z0-9_.@/()+~:-]*$/;
/** A value pnpm writes after a key: single-quoted, a one-line flow collection, or a plain scalar; never a comment. */
function canonicalValue(v) {
  if (/^'(?:[^']|'')*'$/.test(v)) return true;
  if (/^\{.*\}$/.test(v) || /^\[.*\]$/.test(v)) return !v.includes("#");
  return !/^[-?:,[\]{}#&*!|>'"%@`\s]/.test(v) && !/(^|\s)#|: |:$|\s$|\t/.test(v);
}
const line = (indent, rest) => new RegExp(`^ {${indent}}${rest}$`);
const ENTRY = line(2, `${KEY}:`);
const ENTRY_EMPTY = line(2, `${KEY}: \\{\\}`);
const FIELD = (indent) => line(indent, "([A-Za-z][A-Za-z0-9]*):(?: (.+))?");
const DEP = line(6, `${KEY}:`);
const DEP_VALUE = line(6, `${KEY}: (.+)`);
const ITEM = (indent) => line(indent, `- ${KEY}`);
const NESTED = (indent) => line(indent, `${KEY}:(?: (.+))?`);
const READ = new Set(["importers", "packages", "snapshots"]);
/** A read section written as `name: {}`: nothing may follow it. */
const EMPTY = Symbol("empty section");
const KINDS = new Set(["dependencies", "devDependencies", "optionalDependencies"]);
const SNAPSHOT_MAPS = new Set(["dependencies", "optionalDependencies"]);
/** The fields of a package that name the dependencies published inside its own tarball. */
const BUNDLED = new Set(["bundledDependencies", "bundleDependencies"]);

/**
 * The lock file as the tool needs it: importers (folder -> { dependencies, optionalDependencies, devDependencies }, each
 * a list of [name, version]), packages (key -> { os, cpu, libc }) and snapshots (key -> { dependencies,
 * optionalDependencies }). Throws, with the line number, on a line of these sections that is not in pnpm's form.
 */
export function readLock(text) {
  if (!/^lockfileVersion: '9\.0'$/m.test(text)) throw new Error("pnpm-lock.yaml is not lockfile version 9.0");
  const lines = text.split("\n");
  const out = { importers: new Map(), packages: new Map(), snapshots: new Map(), sections: new Set() };
  let n = 0;
  const bad = (why, at = n) => {
    throw new Error(`pnpm-lock.yaml line ${at}: ${why}: ${JSON.stringify(lines[at - 1])}`);
  };
  const once = (map, k, v, what) => {
    if (map.has(k)) bad(`${what} ${k} given twice`);
    map.set(k, v);
    return v;
  };
  let section = null;
  // importers
  let importerDir = null;
  const links = [];
  let importer = null;
  let kind = null;
  let dep = null;
  // packages and snapshots
  let entry = null;
  let given = null;
  let deepest = 0;
  let field = null;
  /** A key without a value on this line: its entries must follow, one level deeper. */
  let open = null;
  const expect = (indent) => {
    open = { indent, line: n };
  };
  const close = () => {
    if (dep) bad("a dependency without its specifier and version", dep.line);
    if (open) bad("a key without a value or entries", open.line);
  };
  for (const text of lines) {
    n++;
    if (text === "") continue;
    if (/^\S/.test(text)) {
      close();
      const m = /^([A-Za-z][A-Za-z0-9]*):(?: (.+))?$/.exec(text);
      if (!m) bad("a top-level line not in pnpm's form");
      section = READ.has(m[1]) ? m[1] : null;
      if (section) {
        if (out.sections.has(section)) bad(`the section ${section} given twice`);
        out.sections.add(section);
        if (m[2] === "{}") section = EMPTY;
        else if (m[2] !== undefined) bad(`the section ${m[1]} not in pnpm's form`);
        else expect(0);
      }
      importer = kind = dep = entry = field = null;
      continue;
    }
    if (section === null) continue;
    if (section === EMPTY) bad("an entry after a section written as empty ({})");
    if (/^\s*$/.test(text) || /\t/.test(text)) bad("a line of white space or with a tab");
    const indent = /^ */.exec(text)[0].length;
    if (open) {
      if (indent !== open.indent + 2) bad("a key without a value or entries", open.line);
      open = null;
    }
    let m;
    if (section === "importers") {
      if ((m = ENTRY.exec(text)) || (m = ENTRY_EMPTY.exec(text))) {
        if (dep) bad("a dependency without its specifier and version", dep.line);
        importerDir = scalar(m[1]);
        importer = once(out.importers, importerDir, { dependencies: [], devDependencies: [], optionalDependencies: [], given: new Set() }, "the importer");
        kind = null;
        if (ENTRY.test(text)) expect(2);
        else importer = null;
      } else if ((m = FIELD(4).exec(text)) && importer && KINDS.has(m[1]) && m[2] === undefined) {
        if (dep) bad("a dependency without its specifier and version", dep.line);
        if (importer.given.has(m[1])) bad(`${m[1]} given twice`);
        importer.given.add(m[1]);
        kind = importer[m[1]];
        expect(4);
      } else if ((m = DEP.exec(text)) && kind) {
        if (dep) bad("a dependency without its specifier and version", dep.line);
        const name = scalar(m[1]);
        if (kind.some(([d]) => d === name)) bad(`the dependency ${name} given twice`);
        dep = { name, line: n, specifier: false };
      } else if ((m = FIELD(8).exec(text)) && dep && m[1] === "specifier" && !dep.specifier && m[2] !== undefined && canonicalValue(m[2])) {
        dep.specifier = true;
      } else if ((m = FIELD(8).exec(text)) && dep && m[1] === "version" && dep.specifier && m[2] !== undefined && VERSION.test(m[2]) && !m[2].endsWith(":")) {
        kind.push([dep.name, m[2]]);
        if (m[2].startsWith("link:")) links.push({ dir: importerDir, version: m[2], line: n });
        dep = null;
      } else bad("a line of importers not in pnpm's form");
    } else if (section === "packages") {
      if (indent === 2) {
        if (!(m = ENTRY.exec(text))) bad("an entry of packages not written as \"<key>:\"");
        entry = once(out.packages, scalar(m[1]), { os: [], cpu: [], libc: [] }, "the package");
        given = new Set();
        expect(2);
        deepest = 4;
      } else if (indent >= 4 && indent % 2 === 0 && indent <= deepest && entry) {
        let k;
        let v;
        if (indent === 4) {
          if (!(m = FIELD(4).exec(text))) bad("a field of packages not in pnpm's form");
          [k, v] = [m[1], m[2]];
          if (given.has(k)) bad(`${k} given twice`);
          given.add(k);
          if (k === "os" || k === "cpu" || k === "libc") {
            if (v === undefined) bad(`${k} not written as a one-line flow sequence`);
            try {
              entry[k] = flowNames(v);
            } catch (e) {
              bad(`${k}: ${e.message}`);
            }
          }
          if (BUNDLED.has(k) && v !== "[]" && v !== "false") entry.bundled = { field: k, line: n };
        } else if ((m = ITEM(indent).exec(text))) {
          v = "";
        } else if ((m = NESTED(indent).exec(text))) {
          [k, v] = [m[1], m[2]];
        } else bad("a line of packages not in pnpm's form");
        if (v === undefined) {
          expect(indent);
          deepest = indent + 2;
        } else {
          if (v !== "" && !canonicalValue(v)) bad("a value not in pnpm's form");
          deepest = indent;
        }
      } else bad("a line of packages at an unexpected indentation");
    } else {
      if ((m = ENTRY.exec(text)) || (m = ENTRY_EMPTY.exec(text))) {
        entry = once(out.snapshots, scalar(m[1]), { dependencies: [], optionalDependencies: [] }, "the snapshot");
        given = new Set();
        field = null;
        if (ENTRY.test(text)) expect(2);
        else entry = null;
      } else if ((m = FIELD(4).exec(text)) && entry) {
        if (given.has(m[1])) bad(`${m[1]} given twice`);
        given.add(m[1]);
        if ((SNAPSHOT_MAPS.has(m[1]) || m[1] === "transitivePeerDependencies") && m[2] === undefined) {
          field = m[1];
          expect(4);
        } else if (m[1] === "optional" && m[2] === "true") field = null;
        else bad("a field of snapshots not in pnpm's form");
      } else if ((m = DEP_VALUE.exec(text)) && SNAPSHOT_MAPS.has(field) && VERSION.test(m[2]) && !m[2].endsWith(":")) {
        if (m[2].startsWith("link:")) bad("a link in a snapshot (links are read only from importers)");
        const name = scalar(m[1]);
        if (entry[field].some(([d]) => d === name)) bad(`the dependency ${name} given twice`);
        entry[field].push([name, m[2]]);
      } else if (ITEM(6).test(text) && field === "transitivePeerDependencies") {
        // a peer of a dependency, named only
      } else bad("a line of snapshots not in pnpm's form");
    }
  }
  close();
  for (const imp of out.importers.values()) delete imp.given;
  for (const l of links) if (!out.importers.has(linkTarget(l.dir, l.version)))
    bad(`a link to ${linkTarget(l.dir, l.version)}, which is not an importer of the lock file (a workspace package)`, l.line);
  return out;
}

/** The importer a `link:` version of the importer `dir` leads to, as a folder of the repository ("." for its root). */
export function linkTarget(dir, version) {
  const target = posix.normalize(posix.join(dir, version.slice("link:".length))).replace(/\/+$/, "");
  return target === "" ? "." : target;
}

/** The production set of the lock file: Map key -> { name, version }. */
function productionSet(lock) {
  if (!lock.sections.has("importers") || !lock.sections.has("snapshots")) throw new Error("pnpm-lock.yaml has no importers or snapshots section");
  const start = [];
  for (const imp of lock.importers.values())
    for (const [name, version] of [...imp.dependencies, ...imp.optionalDependencies]) if (!version.startsWith("link:")) start.push([name, version]);
  const out = new Map();
  const seen = new Set();
  const todo = [...start];
  while (todo.length) {
    const [n, v] = todo.pop();
    if (v.startsWith("link:")) continue;
    const full = key(n, v);
    if (seen.has(full)) continue;
    seen.add(full);
    const snap = lock.snapshots.get(full);
    if (!snap) throw new Error("pnpm-lock.yaml has no snapshot for " + full);
    out.set(key(n, plain(v)), { name: n, version: plain(v) });
    todo.push(...snap.dependencies, ...snap.optionalDependencies);
  }
  // packages published with other packages inside them: the list has no rows for those
  for (const k of [...out.keys()].sort()) {
    const b = lock.packages.get(k)?.bundled;
    if (b) throw new Error(`pnpm-lock.yaml line ${b.line}: bundled dependencies are not inventoried: ${k} (${b.field})`);
  }
  return out;
}

const ROW = /^\| `([^`]+)` \| ([^ |]+) \| (.+) \|$/;

function readList(path) {
  const rows = new Map();
  if (!existsSync(path)) return rows;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const m = ROW.exec(line);
    if (m) rows.set(key(m[1], m[2]), m[3]);
  }
  return rows;
}

/** The listed licences with the licence of each OVERRIDES entry in its place. */
function withOverrides(listed) {
  const out = new Map(listed);
  for (const [k, o] of OVERRIDES) out.set(k, o.licence);
  return out;
}

function render(set, licence) {
  const rows = [...set.values()].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : a.version < b.version ? -1 : a.version > b.version ? 1 : 0));
  const counts = new Map();
  for (const r of rows) counts.set(licence.get(key(r.name, r.version)), (counts.get(licence.get(key(r.name, r.version))) ?? 0) + 1);
  const totals = [...counts.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([l, n]) => `${l} ${n}`).join(", ");
  const lines = [...HEAD, `Packages: ${rows.length}. Licences: ${totals}.`, "", "| Package | Version | Licence |", "| --- | --- | --- |"];
  for (const r of rows) lines.push(`| \`${r.name}\` | ${r.version} | ${licence.get(key(r.name, r.version))} |`);
  return lines.join("\n") + "\n";
}

/** The licence a package.json states: its `license` field, or the older `licenses` list; null when it states none. */
function licenceOf(pkg) {
  const l = pkg.license ?? pkg.licenses;
  if (typeof l === "string") return l;
  if (l && typeof l === "object" && !Array.isArray(l) && typeof l.type === "string") return l.type;
  if (Array.isArray(l) && l.length) return l.map((x) => (typeof x === "string" ? x : x.type)).join(" OR ");
  return null;
}

/** A name of a system, a processor or a C library, `!` in front to exclude it. */
const PLATFORM = /^!?[A-Za-z0-9_][A-Za-z0-9_.+-]*$/;
/** A plain YAML scalar that is a name and nothing else (no indicator such as `!`, `&`, `*`, quotes or brackets). */
const PLAIN_NAME = /^[A-Za-z0-9_][A-Za-z0-9_.+-]*$/;

/**
 * The items of a one-line YAML flow sequence of platform names: `[a, 'b', "!c"]`. An item is plain (a name only), single
 * quoted (`''` stands for a quote) or double quoted (without escapes), and must be a platform name; spaces may surround
 * items. Any other syntax, an empty item or a trailing comma throws: it is not read as a restriction.
 */
export function flowNames(text) {
  const m = /^\[(.*)\]$/.exec(text);
  if (!m) throw new Error(`not a one-line flow sequence: ${text}`);
  const s = m[1];
  if (s.trim() === "") return [];
  const out = [];
  let i = 0;
  for (;;) {
    while (s[i] === " ") i++;
    let item;
    if (s[i] === "'") {
      let j = i + 1;
      item = "";
      for (;;) {
        if (j >= s.length) throw new Error(`an unterminated quoted item: ${text}`);
        if (s[j] === "'") {
          if (s[j + 1] === "'") { item += "'"; j += 2; continue; }
          break;
        }
        item += s[j++];
      }
      i = j + 1;
    } else if (s[i] === '"') {
      const j = s.indexOf('"', i + 1);
      if (j < 0) throw new Error(`an unterminated quoted item: ${text}`);
      item = s.slice(i + 1, j);
      if (item.includes("\\")) throw new Error(`an escape in a double-quoted item: ${text}`);
      i = j + 1;
    } else {
      const comma = s.indexOf(",", i);
      const j = comma < 0 ? s.length : comma;
      item = s.slice(i, j).replace(/ +$/, "");
      if (!PLAIN_NAME.test(item)) throw new Error(`an item that is not a plain name (quote it): ${JSON.stringify(item)} in ${text}`);
      i = j;
    }
    if (!PLATFORM.test(item)) throw new Error(`not a platform name: ${JSON.stringify(item)} in ${text}`);
    out.push(item);
    while (s[i] === " ") i++;
    if (i >= s.length) return out;
    if (s[i] !== ",") throw new Error(`unexpected text after an item: ${text}`);
    i++;
    if (s.slice(i).trim() === "") throw new Error(`a trailing comma: ${text}`);
  }
}

/** The systems each package of the lock file is restricted to: key -> { os, cpu, libc } (readLock; throws as it does). */
export function platforms(lockText) {
  return readLock(lockText).packages;
}

/**
 * The C library of this machine on Linux: "glibc" when Node.js reports the glibc version it runs with, "musl" when it
 * has loaded musl's loader or library; else null (unknown), which never excuses a package restricted to a C library.
 */
export function libcHere(platform = process.platform, report = platform === "linux" ? process.report?.getReport?.() : undefined) {
  if (platform !== "linux") return null;
  if (typeof report?.header?.glibcVersionRuntime === "string" && report.header.glibcVersionRuntime) return "glibc";
  const shared = Array.isArray(report?.sharedObjects) ? report.sharedObjects : [];
  if (shared.some((s) => typeof s === "string" && /(^|\/)(ld-musl-|libc\.musl-)[^/]*$/.test(s))) return "musl";
  return null;
}

/**
 * True when a package restricted to `allowed` (npm's rules: names, or names with "!" to exclude) may run where `here`
 * is. An unknown `here` (null) is allowed: the package is then expected to be installed.
 */
export function allows(allowed, here) {
  if (!allowed.length || here === null) return true;
  if (allowed.includes("!" + here)) return false;
  const named = allowed.filter((a) => !a.startsWith("!"));
  return !named.length || named.includes(here);
}

/**
 * The installed packages of the repository: { found: name@version -> the licence each installed copy states, problems }.
 * Read: the node_modules folder of the repository and of every importer, the node_modules folders nested in the packages
 * (the hoisted layout) and the store of the isolated layout (`node_modules/.pnpm/<entry>/node_modules`). Links are
 * followed; each folder is read once; ordinary files and names that start with a dot are skipped. A node_modules folder
 * that does not exist is skipped; a package folder, a link or a folder of packages that cannot be read, and a
 * package.json that cannot be read, is not JSON or names no package, are problems.
 */
function installedPackages(root, importerDirs) {
  const found = new Map();
  const problems = [];
  const seen = new Set();
  const shown = (p) => relative(root, p) || ".";
  const absent = (e) => e?.code === "ENOENT" || e?.code === "ENOTDIR";
  const unreadable = (p, e) => problems.push(`  cannot read the folder ${shown(p)} (${e.code ?? e.message})`);
  /** True the first time a folder is reached; a folder that cannot be reached is a problem unless it is optional and absent. */
  const once = (dir, optional) => {
    let real;
    try {
      real = realpathSync(dir);
    } catch (e) {
      if (!(optional && absent(e))) unreadable(dir, e);
      return false;
    }
    if (seen.has(real)) return false;
    seen.add(real);
    return true;
  };
  const entries = (dir) => {
    try {
      return readdirSync(dir).sort();
    } catch (e) {
      unreadable(dir, e);
      return [];
    }
  };
  /** A folder or a link (to be followed); false for an ordinary file and for what cannot be read (then a problem). */
  const folderOrLink = (p) => {
    try {
      const s = lstatSync(p);
      return s.isDirectory() || s.isSymbolicLink();
    } catch (e) {
      unreadable(p, e);
      return false;
    }
  };
  const modules = (dir, optional) => {
    if (!once(dir, optional)) return;
    for (const n of entries(dir)) {
      const p = join(dir, n);
      if (n === ".pnpm") {
        for (const e of entries(p)) if (!e.startsWith(".") && folderOrLink(join(p, e))) modules(join(p, e, "node_modules"), true);
      } else if (n.startsWith(".") || !folderOrLink(p)) continue;
      else if (n.startsWith("@")) {
        for (const e of entries(p)) if (!e.startsWith(".") && folderOrLink(join(p, e))) installed(join(p, e));
      } else installed(p);
    }
  };
  const installed = (dir) => {
    if (!once(dir, false)) return;
    let pkg;
    try {
      pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
    } catch (e) {
      problems.push(`  cannot read the package.json of ${shown(dir)} (${e.code ?? e.message})`);
    }
    if (pkg !== undefined) {
      if (pkg && typeof pkg === "object" && typeof pkg.name === "string" && pkg.name && typeof pkg.version === "string" && pkg.version) {
        const k = key(pkg.name, pkg.version);
        if (!found.has(k)) found.set(k, []);
        found.get(k).push(licenceOf(pkg));
      } else problems.push(`  the package.json of ${shown(dir)} names no package (name and version)`);
    }
    modules(join(dir, "node_modules"), true);
  };
  modules(join(root, "node_modules"), true);
  for (const i of importerDirs) modules(join(root, i, "node_modules"), true);
  return { found, problems };
}

/**
 * The files CommonJS loads for `require(name)` from a node_modules folder before the folder `name` in it: `name`,
 * `name.js`, `name.json` and `name.node`. `.cjs` and `.mjs` are loaded only when a specifier or a `main` names them.
 */
const LOADABLE = ["", ".js", ".json", ".node"];

/**
 * What Node.js finds for `name` from the folder `from`, looking in each node_modules folder up to `root`: { file } when a
 * file of that name there can be loaded first, { dir } for the nearest folder `node_modules/<name>`, else {}.
 */
function resolveFrom(root, from, name) {
  const is = (p, what) => {
    try {
      return statSync(p)[what]();
    } catch {
      return false; // not there: Node.js goes on
    }
  };
  for (let d = from; ; d = dirname(d)) {
    if (basename(d) !== "node_modules") {
      const modules = join(d, "node_modules");
      const file = LOADABLE.map((ext) => join(modules, name + ext)).find((p) => is(p, "isFile"));
      if (file) return { file };
      if (is(join(modules, name), "isDirectory")) return { dir: join(modules, name) };
    }
    if (d === root || dirname(d) === d) return {};
  }
}

const NONE = { os: [], cpu: [], libc: [] };
/** The restriction of a package as the output names it: "os aix, cpu ppc64"; "" when it has none. */
const restriction = (lim) => ["os", "cpu", "libc"].filter((f) => lim[f].length).map((f) => `${f} ${lim[f].join(" ")}`).join(", ");

/**
 * Every production dependency followed as Node.js resolves it, from the importers down. An optional dependency that the
 * lock file restricts to another platform is not followed when nothing resolves under its name; when something does, it
 * is checked like any other (the pinned copy compared and followed, any other copy a problem). Returns { status:
 * key -> { ok (resolutions that agree), issues (a Set of problems), missing (the folders it was not found from) },
 * wanted (the keys needed here), links (the problems of workspace links), reals (the folders of the copies found) }.
 */
function resolutions(root, lock, expected, here) {
  const status = new Map();
  const of = (k) => {
    if (!status.has(k)) status.set(k, { ok: 0, issues: new Set(), missing: [] });
    return status.get(k);
  };
  const shown = (p) => relative(root, p) || ".";
  const realOf = (p) => {
    try {
      return realpathSync(p);
    } catch {
      return null;
    }
  };
  const applies = (k) => {
    const lim = lock.packages.get(k) ?? NONE;
    return allows(lim.os, here.os) && allows(lim.cpu, here.cpu) && allows(lim.libc, here.libc);
  };
  const loadable = (n, file, from) => `  a file that Node.js can load in place of ${n}: ${shown(file)} (from ${shown(from)})`;
  const wanted = new Set();
  const links = [];
  const reals = new Set();
  const queue = [];
  const followed = new Set();
  for (const [dir, imp] of lock.importers) {
    const from = join(root, dir);
    for (const [deps, optional] of [[imp.dependencies, false], [imp.optionalDependencies, true]]) {
      for (const [n, v] of deps) {
        if (!v.startsWith("link:")) {
          queue.push([from, n, v, optional]);
          continue;
        }
        // a workspace link must lead to its importer
        const target = linkTarget(dir, v);
        const r = resolveFrom(root, from, n);
        if (r.file) links.push(loadable(n, r.file, from));
        else if (!r.dir) links.push(`  not installed: the workspace link ${n} of ${dir} (to ${target})`);
        else if (realOf(r.dir) !== realOf(join(root, target)))
          links.push(`  resolves to another copy: ${n} from ${shown(from)} finds ${shown(r.dir)}, not the workspace package ${target}`);
      }
    }
  }
  /** The pinned copy of `n` at `v` (or no copy, null: then only the lock file says what it needs), followed once. */
  const follow = (real, n, v) => {
    const id = real + "\0" + key(n, v);
    if (followed.has(id)) return;
    followed.add(id);
    const snap = lock.snapshots.get(key(n, v));
    for (const [dn, dv] of snap?.dependencies ?? []) queue.push([real, dn, dv, false]);
    for (const [dn, dv] of snap?.optionalDependencies ?? []) queue.push([real, dn, dv, true]);
  };
  while (queue.length) {
    const [from, n, v, optional] = queue.shift();
    const k = key(n, plain(v));
    const r = from === null ? {} : resolveFrom(root, from, n);
    // an optional dependency for another platform is excused, with what only it needs, only when nothing resolves
    // under its name. Whatever does resolve is what Node.js loads, whatever the lock file restricts: the pinned copy (an
    // installation for several platforms) is compared and followed like any other, and another copy is a problem
    if (optional && !applies(k) && !r.dir && !r.file) continue;
    wanted.add(k);
    const st = of(k);
    if (from === null) {
      // its dependent is not installed as the lock file pins it: what it needs is still needed, and not found
      st.missing.push(null);
      follow(null, n, v);
      continue;
    }
    if (!r.dir) {
      if (r.file) st.issues.add(loadable(n, r.file, from));
      else st.missing.push(from);
      follow(null, n, v);
      continue;
    }
    const found = r.dir;
    let real;
    let pkg;
    try {
      real = realpathSync(found);
      pkg = JSON.parse(readFileSync(join(real, "package.json"), "utf8"));
    } catch (e) {
      st.issues.add(`  cannot read the package.json of ${shown(found)} (${e.code ?? e.message})`);
      follow(null, n, v);
      continue;
    }
    if (!pkg || typeof pkg !== "object" || pkg.name !== n || pkg.version !== plain(v)) {
      st.issues.add(`  resolves to another copy: ${n} from ${shown(from)} finds ${shown(found)}, which is `
        + `${pkg?.name ?? "(no name)"}@${pkg?.version ?? "(no version)"}; the lock file pins ${k}`);
      follow(null, n, v);
      continue;
    }
    const want = expected(k);
    const got = licenceOf(pkg);
    if (got === want) st.ok++;
    else if (OVERRIDES.has(k)) st.issues.add(`  differs: ${k}: override expects package.json ${want}, installed ${got ?? "(none)"} (${shown(found)})`);
    else st.issues.add(`  differs: ${k}: list ${want}, installed ${got ?? "(none)"} (${shown(found)})`);
    for (const field of BUNDLED) {
      const b = pkg[field];
      if (b === true || (Array.isArray(b) && b.length) || (b && typeof b === "object" && !Array.isArray(b) && Object.keys(b).length))
        st.issues.add(`  bundled dependencies are not inventoried: ${k} (${field} in ${shown(found)}/package.json)`);
    }
    reals.add(real);
    follow(real, n, v);
  }
  return { status, wanted, links, reals, applies };
}

/**
 * The node_modules folders Node.js searches before those the tool follows: below the folder of each importer `starts`
 * other than its own node_modules, and inside the folder of each copy `reals` other than its own node_modules. The
 * folders of all importers `all` are boundaries: another importer is not walked from here. Each is a problem, and so is
 * a link of that name; other links are not followed.
 */
function strayModules(root, starts, all, reals) {
  const problems = [];
  const shown = (p) => relative(root, p) || ".";
  const importers = new Set(all.map((d) => join(root, d)));
  const walk = (dir, top) => {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch (e) {
      if (!(dir === top && e.code === "ENOENT")) problems.push(`  cannot read the folder ${shown(dir)} (${e.code ?? e.message})`);
      return;
    }
    for (const e of entries.sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const p = join(dir, e.name);
      if (e.name === "node_modules" && (e.isDirectory() || e.isSymbolicLink())) {
        if (dir !== top) problems.push(`  unexpected node_modules folder that can shadow production packages: ${shown(p)}`);
      } else if (e.isDirectory() && !importers.has(p) && !(dir === root && e.name === ".git")) walk(p, top);
      // files, and other links (not followed)
    }
  };
  for (const d of [...new Set(starts)].sort()) walk(join(root, d), join(root, d));
  for (const real of [...reals].sort()) walk(real, real);
  return problems;
}

/** The check of the list against the lock file: { ok, lines } (the lines to print). */
function checkList(set, listed, listPath) {
  const missing = [...set.keys()].filter((k) => !listed.has(k)).sort();
  const extra = [...listed.keys()].filter((k) => !set.has(k)).sort();
  const text = existsSync(listPath) ? readFileSync(listPath, "utf8") : "";
  if (!missing.length && !extra.length && text === render(set, withOverrides(listed)))
    return { ok: true, lines: [`npm-packages: the list matches pnpm-lock.yaml (${set.size} packages)`] };
  const lines = [`npm-packages: ${LIST} differs from pnpm-lock.yaml`];
  for (const k of missing) lines.push("  in the lock file, not in the list: " + k);
  for (const k of extra) lines.push("  in the list, not in the lock file: " + k);
  if (!missing.length && !extra.length) lines.push("  the text differs from the generated text (run node tools/licenses/npm-packages.mjs to rewrite it)");
  return { ok: false, lines };
}

function main(argv) {
  const opt = args(argv);
  const lockPath = join(opt.root, "pnpm-lock.yaml");
  const listPath = join(opt.root, LIST);
  let lock;
  let set;
  try {
    lock = readLock(readFileSync(lockPath, "utf8"));
    set = productionSet(lock);
  } catch (e) {
    fail(String(e.message ?? e));
  }
  const listed = readList(listPath);

  if (opt.mode === "check" || opt.mode === "verify") {
    const check = checkList(set, listed, listPath);
    for (const line of check.lines) console.log(line);
    if (!check.ok) {
      if (opt.mode === "verify") console.log("npm-packages: the installed packages were not verified: the list must match the lock file first");
      process.exit(1);
    }
    if (opt.mode === "check") process.exit(0);
  }

  if (opt.mode === "verify") {
    let root;
    try {
      root = realpathSync(opt.root);
    } catch (e) {
      fail(`cannot read ${opt.root} (${e.code ?? e.message})`);
    }
    const limits = lock.packages;
    const here = { os: process.platform, cpu: process.arch, libc: libcHere() };
    const scan = installedPackages(root, [...lock.importers.keys()]);
    const res = resolutions(root, lock, (k) => (OVERRIDES.has(k) ? OVERRIDES.get(k).declared : listed.get(k)), here);
    // the importers whose code runs in production: those with production dependencies and the workspace packages they link
    const running = new Set();
    for (const [dir, imp] of lock.importers) {
      const deps = [...imp.dependencies, ...imp.optionalDependencies];
      if (deps.length) running.add(dir);
      for (const [, v] of deps) if (v.startsWith("link:")) running.add(linkTarget(dir, v));
    }
    const problems = new Set([...scan.problems, ...res.links, ...strayModules(root, [...running], [...lock.importers.keys()], res.reals)]);
    const elsewhere = [];
    let verified = 0;
    for (const [k, r] of [...set.entries()].sort()) {
      const st = res.status.get(k);
      const lim = limits.get(k) ?? NONE;
      if (st?.issues.size) {
        for (const i of st.issues) problems.add(i);
        continue;
      }
      if (!res.wanted.has(k)) {
        const why = !res.applies(k) ? restriction(lim) : "needed only by optional packages for other platforms";
        elsewhere.push(`  for another platform (${why}): ${k}`);
        continue;
      }
      if (st.ok > 0 && !st.missing.length) {
        verified++;
        continue;
      }
      const where = (d) => (d === null ? "(a dependent that is not installed)" : relative(root, d) || ".");
      const from = st.missing.length ? `; not found from ${[...new Set(st.missing.map(where))].join(", ")}` : "";
      if (st.ok > 0) {
        problems.add(`  not found from every dependent: ${k}${from}`);
        continue;
      }
      const others = [...scan.found.keys()].filter((x) => x.slice(0, x.lastIndexOf("@")) === r.name && x !== k).sort();
      const required = res.applies(k) ? "" : `; a required dependency, although restricted to ${restriction(lim)}`;
      problems.add(`  not installed: ${k}${others.length ? ` (installed: ${others.join(", ")})` : ""}${from}${required}`);
    }
    console.log(`npm-packages: verified ${verified} of ${set.size} listed packages against the copies their dependents resolve (name, version and licence); `
      + `for another platform, not installable here: ${elsewhere.length}; problems: ${problems.size}`);
    for (const p of problems) console.log(p);
    for (const e of elsewhere) console.log(e);
    if (process.platform === "linux" && here.libc === null && [...limits.values()].some((l) => l.libc.length))
      console.log("  the C library of this machine is unknown: no package is excused by its libc restriction");
    const ok = verified > 0 && !problems.size && verified + elsewhere.length === set.size;
    if (verified === 0) console.log("  no package was verified: install the dependencies first (pnpm install --frozen-lockfile)");
    process.exit(ok ? 0 : 1);
  }

  const extraLicences = opt.licences ? JSON.parse(readFileSync(opt.licences, "utf8")) : {};
  let index = null;
  /** The licence the installed copies of a package state, when they are installed and agree; else null. */
  const installedLicence = (k) => {
    index ??= installedPackages(opt.root, [...lock.importers.keys()]).found;
    const ls = [...new Set(index.get(k) ?? [])];
    return ls.length === 1 ? ls[0] : null;
  };
  const licence = new Map();
  const unknown = [];
  for (const k of set.keys()) {
    const l = OVERRIDES.get(k)?.licence ?? listed.get(k) ?? extraLicences[k] ?? installedLicence(k);
    if (typeof l === "string" && l.length && !l.includes("|")) licence.set(k, l);
    else unknown.push(k);
  }
  if (unknown.length) fail("no licence known for " + unknown.sort().join(", ") + " (install the dependencies first); nothing written");
  mkdirSync(dirname(listPath), { recursive: true });
  writeFileSync(listPath, render(set, licence));
  console.log(`npm-packages: wrote ${LIST} (${set.size} packages)`);
}

// run as a program; imported, it only exports its readers of the lock file and of the platform
if (process.argv[1] !== undefined && (() => {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
})()) main(process.argv.slice(2));
