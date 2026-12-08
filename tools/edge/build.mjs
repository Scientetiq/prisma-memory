#!/usr/bin/env node
// Build of the edge and the bridge: every process is one .mjs file (esbuild: platform=node, format=esm, bundle, no
// external modules except the optional pg-native), next to it manifest.json (sha256 of every file, commit, Node version)
// and metafile.json (the build inputs: check_isolation.mjs checks the graph by them, layer 2). The list of targets is
// tools/edge/allowed-deps.json (targets). esbuild is the same version as tsx uses, from the pnpm store.
//   dist/release/<sha>/edge/{edge-mcp,edge-auth,edge-logpump}.mjs, schema/e*.sql, manifest.json, metafile.json
//   dist/release/<sha>/bridge/{memory-relay,memory-logship}.mjs, manifest.json, metafile.json
// The host holds only this directory: no node_modules and no sources.
// Run: node tools/edge/build.mjs [--out <dir>] [--sha <commit>]  (default: dist/release and git rev-parse HEAD)
// Before the build: packages/edge-mcp/src/tools.gen.ts against the contracts and their overlay (gen-tools.mjs staleProblem).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, parse, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import { staleProblem } from "../../packages/edge-mcp/scripts/gen-tools.mjs";

export const ROOT = fileURLToPath(new URL("../../", import.meta.url));
export const ALLOWED = JSON.parse(readFileSync(join(ROOT, "tools/edge/allowed-deps.json"), "utf8"));
/** Node target on the edge and the bridge: the pinned Node 22 LTS. */
export const NODE_TARGET = "node22";
const EDGE_SCHEMA_DIR = "contracts/schema/edge";

