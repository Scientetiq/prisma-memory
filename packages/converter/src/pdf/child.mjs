// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. The PDF extraction child: one document per process, then exit.
//   node <flags> packages/converter/src/pdf/child.mjs <document path> <result limit in bytes> <deadline in milliseconds>
// Descriptor 3 is the result channel (one result frame or one failure frame). The parent is extract.ts.
//
// The deadline counts from the start of the child's process. One timer, armed when the argument is read, ends the child
// with 84 and an empty channel through the exit record; the child also checks the deadline when start-up has succeeded and
// before it commits the result frame, and disarms it at that commit.
//
// Start-up (steps 0-6) runs in startUp(), inside one error boundary: any failure there is exit 80 with an empty channel,
// or 84 once the deadline argument has been read and the deadline has passed.
// Step 0 creates the console collector and installs the one exception listener; nothing else of ours is evaluated before
// them. The other modules are imported lazily, each at its own step. The document (step 7) begins only after the
// collector has accepted the start-up calls. A fault of the document phase (steps 7-8) is not caught here: it leaves
// main() as a rejection, which the exception listener ends with 83 and the parent reports as a crash. Importing this
// module does not start the child: main() runs only when the file is the process's entry.

import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import * as path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
// The type checks alone: the whole util module would open the standard streams on load, which the quiescence check
// counts as active resources.
import { isPromise } from "node:util/types";
import {
  TYPE, EXIT, QUIESCENCE_BASELINE, WARNING_CLASSES, createCollector, installExceptionListener, canonicalJSON, buildPage,
  pageFloor, buildResult, buildFailure, validatePayload, writeFrame, writeFrameBytes, exitWith, quiesce,
} from "./result-channel.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PACKAGE_ROOT = path.resolve(HERE, "..", "..");
export const WORKSPACE_ROOT = path.resolve(PACKAGE_ROOT, "..", "..");
export const MIN_RESULT_LIMIT = 4096;
/** The largest deadline: the largest delay a Node.js timer keeps. */
export const MAX_DEADLINE = 2_147_483_647;
const CHANNEL_FD = 3;

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const inPackage = (rel) => path.join(PACKAGE_ROOT, ...rel.split("/"));

class NotReady extends Error {
  constructor(reason) {
    super(reason);
    this.name = "NotReady";
  }
}
const notReady = (reason) => { throw new NotReady(reason); };

/** The result limit argument: a decimal integer of at least 4 096 bytes, else null. */
export function parseResultLimit(text) {
  if (typeof text !== "string" || !/^[0-9]{1,15}$/.test(text)) return null;
  const n = Number(text);
  return Number.isSafeInteger(n) && n >= MIN_RESULT_LIMIT ? n : null;
}

/** The deadline argument: a decimal integer of milliseconds from 1 to 2 147 483 647, else null. */
export function parseDeadline(text) {
  if (typeof text !== "string" || !/^[0-9]{1,10}$/.test(text)) return null;
  const n = Number(text);
  return n >= 1 && n <= MAX_DEADLINE ? n : null;
}

/** Milliseconds since the child's process started. */
const uptime = () => process.uptime() * 1000;

/**
 * The child's deadline, `at` milliseconds after its process started: one timer for the remaining time, which ends the
 * child with 84 through the exit record's terminal operation (a terminal operation already begun stands, and the timer
 * then does nothing). The timer does not keep the process alive. An exception of a replaced exit is not thrown here: the
 * record keeps it, and the flow meets it at its next exit check.
 */
export function armDeadline(record, at) {
  const fire = () => {
    try {
      record.end(EXIT.DEADLINE);
    } catch {
      // Kept by the record (see exitRecord).
    }
  };
  const timer = setTimeout(fire, Math.max(0, at - uptime()));
  timer.unref();
  return { at, timer };
}

/** Whether the deadline has passed; no deadline (before its argument is read) has not. */
export const deadlinePassed = (deadline) => !!deadline && uptime() >= deadline.at;

/** The status of a start-up failure: 84 once the deadline has passed, else 80. */
export const startupStatus = (deadline) => (deadlinePassed(deadline) ? EXIT.DEADLINE : EXIT.NOT_READY);

/** Disarms the deadline: from the commit of the result frame on, the timer no longer fires. */
export function disarmDeadline(deadline) {
  if (deadline) clearTimeout(deadline.timer);
}

