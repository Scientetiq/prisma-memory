// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. The CSV reader of the office child. It reads the document's bytes as strict UTF-8, chooses the
// dialect (a sep= line, else the competition of semicolon, tab, vertical bar and comma over a sample, else one column,
// else plain lines), takes the names from the candidate record when they pass the test of names, and gives the records
// to the payload builder, which keeps every thing under its counters. Every limit comes from the limits parameter.
// Loading it has no effect. No regular expression is matched against the document's text.
//
// A reading under a delimiter d: a field starts at the start of a record or after d. A quote that is the first character
// of a field opens a quoted field; inside it a doubled quote is one quote and a single quote closes it; what follows a
// closing quote up to d or the line end is ordinary text of the same field. A quote anywhere else is an ordinary
// character. Outside a quoted field CR, LF or CRLF ends a record; inside one they belong to the field. A line end directly
// before the end of the text starts no new record; an empty text has no record. The one-column reading is the same with
// no delimiter. The length of a field is the code units of its value as read: an opening or a closing quote is not
// counted, a doubled quote counts one.
// The delimiter is one character: one code point, of one or two code units. A field ends only at the whole
// delimiter, which the reading passes over whole; another character that shares a code unit with it is text.
//
// Numbers: the first record of the chosen reading (after a sep= line) is 1; every record counts, an empty one too. A
// record without text is not written; a written one holds the fields that have text, each with its column from 1.
// facts.records is the number of records the chosen reading has read to their end.

import { OfficeRefusal, blankUnit, cleanText } from "./payload.mjs";

const CR = 0x0d;
const LF = 0x0a;
const QUOTE = 0x22;
/**
 * The candidates of the competition, in their order: semicolon, tab, vertical bar, comma. On a tie the earlier one wins.
 * The comma stands last because it is common inside a text, in decimal numbers most of all, and the others are rare there.
 */
const CANDIDATES = Object.freeze([0x3b, 0x09, 0x7c, 0x2c]);
/** The delimiter of the one-column reading: no code unit equals it. */
const ONE_COLUMN = -1;

/**
 * Reads a CSV document into the builder. `facts.records` is kept current, so that a refusal carries it too. Throws an
 * OfficeRefusal for a refused document; the builder throws one for a limit of the payload.
 * @param {Uint8Array} bytes the document
 * @param {ReturnType<typeof import("./payload.mjs").createCsvBuilder>} builder
 * @param {typeof import("./limits.mjs").OFFICE_LIMITS} limits
 * @param {Record<string, number>} facts
 */
export function readCsv(bytes, builder, limits, facts) {
  facts.records = 0;
  const text = decode(bytes);
  const named = sepLine(text);
  const start = named === null ? 0 : named.start;
  let delimiter;
  let sample;
  if (named !== null) {
    // A named delimiter is the chosen reading: no competition, no drop-out. An error inside its sample is its refusal,
    // met again by the reading of the whole text.
    delimiter = named.delimiter;
    sample = trial(text, start, delimiter, limits).sample;
  } else {
    let best = null;
    let stayed = 0;
    for (const candidate of CANDIDATES) {
      const t = trial(text, start, candidate, limits);
      // A candidate whose trial ends in an error leaves the competition; that is no refusal.
      if (t.error !== null) continue;
      stayed += 1;
      const score = scoreOf(t.sample);
      if (score >= 2 && (best === null || score > best.score)) best = { delimiter: candidate, score, sample: t.sample };
    }
    if (stayed === 0) {
      readPlainLines(text, builder, limits, facts);
      return;
    }
    if (best !== null) {
      delimiter = best.delimiter;
      sample = best.sample;
    } else {
      delimiter = ONE_COLUMN;
      sample = trial(text, start, ONE_COLUMN, limits).sample;
    }
  }
  const header = candidateOf(sample);
  // A candidate numbered over the records limit is not read for names: the reading refuses its record first.
  if (header !== null && header <= limits.csvRows) takeNames(text, start, delimiter, header, builder, limits);
  readChosen(text, start, delimiter, builder, limits, facts);
}

/** The document's text: strict UTF-8, a leading byte-order mark dropped. Anything else is malformed_document, encoding. */
function decode(bytes) {
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new OfficeRefusal("malformed_document", "encoding", null);
  }
  return text;
}

/**
 * A text that begins with `sep=`, then one character (one code point, of one or two code units) that is not
 * CR, LF or a quote, then a line end or the end of the text, names its delimiter: { delimiter, start }, start
 * the position after that line. Else null. `delimiter` is the code point of that character, the form in which
 * every reading takes its delimiter.
 */
