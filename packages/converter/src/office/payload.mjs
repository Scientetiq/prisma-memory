// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. The payload of the office child: the cleaning of text, the refusal a reader throws, the payload
// builder with its counters (child side) and the payload check (child and parent side). Loading it has no effect.
//
// The child writes one result frame. An accepted CSV:
//   { v: 1, format: "csv", status: "ok", code: null, limit: null, measured: null, table, facts }
// a refusal (the child still exits 0):
//   { v: 1, format, status: "rejected", code, limit, measured, facts }
// with `code` one of encrypted, malformed_document, resource_limit, `limit` a word of the list in limits.mjs, `measured`
// null or a whole number of at most nine digits, and `facts` exactly the 17 facts below, each a whole number of at most
// nine digits.
//
// The counter. The exact charge is the number of bytes, in canonical JSON (../channel/frame.mjs), of everything that has
// entered the payload, the envelope included, but the digits of the facts. The reservation is the exact charge with every
// fact at nine digits. A thing enters through the builder, which compares the reservation with the thing included against
// the result limit before the thing is kept: above the limit is the refusal resource_limit, limit `result`, measured the
// reservation that would have been reached. When the reading has ended, the actual digits of the facts replace the nine
// reserved for each, and the result must equal the length of the serialised payload. The reservation is wider than the
// final form by at most 17 x 8 = 136 bytes.
//
// Pending text. The text of the block being put together (here a CSV cell) is charged to a pending counter piece by piece,
// before each piece is kept, and released when the block enters the payload or is dropped; above its limit is the
// refusal resource_limit, limit `pending_text`, measured the pending total reached.

import { ChannelError, TYPE, canonicalJSON } from "../channel/frame.mjs";

/** The 17 facts of every payload. */
export const FACT_NAMES = Object.freeze([
  "ms", "parts", "inflated", "elements", "records", "slides", "hidden", "notes", "notes_unused", "math", "no_label", "drawing",
  "pict", "object", "picture", "frame", "alternate",
]);
const SORTED_FACTS = Object.freeze([...FACT_NAMES].sort());
/** The codes of a refusal. */
export const REFUSAL_CODES = Object.freeze(["encrypted", "malformed_document", "resource_limit"]);
/** The formats of the office child. */
export const OFFICE_FORMATS = Object.freeze(["docx", "pptx", "csv"]);

const OK_CSV_KEYS = Object.freeze(["code", "facts", "format", "limit", "measured", "status", "table", "v"]);
const REJECTED_KEYS = Object.freeze(["code", "facts", "format", "limit", "measured", "status", "v"]);
const TABLE_KEYS = Object.freeze(["header", "names", "plain", "records"]);
const RECORD_KEYS = Object.freeze(["cells", "n"]);

/** Every fact at 0. */
export function zeroFacts() {
  return Object.fromEntries(FACT_NAMES.map((name) => [name, 0]));
}

// --- Cleaning ------------------------------------------------------------------------------------------------------------

/**
 * Whether a code unit becomes a space when text is cleaned, or is one: U+0000-U+0020, U+007F-U+009F, U+2028, U+2029.
 */
export const blankUnit = (c) => c <= 0x20 || (c >= 0x7f && c <= 0x9f) || c === 0x2028 || c === 0x2029;

/**
 * The cleaned text of a block: each of U+0000-U+001F, U+007F, U+0080-U+009F, U+2028 and U+2029 becomes one space, runs of
 * spaces collapse to one, both ends are trimmed. Done by a loop over the code units: no regular expression is matched
 * against the text (a match would leave it in the legacy static RegExp.input).
 */
export function cleanText(text) {
  let out = "";
  let i = 0;
  const n = text.length;
  while (i < n) {
    while (i < n && blankUnit(text.charCodeAt(i))) i += 1;
    if (i >= n) break;
    let j = i;
    while (j < n && !blankUnit(text.charCodeAt(j))) j += 1;
    out += out === "" ? text.slice(i, j) : ` ${text.slice(i, j)}`;
    i = j;
  }
  return out;
}

// --- Costs ---------------------------------------------------------------------------------------------------------------

/**
 * The bytes of a string in canonical JSON: 2 for its quotes and, per UTF-16 code unit, `"` and `\` 2; any other of
 * U+0020-U+007E 1; U+0008, U+0009, U+000A, U+000C, U+000D 2; any other under U+0020 6; U+007F and above 6.
 */
export function stringCost(text) {
  let n = 2;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c === 0x22 || c === 0x5c) n += 2;
    else if (c >= 0x20 && c <= 0x7e) n += 1;
    else if (c === 0x08 || c === 0x09 || c === 0x0a || c === 0x0c || c === 0x0d) n += 2;
    else n += 6;
  }
  return n;
}