/**
 * Step 1, the start-up check: the pins, then everything the pins and the runtime manifest name, then the two shipped files
 * against the variant's results in the specification, then what "fflate" resolves to from the wrapper's folder.
 * Returns the parsed specification. Throws on any difference.
 */
export function checkTree({ packageRoot = PACKAGE_ROOT, workspaceRoot = WORKSPACE_ROOT, resolveFflate } = {}) {
  const rel = (p) => path.join(packageRoot, ...p.split("/"));
  const text = readFileSync(rel("src/pdf/vendored-pins.mjs"), "utf8");
  const m = /^export const VENDORED_PINS = Object\.freeze\((\{[^\n]*\})\);$/m.exec(text);
  if (!m) notReady("pins line");
  const pins = JSON.parse(m[1]);
  const pinned = (p, hash, what) => { if (sha256(readFileSync(rel(p))) !== hash) notReady(`${what} differs from its pin`); };
  pinned("vendor/pdfjs/CUT-SPEC.json", pins.cut_spec_sha256, "CUT-SPEC.json");
  pinned("vendor/pdfjs/PROVENANCE.json", pins.provenance_sha256, "PROVENANCE.json");
  pinned("src/pdf/runtime-shims.mjs", pins.runtime_shims_sha256, "runtime-shims.mjs");
  const manifestBytes = readFileSync(rel("vendor/pdfjs/RUNTIME-MANIFEST.json"));
  if (sha256(manifestBytes) !== pins.runtime_manifest_sha256) notReady("RUNTIME-MANIFEST.json differs from its pin");
  const manifest = JSON.parse(manifestBytes.toString("utf8"));
  // A release manifest: its version is an integer of at least 1, equal to the pinned one.
  if (!Number.isSafeInteger(manifest.version) || manifest.version < 1) notReady("runtime manifest version is not a release version");
  if (manifest.version !== pins.runtime_manifest_version) notReady("runtime manifest version");
  if (manifest.cut_spec_sha256 !== pins.cut_spec_sha256) notReady("the specification sum in the runtime manifest differs from its pin");
  for (const [p, e] of Object.entries(manifest.modules)) {
    const b = readFileSync(rel(p));
    if (b.length !== e.size || sha256(b) !== e.sha256) notReady(`${p} differs from the manifest`);
  }
  for (const k of ["entry", "package_json"]) {
    const e = manifest.fflate[k];
    const b = readFileSync(path.join(workspaceRoot, ...e.path.split("/")));
    if (b.length !== e.size || sha256(b) !== e.sha256) notReady(`fflate ${k} differs from the manifest`);
  }
  const spec = JSON.parse(readFileSync(rel("vendor/pdfjs/CUT-SPEC.json"), "utf8"));
  const variant = spec.variants[pins.variant];
  if (!variant) notReady("variant");
  for (const [k, f] of [["worker", "pdf.worker.mjs"], ["main", "pdf.mjs"]]) {
    const b = readFileSync(rel(`vendor/pdfjs/${f}`));
    if (b.length !== variant.files[k].result.size || sha256(b) !== variant.files[k].result.sha256) notReady(`${f} differs`);
  }
  const resolved = resolveFflate ? resolveFflate() : fileURLToPath(import.meta.resolve("fflate"));
  if (path.resolve(resolved) !== path.join(workspaceRoot, ...manifest.fflate.entry.path.split("/"))) {
    notReady("fflate resolves to another file");
  }
  return spec;
}

/** The default dependencies: lazy imports, each evaluated at its own step. */
export function defaultDependencies() {
  const workerUrl = pathToFileURL(inPackage("vendor/pdfjs/pdf.worker.mjs")).href;
  const mainUrl = pathToFileURL(inPackage("vendor/pdfjs/pdf.mjs")).href;
  return {
    argv: process.argv.slice(2),
    createCollector: () => createCollector(),
    installExceptionListener: () => installExceptionListener(),
    checkTree: () => checkTree(),
    importShims: () => import("./runtime-shims.mjs"),
    importWrapper: () => import("./flate-stream.mjs"),
    importWorker: () => import(workerUrl),
    importBindings: () => import("./pdfjs-bindings.mjs"),
    importMain: () => import(mainUrl),
    workerUrl,
    globals: globalThis,
    writeFailure: (latch) => writeFrame(CHANNEL_FD, TYPE.FAILURE, buildFailure(latch)),
    exit: (status) => exitWith(status),
  };
}

