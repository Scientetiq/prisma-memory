// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. The limits of the office child: every number the child applies, and the closed list of the words
// that name a limit in a refusal. One frozen object; every function of a reader that applies a limit takes it as a
// parameter (the child passes this one, a test may pass a copy with other numbers). Loading it has no effect.

/**
 * The words of a refusal's `limit`: each 1 to 32 ASCII letters, digits or underscores. A reader adds a word only to this
 * list. The CSV reader uses `result`, `pending_text`, `csv_rows`, `csv_fields`, `csv_field`, `encoding`, `structure`.
 */
const WORDS = Object.freeze([
  "result", "pending_text", "side_strings", "table_cells", "csv_rows", "csv_fields", "csv_field", "xml_name", "xml_attributes",
  "xml_tag_chars", "xml_bindings", "xml_depth", "xml_elements", "xml_char_ref", "zip_entries", "zip_directory", "inflated_part",
  "inflated_document", "idle_input", "relationships", "styles", "numbering_definitions", "numbering_instances", "notes", "slides",
  "zip_feature", "must_understand", "doctype", "encoding", "structure",
]);

export const OFFICE_LIMITS = Object.freeze({
  /** The smallest result limit the child accepts, in bytes of the payload. */
  minResult: 1024,
  /** The result limit argument is a decimal of at most this many digits. */
  maxResultDigits: 15,
  /** The largest deadline in milliseconds: the largest delay a Node.js timer keeps. */
  maxDeadline: 2_147_483_647,
  /** Code units of text pending in one block before it enters the payload or is dropped. */
  pendingText: 1_048_576,
  /** Records of a CSV: a record numbered above this is refused. */
  csvRows: 100_000,
  /** Fields of one CSV record. */
  csvFields: 256,
  /** Code units of one CSV field as read (an opening or closing quote not counted, a doubled quote counted once). */
  csvField: 65_536,
  /** Code points of a column name, judged on the cleaned text in normalization form C. */
  nameCodePoints: 64,
  /** Records of the sample from which a CSV's delimiter and names are taken: the first ones that are not empty. */
  sampleRecords: 20,
  /** The largest value of a fact and of `measured`: nine digits. A larger `measured` is written as this value. */
  valueMax: 999_999_999,
  /** The digits of the largest value, which the reservation counts for every fact. */
  valueDigits: 9,
  words: WORDS,
});
