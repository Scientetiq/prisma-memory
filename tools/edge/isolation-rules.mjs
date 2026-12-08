// Isolation rules of own code of the edge and the bridge (layers 1, 2 and 4): the single source for
// tools/edge/check_isolation.mjs, which enforces them (pnpm edge:check), and for eslint.config.mjs of the packages.
// ESLint is not installed in the repository (no third-party packages are fetched for it): the only enforcer of the rules
// is check_isolation.mjs on the TypeScript syntax tree. The eslint.config.mjs configurations hold the same lists for later;
// they need the TypeScript parser (@typescript-eslint/parser) and refuse to load without it, with a clear error.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
export const ALLOWED_DEPS = JSON.parse(readFileSync(`${ROOT}tools/edge/allowed-deps.json`, "utf8"));

/** Node modules that own code of the edge and the bridge never imports: outbound network, processes, workers, string execution. */
export const FORBIDDEN_NODE_MODULES = ["net", "tls", "dgram", "dns", "dns/promises", "http2", "child_process", "worker_threads", "cluster", "vm", "inspector", "module", "repl", "wasi"];
/** Third-party HTTP clients: not either. */
export const FORBIDDEN_PACKAGES = ["undici", "node-fetch", "axios", "got", "ws"];
/** http/https only as a server: their client names are forbidden. */
export const HTTP_MODULES = ["http", "https"];
export const HTTP_CLIENT_NAMES = ["request", "get", "Agent", "globalAgent", "ClientRequest"];
/**
 * Global names own code never touches: not as a call, a value, through (0, x), x.call, an alias or destructuring:
 * network clients, string execution, require, workers.
 */
export const FORBIDDEN_GLOBALS = ["fetch", "eval", "Function", "require", "importScripts", "WebSocket", "EventSource", "XMLHttpRequest", "Worker", "SharedWorker"];
/** The global object under its several names: only globalThis.<allowed name>, no aliases and no computed names. */
export const GLOBAL_OBJECTS = ["globalThis", "global", "self", "window"];
/** Properties of process that reach modules and native code around the import. */
export const PROCESS_FORBIDDEN = ["binding", "_linkedBinding", "dlopen", "getBuiltinModule", "mainModule"];
/**
 * Guarded objects: they may be used only as <object>.<name> or <object>["literal"] with a name not on the list.
 * global: globalThis and its names; process: the global process and an import of node:process; http: an import of node:http(s).
 */
export const GUARDED_MEMBERS = { global: FORBIDDEN_GLOBALS, process: PROCESS_FORBIDDEN, http: HTTP_CLIENT_NAMES };
/** Built-in modules with guarded names: a default or namespace import of one is a guarded object. */
export const MODULE_GUARDS = { http: "http", https: "http", process: "process" };
/** Built-in modules that import() may load (their use cannot be traced, so only those without guarded names). */
export const DYNAMIC_IMPORT_BUILTINS = ["assert", "assert/strict", "buffer", "crypto", "events", "fs", "fs/promises", "os", "path", "perf_hooks", "querystring", "stream", "stream/promises", "string_decoder", "timers", "timers/promises", "url", "util", "zlib"];
/** Strings absent from own code of the edge and the bridge (layer 2, in the sources of build inputs): import bypasses. */
export const OWN_SOURCE_FORBIDDEN_TEXT = ["getBuiltinModule", "createRequire", "process.binding", "_linkedBinding"];
/** The @memory/wire leaf: only cryptography and buffers, no I/O. */
export const LEAF_ALLOWED_NODE = ["crypto", "buffer"];
/** Extensions of own code: layer 4 parses all of them; any other build input from own packages violates layer 2. */
export const SOURCE_EXTENSIONS = [".ts", ".mts", ".cts", ".tsx", ".js", ".mjs", ".cjs", ".jsx"];

/** Package rules: kind (leaf, edge-lib, edge, bridge, inner) and the allowed subpaths of @memory/wire. */
export function packageRules(pkg) {
  const r = ALLOWED_DEPS.packages[pkg];
  if (!r) throw new Error(`allowed-deps.json: no package ${pkg}`);
  return r;
}

const nodeNames = (mods) => mods.flatMap((m) => [m, `node:${m}`]);