/** An object or a function: a value whose properties are read by running its own code, if it has any. */
const isObject = (v) => v !== null && (typeof v === "object" || typeof v === "function");

/**
 * A document-context status of exactly the shape { bound, untouched }: these two own data properties and no other own
 * property, with the given `bound` and `untouched: true`. Its keys and descriptors are read through the exit record.
 */
const statusIs = ({ keys, own }, s, bound) => s !== null && typeof s === "object" && keys(s).length === 2 &&
  own(s, "bound") === bound && own(s, "untouched") === true;

/** Thrown by the exit check once an exit is recorded and the exit has returned: it ends the flow without doing anything more. */
const STOPPED = Symbol("the flow stopped at a recorded exit");

// The built-in `then` as it was when this module was evaluated, before any dependency had run.
const promiseThen = Promise.prototype.then;
const ignore = () => {};

/**
 * Accounts for work a dependency has started that the flow will not await: a native promise gets a handler for either
 * outcome that records nothing, through the built-in `then` called directly (a `then` of the promise's own is never looked
 * up, and the fulfilment handler drops the value). For a promise within the child's dependency contract (see README) this
 * runs no code of the dependency's. A hand-over never fails: whatever a promise outside the contract throws here is
 * dropped. The exit record decides which answers are handed over, and when (see exitRecord).
 */
function handOver(value) {
  if (isPromise(value)) {
    try {
      Reflect.apply(promiseThen, value, [ignore, ignore]);
    } catch {
      // Nothing to account for.
    }
  }
}

/**
 * The loading promise of a task that getDocument() returned after the exit was recorded inside the call: the task's
 * `promise`, read as an ordinary member (for a task within the contract this runs no code with an effect), so that a
 * loading the task has already started is handed over although the flow will not read it. On a course with no exit the
 * flow reads the loading itself, once, and awaits it. A read that fails leaves nothing to hand over.
 */
function startedLoading(task) {
  try {
    return task.promise;
  } catch {
    return undefined;
  }
}

/**
 * The one exit record of a child's flow; start-up and the document phase share it. A replaced exit that returns ends the
 * flow here as the real exit ends the process; a replaced exit that throws ends it with its own exception.
 *
 * - `end(status, latch)` is the terminal operation and the only caller of the injected exit. From its first step no other
 *   operation may start and a second call does nothing, so a failure-handler call from inside the writer or the exit
 *   changes nothing. It writes the one failure frame when a latch is given, then records the exit (`ended()` answers
 *   true from here) and hands over the answers the flow holds (see below), then calls the injected exit.
 * - `live(value)` is the exit check: once the terminal operation has begun it stops the flow (it throws `STOPPED`, or the
 *   exit's own exception when the exit threw); otherwise it returns its argument.
 * - Every operation on a dependency goes through one of the guarded helpers, each of which runs exactly one dependency
 *   operation between two exit checks: `read` (a property), `write` (an assignment, its value computed inside the
 *   helper), `keys` and `own` (own keys, an own data property's value), and `invoke` (a method call). `invoke` looks the
 *   method up through `read`, then computes its arguments inside the helper (its argument function may only read
 *   through these helpers), checks again, and calls it. `readAwaited` and `invokeAwaited` are `read` and `invoke` for an
 *   answer the flow awaits at once, in the same synchronous stretch: written `live(await invokeAwaited(...))` (or bound
 *   to a constant that is only awaited), so that it is awaited as it is and the check is the first thing evaluated where
 *   the flow resumes.
 * - The answers. On a course with no exit an answer gets nothing from the record: the flow's await is the handler of an
 *   answer it awaits, and a native promise it keeps without awaiting is only held. A handler that records nothing (see
 *   handOver) goes only to answers the flow will not await: the answers of the terminal operation's writer and exit,
 *   which it discards, as they are returned; the held answers, at the moment the exit is recorded; and an answer
 *   returned after the terminal operation has begun, as it is returned, before the check that stops the flow -
 *   together with the work `invoke`'s fourth argument names inside it (see startedLoading).
 * - `stopped()` is the boundary's question: true once the terminal operation has begun (it throws the exit's own
 *   exception when the exit threw). Every exception the flow catches is first put to the exit check, so a failure that a
 *   dependency raises after an exit was recorded inside it ends the flow at the exit, like the exit itself.
 */