function sepLine(text) {
  if (text.length < 5 || !text.startsWith("sep=")) return null;
  // The text is strict UTF-8 decoded: it holds no lone surrogate, so the code point at 4 is one whole character.
  const delimiter = text.codePointAt(4);
  if (delimiter === CR || delimiter === LF || delimiter === QUOTE) return null;
  const at = 4 + (delimiter > 0xffff ? 2 : 1);
  if (text.length === at) return { delimiter, start: at };
  const after = text.charCodeAt(at);
  if (after === LF) return { delimiter, start: at + 1 };
  if (after === CR) {
    return { delimiter, start: text.length > at + 1 && text.charCodeAt(at + 1) === LF ? at + 2 : at + 1 };
  }
  return null;
}

const fieldRefusal = (length) => new OfficeRefusal("resource_limit", "csv_field", length);

/**
 * Reads the records of `text` from `start` under `delimiter`, one by one, and tells the visitor:
 * - begin(n) before a record numbered n;
 * - field(column, pieces, hasText) after each of its fields, `pieces` the pieces of the field's value when the visitor's
 *   `keep` is a function (it is charged with each piece's length before the piece is kept), else null;
 * - end(n, fields, hasText) after the record; false stops the reading.
 * The visitor's `keep` is read after begin(). Errors: a quoted field open at the end of the text (malformed_document,
 * structure); a field longer than the limit (csv_field, measured the length reached); a record of more fields than the
 * limit (csv_fields, measured the count reached). `delimiter` is a code point, or ONE_COLUMN.
 */
function readRecords(text, start, delimiter, limits, visitor) {
  const end = text.length;
  const fieldLimit = limits.csvField;
  // The delimiter's code units: its first, and its second or -1 for a character of one code unit.
  const wide = delimiter > 0xffff;
  const lead = wide ? 0xd800 + ((delimiter - 0x10000) >> 10) : delimiter;
  const trail = wide ? 0xdc00 + ((delimiter - 0x10000) & 0x3ff) : -1;
  const width = wide ? 2 : 1;
  let pos = start;
  let number = 0;
  while (pos < end) {
    number += 1;
    visitor.begin(number);
    const keep = visitor.keep;
    let column = 0;
    let recordHasText = false;
    let i = pos;
    for (;;) {
      column += 1;
      if (column > limits.csvFields) throw new OfficeRefusal("resource_limit", "csv_fields", column);
      let length = 0;
      let hasText = false;
      const pieces = keep === null ? null : [];
      if (i < end && text.charCodeAt(i) === QUOTE) {
        i += 1;
        let from = i;
        for (;;) {
          if (i >= end) throw new OfficeRefusal("malformed_document", "structure", null);
          const c = text.charCodeAt(i);
          if (c === QUOTE) {
            if (pieces !== null && i > from) {
              keep(i - from);
              pieces.push(text.slice(from, i));
            }
            if (i + 1 < end && text.charCodeAt(i + 1) === QUOTE) {
              length += 1;
              if (length > fieldLimit) throw fieldRefusal(length);
              hasText = true;
              if (pieces !== null) {
                keep(1);
                pieces.push("\"");
              }
              i += 2;
              from = i;
              continue;
            }
            i += 1;
            break;
          }
          length += 1;
          if (length > fieldLimit) throw fieldRefusal(length);
          if (!hasText && !blankUnit(c)) hasText = true;
          i += 1;
        }
      }
      const from = i;
      let atDelimiter = false;
      while (i < end) {
        const c = text.charCodeAt(i);
        if (c === lead && (trail === -1 || (i + 1 < end && text.charCodeAt(i + 1) === trail))) {
          atDelimiter = true;
          break;
        }
        if (c === CR || c === LF) break;
        length += 1;
        if (length > fieldLimit) throw fieldRefusal(length);
        if (!hasText && !blankUnit(c)) hasText = true;
        i += 1;
      }
      if (pieces !== null && i > from) {
        keep(i - from);
        pieces.push(text.slice(from, i));
      }
      if (hasText) recordHasText = true;
      visitor.field(column, pieces, hasText);
      if (atDelimiter) {
        i += width;
        continue;
      }
      break;
    }
    if (i < end) i += text.charCodeAt(i) === CR && i + 1 < end && text.charCodeAt(i + 1) === LF ? 2 : 1;
    pos = i;
    if (visitor.end(number, column, recordHasText) === false) return;
  }
}

/**
 * The trial of a reading over its sample: the first records that are not empty, as { n, fields }, up to the sample's
 * size. Keeps counts, not text. `error` is the refusal that ended the trial, or null.
 */
function trial(text, start, delimiter, limits) {
  const sample = [];
  const visitor = {
    keep: null,
    begin() {},
    field() {},
    end(n, fields, hasText) {
      if (hasText) sample.push({ n, fields });
      return sample.length < limits.sampleRecords;
    },
  };
  try {
    readRecords(text, start, delimiter, limits, visitor);
  } catch (e) {
    if (e instanceof OfficeRefusal) return { error: e, sample };
    throw e;
  }
  return { error: null, sample };
}