/** TypeScript parser for ESLint: without it eslint.config.mjs of the edge packages does not load. */
export async function loadTsParser() {
  try {
    const m = await import("@typescript-eslint/parser");
    return m.default ?? m;
  } catch {
    throw new Error(
      "ESLint configuration of the edge rules: @typescript-eslint/parser is required — without it ESLint does not parse .ts. The repository does not carry this package and no package has an ESLint configuration; the isolation rules are run by tools/edge/check_isolation.mjs (pnpm edge:check) and packages/mcp-core/test/purity.test.ts.",
    );
  }
}

/**
 * Flat ESLint configuration of a package from the same lists. parser is required (loadTsParser): without the TypeScript
 * parser no rule would apply to .ts, so the configuration is not built without it.
 */
export function eslintConfig(pkg, { parser } = {}) {
  if (!parser) throw new Error(`eslintConfig(${pkg}): the TypeScript parser is required (loadTsParser)`);
  const r = packageRules(pkg);
  const deny = [...ALLOWED_DEPS.deny.packages, ...ALLOWED_DEPS.deny.subpaths];
  const wireDenied = ["common", "login-edge", "login-inner"].filter((s) => !(r.wire ?? []).includes(s)).map((s) => `@memory/wire/${s}`);
  const paths = [];
  if (r.kind === "inner") {
    for (const name of wireDenied) paths.push({ name, message: "this subpath of @memory/wire is not allowed to the package (tools/edge/allowed-deps.json)" });
  } else {
    for (const name of nodeNames(FORBIDDEN_NODE_MODULES)) paths.push({ name, message: "the edge and the bridge open no connections and no processes" });
    for (const name of FORBIDDEN_PACKAGES) paths.push({ name, message: "an HTTP client is forbidden on the edge and the bridge" });
    for (const name of nodeNames(HTTP_MODULES)) paths.push({ name, importNames: HTTP_CLIENT_NAMES, message: "http/https only as a server" });
    for (const name of nodeNames(["process"])) paths.push({ name, importNames: PROCESS_FORBIDDEN, message: "modules and native code only through an import" });
    for (const name of [...deny, ...wireDenied]) paths.push({ name, message: "a dependency forbidden to the edge and the bridge (tools/edge/allowed-deps.json)" });
  }
  const strict = r.kind !== "inner";
  const guardedModules = Object.keys(MODULE_GUARDS).flatMap((m) => [m, `node:${m}`]).join("|");
  const rules = { "no-restricted-imports": ["error", { paths, patterns: r.kind === "leaf" ? [{ group: ["node:*", ...LEAF_ALLOWED_NODE.map((m) => `!node:${m}`), "@memory/*"], message: "@memory/wire is a leaf with no I/O" }] : [] }] };
  if (strict) {
    rules["no-restricted-globals"] = ["error", ...FORBIDDEN_GLOBALS.map((name) => ({ name, message: `${name} is forbidden on the edge and the bridge in any form` }))];
    rules["no-restricted-properties"] = [
      "error",
      ...GLOBAL_OBJECTS.flatMap((object) => FORBIDDEN_GLOBALS.map((property) => ({ object, property, message: `${object}.${property} is forbidden on the edge and the bridge` }))),
      ...PROCESS_FORBIDDEN.map((property) => ({ object: "process", property, message: `process.${property} is forbidden on the edge and the bridge` })),
    ];
    rules["no-restricted-syntax"] = [
      "error",
      { selector: "ImportExpression[source.type!='Literal']", message: "import() only with a literal" },
      { selector: `ExportAllDeclaration[source.value=/^(${guardedModules})$/]`, message: "export * from http/https/process is forbidden" },
      { selector: `MemberExpression[computed=true][object.name=/^(${GLOBAL_OBJECTS.join("|")}|process)$/][property.type!='Literal']`, message: "a computed name on the global object and process is forbidden" },
      { selector: "CallExpression[callee.property.name='constructor'], NewExpression[callee.property.name='constructor']", message: "a .constructor call is a bypass to new Function" },
    ];
  }
  return [
    {
      files: ["src/**/*.{ts,mts,cts,tsx,js,mjs,cjs,jsx}"],
      languageOptions: { parser, ecmaVersion: "latest", sourceType: "module" },
      rules,
    },
  ];
}
