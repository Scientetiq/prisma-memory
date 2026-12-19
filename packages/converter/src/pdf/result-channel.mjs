// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. The result channel and the console collector of the extraction child:
// frame writer and reader (types 1-5), payload builders and validators, the parent's decision table, the
// collector with its three phases and fourteen warning classes, the one uncaughtException listener, and the writer and reader
// of type-5 entries (createEntryWriter, readEntries).
// Every exit of ours goes through exitWith(); no other code of ours calls process.exit.

import { writeSync } from "node:fs";
import { createHash } from "node:crypto";

export const VERSION = 1;
export const TYPE = Object.freeze({ RESULT: 1, FAILURE: 2, LAB_RESULT: 3, LAB_FAILURE: 4, LAB_ENTRY: 5 });
export const HEADER_LENGTH = 16;
export const HASH_LENGTH = 32;
export const SMALL_PAYLOAD_LIMIT = 4096;
export const EXIT = Object.freeze({ SUCCESS: 0, NOT_READY: 80, RESOURCE_LIMIT: 81, LATE_ACTIVITY: 82, ABANDONED_REJECTION: 83, DEADLINE: 84 });
export const ERROR_NAMES = Object.freeze(["FormatError", "InvalidPDFException", "PasswordException", "UnknownErrorException",
  "ResponseException", "AbortException", "TypeError", "RangeError", "Error"]);
// The five allocator points; `inflater` names a RangeError caught from fflate and goes only with kind `allocation`. There is no
// point for decoder tables.
export const ALLOCATION_POINTS = Object.freeze(["first_buffer", "growth", "exact_copy", "image_copy", "async_copy"]);
export const FAILURE_POINTS = Object.freeze([...ALLOCATION_POINTS, "inflater"]);
export const EXPECTED_STARTUP_CALL = "Warning: Please use the `legacy` build in Node.js environments.";
export const CONSOLE_METHODS = Object.freeze(["log", "info", "warn", "error", "debug"]);
export const ENTRY_PHASES = Object.freeze(["vector", "after_frame", "watch_end", "terminal"]);
export const VECTOR_NAMES = Object.freeze(["page_counts", "instruments", "fetches"]);
// The initial quiescence sampling (sampleQuiescence) records the active-resource list at each of its 200 turns and returns those
// lists; a type-5 vector of those lists carries this name. The frame's `vectors` keep exactly the three names above.
export const SAMPLING_VECTOR = "quiescence_turns";
// Exactly three document vectors: observer information of an instrumented run travels inside `instruments`, never as a fourth
// vector or another frame key.
const ENTRY_VECTOR_NAMES = Object.freeze([...VECTOR_NAMES, SAMPLING_VECTOR]);

// The fourteen warning classes, in their fixed order; the first match wins, warnings_unclassified takes the rest.
const RULES = [
  ["fonts_failed", [["prefix", "Warning: loadFont - translateFont failed: \""], ["prefix", "Warning: loadFont - preEvaluateFont failed: \""],
    ["affix", "Warning: Font \"", "\" is not available."]]],
  ["fonts_fallback", [["affix", "Warning: Font \"", "\" is not available -- attempting to fallback to a default font."]]],
  ["fonts_lookup_failed", [["prefix", "Warning: loadFont - lookup failed: \""]]],
  ["tounicode_discarded", [["prefix", "Warning: readToUnicode - ignoring ToUnicode data: \""]]],
  ["fontfile_missing", [["prefix", "Warning: translateFont - fetching \""]]],
  ["standard_font_data_absent", [["whole", "Warning: UnknownErrorException: Binary data factory: standard font data is not provided"]]],
  ["type3_glyphs_failed", [["prefix", "Warning: Type3 font resource \""]]],
  ["type3_image_failed", [["prefix", "Warning: Unable to decode image \""]]],
  ["forms_skipped", [["prefix", "Warning: getTextContent - ignoring XObject: \""]]],
  ["streams_invalid", [["prefix", "Warning: Invalid stream: \""]]],
  ["recovery_indexing", [["whole", "Warning: Indexing all PDF objects"]]],
  ["bidi_invalid", [["prefix", "Warning: Bidi: invalid Unicode character "]]],
  ["flate_damaged", [["prefix", "Warning: Flate stream damaged: "]]],
];
export const WARNING_CLASSES = Object.freeze([...RULES.map(r => r[0]), "warnings_unclassified"]);
const DEGRADING = ["fonts_fallback", "tounicode_discarded", "fontfile_missing", "type3_glyphs_failed", "type3_image_failed",
  "forms_skipped", "streams_invalid", "recovery_indexing", "bidi_invalid", "flate_damaged", "warnings_unclassified"];

