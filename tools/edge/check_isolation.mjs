#!/usr/bin/env node
// Isolation check of the edge and the bridge (pnpm edge:check). Layers:
//   1. dependencies in package.json of the external server packages come only from tools/edge/allowed-deps.json, none denied;
//   2. the build graph: every input of metafile.json of every target lies in its sources (and not in forbidden_sources) or
//      in the closure of the allowed dependencies by pnpm-lock.yaml; external modules are only Node built-ins and pg-native;
//      imports of own inputs (not node_modules) have no forbidden Node modules and no require calls, http/https only as a
//      static import; the sources of own inputs hold no import bypasses (getBuiltinModule, createRequire…);
//   3. forbidden strings (tools/edge/forbidden-strings.json) and signs of secrets in the built files;
//   4. own code of the edge and the bridge (.ts, .tsx, .js, .jsx…) has no network modules, HTTP clients, fetch, eval, Function,
//      require in any form (call, value, (0, x), x.call, destructuring, alias), no computed names and no
//      aliases of globalThis, process and of http/https imports (rules of tools/edge/isolation-rules.mjs on the TypeScript
//      syntax tree); leaves (kind leaf in allowed-deps.json) have no I/O; a relative import of a non-inner service stays
//      inside its own packages/<package>/src; inner services use only their own subpaths of @memory/wire;
//   and the generated files are compared: login-kinds.ts <- login-check.md, bridge-api.gen.ts <- bridge-api.yaml,
//   anchors-schema.gen.ts ← anchors*.schema.json.
// Layer 5 (edge-pg role grants and network probes from a running install) is in the maintainers' tests, not here.
// Run: node tools/edge/check_isolation.mjs --build        build into a temporary directory and check
//      node tools/edge/check_isolation.mjs --dir <release>  check a finished build dist/release/<sha>
//      node tools/edge/check_isolation.mjs                 only layers 1, 4 and the generated files
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, posix, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import YAML from "yaml";
import { genAnchorsSchema, readSchemas } from "./gen-anchors-schema.mjs";
import { genBridgeTypes } from "./gen-bridge-types.mjs";
import { genCallsSchema, readCallsSchemas } from "./gen-calls-schema.mjs";
import { genLoginKinds, parseLoginCheck } from "./gen-login-kinds.mjs";
import {
  ALLOWED_DEPS,
  DYNAMIC_IMPORT_BUILTINS,
  FORBIDDEN_GLOBALS,
  FORBIDDEN_NODE_MODULES,
  FORBIDDEN_PACKAGES,
  GLOBAL_OBJECTS,
  GUARDED_MEMBERS,
  LEAF_ALLOWED_NODE,
  MODULE_GUARDS,
  OWN_SOURCE_FORBIDDEN_TEXT,
  packageRules,
  SOURCE_EXTENSIONS,
} from "./isolation-rules.mjs";
import { releaseStrings } from "./release-strings.mjs";

export const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const BUILTINS = new Set(["assert", "async_hooks", "buffer", "child_process", "cluster", "console", "constants", "crypto", "dgram", "diagnostics_channel", "dns", "domain", "events", "fs", "http", "http2", "https", "inspector", "module", "net", "os", "path", "perf_hooks", "process", "punycode", "querystring", "readline", "repl", "stream", "string_decoder", "sys", "timers", "tls", "trace_events", "tty", "url", "util", "v8", "vm", "wasi", "worker_threads", "zlib", "test", "sqlite", "sea"]);

