// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. Office extraction: the public interface of the parent side. Each call starts at most one
// single-use child process (child.mjs) under the Node.js permission model, through the neutral launch of
// ../channel/launch.ts, and returns its typed outcome. In this release only CSV has a reader: docx and pptx are refused
// before any child starts. The job folders are named `pm-office-*`, the document file `document.<format>`.
// The result limit is checked again on the result the child sends, and only when the launch is decided
// `success` (the child exited with 0 and its channel holds exactly one result frame that passed the payload
// check): a payload of more than maxPayload bytes is then refused as resource_limit with the limit result,
// also when it fits the channel's own bound of at least 4 096 bytes. Every other decided name keeps its
// outcome. With a valid result frame of 1 025 payload bytes under a limit of 1 024, when the launch itself
// works and unless the time limit or an abort decided first, the outcome is resource_limit from a child that
// exits with 0, converter_output_invalid from one that exits with 1, and timeout from one that exits with
// 84, whose channel is not looked at. A fault of the launch itself, a read of the channel file that fails
// among them, is converter_crashed whatever the channel holds, or aborted when the signal is aborted by then;
// a file found over the channel's bound is not read.
// What the limits do not bound (the size of the data, the child's resident memory, synchronous work on
// either side) is stated with extractOffice in types/office.d.ts.

import * as path from "node:path";
import { HASH_LENGTH, HEADER_LENGTH } from "../channel/frame.mjs";
import { launch, type LaunchRun } from "../channel/launch.ts";
import { childDeadline, workspaceRootOf } from "../pdf/launch.ts";
import { OFFICE_LIMITS } from "./limits.mjs";
import { officePayloadCheck } from "./payload.mjs";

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

const DEFAULT_TIMEOUT_MS = 120_000;
const MAX_TIMEOUT_MS = 2_147_483_647;
const DEFAULT_MAX_PAYLOAD = 8_388_608;
const MAX_MAX_PAYLOAD = 999_999_999_999_999;
const DEFAULT_HEAP_MB = 192;
const ENTRY = "packages/converter/src/office/child.mjs";

/**
 * One limit option: an omitted value (undefined, or the property absent) selects the default; an integer in [min, max] is
 * taken; everything else, null included, is the caller's error.
 */
function limitOption(value: unknown, name: string, fallback: number, min: number, max: number): number {
  if (value === undefined) return fallback;
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
    throw new RangeError(`extractOffice: ${name} must be an integer from ${min} to ${max}`);
  }
  return value;
}

/**
 * The child's exact argument list: the Node flags (the heap in MiB), the entry relative to the workspace root, the
 * document, the format, the result limit and the child's deadline in milliseconds.
 */
export function officeArgs(workspaceRoot: string, jobDir: string, docPath: string, format: string, maxPayload: number, deadlineMs: number,
  heapMb: number): string[] {
  return [
    "--permission",
    `--allow-fs-read=${path.join(workspaceRoot, "packages", "converter")}${path.sep}`,
    `--allow-fs-read=${path.join(workspaceRoot, "node_modules", "fflate")}${path.sep}`,
    `--allow-fs-read=${jobDir}${path.sep}`,
    "--disallow-code-generation-from-strings",
    `--max-old-space-size=${heapMb}`,
    "--max-semi-space-size=16",
    "--unhandled-rejections=strict",
    ENTRY,
    docPath,
    format,
    String(maxPayload),
    String(deadlineMs),
  ];
}

/**
 * The failure code of each decided name this table holds, looked up among its own names only: any other
 * name, one that every object inherits included, is `converter_crashed`.
 */
const DECIDED: ReadonlyMap<string, OfficeFailureCode> = new Map<string, OfficeFailureCode>([
  ["timeout", "timeout"],
  ["cpu_limit", "timeout"],
  ["memory_limit", "memory_limit"],
  ["protocol_error", "converter_output_invalid"],
]);

/** The members of a checked payload that the outcome is made of. */
interface PayloadLike {
  format: string;
  status: string;
  code: OfficeFailureCode;
  limit: string;
  measured: number | null;
  table: CsvTable;
  facts: OfficeFacts;
}

