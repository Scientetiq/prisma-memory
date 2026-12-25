// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. The types of the package entry "@memory/converter/office" (src/office/extract.ts), written by hand
// so that a project without JavaScript type checking can import the entry: the source imports JavaScript modules, which
// such a project cannot type.

export interface OfficeOptions {
  /** The document's format; for csv, the data is UTF-8 text. Only csv has a reader in this release. */
  format: "docx" | "pptx" | "csv";
  /** Time limit of the child: an integer from 1 to 2 147 483 647 milliseconds; 120 000 when omitted. */
  timeoutMs?: number;
  /** Result limit in bytes of the result payload: an integer from 1 024 to 999 999 999 999 999; 8 388 608 when omitted. */
  maxPayload?: number;
  /**
   * Cancellation. Aborted before the call: `aborted`, nothing started. Aborted while the child runs: the child is ended and
   * the outcome is `aborted`, unless the time limit had already ended it.
   */
  signal?: AbortSignal;
  /** The child's heap in MiB, for tests: an integer from 1 to 192; 192 when omitted. */
  heapMb?: number;
}

/** The facts of a reading: each a whole number of at most nine digits. For CSV, `records` and `ms`; the others are 0. */
export interface OfficeFacts {
  ms: number;
  parts: number;
  inflated: number;
  elements: number;
  records: number;
  slides: number;
  hidden: number;
  notes: number;
  notes_unused: number;
  math: number;
  no_label: number;
  drawing: number;
  pict: number;
  object: number;
  picture: number;
  frame: number;
  alternate: number;
}

export type Label = [container: number, block: number, text: string];
/** A record of a CSV: its number, and its cells with text, each with its column from 1. */
export type CsvRecord = { n: number; cells: Array<[column: number, text: string]> };
export type CsvTable = { names: string[] | null; header: number | null; plain: boolean; records: CsvRecord[] };
export type OfficeFailureCode = "encrypted" | "malformed_document" | "resource_limit"
  | "timeout" | "memory_limit" | "converter_crashed" | "converter_output_invalid" | "aborted";
export type OfficeOutcome =
  | { ok: true; format: "docx" | "pptx"; model: unknown | null; labels: Label[]; facts: OfficeFacts }
  | { ok: true; format: "csv"; table: CsvTable; facts: OfficeFacts }
  | { ok: false; code: OfficeFailureCode; limit?: string; measured?: number };

/**
 * Reads one office document in a single-use child process. Throws TypeError for data that is not a Uint8Array, options
 * that are not an object or a signal that is not an AbortSignal, and RangeError for a format without a reader or a limit
 * outside its range; every other end is a typed outcome.
 * An accepted CSV is `{ ok: true, format: "csv", table, facts }`: the table read from the document and the
 * facts of the reading. A refusal of the document by the child is `{ ok: false, code, limit }`, with
 * `measured` when the child reports one. Any other failure is `{ ok: false, code }`, with `limit: "result"`
 * in the two cases below that this call finds.
 *
 * The result limit. The child keeps its payload within `maxPayload` bytes by its own count and refuses a
 * document that does not fit: a refusal as above, `resource_limit` with the limit `result` and `measured`.
 * This call checks again, and only when the child exited with 0 and left exactly one valid result frame: a
 * payload of more than `maxPayload` bytes in it is `resource_limit` with the limit `result`, without
 * `measured`. A channel file found over the launch's own bound (one frame of the larger of `maxPayload` and
 * 4 096 payload bytes) is not read and is the same outcome, unless the time limit, an abort or the child's
 * own deadline decided first. This call's check changes no other end: with a limit of 1 024 and a valid
 * result frame of 1 025 payload bytes, when the launch itself works and unless the time limit or an abort
 * decided first, a child that exits with 0 gives `resource_limit` with `result`, one that exits with 1
 * `converter_output_invalid`, and one that exits with 84 `timeout`, its channel not looked at.
 *
 * The launch itself. The outcomes above are said of a launch that itself works. A start that failed, and a
 * fault of the launch itself (a read of the channel file that fails among them), give `converter_crashed`
 * whatever the channel holds, or `aborted` when the signal is aborted by then.
 *
 * What the limits do not bound. There is no limit on the size of `data`: the whole document is written to
 * the job folder, then read and decoded whole by the child, so the caller bounds the original before the
 * call. `heapMb` sets the child's JavaScript heap, not its resident memory, and a short cell of the result
 * can keep the child's whole decoded text in memory. `timeoutMs` ends a running child while this process's
 * event loop runs; the child's own deadline cannot interrupt its synchronous parsing (it is looked at again
 * before the result is written), and the synchronous work of this call before the child starts and on its
 * result has no time limit of its own.
 */
export declare function extractOffice(data: Uint8Array, options: OfficeOptions): Promise<OfficeOutcome>;