export function exitRecord(exit, writeFailure) {
  let ending = false;
  let recorded = false;
  let thrown = null;
  const held = [];
  const live = (value) => {
    if (ending) throw thrown === null ? STOPPED : thrown.error;
    return value;
  };
  /** An operation's answer on its way to the flow (`awaited`: the flow awaits it at once). */
  const answer = (value, awaited) => {
    if (ending) handOver(value);
    else if (!awaited && isPromise(value)) held.push(value);
    return live(value);
  };
  const property = (target, key, awaited) => {
    live();
    return answer(target[key], awaited);
  };
  const call = (target, key, args, started, awaited) => {
    const operation = property(target, key, false);
    const list = args === undefined ? [] : args();
    live();
    const value = Reflect.apply(operation, target, list);
    if (ending && started !== undefined) handOver(started(value));
    return answer(value, awaited);
  };
  return {
    ended: () => recorded,
    stopped: () => {
      if (thrown !== null) throw thrown.error;
      return ending;
    },
    end(status, latch) {
      if (ending) return;
      ending = true;
      try {
        if (latch !== undefined) handOver(writeFailure(latch));
      } finally {
        recorded = true;
        for (let k = 0; k < held.length; k++) handOver(held[k]);
        try {
          handOver(exit(status));
        } catch (e) {
          thrown = { error: e };
          throw e;
        }
      }
    },
    live,
    read: (target, key) => property(target, key, false),
    readAwaited: (target, key) => property(target, key, true),
    write: (target, key, value) => {
      live();
      const v = value();
      live();
      target[key] = v;
      live();
    },
    keys: (target) => {
      live();
      return live(Reflect.ownKeys(target));
    },
    own: (target, key) => {
      live();
      const d = Reflect.getOwnPropertyDescriptor(target, key);
      return answer(d !== undefined && "value" in d ? d.value : undefined, false);
    },
    invoke: (target, key, args, started) => call(target, key, args, started, false),
    invokeAwaited: (target, key, args) => call(target, key, args, undefined, true),
  };
}

// The data the carried payload builders read, taken over from the dependency's answers through the guarded reads, so
// that the builders never run code of a dependency: what buildPage() and buildResult() read, each read once.

/** A count (pages, items, turns): a value that is an object is a fault (comparing it would run its code). */
const takeNumber = (v, what) => {
  if (isObject(v)) throw new TypeError(`${what} is not a number`);
  return v;
};

/** An error as mapErrorName() reads it: its `name`. A value that is not an object is kept as it is. */
const takeError = (read, e) => (isObject(e) ? { name: read(e, "name") } : e);

/** A transform as buildItem() reads it: an array of length 6 copied, an array of another length refused by the builder. */
function takeTransform(read, t) {
  if (!Array.isArray(t)) return t;
  if (read(t, "length") !== 6) return null;
  const out = [];
  for (let k = 0; k < 6; k++) out.push(read(t, k));
  return out;
}

/** A text item as buildItem() reads it: a marked-content item's type, tag and id, else the seven text fields. */
function takeItem(read, item) {
  if (!isObject(item)) return item;
  const type = read(item, "type");
  if (typeof type === "string") return { type, tag: read(item, "tag"), id: read(item, "id") };
  return {
    dir: read(item, "dir"), transform: takeTransform(read, read(item, "transform")), str: read(item, "str"),
    hasEOL: read(item, "hasEOL"), width: read(item, "width"), height: read(item, "height"), fontName: read(item, "fontName"),
  };
}

/** The styles as buildStyles() reads them: the style of each distinct font name of the taken text items. */
function takeStyles(read, styles, items) {
  if (!isObject(styles)) return styles;
  const out = Object.create(null);
  for (const item of items) {
    if (!isObject(item) || typeof item.fontName !== "string" || Object.hasOwn(out, item.fontName)) continue;
    const s = read(styles, item.fontName);
    out[item.fontName] = isObject(s)
      ? { fontFamily: read(s, "fontFamily"), ascent: read(s, "ascent"), descent: read(s, "descent"), vertical: read(s, "vertical") }
      : s;
  }
  return out;
}