const sha256 = b => createHash("sha256").update(b).digest();
const hex = b => Buffer.from(b).toString("hex");

export class ChannelError extends Error {
  constructor(code, detail) {
    super(`${code}: ${detail}`);
    this.name = "ChannelError";
    this.code = code;
  }
}
const protocol = detail => { throw new ChannelError("protocol_error", detail); };
const buildError = detail => { throw new ChannelError("build_error", detail); };

// --- Canonical JSON ------------------------------------------------------------------------------------------------------

const NON_ASCII = new RegExp("[\\u007f-\\uffff]", "g");

/** Sorted keys, no insignificant whitespace, every character outside printable ASCII escaped. */
export function canonicalJSON(value) {
  const str = s => JSON.stringify(s).replace(NON_ASCII, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
  const enc = v => {
    if (v === null || typeof v === "boolean") return JSON.stringify(v);
    if (typeof v === "number") {
      if (!Number.isFinite(v)) buildError("a non-finite number");
      return JSON.stringify(v);
    }
    if (typeof v === "string") return str(v);
    if (Array.isArray(v)) return "[" + v.map(enc).join(",") + "]";
    if (typeof v === "object") return "{" + Object.keys(v).sort().map(k => str(k) + ":" + enc(v[k])).join(",") + "}";
    return buildError("a value JSON cannot hold");
  };
  return enc(value);
}

// --- Frames ----------------------------------------------------------------------------------------------------------------

export function encodeFrame(type, payloadObject, { maxPayload = Infinity } = {}) {
  if (!Object.values(TYPE).includes(type)) buildError("unknown frame type");
  return frameBytes(type, Buffer.from(canonicalJSON(payloadObject), "utf8"), { maxPayload });
}

/**
 * Frames a payload that is already serialised: `payload` is the UTF-8 bytes of the payload's canonical JSON, framed as
 * they are (the header, those bytes, the digest of both), without a second serialisation.
 */
export function frameBytes(type, payload, { maxPayload = Infinity } = {}) {
  if (!Object.values(TYPE).includes(type)) buildError("unknown frame type");
  if (!Buffer.isBuffer(payload)) buildError("the payload is not serialised bytes");
  const limit = type === TYPE.RESULT || type === TYPE.LAB_RESULT ? maxPayload : SMALL_PAYLOAD_LIMIT;
  if (payload.length > limit) buildError("payload over its limit");
  const header = Buffer.alloc(HEADER_LENGTH);
  header.set([0x50, 0x4d, 0x52, 0x46, VERSION, type, 0, 0], 0);
  header.writeUInt32BE(payload.length, 8);
  const body = Buffer.concat([header, payload]);
  return Buffer.concat([body, sha256(body)]);
}

/** Appends bytes with writeSync loops; three zero-length writes or any error abandon the frame (returns false). */
export function writeAll(fd, bytes, write = writeSync) {
  let offset = 0, zeros = 0;
  while (offset < bytes.length) {
    let n;
    try {
      n = write(fd, bytes, offset, bytes.length - offset);
    } catch {
      return false;
    }
    if (n === 0) {
      zeros += 1;
      if (zeros >= 3) return false;
      continue;
    }
    offset += n;
  }
  return true;
}

/** Splits a whole channel file into frames; anything but a clean sequence of well-formed frames is a protocol error. */
export function readFrames(bytes) {
  const frames = [];
  let at = 0;
  while (at < bytes.length) {
    if (bytes.length - at < HEADER_LENGTH + HASH_LENGTH) protocol("truncated frame");
    const h = bytes.subarray(at, at + HEADER_LENGTH);
    if (h[0] !== 0x50 || h[1] !== 0x4d || h[2] !== 0x52 || h[3] !== 0x46) protocol("wrong magic");
    if (h[4] !== VERSION) protocol("wrong version");
    if (!Object.values(TYPE).includes(h[5])) protocol("wrong type");
    if (h[6] !== 0 || h[7] !== 0 || h.readUInt32BE(12) !== 0) protocol("non-zero reserved bytes");
    const len = h.readUInt32BE(8);
    const end = at + HEADER_LENGTH + len;
    if (end + HASH_LENGTH > bytes.length) protocol("truncated frame");
    const body = bytes.subarray(at, end);
    if (!sha256(body).equals(bytes.subarray(end, end + HASH_LENGTH))) protocol("wrong hash");
    const text = body.subarray(HEADER_LENGTH).toString("utf8");
    if (Buffer.byteLength(text, "utf8") !== len) protocol("payload is not UTF-8");
    let payload;
    try {
      payload = JSON.parse(text);
    } catch {
      protocol("payload is not JSON");
    }
    frames.push({ type: h[5], payload, bytes: bytes.subarray(at, end + HASH_LENGTH) });
    at = end + HASH_LENGTH;
  }
  return frames;
}

// --- Payload rules -----------------------------------------------------------------------------------------------------------

const isPlain = v => v !== null && typeof v === "object" && !Array.isArray(v);
const isCount = v => Number.isSafeInteger(v) && v >= 0;
const isNumOrNull = v => v === null || (typeof v === "number" && Number.isFinite(v));
const isHex64 = v => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
function exactKeys(o, keys, what) {
  if (!isPlain(o)) protocol(`${what} is not an object`);
  const have = Object.keys(o).sort();
  const want = [...keys].sort();
  if (have.length !== want.length || have.some((k, i) => k !== want[i])) protocol(`${what} keys differ`);
}

export function mapErrorName(error) {
  const name = error && typeof error.name === "string" ? error.name : "";
  return ERROR_NAMES.includes(name) ? name : "other";
}
const isErrorName = v => ERROR_NAMES.includes(v) || v === "other";

export function computeMarks(counts) {
  return { incomplete: counts.fonts_failed >= 1, degraded: DEGRADING.some(k => counts[k] >= 1) };
}

function checkCounts(c, what) {
  exactKeys(c, WARNING_CLASSES, what);
  for (const k of WARNING_CLASSES) if (!isCount(c[k])) protocol(`${what}.${k} is not a count`);
}

function checkItem(item) {
  if (!isPlain(item)) protocol("item is not an object");
  if ("type" in item) {
    exactKeys(item, ["type", "tag", "id"], "marked-content item");
    if (!["beginMarkedContent", "beginMarkedContentProps", "endMarkedContent"].includes(item.type)) protocol("item type");
    if (!(item.tag === null || typeof item.tag === "string") || !(item.id === null || typeof item.id === "string")) protocol("item tag or id");
    return null;
  }
  exactKeys(item, ["str", "dir", "hasEOL", "transform", "width", "height", "fontName"], "text item");
  if (typeof item.str !== "string" || !["ltr", "rtl", "ttb"].includes(item.dir) || typeof item.hasEOL !== "boolean") protocol("text item fields");
  if (!Array.isArray(item.transform) || item.transform.length !== 6 || !item.transform.every(isNumOrNull)) protocol("text item transform");
  if (!isNumOrNull(item.width) || !isNumOrNull(item.height) || typeof item.fontName !== "string") protocol("text item fields");
  return item.fontName;
}

function checkPages(doc, pages) {
  exactKeys(doc, ["status", "error"], "document");
  if (doc.status === "ok") { if (doc.error !== null) protocol("document error"); }
  else if (doc.status === "rejected") { if (!isErrorName(doc.error)) protocol("document error"); }
  else protocol("document status");
  if (!Array.isArray(pages)) protocol("pages");
  if (doc.status === "rejected" && pages.length !== 0) protocol("rejected document with pages");
  pages.forEach((p, i) => {
    exactKeys(p, ["index", "status", "items", "styles", "error"], "page");
    if (p.index !== i) protocol("page index");
    if (p.status === "ok") {
      if (!Array.isArray(p.items) || !isPlain(p.styles) || p.error !== null) protocol("ok page fields");
      const names = new Set();
      for (const it of p.items) { const n = checkItem(it); if (n !== null) names.add(n); }
      const styleKeys = Object.keys(p.styles);
      if (styleKeys.length !== names.size || styleKeys.some(k => !names.has(k))) protocol("style keys differ from the page's font names");
      for (const k of styleKeys) {
        const s = p.styles[k];
        exactKeys(s, ["fontFamily", "ascent", "descent", "vertical"], "style");
        if (typeof s.fontFamily !== "string" || !isNumOrNull(s.ascent) || !isNumOrNull(s.descent) || typeof s.vertical !== "boolean") protocol("style fields");
      }
    } else if (p.status === "rejected") {
      if (p.items !== null || p.styles !== null || !isErrorName(p.error)) protocol("rejected page fields");
    } else protocol("page status");
  });
}

function checkLab(lab, isResult) {
  exactKeys(lab, ["configuration", "manifest_sha256", "verified", "cmap_loop_entries", "operations", "vectors"], "lab");
  if (typeof lab.configuration !== "string" || !isHex64(lab.manifest_sha256)) protocol("lab identity");
  if (!isPlain(lab.verified) || !Object.values(lab.verified).every(isHex64)) protocol("lab verified");
  if (!isCount(lab.cmap_loop_entries)) protocol("lab cmap_loop_entries");
  exactKeys(lab.operations, ["started", "settled", "pending_at_quiescence"], "lab operations");
  if (!Object.values(lab.operations).every(isCount)) protocol("lab operations");
  const names = VECTOR_NAMES;
  exactKeys(lab.vectors, names, "lab vectors");
  for (const n of names) {
    exactKeys(lab.vectors[n], ["seq", "vector_sha256"], "vector reference");
    if (!isCount(lab.vectors[n].seq) || !isHex64(lab.vectors[n].vector_sha256)) protocol("vector reference");
  }
  return isResult;
}

/** Validates a payload of type 1-4 by the payload rules; throws protocol_error. */
export function validatePayload(type, p) {
  const lab = type === TYPE.LAB_RESULT || type === TYPE.LAB_FAILURE;
  if (type === TYPE.RESULT || type === TYPE.LAB_RESULT) {
    exactKeys(p, ["v", "document", "pages", "counts", "marks", "quiescence", ...(lab ? ["lab"] : [])], "result");
    if (p.v !== 1) protocol("v");
    checkPages(p.document, p.pages);
    checkCounts(p.counts, "counts");
    exactKeys(p.marks, ["incomplete", "degraded"], "marks");
    const m = computeMarks(p.counts);
    if (p.marks.incomplete !== m.incomplete || p.marks.degraded !== m.degraded) protocol("marks disagree with counts");
    exactKeys(p.quiescence, ["turns"], "quiescence");
    if (!Number.isSafeInteger(p.quiescence.turns) || p.quiescence.turns < 2) protocol("quiescence turns");
  } else if (type === TYPE.FAILURE || type === TYPE.LAB_FAILURE) {
    exactKeys(p, ["v", "kind", "point", "stream_produced", "document_produced", "document_allocated", ...(lab ? ["lab"] : [])], "failure");
    if (p.v !== 1) protocol("v");
    if (p.kind === "produced") { if (p.point !== "produced_step") protocol("kind and point disagree"); }
    else if (p.kind === "allocated") { if (!ALLOCATION_POINTS.includes(p.point)) protocol("kind and point disagree"); }
    else if (p.kind === "allocation") { if (!FAILURE_POINTS.includes(p.point)) protocol("kind and point disagree"); }
    else protocol("kind");
    for (const k of ["stream_produced", "document_produced", "document_allocated"]) if (!isCount(p[k])) protocol(`${k} is not a count`);
  } else protocol("not a result or failure type");
  if (lab) checkLab(p.lab, type === TYPE.LAB_RESULT);
  return p;
}

// --- Payload builders (child side): key by key; absent boolean false, absent string-or-null null, non-finite number null ----

const num = v => (typeof v === "number" && Number.isFinite(v) ? v : null);
const bool = v => (v === undefined ? false : typeof v === "boolean" ? v : buildError("a boolean has the wrong type"));
const strOrNull = v => (v === undefined || v === null ? null : typeof v === "string" ? v : buildError("a string has the wrong type"));
const str = v => (typeof v === "string" ? v : buildError("a string is missing or has the wrong type"));

export function buildItem(item) {
  if (item && typeof item.type === "string") {
    if (!["beginMarkedContent", "beginMarkedContentProps", "endMarkedContent"].includes(item.type)) buildError("marked-content type");
    return { type: item.type, tag: strOrNull(item.tag), id: strOrNull(item.id) };
  }
  const dir = str(item.dir);
  if (!["ltr", "rtl", "ttb"].includes(dir)) buildError("text direction");
  if (!Array.isArray(item.transform) || item.transform.length !== 6) buildError("transform");
  return { str: str(item.str), dir, hasEOL: bool(item.hasEOL), transform: item.transform.map(num), width: num(item.width),
    height: num(item.height), fontName: str(item.fontName) };
}

export function buildStyles(styles, items) {
  const out = {};
  for (const it of items) {
    if (!("fontName" in it) || it.fontName in out) continue;
    const s = styles ? styles[it.fontName] : undefined;
    if (!s) buildError("a font name without a style");
    out[it.fontName] = { fontFamily: str(s.fontFamily), ascent: num(s.ascent), descent: num(s.descent), vertical: bool(s.vertical) };
  }
  return out;
}

export function buildPage(index, outcome) {
  if (outcome.error !== undefined) return { index, status: "rejected", items: null, styles: null, error: mapErrorName(outcome.error) };
  const items = outcome.items.map(buildItem);
  return { index, status: "ok", items, styles: buildStyles(outcome.styles, items), error: null };
}

/**
 * The bytes counted for a text item besides the characters of its `str`: fewer than the canonical JSON of the shortest
 * text item, whose `str` is empty and whose other members take their shortest forms (97 bytes).
 */
export const TEXT_ITEM_FLOOR = 96;

/**
 * A lower bound of the bytes a built page adds to the result payload: for each text item, TEXT_ITEM_FLOOR plus the UTF-8
 * length of its `str`. The canonical JSON of a text item is never shorter (its `str` is written in at least as many bytes,
 * since every character outside printable ASCII is escaped), and the other items, the styles and the page's own members
 * only add to the payload. A rejected page adds nothing to the bound.
 */
export function pageFloor(page) {
  let bytes = 0;
  if (!Array.isArray(page.items)) return bytes;
  for (const item of page.items) if (typeof item.str === "string") bytes += TEXT_ITEM_FLOOR + Buffer.byteLength(item.str, "utf8");
  return bytes;
}

export function buildResult({ documentError, pages, counts, quiescenceTurns, lab }) {
  const document = documentError === undefined ? { status: "ok", error: null } : { status: "rejected", error: mapErrorName(documentError) };
  const c = {};
  for (const k of WARNING_CLASSES) c[k] = counts[k] ?? 0;
  const p = { v: 1, document, pages: document.status === "ok" ? pages : [], counts: c, marks: computeMarks(c),
    quiescence: { turns: quiescenceTurns } };
  if (lab) p.lab = lab;
  return p;
}

export function buildFailure(latch, lab) {
  const p = { v: 1, kind: str(latch.kind), point: str(latch.point), stream_produced: latch.stream_produced,
    document_produced: latch.document_produced, document_allocated: latch.document_allocated };
  if (lab) p.lab = lab;
  return p;
}

// --- Exits, the listener, the collector ----------------------------------------------------------------------------------

let exitHook = null;
/** Sets a hook that exitWith runs before it exits with status 82 or 83. */
export function setExitHook(hook) { exitHook = hook; }

/**
 * Every exit of the child's code, with its status (81 both from the failure handler and for a result over the limit): for
 * 82 and 83 the exit hook runs first, then the process exits.
 */
export function exitWith(status) {
  try {
    if (exitHook && (status === 82 || status === 83)) exitHook(status);
  } finally {
    process.exit(status);
  }
}

/** Writes one frame of type 1-4 with writeSync loops; onCall lets a checker observe the writer's call order. */
export function writeFrame(fd, type, payload, { maxPayload = Infinity, write = writeSync, onCall = null } = {}) {
  if (type === TYPE.LAB_ENTRY) buildError("type-5 entries are written by the entry writer");
  const frame = encodeFrame(type, payload, { maxPayload });
  if (onCall) onCall({ descriptor: "channel", type });
  return writeAll(fd, frame, write);
}

/** The same for a payload that is already serialised (see frameBytes): its bytes are framed and written as they are. */
export function writeFrameBytes(fd, type, payload, { maxPayload = Infinity, write = writeSync, onCall = null } = {}) {
  if (type === TYPE.LAB_ENTRY) buildError("type-5 entries are written by the entry writer");
  const frame = frameBytes(type, payload, { maxPayload });
  if (onCall) onCall({ descriptor: "channel", type });
  return writeAll(fd, frame, write);
}

/** The one uncaughtException listener. */
export function installExceptionListener() {
  process.on("uncaughtException", (error, origin) => {
    if (origin === "unhandledRejection") {
      process.stderr.write(`${mapErrorName(error)}\n`);
      exitWith(EXIT.ABANDONED_REJECTION);
    } else {
      process.stderr.write(`${error && error.stack ? error.stack : String(error)}\n`);
      exitWith(1);
    }
  });
}

export function classifyCall(method, args) {
  if (method !== "warn" || args.length !== 1 || typeof args[0] !== "string") return "warnings_unclassified";
  const s = args[0];
  for (const [cls, matchers] of RULES) {
    for (const m of matchers) {
      if (m[0] === "prefix" && s.startsWith(m[1])) return cls;
      if (m[0] === "whole" && s === m[1]) return cls;
      if (m[0] === "affix" && s.length >= m[1].length + m[2].length && s.startsWith(m[1]) && s.endsWith(m[2])) return cls;
    }
  }
  return "warnings_unclassified";
}

/**
 * The console collector. aggregateLimit: the most bytes of console text it stores, a parameter (default 256 KiB).
 * expectedStartup: the start-up phase's exact calls, each a console.warn with one string argument, a parameter (default: the
 * one warning that importing the library's main file prints); a child that imports the library's main file expects that
 * warning, and a child that never imports it expects none.
 *
 * closeStartup(status) exits at once when the start-up calls differ from the expected ones, with the status its caller
 * gives: 84 (the child's deadline has passed) or 80, the default (any other value is 80).
 */
export function createCollector({ aggregateLimit = 256 * 1024, target = console, expectedStartup = [EXPECTED_STARTUP_CALL] } = {}) {
  let phase = "start-up";
  const startup = [];
  const counts = Object.fromEntries(WARNING_CLASSES.map(k => [k, 0]));
  const stored = [];
  let storedBytes = 0;
  const originals = {};
  for (const m of CONSOLE_METHODS) {
    originals[m] = target[m];
    target[m] = (...args) => {
      if (phase === "start-up") { startup.push({ method: m, args }); return; }
      if (phase === "closed") { exitWith(EXIT.LATE_ACTIVITY); return; }
      const cls = classifyCall(m, args);
      counts[cls] += 1;
      const copy = args.map(a => (typeof a === "string" ? a : String(a))).join(" ").slice(0, 1024);
      const size = Buffer.byteLength(copy, "utf8");
      if (storedBytes + size <= aggregateLimit) { stored.push({ cls, text: copy }); storedBytes += size; }
    };
  }
  return {
    get phase() { return phase; },
    /** @param {number} [status] the exit for start-up calls that differ: 84, or 80 for any other value */
    closeStartup(status = EXIT.NOT_READY) {
      const ok = startup.length === expectedStartup.length && startup.every((c, k) => c.method === "warn" &&
        c.args.length === 1 && c.args[0] === expectedStartup[k]);
      if (!ok) { exitWith(status === EXIT.DEADLINE ? EXIT.DEADLINE : EXIT.NOT_READY); return false; }
      phase = "document";
      return true;
    },
    counts: () => ({ ...counts }),
    stored: () => stored.slice(),
    close() { phase = "closed"; },
    restore() { for (const m of CONSOLE_METHODS) target[m] = originals[m]; },
  };
}

// --- Quiescence --------------------------------------------------------------------------------------------------------------

/**
 * The expected process.getActiveResourcesInfo() list after the quiescence loop. It is observed, not assumed: sampled for 200
 * turns after three documents on Node.js 22.23.5 (macOS, arm64) under the product's flags, with the child's stdin ignored,
 * stdout and stderr piped and descriptor 3 a regular file; the list was empty on every turn. Sampled again the same way
 * with the child's deadline timer armed (it does not keep the process alive), in the check container on Node.js 22.23.2
 * (Linux, arm64): empty on every turn. A different runtime, platform or descriptor layout needs a new sampling
 * (sampleQuiescence) before this list is trusted there.
 */
export const QUIESCENCE_BASELINE = Object.freeze({ status: "observed", list: Object.freeze([]) });

const nextTurn = () => new Promise(resolve => setImmediate(resolve));
const sameList = (a, b) => a.length === b.length && a.every((x, k) => x === b[k]);

/**
 * Yields setImmediate turns until the list, taken at the start of each turn, equals the expected list on two consecutive turns;
 * returns the number of turns (at least 2). maxTurns bounds the loop; reaching it returns null (the caller's deadline decides).
 */
export async function quiesce({ expected = QUIESCENCE_BASELINE.list, maxTurns = Infinity, read = () => process.getActiveResourcesInfo() } = {}) {
  if (!Array.isArray(expected)) throw new ChannelError("quiescence_baseline", "no observed quiescence baseline");
  let turns = 0;
  let run = 0;
  while (turns < maxTurns) {
    await nextTurn();
    turns += 1;
    const list = read();
    run = sameList(list, expected) ? run + 1 : 0;
    if (run >= 2) return turns;
  }
  return null;
}

/**
 * The initial sampling, independent of any baseline: exactly `turns` setImmediate turns (200), no stopping rule, the list
 * recorded at the start of every turn. Returns { lists, stable } where stable is the list if it is identical over the last
 * `window` turns (100), else null (reported, never frozen).
 */
export async function sampleQuiescence({ turns = 200, window = 100, read = () => process.getActiveResourcesInfo() } = {}) {
  const lists = [];
  for (let k = 0; k < turns; k++) {
    await nextTurn();
    lists.push(read().slice());
  }
  const tail = lists.slice(-window);
  const stable = tail.every(l => sameList(l, tail[0])) ? tail[0] : null;
  return { lists, stable };
}

// --- Type-5 entries ---------------------------------------------------------------------------------------------------------

const ZERO_HASH = "0".repeat(64);

/**
 * Writes type-5 entries to a descriptor. base: { configuration, manifest_sha256, verified, fixture, mechanism, replay_sha256 }.
 * Each entry: seq (from 0, no gaps), phase, the base fields, operations, prev_sha256 (SHA-256 of the previous entry's whole frame,
 * zeros for the first), and either a vector part or the counts with the fetches reference. Each payload is at most 4 096 bytes.
 */
export function createEntryWriter(fd, base, { write = writeSync, onCall = null } = {}) {
  let seq = 0;
  let prev = ZERO_HASH;
  const emit = fields => {
    const payload = { seq, configuration: base.configuration, manifest_sha256: base.manifest_sha256, verified: base.verified,
      fixture: base.fixture ?? null, mechanism: base.mechanism ?? null, replay_sha256: base.replay_sha256 ?? null, prev_sha256: prev,
      ...fields };
    const frame = encodeFrame(TYPE.LAB_ENTRY, payload);
    if (onCall) onCall({ descriptor: "entries", seq, phase: fields.phase });
    if (!writeAll(fd, frame, write)) throw new ChannelError("write_abandoned", "a type-5 entry could not be written");
    prev = hex(sha256(frame));
    return seq++;
  };
  return {
    /** Writes one vector as one or more parts; returns the reference { seq, vector_sha256 } a type-3 or type-4 frame names. */
    writeVector(name, vector, operations) {
      if (!ENTRY_VECTOR_NAMES.includes(name)) buildError("unknown vector name");
      const bytes = Buffer.from(canonicalJSON(vector), "utf8");
      const vectorSha = hex(sha256(bytes));
      const probe = { phase: "vector", operations, vector: { name, cont_of: 0, part: 0, parts: 0, vector_sha256: vectorSha, data: "" } };
      const overhead = Buffer.byteLength(canonicalJSON({ seq: 2 ** 40, configuration: base.configuration, manifest_sha256: base.manifest_sha256,
        verified: base.verified, fixture: base.fixture ?? null, mechanism: base.mechanism ?? null, replay_sha256: base.replay_sha256 ?? null,
        prev_sha256: ZERO_HASH, ...probe }), "utf8") + 32;
      const chunk = Math.floor((SMALL_PAYLOAD_LIMIT - overhead) / 4) * 3;
      if (chunk <= 0) buildError("entry overhead exceeds the payload limit");
      const parts = Math.max(1, Math.ceil(bytes.length / chunk));
      const first = seq;
      for (let k = 0; k < parts; k++) {
        const data = bytes.subarray(k * chunk, (k + 1) * chunk).toString("base64");
        emit({ phase: "vector", operations, vector: { name, cont_of: first, part: k + 1, parts, vector_sha256: vectorSha, data } });
      }
      return { seq: first, vector_sha256: vectorSha };
    },
    /** Writes an after_frame, watch_end or terminal entry. */
    writePhase(phase, { operations, counts, fetches }) {
      if (phase === "vector" || !ENTRY_PHASES.includes(phase)) buildError("unknown entry phase");
      return emit({ phase, operations, counts, fetches: fetches ?? null });
    },
  };
}

/**
 * Reads a type-5 file: frames, seq without gaps, the prev_sha256 chain, verified equal to the expected hashes, the last entry's
 * phase, every vector reassembled and checked against vector_sha256. Returns { entries, vectors } (vectors keyed by first seq).
 */
export function readEntries(bytes, { expectedVerified, lastPhase, maxPayload = SMALL_PAYLOAD_LIMIT } = {}) {
  const frames = readFrames(bytes);
  const entries = [];
  let prev = ZERO_HASH;
  const open = new Map();
  const vectors = new Map();
  frames.forEach((f, i) => {
    if (f.type !== TYPE.LAB_ENTRY) protocol("not a type-5 entry");
    if (f.bytes.length - HEADER_LENGTH - HASH_LENGTH > maxPayload) protocol("entry over 4096 bytes");
    const e = f.payload;
    if (!isPlain(e) || e.seq !== i) protocol("seq has a gap or is out of order");
    if (e.prev_sha256 !== prev) protocol("chain broken");
    if (expectedVerified && canonicalJSON(e.verified) !== canonicalJSON(expectedVerified)) protocol("verified differs");
    if (!ENTRY_PHASES.includes(e.phase)) protocol("unknown phase");
    if (e.phase === "vector") {
      const v = e.vector;
      if (!isPlain(v) || !ENTRY_VECTOR_NAMES.includes(v.name)) protocol("vector part");
      const st = open.get(v.cont_of) ?? (v.part === 1 && v.cont_of === e.seq ? { name: v.name, parts: v.parts, sha: v.vector_sha256, next: 1, chunks: [] } : null);
      if (!st || v.part !== st.next || v.parts !== st.parts || v.name !== st.name || v.vector_sha256 !== st.sha) protocol("continuation missing, reordered or altered");
      st.chunks.push(Buffer.from(v.data, "base64"));
      st.next += 1;
      open.set(v.cont_of, st);
      if (st.next > st.parts) {
        const whole = Buffer.concat(st.chunks);
        if (hex(sha256(whole)) !== st.sha) protocol("vector hash differs");
        vectors.set(v.cont_of, { name: st.name, vector_sha256: st.sha, value: JSON.parse(whole.toString("utf8")) });
        open.delete(v.cont_of);
      }
    } else if (open.size) protocol("a vector is incomplete");
    prev = hex(sha256(f.bytes));
    entries.push(e);
  });
  if (open.size) protocol("a vector is incomplete");
  if (lastPhase !== undefined) {
    const last = entries[entries.length - 1];
    if (!last || last.phase !== lastPhase) protocol(`the last entry is not ${lastPhase}`);
  }
  return { entries, vectors };
}

/** Checks that a type-3 or type-4 frame's vector references name complete, matching vectors. */
export function checkVectorReferences(labPayload, vectors) {
  for (const n of VECTOR_NAMES) {
    const ref = labPayload.vectors[n];
    const v = vectors.get(ref.seq);
    if (!v || v.name !== n || v.vector_sha256 !== ref.vector_sha256) protocol(`the ${n} reference does not match an entry`);
  }
}

// --- The parent's decision ---------------------------------------------------------------------------------------------------

/**
 * run: { status (number or null), signal (string or null), file (Buffer), stderrTail (string), timeout, memoryWatcher, cpuLimit,
 * productChild (boolean) }. Returns { outcome, payload? }.
 */
export function decide(run) {
  if (run.timeout) return { outcome: "timeout" };
  // The child's own deadline: decided before the channel is parsed.
  if (run.status === EXIT.DEADLINE) return { outcome: "timeout" };
  if (run.memoryWatcher) return { outcome: "memory_limit" };
  if (run.cpuLimit) return { outcome: "cpu_limit" };
  const heap = /heap/i.test(run.stderrTail ?? "") && /out of memory|allocation failed/i.test(run.stderrTail ?? "");
  const resultType = run.productChild ? TYPE.RESULT : TYPE.LAB_RESULT;
  const failureType = run.productChild ? TYPE.FAILURE : TYPE.LAB_FAILURE;
  let shape = "other", payload;
  if (run.file.length === 0) shape = "empty";
  else {
    try {
      const frames = readFrames(run.file);
      if (frames.length === 1 && frames[0].type === resultType) { payload = validatePayload(resultType, frames[0].payload); shape = "result"; }
      else if (frames.length === 1 && frames[0].type === failureType) { payload = validatePayload(failureType, frames[0].payload); shape = "failure"; }
    } catch (e) {
      if (!(e instanceof ChannelError)) throw e;
      shape = "other";
    }
  }
  if (run.status === 81) return { outcome: "resource_limit", payload };
  if (run.signal === "SIGABRT" && shape === "failure") return { outcome: "resource_limit", payload };
  if (run.signal === "SIGABRT") {
    if (heap) return { outcome: "memory_limit" };
    return { outcome: shape === "empty" ? "crash" : "protocol_error" };
  }
  if (run.status === 80) return { outcome: shape === "empty" ? "not_ready" : "protocol_error" };
  if (run.status === 82) return { outcome: "late_activity" };
  if (run.status === 83) return { outcome: "abandoned_rejection" };
  if (run.status === 0 && run.signal === null) return shape === "result" ? { outcome: "success", payload } : { outcome: "protocol_error" };
  return { outcome: shape === "empty" ? "crash" : "protocol_error" };
}