/** Built-in module name without "node:", with the subpath (fs/promises -> fs/promises; node:dns/promises -> dns/promises). */
function builtinName(spec) {
  const s = spec.startsWith("node:") ? spec.slice(5) : spec;
  return BUILTINS.has(s.split("/")[0]) ? s : null;
}
/** Package name of a specifier (@scope/name/sub -> @scope/name). */
export function packageName(spec) {
  const parts = spec.split("/");
  return spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

// ---------------------------------------------------------------- layer 4: own code

/** Built-in module name without the subpath: fs/promises -> fs. */
const baseModule = (name) => name.split("/")[0];
const isForbiddenModule = (name) => FORBIDDEN_NODE_MODULES.includes(name) || FORBIDDEN_NODE_MODULES.includes(baseModule(name));

/** Parse kind by file extension. */
function scriptKind(file) {
  const ext = extname(file);
  if (ext === ".tsx") return ts.ScriptKind.TSX;
  if (ext === ".jsx") return ts.ScriptKind.JSX;
  if ([".js", ".mjs", ".cjs"].includes(ext)) return ts.ScriptKind.JS;
  return ts.ScriptKind.TS;
}

/** The identifier is a reference to a value (not a property name, key, declaration, label or part of a type). */
function isValueReference(node) {
  const p = node.parent;
  if (!p) return false;
  if ((ts.isPropertyAccessExpression(p) || ts.isQualifiedName(p)) && (p.name === node || p.right === node)) return false;
  if (ts.isBindingElement(p)) return false; // a destructuring key and name are checked separately
  if (ts.isShorthandPropertyAssignment(p)) return p.name === node; // { fetch } reads fetch
  if (ts.isMetaProperty(p) || ts.isJsxAttribute(p) || ts.isLabeledStatement(p) || ts.isBreakOrContinueStatement(p)) return false;
  if (ts.isImportSpecifier(p) || ts.isImportClause(p) || ts.isNamespaceImport(p) || ts.isExportSpecifier(p) || ts.isNamespaceExport(p) || ts.isImportEqualsDeclaration(p)) return false;
  if ("name" in p && p.name === node && !ts.isPropertyAccessExpression(p)) return false; // declarations and keys
  return true;
}

/** A class extends a value (extends Function): an expression, not a type. */
function isClassExtends(node) {
  return ts.isExpressionWithTypeArguments(node) && ts.isHeritageClause(node.parent) && node.parent.token === ts.SyntaxKind.ExtendsKeyword && ts.isClassLike(node.parent.parent);
}

/** Property name of an access: x.name or x["literal"]; a computed one is null. */
function memberName(node) {
  if (ts.isPropertyAccessExpression(node)) return node.name.text;
  if (ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression)) return node.argumentExpression.text;
  return null;
}

/**
 * Parse one file of own code by the rules of its package. Returns violations "file:line: what".
 * rules: the entry allowed-deps.json#/packages/<package>.
 */