/** Commit of the build and the flag "there are uncommitted changes". Without git (CI without it): CI_COMMIT_SHA or "local". */
export function commitInfo() {
  try {
    const sha = execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    const dirty = execFileSync("git", ["status", "--porcelain", "--untracked-files=no"], { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"] }).toString().trim() !== "";
    return { sha, dirty };
  } catch {
    // Reading the environment in a build tool (not in the package code): the commit of the CI pipeline.
    const ci = process.env.CI_COMMIT_SHA;
    return { sha: ci && /^[0-9a-f]{40}$/.test(ci) ? ci : "local", dirty: false };
  }
}

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");
/** Commit of the build: 7–40 hexadecimal digits or "local". The directory name is built from it; nothing else is accepted. */
export const SHA_RE = /^[0-9a-f]{7,40}$/;

/** Release directory name: <sha12>[-dirty] or local[-dirty]; a commit outside the rule is refused before any disk action. */
export function releaseName(info) {
  if (info.sha !== "local" && !SHA_RE.test(String(info.sha))) throw new Error(`--sha: only 7–40 hexadecimal digits or "local", got ${JSON.stringify(String(info.sha).slice(0, 80))}`);
  return `${info.sha === "local" ? "local" : info.sha.slice(0, 12)}${info.dirty ? "-dirty" : ""}`;
}

/**
 * Prepare the release directory <out>/<name>: a direct child of out (not the file system root); an earlier directory
 * is erased only if it holds nothing but edge/ and bridge/ (what the build puts there). A foreign directory is refused, nothing erased.
 */
export function prepareReleaseDir(out, name) {
  const base = resolve(out);
  if (base === parse(base).root) throw new Error(`--out: the root of the file system (${base}) cannot hold a release`);
  const dir = resolve(base, name);
  if (dirname(dir) !== base || basename(dir) !== name) throw new Error(`release folder ${dir} is not a direct child of ${base}`);
  if (existsSync(dir)) {
    if (!lstatSync(dir).isDirectory()) throw new Error(`${dir} is not a folder; left as it is`);
    const foreign = readdirSync(dir).filter((e) => !["edge", "bridge"].includes(e) || !lstatSync(join(dir, e)).isDirectory());
    if (foreign.length) throw new Error(`${dir} is not an earlier build (it holds ${foreign.slice(0, 3).join(", ")}); not removed`);
    rmSync(dir, { recursive: true, force: true });
  }
  return dir;
}

/** esbuild options of one target, shared by the release build and the self-check of check_isolation. */
export function esbuildOptions(t, { outfile, sha, absWorkingDir = ROOT }) {
  return {
    absWorkingDir,
    entryPoints: [t.entry],
    outfile,
    bundle: true,
    platform: "node",
    format: "esm",
    target: NODE_TARGET,
    external: ["pg-native"],
    metafile: true,
    sourcemap: false,
    minify: false,
    legalComments: "none",
    logLevel: "silent",
    charset: "utf8",
    // Third-party CommonJS packages (pg) call require() of built-in modules; in ESM it needs createRequire. Our own code
    // may not use require: check_isolation catches a reference to it (layer 4) and a require call in the build graph (layer 2).
    banner: { js: `// memory ${t.name} ${sha}\nimport { createRequire as __memoryCreateRequire } from "node:module";\nconst require = __memoryCreateRequire(import.meta.url);` },
  };
}

/** Build all targets into <out>/<sha>/. Returns the release directory and the metafiles of the sides. */
export async function buildRelease({ out = join(ROOT, "dist/release"), sha, dirty } = {}) {
  const info = sha ? { sha, dirty: !!dirty } : commitInfo();
  const name = releaseName(info);
  // The edge bundles packages/edge-mcp/src/tools.gen.ts as written: a stale overlay of the contract or a tools.gen.ts the
  // contracts no longer give stops the build before the release directory is touched — the check of
  // gen-tools.mjs --check.
  const stale = staleProblem();
  if (stale !== null) throw new Error(stale);
  const releaseDir = prepareReleaseDir(out, name);
  const sides = {};
  for (const t of ALLOWED.targets) {
    const outfile = join(releaseDir, t.out);
    mkdirSync(dirname(outfile), { recursive: true });
    const r = await esbuild.build(esbuildOptions(t, { outfile, sha: info.sha }));
    if (r.errors.length) throw new Error(`build of ${t.name}: ${r.errors.map((e) => e.text).join("; ")}`);
    const side = (sides[t.side] ??= { inputs: {}, outputs: {}, targets: [] });
    side.targets.push(t.name);
    Object.assign(side.inputs, r.metafile.inputs);
    for (const [k, v] of Object.entries(r.metafile.outputs)) side.outputs[relative(join(releaseDir, t.side), resolve(ROOT, k))] = { ...v, target: t.name };
  }

  // The edge-pg schema goes next to the edge build: e*.sql, applied by the edge-pg superuser at deployment.
  const schemaOut = join(releaseDir, "edge", "schema");
  mkdirSync(schemaOut, { recursive: true });
  for (const f of readdirSync(join(ROOT, EDGE_SCHEMA_DIR)).filter((f) => /^e\d\d-.*\.sql$/.test(f)).sort()) copyFileSync(join(ROOT, EDGE_SCHEMA_DIR, f), join(schemaOut, f));

  for (const [side, m] of Object.entries(sides)) {
    const dir = join(releaseDir, side);
    writeFileSync(join(dir, "metafile.json"), JSON.stringify({ inputs: m.inputs, outputs: m.outputs }, null, 1) + "\n");
    const files = {};
    const walk = (d) => {
      for (const f of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        const p = join(d, f.name);
        if (f.isDirectory()) walk(p);
        else if (f.name !== "manifest.json") {
          const buf = readFileSync(p);
          files[relative(dir, p)] = { sha256: sha256(buf), bytes: buf.length };
        }
      }
    };
    walk(dir);
    const manifest = { format: "memory-edge-release/1", side, commit: info.sha, dirty: info.dirty, node: { target: NODE_TARGET, built_with: process.version }, esbuild: esbuild.version, targets: m.targets, files };
    writeFileSync(join(dir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  }
  return { releaseDir, sides: Object.keys(sides) };
}

// Whether the file runs by itself: compared through the realpath of both paths, so that a run through a symbolic link
// (a deployment directory, /var -> /private/var) still calls main instead of exiting silently with code 0
// (tools/secrets/test/cli-entry.test.mjs).
const runAsMain = () => { try { return realpathSync(process.argv[1] ?? "") === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } };
if (runAsMain()) {
  const arg = (k) => {
    const i = process.argv.indexOf(k);
    return i > 0 ? process.argv[i + 1] : undefined;
  };
  let r;
  try {
    r = await buildRelease({ out: arg("--out") ? resolve(arg("--out")) : undefined, sha: arg("--sha") });
  } catch (e) {
    console.error(`edge build: ${e instanceof Error ? e.message : e}`);
    process.exit(2);
  }
  console.log(`built: ${relative(process.cwd(), r.releaseDir) || r.releaseDir} (${r.sides.join(", ")})`);
  if (!existsSync(join(r.releaseDir, "edge", "manifest.json"))) process.exit(1);
}