function shape(decided: LaunchRun["decided"]): OfficeOutcome {
  switch (decided.outcome) {
    case "aborted": return { ok: false, code: "aborted" };
    case "resource_limit": return { ok: false, code: "resource_limit" };
    case "channel_over_bound": return { ok: false, code: "resource_limit", limit: "result" };
    case "success": break;
    default: return { ok: false, code: DECIDED.get(decided.outcome) ?? "converter_crashed" };
  }
  const payload = decided.payload as PayloadLike;
  if (payload.status === "rejected") {
    const outcome: { ok: false; code: OfficeFailureCode; limit?: string; measured?: number } = { ok: false, code: payload.code, limit: payload.limit };
    if (payload.measured !== null) outcome.measured = payload.measured;
    return outcome;
  }
  if (payload.status === "ok" && payload.format === "csv") return { ok: true, format: "csv", table: payload.table, facts: payload.facts };
  throw new Error("an accepted payload of another format");
}

/**
 * The office outcome of a launch (the table of the entry). Every decided name but `success` gives its row,
 * whatever the channel holds and whatever its size. For `success` the channel holds one result frame, whose
 * payload may have at most `maxPayload` bytes: a longer one is `resource_limit` with the limit `result`,
 * whatever it holds. Else the checked payload is shaped. An accepted CSV gives `ok: true`, `format` and the
 * payload's `table` and `facts` as they are; a refusal gives `ok: false` with its `code` and `limit`, and
 * with `measured` when that is not null. Nothing else of the payload goes outward. A failure of the
 * shaping, or for `success` a channel size that is not a whole number, is `aborted` when the signal is
 * aborted, else `converter_crashed`.
 */
export function officeOutcome(
  run: Pick<LaunchRun, "decided" | "channelSize">, maxPayload: number, signal?: AbortSignal,
): OfficeOutcome {
  try {
    if (run.decided.outcome === "success") {
      const size = run.channelSize;
      if (typeof size !== "number" || !Number.isInteger(size)) throw new Error("the size of the channel is not known");
      const payloadBytes = size - HEADER_LENGTH - HASH_LENGTH;
      if (payloadBytes > maxPayload) return { ok: false, code: "resource_limit", limit: "result" };
    }
    return shape(run.decided);
  } catch {
    if (signal?.aborted === true) return { ok: false, code: "aborted" };
    return { ok: false, code: "converter_crashed" };
  }
}

export async function extractOffice(data: Uint8Array, options: OfficeOptions): Promise<OfficeOutcome> {
  if (!(data instanceof Uint8Array)) throw new TypeError("extractOffice: data must be a Uint8Array");
  if (options === null || typeof options !== "object") throw new TypeError("extractOffice: options must be an object");
  const format = options.format;
  if (format !== "csv") {
    if (format === "docx" || format === "pptx") throw new RangeError(`extractOffice: ${format} has no reader yet`);
    throw new RangeError("extractOffice: format must be docx, pptx or csv");
  }
  const timeoutMs = limitOption(options.timeoutMs, "timeoutMs", DEFAULT_TIMEOUT_MS, 1, MAX_TIMEOUT_MS);
  const maxPayload = limitOption(options.maxPayload, "maxPayload", DEFAULT_MAX_PAYLOAD, OFFICE_LIMITS.minResult, MAX_MAX_PAYLOAD);
  const heapMb = limitOption(options.heapMb, "heapMb", DEFAULT_HEAP_MB, 1, DEFAULT_HEAP_MB);
  const signal = options.signal;
  if (signal !== undefined && !(signal instanceof AbortSignal)) throw new TypeError("extractOffice: signal must be an AbortSignal");
  const deadlineMs = childDeadline(timeoutMs);
  const run = await launch({
    data,
    cwd: () => workspaceRootOf(import.meta.url),
    timeoutMs,
    maxPayload,
    signal,
    checkPayload: officePayloadCheck(format, OFFICE_LIMITS),
    folderPrefix: "pm-office-",
    documentName: `document.${format}`,
    makeArgs: (jobDir, docPath, cwd) => officeArgs(cwd, jobDir, docPath, format, maxPayload, deadlineMs, heapMb),
  });
  return officeOutcome(run, maxPayload, signal);
}