export function scanSource(text, file, rules, deny = ALLOWED_DEPS.deny) {
  const out = [];
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, scriptKind(file));
  const at = (node, msg) => out.push(`${file}:${sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1}: ${msg}`);
  const strict = rules.kind !== "inner";
  // the package's own source directory: a relative import does not leave it (another package only by name and rules)
  const posixFile = file.replace(/\\/g, "/");
  const home = /^(packages\/[^/]+\/src\/)/.exec(posixFile)?.[1] ?? null;
  /** Local names of guarded objects: a default or namespace import of http/https/process -> guard kind. */
  const guardedLocals = new Map();

  /** Guard kind of an expression: globalThis, process, an http import… and their chains (globalThis.process); otherwise null. */
  function guardOf(node) {
    if (ts.isIdentifier(node)) {
      if (!isValueReference(node)) return null;
      if (guardedLocals.has(node.text)) return guardedLocals.get(node.text);
      if (GLOBAL_OBJECTS.includes(node.text)) return "global";
      if (node.text === "process") return "process";
      return null;
    }
    if ((ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) && guardOf(node.expression) === "global") {
      const name = memberName(node);
      if (name === "process") return "process";
      if (GLOBAL_OBJECTS.includes(name)) return "global";
    }
    return null;
  }

  /** A guarded object may only be read by a name not on the list: obj.name, obj["name"], typeof obj. */
  function checkGuardedUse(node, kind) {
    const label = ts.isIdentifier(node) ? node.text : node.getText(sf);
    const p = node.parent;
    if (ts.isTypeOfExpression(p)) return;
    if ((ts.isPropertyAccessExpression(p) || ts.isElementAccessExpression(p)) && p.expression === node) {
      const name = memberName(p);
      if (name === null) at(p, `${label}[…]: a computed name on ${label} is forbidden to own code of the edge and the bridge`);
      else if (GUARDED_MEMBERS[kind].includes(name)) at(p, `${label}.${name} is forbidden to own code of the edge and the bridge`);
      return;
    }
    at(node, `${label} only as ${label}.<name>: an alias, destructuring and passing it as a value are forbidden`);
  }

  function checkModule(spec, node, kind) {
    if (spec.startsWith(".") || spec.startsWith("/")) {
      if (spec.startsWith("/")) at(node, `absolute import path ${spec}`);
      else if (strict && home && !posix.normalize(posix.join(posix.dirname(posixFile), spec)).startsWith(home))
        at(node, `relative import ${spec} leads outside ${home}: another package only by name (allowed-deps.json)`);
      return;
    }
    const wireSub = spec === "@memory/wire" ? "" : spec.startsWith("@memory/wire/") ? spec.slice("@memory/wire/".length) : null;
    if (wireSub !== null && !(rules.wire ?? []).includes(wireSub)) at(node, `subpath ${spec} is not allowed to the package (allowed-deps.json)`);
    if (!strict) return;
    const builtin = builtinName(spec);
    if (rules.kind === "leaf") {
      if (!builtin || !LEAF_ALLOWED_NODE.includes(builtin)) at(node, `a leaf has no I/O: import ${spec} is forbidden`);
      return;
    }
    if (builtin) {
      if (isForbiddenModule(builtin)) at(node, `module ${spec} is forbidden to own code of the edge and the bridge`);
      const guard = MODULE_GUARDS[builtin];
      if (kind === "dynamic" && !isForbiddenModule(builtin) && !DYNAMIC_IMPORT_BUILTINS.includes(builtin)) at(node, `import("${spec}"): its content cannot be traced; ${spec} only as a static import`);
      if (guard && ts.isImportDeclaration(node) && node.importClause && !node.importClause.isTypeOnly) {
        const clause = node.importClause;
        if (clause.name) guardedLocals.set(clause.name.text, guard);
        const nb = clause.namedBindings;
        if (nb && ts.isNamespaceImport(nb)) guardedLocals.set(nb.name.text, guard);
        if (nb && ts.isNamedImports(nb))
          for (const el of nb.elements) {
            if (el.isTypeOnly) continue;
            const imported = (el.propertyName ?? el.name).text;
            if (imported === "default") guardedLocals.set(el.name.text, guard);
            else if (GUARDED_MEMBERS[guard].includes(imported)) at(el, `${spec}: ${imported} is forbidden to own code of the edge and the bridge${guard === "http" ? " (HTTP client)" : ""}`);
          }
      }
      if (guard && ts.isExportDeclaration(node)) {
        const ec = node.exportClause;
        if (!ec || ts.isNamespaceExport(ec)) at(node, `export * from ${spec} is forbidden: it exports ${GUARDED_MEMBERS[guard].join(", ")}`);
        else for (const el of ec.elements) if ((el.propertyName ?? el.name).text === "default" || GUARDED_MEMBERS[guard].includes((el.propertyName ?? el.name).text)) at(el, `export { ${(el.propertyName ?? el.name).text} } from ${spec} is forbidden`);
      }
      return;
    }
    const name = packageName(spec);
    if (FORBIDDEN_PACKAGES.includes(name)) at(node, `HTTP client ${name} is forbidden`);
    if (deny.packages.includes(name) || deny.subpaths.some((s) => spec === s || spec.startsWith(`${s}/`))) at(node, `${spec} is forbidden to the edge and the bridge (allowed-deps.json, deny)`);
    if (!(rules.deps ?? []).includes(name)) at(node, `${name} is not among the allowed dependencies of the package (allowed-deps.json)`);
  }

  // Imports first: guarded local names must be known before their uses are parsed.
  for (const st of sf.statements) {
    if ((ts.isImportDeclaration(st) || ts.isExportDeclaration(st)) && st.moduleSpecifier && ts.isStringLiteral(st.moduleSpecifier)) checkModule(st.moduleSpecifier.text, st, "static");
  }

  function visit(node) {
    // Types do not run: Function in an annotation, typeof fetch in a type are not violations. extends of a class is a value.
    if (ts.isTypeNode(node) && !isClassExtends(node)) return;
    if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) return;
    if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference)) {
      at(node, "import = require() is forbidden (ESM only)");
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const a = node.arguments[0];
      if (a && ts.isStringLiteralLike(a)) checkModule(a.text, node, "dynamic");
      else if (strict) at(node, "import() of a non-literal is forbidden");
    } else if (strict) {
      if (ts.isIdentifier(node) && isValueReference(node) && FORBIDDEN_GLOBALS.includes(node.text)) {
        at(node, `${node.text} is forbidden to own code of the edge and the bridge in any form (call, value, (0, ${node.text}), ${node.text}.call)`);
      }
      if (ts.isBindingElement(node)) {
        const key = node.propertyName ?? node.name;
        const keyName = ts.isIdentifier(key) || ts.isStringLiteralLike(key) ? key.text : null;
        if (keyName && FORBIDDEN_GLOBALS.includes(keyName)) at(node, `destructuring of ${keyName} is forbidden to own code of the edge and the bridge`);
        if (key && ts.isComputedPropertyName(key)) at(node, "destructuring with a computed name is forbidden to own code of the edge and the bridge");
      }
      // x.constructor as a value (a call, new, an argument of Reflect.construct) is a way to Function around the name.
      // Reading its properties (x.constructor.name) is allowed.
      if ((ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) && memberName(node) === "constructor") {
        const p = node.parent;
        if (!((ts.isPropertyAccessExpression(p) || ts.isElementAccessExpression(p)) && p.expression === node)) at(node, ".constructor as a value is forbidden (a bypass to new Function)");
      }
      const guard = guardOf(node);
      if (guard) checkGuardedUse(node, guard);
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  return out;
}

