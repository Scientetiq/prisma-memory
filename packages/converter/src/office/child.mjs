// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. The office extraction child: one document per process, then exit.
//   node <flags> packages/converter/src/office/child.mjs <document path> <format> <result limit in bytes> <deadline in milliseconds>
// Descriptor 3 is the result channel: one result frame (an accepted document or a refusal), or nothing, or the
// first bytes of a frame whose write failed (see below). The parent is extract.ts.
//
// The child:
//   1. reads the deadline argument first. A count of arguments other than four, or a deadline that is not
//      one to ten ASCII decimal digits (leading zeros count among the ten) whose value is from 1 to
//      2 147 483 647 milliseconds: exit 80, empty channel, whatever the time. Else it arms one timer for
//      that many milliseconds after the start of its process; the timer does not keep the process alive,
//      cannot run during synchronous work and, when it runs, ends the child with 84 and an empty channel;
//   2. reads the other arguments (the format one of docx, pptx, csv; the result limit a decimal of at most
//      fifteen digits and at least 1 024); any of them out of its form: exit 80, empty channel;
//   3. checks its tree against src/office/pins.mjs; any difference: exit 80, empty channel. In steps 2 and 3
//      the deadline comes first: a failure met once the deadline has passed is exit 84, not 80;
//   4. loads the reader of its format by import(); a format without a reader: exit 80 (84 once the deadline
//      has passed); a reader that exists but fails to load is not caught (see below);
//   5. reads the document, builds the payload, reads `ms` once, reconciles the counter, applies the payload
//      check to its own payload, serialises it once and compares the length with the counter (a difference
//      throws); then, unless the deadline has passed (84, empty channel), writes one result frame and exits
//      0. A refusal of the document, thrown by the reader or by the payload builder while the document is
//      read (text that is not UTF-8, a broken structure, a limit), is caught there and is a result too: its
//      payload goes the same way, the look at the deadline included: once it is written, the child exits 0.
// Anything else thrown from step 4 on, the failure to load an existing reader included, is left uncaught:
// Node.js ends the process with status 1. By the parent's rows for that status (../channel/decide.mjs) an
// empty channel is a crash and one that is not empty a protocol error. The channel is empty unless the write
// of the result frame failed after some of its bytes: they stay in the channel, and when the parent's launch
// itself works the office outcome is then converter_output_invalid, not converter_crashed, unless the
// parent's time limit or an abort decided first. A fault of the launch itself, a read of the channel file that
// fails among them, is converter_crashed whatever the channel holds, or aborted when the signal is aborted by
// then. Steps 1 to 3 run only once this module and its three static imports (../channel/frame.mjs,
// ./limits.mjs, ./payload.mjs) have loaded: one of them that cannot be read or does not parse ends the
// process with status 1 before step 1, not with 80.
// The child writes no text of the document to its standard streams. main() takes its dependencies as one object and runs
// only when this file is the process's entry, so a fixture entry can call it with one dependency replaced. Importing
// this module, or any office module, has no effect beyond its definitions.

import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { EXIT, TYPE, canonicalJSON, frameBytes, writeAll } from "../channel/frame.mjs";
import { OFFICE_LIMITS } from "./limits.mjs";
import { OfficeRefusal, OFFICE_FORMATS, createCsvBuilder, officePayloadCheck, zeroFacts } from "./payload.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PACKAGE_ROOT = path.resolve(HERE, "..", "..");
export const WORKSPACE_ROOT = path.resolve(PACKAGE_ROOT, "..", "..");
const CHANNEL_FD = 3;
const PINS_LINE = /^export const OFFICE_PINS = Object\.freeze\((\{[^\n]*\})\);$/m;
/** The modules the child loads: each must be pinned. */
const LOADED = Object.freeze(["src/channel/frame.mjs", "src/office/child.mjs", "src/office/csv.mjs", "src/office/limits.mjs", "src/office/payload.mjs"]);

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

class NotReady extends Error {
  constructor(reason) {
    super(reason);
    this.name = "NotReady";
  }
}
const notReady = (reason) => {
  throw new NotReady(reason);
};

/** A decimal of 1 to `digits` digits, as a number; else null. */
function decimal(text, digits) {
  if (typeof text !== "string" || text.length < 1 || text.length > digits) return null;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c < 0x30 || c > 0x39) return null;
  }
  return Number(text);
}

/** The deadline argument: one to ten ASCII decimal digits whose value is from 1 to 2 147 483 647, else null. */
export function parseDeadline(text, limits = OFFICE_LIMITS) {
  const n = decimal(text, 10);
  return n !== null && n >= 1 && n <= limits.maxDeadline ? n : null;
}

/** The result limit argument: a decimal of at most fifteen digits and at least 1 024, else null. */
export function parseResultLimit(text, limits = OFFICE_LIMITS) {
  const n = decimal(text, limits.maxResultDigits);
  return n !== null && Number.isSafeInteger(n) && n >= limits.minResult ? n : null;
}

