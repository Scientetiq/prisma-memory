#!/usr/bin/env node
// Stops a test script whose test files are absent. The published repository does not hold the test suites, and a test
// runner given a pattern that matches no file runs nothing and reports success; this helper runs before such a runner.
//
//   node tools/need-tests.mjs <folder> <suffix>
//
// <folder> is resolved against the current directory. Exit 0, with no output, when the folder holds, directly in it, at
// least one regular file whose name does not begin with a dot and ends with <suffix>: what the shell pattern
// <folder>/*<suffix> of the calling script matches. A directory or a symbolic link with a matching name does not count
// (the entry itself is tested; a link is not followed). Exit 1 when there is no such file or the folder is absent;
// exit 3 when the folder cannot be read for another reason (the system's error code is printed); exit 2 for wrong
// arguments. It runs nothing itself. Node.js built-in modules only.
import { lstatSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
if (args.length !== 2 || args.some((arg) => arg === "")) {
  process.stderr.write("Usage: node tools/need-tests.mjs <folder> <suffix>\n");
  process.exit(2);
}
const [folder, suffix] = args;

function absent() {
  process.stderr.write(
    `no test files match ${folder}/*${suffix}: the test suites are not part of the published repository ` +
      `(CONTRIBUTING.md, "What this repository holds")\n`,
  );
  process.exit(1);
}
function unreadable(err) {
  process.stderr.write(`cannot read ${folder}: ${err && err.code ? err.code : String(err)}\n`);
  process.exit(3);
}

const dir = resolve(process.cwd(), folder);
let names;
try {
  names = readdirSync(dir);
} catch (err) {
  if (err && err.code === "ENOENT") absent();
  unreadable(err);
}
for (const name of names) {
  if (name.startsWith(".") || !name.endsWith(suffix)) continue;
  let entry;
  try {
    entry = lstatSync(join(dir, name));
  } catch (err) {
    if (err && err.code === "ENOENT") continue; // removed while the folder was read
    unreadable(err);
  }
  if (entry.isFile()) process.exit(0);
}
absent();