const isSource = (name) => SOURCE_EXTENSIONS.includes(extname(name)) && !name.endsWith(".d.ts");
function listFiles(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...listFiles(p));
    else if (isSource(e.name)) out.push(p);
  }
  return out.sort();
}

/** Layer 4 over all packages of the external server. */
export function checkSources(root = ROOT) {
  const out = [];
  for (const pkg of Object.keys(ALLOWED_DEPS.packages)) {
    const rules = packageRules(pkg);
    for (const f of listFiles(join(root, "packages", pkg, "src"))) out.push(...scanSource(readFileSync(f, "utf8"), relative(root, f), rules));
  }
  return out;
}

// ---------------------------------------------------------------- layer 1: package.json

/** Direct dependencies of a package are a subset of the allowed ones, none denied. */
export function checkPackageJson(pkg, json, rules = packageRules(pkg), deny = ALLOWED_DEPS.deny) {
  const out = [];
  const deps = { ...json.dependencies, ...json.optionalDependencies, ...json.peerDependencies };
  for (const name of Object.keys(deps)) {
    if (rules.kind !== "inner" && deny.packages.includes(name)) out.push(`packages/${pkg}/package.json: dependency ${name} is forbidden (deny)`);
    if (rules.deps && !rules.deps.includes(name)) out.push(`packages/${pkg}/package.json: dependency ${name} is not allowed (allowed-deps.json)`);
  }
  if (rules.kind === "leaf" && Object.keys(deps).length) out.push(`packages/${pkg}/package.json: a leaf has no dependencies`);
  if (json.name !== `@memory/${pkg}`) out.push(`packages/${pkg}/package.json: name ${json.name} ≠ @memory/${pkg}`);
  return out;
}

export function checkPackages(root = ROOT) {
  const out = [];
  for (const pkg of Object.keys(ALLOWED_DEPS.packages)) {
    const f = join(root, "packages", pkg, "package.json");
    if (!existsSync(f)) {
      out.push(`packages/${pkg}: no such package`);
      continue;
    }
    out.push(...checkPackageJson(pkg, JSON.parse(readFileSync(f, "utf8"))));
  }
  for (const t of ALLOWED_DEPS.targets) {
    if (!ALLOWED_DEPS.packages[t.package]) out.push(`allowed-deps.json: target ${t.name}: package ${t.package} has no rules`);
    if (!t.sources.some((s) => t.entry.startsWith(s))) out.push(`allowed-deps.json: entry point ${t.entry} is outside the sources of target ${t.name}`);
  }
  return out;
}

// ---------------------------------------------------------------- layer 2: build graph