/** Milliseconds since the child's process started. */
const uptime = () => process.uptime() * 1000;

/**
 * The tree check: every module the pins name, by size and SHA-256 (and each module the child loads must be named); the two
 * files of the installed fflate as pinned; and the path `fflate` resolves to, which must be the pinned entry under the
 * workspace root. Throws on any difference.
 * @param {{ packageRoot?: string, workspaceRoot?: string, resolveFflate?: () => string }} [roots] the roots, for tests
 */
export function checkTree({ packageRoot = PACKAGE_ROOT, workspaceRoot = WORKSPACE_ROOT, resolveFflate } = {}) {
  const text = readFileSync(path.join(packageRoot, "src", "office", "pins.mjs"), "utf8");
  const line = PINS_LINE.exec(text);
  if (!line) notReady("pins line");
  const pins = JSON.parse(line[1]);
  for (const rel of LOADED) if (!Object.hasOwn(pins.modules, rel)) notReady(`${rel} is not pinned`);
  for (const [rel, pin] of Object.entries(pins.modules)) {
    const bytes = readFileSync(path.join(packageRoot, ...rel.split("/")));
    if (bytes.length !== pin.size || sha256(bytes) !== pin.sha256) notReady(`${rel} differs from its pin`);
  }
  for (const key of ["entry", "package_json"]) {
    const pin = pins.fflate[key];
    const bytes = readFileSync(path.join(workspaceRoot, ...pin.path.split("/")));
    if (bytes.length !== pin.size || sha256(bytes) !== pin.sha256) notReady(`fflate ${key} differs from its pin`);
  }
  const resolved = resolveFflate ? resolveFflate() : fileURLToPath(import.meta.resolve("fflate"));
  if (path.resolve(resolved) !== path.join(workspaceRoot, ...pins.fflate.entry.path.split("/"))) notReady("fflate resolves to another file");
}

/** The default dependencies of main(). */
export function defaultDependencies() {
  return {
    argv: process.argv.slice(2),
    exit: (status) => process.exit(status),
    checkTree: () => checkTree(),
    /** The reader module of a format, or null for a format without a reader. */
    importReader: (format) => (format === "csv" ? import("./csv.mjs") : null),
    createBuilder: (maxPayload, limits) => createCsvBuilder(maxPayload, limits),
    writeChannel: (bytes) => writeAll(CHANNEL_FD, bytes),
  };
}

/** The whole milliseconds since `started`, at most the largest value of a fact. */
const elapsed = (started, limits) => Math.min(limits.valueMax, Math.floor(performance.now() - started));

export async function main(deps = defaultDependencies()) {
  const limits = OFFICE_LIMITS;
  const argv = deps.argv;
  // Step 1: the deadline first.
  const deadline = argv.length === 4 ? parseDeadline(argv[3], limits) : null;
  if (deadline === null) return deps.exit(EXIT.NOT_READY);
  const timer = setTimeout(() => deps.exit(EXIT.DEADLINE), Math.max(0, deadline - uptime()));
  timer.unref();
  const passed = () => uptime() >= deadline;
  // Steps 2 and 3: any failure is 80 (84 once the deadline has passed).
  let docPath, format, maxPayload;
  try {
    docPath = argv[0];
    format = argv[1];
    maxPayload = parseResultLimit(argv[2], limits);
    if (typeof docPath !== "string" || docPath === "" || !OFFICE_FORMATS.includes(format) || maxPayload === null) notReady("arguments");
    deps.checkTree();
  } catch {
    return deps.exit(passed() ? EXIT.DEADLINE : EXIT.NOT_READY);
  }
  // Step 4: a format without a reader is 80 (84 once the deadline has passed); a failure to load one is not
  // caught.
  const reader = await deps.importReader(format);
  if (!reader) return deps.exit(passed() ? EXIT.DEADLINE : EXIT.NOT_READY);
  // Step 5: the document. Nothing here is caught but a refusal of the document.
  const builder = deps.createBuilder(maxPayload, limits);
  const facts = zeroFacts();
  const started = performance.now();
  let done;
  try {
    reader.readCsv(readFileSync(docPath), builder, limits, facts);
    facts.ms = elapsed(started, limits);
    done = builder.finish(facts);
  } catch (e) {
    if (!(e instanceof OfficeRefusal)) throw e;
    facts.ms = elapsed(started, limits);
    done = builder.finishRefusal(e, facts);
  }
  const payload = officePayloadCheck(format, limits)(TYPE.RESULT, done.payload);
  const serialised = canonicalJSON(payload);
  if (serialised.length !== done.count) throw new Error("the length of the payload differs from its count");
  if (passed()) return deps.exit(EXIT.DEADLINE);
  const frame = frameBytes(TYPE.RESULT, Buffer.from(serialised, "utf8"), { maxPayload });
  clearTimeout(timer);
  if (!deps.writeChannel(frame)) throw new Error("the result frame was not written");
  return deps.exit(EXIT.SUCCESS);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
