// The stored text of an office document, from what its reader returned. For a CSV: every record is a small table of its
// own, whose first line names the row and whose further lines hold a column name and a value; the records stand in
// groups under generated headings. The text is counted first and built only when it is within the limit.
import type { ConversionUnit } from "../documents/engine.ts";
import { pyLen } from "../pipeline-text/pytext.ts";
import { COLUMN, PLAIN_LINES, ROW, ROWS } from "./markers.ts";
import { quoteCell, sourceText } from "./quote.ts";

/**
 * A CSV as its reader returns it: the names with the number of the record they come from, or null for both; `plain` for
 * a file read line by line; the records with text, their numbers ascending, and of each its cells with text.
 */
export interface CsvPayload {
  format: "csv";
  table: {
    names: string[] | null;
    header: number | null;
    plain: boolean;
    records: Array<{ n: number; cells: Array<[column: number, text: string]> }>;
  };
}

/** The text with its one unit; or, over the limit, only the size it would have. */
export type RenderedOffice =
  | { ok: true; text: string; units: ConversionUnit[]; textJsonBytes: number }
  | { ok: false; textJsonBytes: number };

/** The largest stored text, in UTF-8 bytes of its JSON form. */
export const STORED_TEXT_JSON_MAX = 1_048_576;

/** A longer name, in code points as written, is no name. */
const NAME_MAX = 64;
/** A group covers this many row numbers for every GROUP_ROWS_EACH rows of the file, begun ones included. */
const GROUP_SIZE = 100, GROUP_ROWS_EACH = 5_000;

/** The bytes a piece of text takes inside a JSON string. */
function jsonBytes(piece: string): number {
  let bytes = 0;
  for (let i = 0; i < piece.length; i++) {
    const c = piece.charCodeAt(i);
    if (c === 0x22 || c === 0x5c || (c >= 0x08 && c <= 0x0d && c !== 0x0b)) bytes += 2;
    else if (c < 0x20) bytes += 6;
    else if (c <= 0x7f) bytes += 1;
    else if (c <= 0x7ff) bytes += 2;
    else if (c < 0xd800 || c > 0xdfff) bytes += 3;
    else {
      const next = c <= 0xdbff ? piece.charCodeAt(i + 1) : NaN;
      if (next >= 0xdc00 && next <= 0xdfff) {
        bytes += 4;
        i += 1;
      } else bytes += 6;
    }
  }
  return bytes;
}

/**
 * The names as they are written in a cell; null when one is empty, too long, equal to another or a column label in that
 * form. Records up to and including the header are written under labels, later ones under names: a text shows which
 * record is the header only when no name is a label, not even that of its own column.
 */
function writtenNames(names: string[] | null): string[] | null {
  if (names === null) return null;
  const written = names.map((name) => quoteCell(sourceText(name)));
  const label = new RegExp(`^${COLUMN} [1-9][0-9]*$`);
  const usable = written.every((name) => name !== "" && pyLen(name) <= NAME_MAX && !label.test(name));
  return usable && new Set(written).size === written.length ? written : null;
}

/** Hands the text of a table to `write`, piece by piece, and returns the code points of its cells before quoting. */
function walk(table: CsvPayload["table"], names: string[] | null, write: (piece: string) => void): number {
  const { records } = table;
  if (records.length === 0) return 0;
  const size = GROUP_SIZE * Math.ceil(records[records.length - 1].n / GROUP_ROWS_EACH);
  const groupOf = (k: number): number => Math.floor((records[k].n - 1) / size);
  let chars = 0;
  for (let k = 0; k < records.length;) {
    const start = k;
    let end = k + 1;
    while (end < records.length && groupOf(end) === groupOf(start)) end += 1;
    write(`${start === 0 ? "" : "\n"}## ${ROWS} ${records[start].n}-${records[end - 1].n}\n`);
    if (start === 0 && table.plain) write(`\n${PLAIN_LINES}\n`);
    for (; k < end; k++) {
      const { n, cells } = records[k];
      const named = names !== null && table.header !== null && n > table.header ? names : [];
      write(`\n|${ROW} ${n}||\n|---|---|\n`);
      for (const [column, raw] of cells) {
        const text = sourceText(raw);
        chars += pyLen(text);
        write(`|${named[column - 1] ?? `${COLUMN} ${column}`}|${quoteCell(text)}|\n`);
      }
    }
  }
  return chars;
}

/** The stored text of a document, or its size when that is over STORED_TEXT_JSON_MAX. The payload is not checked. */
export function renderOffice(payload: CsvPayload): RenderedOffice {
  const { table } = payload;
  const names = writtenNames(table.names);
  let textJsonBytes = 2; // the quotes of the JSON string
  const chars = walk(table, names, (piece) => { textJsonBytes += jsonBytes(piece); });
  if (textJsonBytes > STORED_TEXT_JSON_MAX) return { ok: false, textJsonBytes };
  const pieces: string[] = [];
  walk(table, names, (piece) => { pieces.push(piece); });
  const unit: ConversionUnit = { kind: "file", number: null, method: "csv", chars, images: 0, warnings: [] };
  return { ok: true, text: pieces.join(""), units: [unit], textJsonBytes };
}