/** Closure of the third-party dependencies of a package by pnpm-lock.yaml (workspace packages by link:, their dependencies too). */
export function dependencyClosure(lock, importerDir, allowedDirect) {
  const names = new Set();
  const seen = new Set();
  const visitSnap = (name, version) => {
    const key = `${name}@${version}`;
    if (seen.has(key)) return;
    seen.add(key);
    names.add(name);
    const s = lock.snapshots?.[key] ?? lock.packages?.[key] ?? {};
    for (const sec of ["dependencies", "optionalDependencies"]) for (const [n, v] of Object.entries(s[sec] ?? {})) visitSnap(n, String(v));
  };
  const visitImporter = (dir, top) => {
    if (seen.has(`importer:${dir}`)) return;
    seen.add(`importer:${dir}`);
    const imp = lock.importers?.[dir] ?? {};
    for (const sec of ["dependencies", "optionalDependencies"])
      for (const [n, v] of Object.entries(imp[sec] ?? {})) {
        if (top && allowedDirect && !allowedDirect.includes(n)) continue;
        const ver = String(v.version ?? v);
        if (ver.startsWith("link:")) visitImporter(posix.normalize(posix.join(dir, ver.slice(5))), false);
        else visitSnap(n, ver);
      }
  };
  visitImporter(importerDir, true);
  return names;
}

/**
 * Package of the external server by a repository path packages/<package>/…, by the package list of allowed-deps.json (each has
 * its kind: leaf, …), not by the directory name; a path outside these packages is null. It decides whether a relative import
 * leaves packages/<package>/src of its own package.
 */
export function packageOfPath(path, packages = ALLOWED_DEPS.packages) {
  const m = /^packages\/([^/]+)\//.exec(path.replace(/\\/g, "/"));
  return m && Object.hasOwn(packages, m[1]) ? m[1] : null;
}
/** A leaf is a package of kind leaf in allowed-deps.json (not by directory name): from Node only LEAF_ALLOWED_NODE, no dependencies. */
export function isLeafPath(path, packages = ALLOWED_DEPS.packages) {
  const pkg = packageOfPath(path, packages);
  return pkg !== null && packages[pkg].kind === "leaf";
}
/** Package of a build input inside node_modules (the last node_modules/…); a path outside node_modules is null. */
export function nodeModulesPackage(path) {
  const i = path.lastIndexOf("node_modules/");
  if (i < 0) return null;
  return packageName(path.slice(i + "node_modules/".length));
}

/** Inputs of one target: own ones from sources and not from forbidden_sources, third-party ones from the closure. */
export function checkTargetInputs(target, inputs, closure) {
  const out = [];
  for (const input of inputs) {
    const p = input.replace(/\\/g, "/");
    const dep = nodeModulesPackage(p);
    if (dep !== null) {
      if (!closure.has(dep)) out.push(`${target.name}: input ${p}: package ${dep} is outside the allowed dependencies`);
      continue;
    }
    if (target.forbidden_sources.some((s) => p.startsWith(s))) out.push(`${target.name}: input ${p} is forbidden to this target (forbidden_sources)`);
    else if (!target.sources.some((s) => p.startsWith(s))) out.push(`${target.name}: input ${p} is outside the sources of the target`);
  }
  return out;
}

/** External imports of a built file: only Node built-ins and pg-native. */
export function checkExternalImports(target, imports) {
  const out = [];
  for (const i of imports) if (i.external && !builtinName(i.path) && i.path !== "pg-native") out.push(`${target.name}: external module ${i.path}: the edge and the bridge have no node_modules`);
  return out;
}

/**
 * Imports of own build inputs (not from node_modules) by metafile.inputs[<input>].imports. Only third-party packages (pg) may
 * pull net, tls, dns; own code may not, whatever the form of the call: esbuild records (require)("node:child_process") as
 * require-call and import("node:http") as dynamic-import. Plus the input extension and import bypasses in the source text.
 */