/** A page's text content: its items (an array, else a fault) and its styles. */
function takeContent(read, content) {
  const items = read(content, "items");
  if (!Array.isArray(items)) throw new TypeError("the page's text items are not an array");
  const count = takeNumber(read(items, "length"), "the number of text items");
  const taken = [];
  for (let k = 0; k < count; k++) taken.push(takeItem(read, read(items, k)));
  return { items: taken, styles: takeStyles(read, read(content, "styles"), taken) };
}

/** The collector's counts as buildResult() reads them: one value per warning class; a value that is an object is a fault. */
function takeCounts(read, counts) {
  if (!isObject(counts)) return counts;
  const out = {};
  for (const k of WARNING_CLASSES) {
    const v = read(counts, k);
    if (isObject(v)) throw new TypeError(`the count ${k} is not a number`);
    out[k] = v;
  }
  return out;
}

/**
 * Steps 0-6. Returns { collector, main, spec, docPath, limit, deadline, record } when the start-up has ended and the
 * document phase may begin; on any failure ends with 80 once and returns null (the real exit ends the process before
 * that). Once the deadline argument has been read, every exit that start-up takes for a failure - its own boundary, the
 * failure handler before the document phase, the collector's exit for start-up calls it did not expect - is 84 instead
 * of 80 when the deadline has passed; and a start-up that succeeds after the deadline has passed ends with 84. Every
 * operation is awaited inside the one error boundary, and every operation on a dependency goes through the exit record
 * (see exitRecord): once an exit is recorded - by a failure or by the failure handler - no dependency operation runs
 * again, no further exit is called and no ready result is returned, even when a replaced exit returns or throws (a
 * throwing exit's exception leaves the function). `record` of the ready result is that same record, so that the document
 * phase ends too when the failure handler calls an exit after the hand-over.
 *
 * The workerSrc assignment and the call of closeStartup() run in one synchronous stretch. When the call answers exactly
 * true (the product's synchronous collector) the phase flag follows in that same turn. Any other answer is awaited as it
 * is, inside the boundary, before the exit check: a rejection or a throwing `then` is a start-up failure, and only a
 * resolved `true` is success. While the answer is pending the flag stays off, so a failure-handler call in that interval
 * ends with 80 and writes nothing, whatever phase the replaced collector has already entered.
 */