/** The digits of a whole number. */
const digits = (value) => String(value).length;

/** The digits of the facts as they are written. */
const factDigits = (facts) => FACT_NAMES.reduce((sum, name) => sum + digits(facts[name]), 0);

// --- Refusals ------------------------------------------------------------------------------------------------------------

/** The refusal of a document by a reader: thrown, and turned by the child into a refusal envelope. */
export class OfficeRefusal extends Error {
  /**
   * @param {string} code one of REFUSAL_CODES
   * @param {string} limit a word of the list in limits.mjs
   * @param {number | null} [measured] a whole number or null; a value above the largest is written as the largest
   *   (refusalEnvelope)
   */
  constructor(code, limit, measured = null) {
    super(`${code}: ${limit}`);
    this.name = "OfficeRefusal";
    this.code = code;
    this.limit = limit;
    this.measured = measured;
  }
}

/** The refusal envelope of a format with these facts, and its count (the exact charge, reconciled with the facts). */
export function refusalEnvelope(format, refusal, facts, limits) {
  const measured = refusal.measured === null ? null : Math.min(refusal.measured, limits.valueMax);
  const payload = { v: 1, format, status: "rejected", code: refusal.code, limit: refusal.limit, measured, facts };
  const exact = canonicalJSON({ ...payload, facts: zeroFacts() }).length - FACT_NAMES.length;
  return { payload, count: exact + factDigits(facts) };
}

// --- The CSV builder -----------------------------------------------------------------------------------------------------

/** `{"cells":[],"n":` and `}`: the shell of a record without its number's digits. */
const RECORD_SHELL = 17;
/** `[`, `,` and `]` of a cell: its column's digits and its text's cost come in addition. */
const CELL_SHELL = 3;
/** `null`, which names, a header or a measured value replace. */
const NULL_COST = 4;

/**
 * The builder of an accepted CSV payload under a result limit. setPlain() and setNames() come before the first record. A
 * record is opened with its number and enters with its first cell (addCell); a record without a cell never enters. Each
 * thing is checked before it is kept; a refused thing leaves the builder as it was.
 */
export function createCsvBuilder(maxPayload, limits) {
  const table = { names: null, header: null, plain: false, records: [] };
  let exact = canonicalJSON(okEnvelope(table, zeroFacts())).length - FACT_NAMES.length;
  let pending = 0;
  /** The record being read: { n, cells } with cells null until its first cell enters. */
  let open = null;
  const reservation = () => exact + FACT_NAMES.length * limits.valueDigits;
  /** Charges a thing of this cost, or refuses it with nothing changed. */
  const admit = (cost) => {
    const reached = reservation() + cost;
    if (reached > maxPayload) throw new OfficeRefusal("resource_limit", "result", reached);
    exact += cost;
  };
  const beforeRecords = (what) => {
    if (table.records.length > 0 || open !== null) throw new Error(`${what} comes before the first record`);
  };
  return {
    setPlain() {
      beforeRecords("the plain mark");
      if (table.names !== null) throw new Error("plain lines have no names");
      if (!table.plain) {
        // `true` replaces `false`.
        exact -= 1;
        table.plain = true;
      }
    },
    setNames(names, header) {
      beforeRecords("the names");
      if (table.names !== null || table.plain) throw new Error("the names enter once, and not in plain lines");
      let cost = 2 + (names.length - 1) - NULL_COST + digits(header) - NULL_COST;
      for (const name of names) cost += stringCost(name);
      admit(cost);
      table.names = [...names];
      table.header = header;
    },
    holdPending(units) {
      const total = pending + units;
      if (total > limits.pendingText) throw new OfficeRefusal("resource_limit", "pending_text", total);
      pending = total;
    },
    releasePending() {
      pending = 0;
    },
    openRecord(n) {
      if (open !== null) throw new Error("a record is open");
      open = { n, cells: null };
    },
    /** A cell with text of the open record: the record enters with its first one. The pending text is released. */
    addCell(column, text) {
      if (open === null) throw new Error("no record is open");
      const cell = CELL_SHELL + digits(column) + stringCost(text);
      if (open.cells === null) {
        admit((table.records.length > 0 ? 1 : 0) + RECORD_SHELL + digits(open.n) + cell);
        open.cells = [[column, text]];
        table.records.push(open);
      } else {
        admit(1 + cell);
        open.cells.push([column, text]);
      }
      pending = 0;
    },
    closeRecord() {
      open = null;
    },
    exact: () => exact,
    reservation,
    /** What the builder holds: the exact charge, the pending text, the table (live). */
    state: () => ({ exact, pending, table }),
    /** The accepted payload with these facts, and its count reconciled with them. The table is given as it is. */
    finish(facts) {
      if (open !== null) throw new Error("a record is open");
      return { payload: okEnvelope(table, facts), count: exact + factDigits(facts) };
    },
    finishRefusal(refusal, facts) {
      return refusalEnvelope("csv", refusal, facts, limits);
    },
  };
}