/** For each field count of two or more, its records in the sample and its first one, in the order counts first appear. */
function countsOf(sample) {
  const counts = new Map();
  for (const record of sample) {
    if (record.fields < 2) continue;
    const seen = counts.get(record.fields);
    if (seen === undefined) counts.set(record.fields, { records: 1, first: record.n });
    else seen.records += 1;
  }
  return counts;
}

/** The score of a reading: the most sample records that share one field count of two or more. */
function scoreOf(sample) {
  let score = 0;
  for (const { records } of countsOf(sample).values()) if (records > score) score = records;
  return score;
}

/**
 * The number of the candidate for names: of the sample's records with two or more fields, the first one with the count
 * held by the most records (on a tie, the count whose first record comes earlier); when none has two fields, the first
 * record of the sample. Null for an empty sample.
 */
function candidateOf(sample) {
  let best = null;
  for (const entry of countsOf(sample).values()) {
    if (best === null || entry.records > best.records || (entry.records === best.records && entry.first < best.first)) best = entry;
  }
  if (best !== null) return best.first;
  return sample.length > 0 ? sample[0].n : null;
}

/** The code points of a text. */
function codePoints(text) {
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff && i + 1 < text.length) {
      const next = text.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) i += 1;
    }
    count += 1;
  }
  return count;
}

/**
 * The test of names on the candidate record: every field has text, no two are equal and none is longer than the limit
 * in code points, equality and length judged on the cleaned text in normalization form C. When it passes, the cleaned
 * texts enter as the names with the candidate's number as the header. The names are one block of pending text: the
 * pieces of each field are charged while it is read, and the names kept so far stay charged until they enter.
 * When a field fails the test, the names kept so far and their compared forms are dropped at once, with
 * their charge. A cleaned text of more than four times the limit fails before it is normalized: one code point is the
 * composition of at most four, so its form C would be longer than the limit too.
 */
function takeNames(text, start, delimiter, header, builder, limits) {
  const names = [];
  const judged = new Set();
  let kept = 0;
  let passes = true;
  const charge = (units) => builder.holdPending(units);
  /** The test fails: the names, their compared forms and their count are dropped; the charge is released after. */
  const fail = () => {
    passes = false;
    names.length = 0;
    judged.clear();
    kept = 0;
  };
  const visitor = {
    keep: null,
    begin(n) {
      visitor.keep = n === header ? charge : null;
    },
    field(_column, pieces, hasText) {
      if (pieces === null) return;
      if (passes && !hasText) fail();
      if (passes) {
        const cleaned = cleanText(pieces.join(""));
        if (codePoints(cleaned) > 4 * limits.nameCodePoints) {
          fail();
        } else {
          const form = cleaned.normalize("NFC");
          if (codePoints(form) > limits.nameCodePoints || judged.has(form)) {
            fail();
          } else {
            judged.add(form);
            names.push(cleaned);
            kept += cleaned.length;
          }
        }
      }
      builder.releasePending();
      if (passes) builder.holdPending(kept);
    },
    end(n) {
      return n < header;
    },
  };
  readRecords(text, start, delimiter, limits, visitor);
  if (passes) builder.setNames(names, header);
  builder.releasePending();
}

/** The chosen reading over the whole text: every record numbered, the ones with text written. */
function readChosen(text, start, delimiter, builder, limits, facts) {
  readRecords(text, start, delimiter, limits, {
    keep: (units) => builder.holdPending(units),
    begin(n) {
      if (n > limits.csvRows) throw new OfficeRefusal("resource_limit", "csv_rows", n);
      builder.openRecord(n);
    },
    field(column, pieces, hasText) {
      if (hasText) builder.addCell(column, cleanText(pieces.join("")));
      else builder.releasePending();
    },
    end(n) {
      builder.closeRecord();
      facts.records = n;
    },
  });
}

/**
 * Plain lines: each physical line (ended by CR, LF or CRLF) is one record of one cell in column 1, its text as it is (no
 * quote is read), cleaned like every cell. A line over the field limit is csv_field; a line numbered over the records
 * limit is csv_rows.
 */
function readPlainLines(text, builder, limits, facts) {
  builder.setPlain();
  const end = text.length;
  let pos = 0;
  let n = 0;
  while (pos < end) {
    n += 1;
    if (n > limits.csvRows) throw new OfficeRefusal("resource_limit", "csv_rows", n);
    let i = pos;
    let hasText = false;
    while (i < end) {
      const c = text.charCodeAt(i);
      if (c === CR || c === LF) break;
      if (i - pos >= limits.csvField) throw fieldRefusal(i - pos + 1);
      if (!hasText && !blankUnit(c)) hasText = true;
      i += 1;
    }
    builder.openRecord(n);
    if (hasText) {
      builder.holdPending(i - pos);
      builder.addCell(1, cleanText(text.slice(pos, i)));
    }
    builder.closeRecord();
    facts.records = n;
    if (i < end) i += text.charCodeAt(i) === CR && i + 1 < end && text.charCodeAt(i + 1) === LF ? 2 : 1;
    pos = i;
  }
}