export async function startUp(deps = defaultDependencies()) {
  const record = exitRecord((status) => deps.exit(status), (latch) => deps.writeFailure(latch));
  const { live, read, write, invokeAwaited } = record;
  let documentPhase = false;
  // The deadline, once its argument has been read and its timer armed.
  let deadline = null;
  try {
    // 0: the collector, then the one exception listener
    const collector = live(await invokeAwaited(deps, "createCollector"));
    live(await invokeAwaited(deps, "installExceptionListener"));
    // 1: arguments (exactly a document path, the result limit and the deadline) and the start-up check
    const argv = read(deps, "argv");
    if (!Array.isArray(argv) || read(argv, "length") !== 3) notReady("usage");
    const docPath = read(argv, 0);
    if (!docPath) notReady("usage");
    const limit = parseResultLimit(read(argv, 1));
    if (limit === null) notReady("result limit");
    const ms = parseDeadline(read(argv, 2));
    if (ms === null) notReady("deadline");
    deadline = armDeadline(record, ms);
    const spec = live(await invokeAwaited(deps, "checkTree"));
    // 2: the shims
    const shims = live(await invokeAwaited(deps, "importShims"));
    live(await invokeAwaited(shims, "confineRuntime"));
    // 3: the wrapper, the failure handler (one handler with a phase flag), the pure self-test, the first status
    const wrapper = live(await invokeAwaited(deps, "importWrapper"));
    const handler = (latch) => {
      if (documentPhase) record.end(EXIT.RESOURCE_LIMIT, latch);
      else record.end(startupStatus(deadline));
    };
    live(await invokeAwaited(wrapper, "installFailureHandler", () => [handler]));
    const pure = live(await invokeAwaited(wrapper, "runPureSelfTest"));
    if (!pure || read(pure, "ok") !== true) notReady("pure self-test");
    if (!statusIs(record, live(await invokeAwaited(wrapper, "documentContextStatus")), false)) notReady("context status before the worker");
    // 4: the worker (its import line binds the wrapper through pdfjs-bindings.mjs), the class self-test, the second status
    const worker = live(await invokeAwaited(deps, "importWorker"));
    if (!worker || typeof read(worker, "WorkerMessageHandler") !== "function") notReady("worker handler");
    const bindings = live(await invokeAwaited(deps, "importBindings"));
    if (read(bindings, "defineFlateStream") !== read(wrapper, "defineFlateStream")) notReady("binding is not the wrapper's");
    const cls = live(await invokeAwaited(wrapper, "runClassSelfTest"));
    if (!cls || read(cls, "ok") !== true) notReady("class self-test");
    if (!statusIs(record, live(await invokeAwaited(wrapper, "documentContextStatus")), true)) notReady("context status after the worker");
    // 5: the main file; its global handler and the worker's exported handler, both as they are now, are one function
    const main = live(await invokeAwaited(deps, "importMain"));
    const pdfjsWorker = read(read(deps, "globals"), "pdfjsWorker");
    if (!pdfjsWorker) notReady("worker handler of the main file");
    const handlerOfMain = read(pdfjsWorker, "WorkerMessageHandler");
    if (typeof handlerOfMain !== "function" || handlerOfMain !== read(worker, "WorkerMessageHandler")) {
      notReady("worker handler of the main file");
    }
    // From here to the phase flag nothing is awaited on the product's course (see above).
    write(read(main, "GlobalWorkerOptions"), "workerSrc", () => read(deps, "workerUrl"));
    // 6: the end of start-up; the phase flag is set only once closeStartup() has answered true. The collector is given
    // the status of its own exit for start-up calls it did not expect, by the time elapsed when it is called.
    const closed = invokeAwaited(collector, "closeStartup", () => [startupStatus(deadline)]);
    if (closed !== true && live(await closed) !== true) notReady("start-up calls");
    // A start-up that succeeded after the deadline: exit 84, no document phase.
    if (deadlinePassed(deadline)) {
      record.end(EXIT.DEADLINE);
      return null;
    }
    documentPhase = true;
    return { collector, main, spec, docPath, limit, deadline, record };
  } catch {
    if (!record.stopped()) record.end(startupStatus(deadline));
    return null;
  }
}

/** The document phase's default dependencies. Its exits go through the exit record of the ready result. */
export function documentDependencies() {
  return {
    readDocument: (docPath) => new Uint8Array(readFileSync(docPath)),
    createFactory: async (options) => (await import("./cmap-factory.mjs")).createCMapFactory(options),
    quiesce: (options) => quiesce(options),
    // The payload arrives serialised (its canonical JSON as UTF-8 bytes) and is framed as it is.
    writeResult: (payload, limit) => writeFrameBytes(CHANNEL_FD, TYPE.RESULT, payload, { maxPayload: limit }),
  };
}

/**
 * Steps 7 and 8: the document, quiescence, the measured result and its frame. `ready` is the start-up function's ready
 * result; its exit record is checked first, again once the turns queued before the hand-over have run (so that an exit
 * the failure handler records in them is seen before step 7 begins), and around every dependency operation (see
 * exitRecord), the pdf.js operations on the document included. The answers the payload builders read are taken over
 * through the guarded reads first (see takeContent). Once an exit is recorded the document phase ends without another
 * operation, also when the operation in which it was recorded then fails; a fault of its own still leaves it.
 *
 * The result limit is checked twice. Early: after each page is built, a lower bound of the payload so far (pageFloor);
 * once it exceeds the limit the child ends with 81, the channel empty, and asks for no further page. Exactly: at the
 * end the payload is serialised once, those bytes are measured against the limit, and the same bytes are framed.
 *
 * The deadline's timer may end the document phase at any exit check. Right before the result frame is committed the
 * deadline is checked once more (passed: exit 84, the channel empty), and at the commit it is disarmed.
 */