function okEnvelope(table, facts) {
  return { v: 1, format: "csv", status: "ok", code: null, limit: null, measured: null, table, facts };
}

// --- The payload check ---------------------------------------------------------------------------------------------------

const protocol = (detail) => {
  throw new ChannelError("protocol_error", detail);
};
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const wholeIn = (v, min, max) => typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;
function keysAre(value, keys, what) {
  const own = Object.keys(value).sort();
  if (own.length !== keys.length || own.some((k, i) => k !== keys[i])) protocol(`the keys of ${what}`);
}

function checkFacts(facts, limits) {
  if (!isObject(facts)) protocol("facts");
  keysAre(facts, SORTED_FACTS, "the facts");
  for (const name of SORTED_FACTS) if (!wholeIn(facts[name], 0, limits.valueMax)) protocol("a fact");
}

function checkTable(t, limits) {
  if (!isObject(t)) protocol("table");
  keysAre(t, TABLE_KEYS, "the table");
  if (t.names === null) {
    if (t.header !== null) protocol("a header without names");
  } else {
    if (!Array.isArray(t.names) || t.names.length < 1 || t.names.length > limits.csvFields) protocol("names");
    for (const name of t.names) if (typeof name !== "string" || name.length === 0) protocol("a name");
    if (!wholeIn(t.header, 1, limits.csvRows)) protocol("header");
  }
  if (typeof t.plain !== "boolean") protocol("plain");
  if (t.plain && t.names !== null) protocol("names in plain lines");
  if (!Array.isArray(t.records)) protocol("records");
  let lastRecord = 0;
  for (const r of t.records) {
    if (!isObject(r)) protocol("a record");
    keysAre(r, RECORD_KEYS, "a record");
    if (!wholeIn(r.n, lastRecord + 1, limits.csvRows)) protocol("a record number");
    lastRecord = r.n;
    if (!Array.isArray(r.cells) || r.cells.length === 0) protocol("cells");
    if (t.plain && r.cells.length !== 1) protocol("a plain line of more than one cell");
    let lastColumn = 0;
    for (const c of r.cells) {
      if (!Array.isArray(c) || c.length !== 2) protocol("a cell");
      if (!wholeIn(c[0], lastColumn + 1, limits.csvFields)) protocol("a column");
      lastColumn = c[0];
      if (t.plain && c[0] !== 1) protocol("a plain line outside column 1");
      if (typeof c[1] !== "string" || c[1].length === 0) protocol("a cell's text");
    }
  }
}

/**
 * The payload check for an asked format, `(type, payload) => payload`, synchronous: the frame is a result frame; the keys
 * are exactly those of the envelope for its status; `v` is 1; `format` is the asked one; a refusal has a code of the three,
 * a word of the list and `measured` null or a whole number of at most nine digits; the facts are the 17, each a whole number
 * of at most nine digits; an accepted CSV has a table by the rules of checkTable(). No accepted payload is defined yet for
 * docx and pptx: one is refused. It refuses by throwing ChannelError("protocol_error", ...).
 */
export function officePayloadCheck(format, limits) {
  if (!OFFICE_FORMATS.includes(format)) throw new TypeError("officePayloadCheck: an unknown format");
  return (type, payload) => {
    if (type !== TYPE.RESULT) protocol("not a result frame");
    if (!isObject(payload)) protocol("the payload is not an object");
    if (payload.status === "ok") {
      if (format !== "csv") protocol("no accepted payload is defined for this format");
      keysAre(payload, OK_CSV_KEYS, "the payload");
      if (payload.code !== null || payload.limit !== null || payload.measured !== null) protocol("an accepted payload with a refusal");
    } else if (payload.status === "rejected") {
      keysAre(payload, REJECTED_KEYS, "the payload");
      if (!REFUSAL_CODES.includes(payload.code)) protocol("a refusal code");
      if (typeof payload.limit !== "string" || !limits.words.includes(payload.limit)) protocol("a limit word");
      if (payload.measured !== null && !wholeIn(payload.measured, 0, limits.valueMax)) protocol("measured");
    } else {
      protocol("status");
    }
    if (payload.v !== 1) protocol("version");
    if (payload.format !== format) protocol("format");
    checkFacts(payload.facts, limits);
    if (payload.status === "ok") checkTable(payload.table, limits);
    return payload;
  };
}