export function checkOwnInputs(target, inputNames, metaInputs, readSource) {
  const out = [];
  for (const input of inputNames) {
    const p = input.replace(/\\/g, "/");
    if (nodeModulesPackage(p) !== null) continue;
    if (!SOURCE_EXTENSIONS.includes(extname(p)) && extname(p) !== ".json") out.push(`${target.name}: input ${p} is not a source (${extname(p) || "no extension"}), layer 4 does not check it`);
    const leaf = isLeafPath(p);
    for (const imp of metaInputs[input]?.imports ?? []) {
      const name = builtinName(imp.path);
      if (imp.kind === "require-call" || imp.kind === "require-resolve") out.push(`${target.name}: ${p} calls require(${JSON.stringify(imp.path)}): require is forbidden to own code`);
      if (!name) continue;
      if (isForbiddenModule(name)) out.push(`${target.name}: ${p} pulls ${imp.path} (${imp.kind}): a module forbidden to own code of the edge and the bridge`);
      else if (MODULE_GUARDS[name] && imp.kind !== "import-statement") out.push(`${target.name}: ${p} loads ${imp.path} (${imp.kind}): only as a static import`);
      if (leaf && !LEAF_ALLOWED_NODE.includes(name)) out.push(`${target.name}: ${p} pulls ${imp.path}: a leaf has no I/O`);
    }
    const text = readSource(p);
    if (text !== null) for (const s of OWN_SOURCE_FORBIDDEN_TEXT) if (text.includes(s)) out.push(`${target.name}: ${p} contains ${s}: an import bypass is forbidden to own code`);
  }
  return out;
}

/** Graph of one target by the metafile of its side: inputs, external modules and imports of own inputs. */
export function checkTargetGraph(t, meta, lock, root = ROOT) {
  const out = [];
  const outName = t.out.split("/").slice(1).join("/");
  const o = meta.outputs[outName];
  if (!o) return [`${t.name}: metafile has no output ${outName}`];
  const closure = dependencyClosure(lock, `packages/${t.package}`, packageRules(t.package).deps);
  const inputs = Object.keys(o.inputs);
  out.push(...checkTargetInputs(t, inputs, closure));
  out.push(...checkExternalImports(t, o.imports ?? []));
  out.push(...checkOwnInputs(t, inputs, meta.inputs ?? {}, (p) => (existsSync(join(root, p)) ? readFileSync(join(root, p), "utf8") : null)));
  return out;
}

export function checkBuildGraph(releaseDir, root = ROOT) {
  const out = [];
  const lock = YAML.parse(readFileSync(join(root, "pnpm-lock.yaml"), "utf8"));
  const metas = {};
  for (const t of ALLOWED_DEPS.targets) {
    const mf = join(releaseDir, t.side, "metafile.json");
    if (!existsSync(mf)) {
      out.push(`${t.name}: no ${relative(root, mf)}: run pnpm edge:build first`);
      continue;
    }
    const meta = (metas[t.side] ??= JSON.parse(readFileSync(mf, "utf8")));
    out.push(...checkTargetGraph(t, meta, lock, root));
  }
  return out;
}

// ---------------------------------------------------------------- layer 3: strings and secrets in the build

export function forbiddenStrings(root = ROOT) {
  return JSON.parse(readFileSync(join(root, "tools/edge/forbidden-strings.json"), "utf8")).sections.flatMap((s) => s.strings);
}

/** Signs of secrets and test data in a release: keys, tokens, TEST ONLY markers. */
export const SECRET_PATTERNS = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "a private key"],
  [/-----BEGIN OPENSSH PRIVATE KEY-----/, "an OpenSSH private key"],
  [/\bglpat-[A-Za-z0-9_-]{20,}/, "GitLab token"],
  [/\bgh[pousr]_[A-Za-z0-9]{36,}/, "a GitHub token"],
  [/\bAKIA[0-9A-Z]{16}\b/, "an AWS key"],
  [/\bxox[abposr]-[A-Za-z0-9-]{10,}/, "a Slack token"],
  [/TEST ONLY/, "a test data marker"],
];

export function scanReleaseText(name, text, strings = forbiddenStrings()) {
  const out = [];
  for (const s of strings) if (text.includes(s)) out.push(`${name}: forbidden string ${JSON.stringify(s)} (forbidden-strings.json)`);
  for (const [re, what] of SECRET_PATTERNS) if (re.test(text)) out.push(`${name}: looks like ${what}`);
  return out;
}