export async function runDocument(ready, deps = documentDependencies()) {
  const { collector, main, spec, docPath, limit, deadline, record } = ready;
  const { live, read, readAwaited, invoke, invokeAwaited } = record;
  try {
    live();
    live(await new Promise((resolve) => setImmediate(resolve)));
    const cmapDir = inPackage("vendor/pdfjs/cmaps") + path.sep;
    const BinaryDataFactory = live(await invokeAwaited(deps, "createFactory",
      () => [{ cmapDir, allowList: read(read(spec, "allow_list"), "files") }]));
    const data = invoke(deps, "readDocument", () => [docPath]);
    const params = {
      data, useWorkerFetch: false, useWasm: false, isImageDecoderSupported: false, isOffscreenCanvasSupported: false,
      disableFontFace: true, useSystemFonts: false, cMapUrl: cmapDir, cMapPacked: true, verbosity: 1, BinaryDataFactory,
    };
    const pages = [];
    // The early bound of the payload, summed page by page.
    let floor = 0;
    let documentError;
    // The loading: the task's `promise`, read once and awaited. When the exit is recorded inside getDocument(), the
    // loading the task already holds is read and handed over inside that call instead (see startedLoading).
    const task = invoke(main, "getDocument", () => [params], startedLoading);
    let doc = null;
    try {
      doc = live(await readAwaited(task, "promise"));
    } catch (e) {
      live();
      documentError = e;
    }
    try {
      if (doc) {
        const numPages = takeNumber(read(doc, "numPages"), "the page count");
        for (let i = 0; i < numPages; i++) {
          // Only a failure of the pdf.js page operations rejects the page. Building the page's part of the payload is
          // outside this catch: a fault there leaves the document phase like any other fault.
          let content;
          try {
            const page = live(await invokeAwaited(doc, "getPage", () => [i + 1]));
            content = live(await invokeAwaited(page, "getTextContent", () => [{ includeMarkedContent: true }]));
          } catch (e) {
            live();
            pages.push(buildPage(i, { error: takeError(read, e) }));
            continue;
          }
          const built = buildPage(i, takeContent(read, content));
          pages.push(built);
          floor = floor + pageFloor(built);
          // Over the limit already: no frame, exit 81 with the channel empty, and no further page asked for.
          if (floor > limit) {
            record.end(EXIT.RESOURCE_LIMIT);
            return;
          }
        }
      }
    } catch (fault) {
      // A building fault: destruction is still attempted, and the original fault is the one that leaves the document
      // phase. A recorded exit stops here instead.
      live();
      try {
        live(await invokeAwaited(task, "destroy"));
      } catch {
        live();
      }
      throw fault;
    }
    live(await invokeAwaited(task, "destroy"));

    // Completion: two consecutive idle turns; an excessive wait is ended by the child's deadline, else by the parent's.
    const turns = takeNumber(live(await invokeAwaited(deps, "quiesce", () => [{ expected: QUIESCENCE_BASELINE.list }])), "the turn count");
    const result = buildResult({
      documentError: takeError(read, documentError), pages, counts: takeCounts(read, invoke(collector, "counts")),
      quiescenceTurns: turns,
    });
    validatePayload(TYPE.RESULT, result);
    // The payload, serialised once. The result limit is measured on these bytes; over it, no frame is written and the
    // child ends with 81, the channel empty. Otherwise these same bytes are framed.
    const payload = Buffer.from(canonicalJSON(result), "utf8");
    if (Buffer.byteLength(payload) > limit) {
      record.end(EXIT.RESOURCE_LIMIT);
      return;
    }
    // The commit of the frame: the deadline is checked, then disarmed, in the same synchronous stretch as the write.
    if (deadlinePassed(deadline)) {
      record.end(EXIT.DEADLINE);
      return;
    }
    disarmDeadline(deadline);
    // A failed write after start-up is a fault of the document phase, not a start-up failure.
    if (!invoke(deps, "writeResult", () => [payload, limit])) throw new Error("the result frame could not be written");
    invoke(collector, "close");
  } catch (e) {
    // Once the terminal operation has begun, the document phase ends at the exit: quietly when the exit returned, with
    // the exit's own exception when it threw (stopped() throws it). Otherwise the fault is the document phase's own.
    if (record.stopped()) return;
    throw e;
  }
}

export async function main(deps = defaultDependencies(), documentDeps = documentDependencies()) {
  const ready = await startUp(deps);
  if (ready) await runDocument(ready, documentDeps);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