export function checkReleaseFiles(releaseDir) {
  const out = [];
  const strings = forbiddenStrings();
  for (const side of ["edge", "bridge"]) {
    const dir = join(releaseDir, side);
    if (!existsSync(dir)) {
      out.push(`no build directory ${side}`);
      continue;
    }
    const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
    const files = listAll(dir).filter((f) => f !== "manifest.json");
    for (const f of files) {
      const buf = readFileSync(join(dir, f));
      out.push(...scanReleaseText(`${side}/${f}`, buf.toString("utf8"), releaseStrings(strings, side, f))); // bridge_only, skill_allowed — release-strings.mjs
      const m = manifest.files[f];
      if (!m) out.push(`${side}/${f}: not in manifest.json`);
      else if (m.sha256 !== createHash("sha256").update(buf).digest("hex")) out.push(`${side}/${f}: sha256 ≠ manifest.json`);
    }
    for (const f of Object.keys(manifest.files)) if (!files.includes(f)) out.push(`${side}/manifest.json: ${f}: no such file`);
  }
  return out;
}

function listAll(dir, base = dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...listAll(p, base));
    else out.push(relative(base, p).replace(/\\/g, "/"));
  }
  return out.sort();
}

// ---------------------------------------------------------------- generated files

export function checkGenerated(root = ROOT) {
  const out = [];
  const lk = genLoginKinds(parseLoginCheck(readFileSync(join(root, "contracts/edge/login-check.md"), "utf8")));
  if (readFileSync(join(root, "packages/wire/src/common/login-kinds.ts"), "utf8") !== lk) out.push("login-kinds.ts is stale: pnpm wire:gen");
  const bt = genBridgeTypes(YAML.parse(readFileSync(join(root, "contracts/edge/bridge-api.yaml"), "utf8")), JSON.parse(readFileSync(join(root, "contracts/edge/anchors.schema.json"), "utf8")));
  if (readFileSync(join(root, "packages/wire/src/common/bridge-api.gen.ts"), "utf8") !== bt) out.push("bridge-api.gen.ts is stale: pnpm wire:gen");
  if (readFileSync(join(root, "packages/wire/src/common/anchors-schema.gen.ts"), "utf8") !== genAnchorsSchema(readSchemas(root))) out.push("anchors-schema.gen.ts is stale: pnpm wire:gen");
  if (readFileSync(join(root, "packages/wire/src/common/calls-schema.gen.ts"), "utf8") !== genCallsSchema(readCallsSchemas(root))) out.push("calls-schema.gen.ts is stale: pnpm wire:gen");
  return out;
}

// ---------------------------------------------------------------- run

export async function runAll({ build = false, dir } = {}) {
  const problems = [...checkGenerated(), ...checkPackages(), ...checkSources()];
  let tmp;
  let releaseDir = dir;
  try {
    if (build) {
      tmp = mkdtempSync(join(tmpdir(), "edge-check-"));
      const { buildRelease } = await import("./build.mjs");
      releaseDir = (await buildRelease({ out: tmp })).releaseDir;
    }
    if (releaseDir) {
      if (!existsSync(releaseDir) || !statSync(releaseDir).isDirectory()) problems.push(`no build ${releaseDir}`);
      else problems.push(...checkBuildGraph(releaseDir), ...checkReleaseFiles(releaseDir));
    }
  } finally {
    if (tmp) rmSync(tmp, { recursive: true, force: true });
  }
  return { problems, checkedBuild: !!releaseDir };
}

// Whether the file runs by itself: compared through the realpath of both paths, so that a run through a symbolic link
// (a deployment directory, /var -> /private/var) still calls main instead of exiting silently with code 0
// (tools/secrets/test/cli-entry.test.mjs).
const runAsMain = () => { try { return realpathSync(process.argv[1] ?? "") === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } };
if (runAsMain()) {
  const i = process.argv.indexOf("--dir");
  const { problems, checkedBuild } = await runAll({ build: process.argv.includes("--build"), dir: i > 0 ? resolve(process.argv[i + 1]) : undefined });
  if (problems.length) {
    console.error(`edge isolation: ${problems.length} violations`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log(`edge isolation: no violations (packages ${Object.keys(ALLOWED_DEPS.packages).length}, targets ${ALLOWED_DEPS.targets.length}${checkedBuild ? ", build checked" : ", without a build"})`);
}
