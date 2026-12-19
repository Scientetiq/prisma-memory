// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. The types of the package entry "@memory/converter/pdf" (src/pdf/extract.ts), written by hand so
// that a project without JavaScript type checking can import the entry: the source imports a JavaScript module, which such
// a project cannot type.

/** The codes of a failed extraction. */
export type ExtractFailureCode =
  | "aborted"
  | "encrypted"
  | "malformed_pdf"
  | "conversion_failed"
  | "no_pages"
  | "resource_limit"
  | "timeout"
  | "memory_limit"
  | "converter_output_invalid"
  | "converter_crashed";

/** One page of a successful extraction. */
export interface ExtractedPage {
  index: number;
  status: "ok" | "rejected";
  /** The page's text: every text item's `str`, a line feed after an item whose `hasEOL` is true; empty when rejected. */
  text: string;
  /** The error name of a rejected page, else null. */
  error: string | null;
}

export interface ExtractSuccess {
  ok: true;
  pages: ExtractedPage[];
  counts: Record<string, number>;
  marks: { incomplete: boolean; degraded: boolean };
}

export interface ExtractFailure {
  ok: false;
  code: ExtractFailureCode;
}

export type ExtractResult = ExtractSuccess | ExtractFailure;

export interface ExtractOptions {
  /** Time limit of the child: an integer from 1 to 2 147 483 647 milliseconds; 60 000 when omitted. */
  timeoutMs?: number;
  /** Result limit in bytes of the result payload: an integer from 4 096 to 999 999 999 999 999; 32 MiB when omitted. */
  maxPayload?: number;
  /**
   * Cancellation. Aborted before the call: `aborted`, nothing started. Aborted while the child runs: the child is ended
   * and the outcome is `aborted`, unless the time limit had already ended it. The promise resolves only once no child of
   * the call is alive and the removal of its folder has been attempted. An abort after the outcome is decided does not
   * change it.
   */
  signal?: AbortSignal;
}

/** The default result limit, in bytes of the canonical JSON payload of a result frame (32 MiB). */
export declare const DEFAULT_MAX_PAYLOAD: number;
/** The default time limit, in milliseconds. */
export declare const DEFAULT_TIMEOUT_MS: 60000;

/**
 * Extracts the text of one PDF in a single-use child process. Throws TypeError for data that is not a Uint8Array or a
 * signal that is not an AbortSignal, and RangeError for a limit outside its range; every other end is a typed result.
 */
export declare function extract(data: Uint8Array, options?: ExtractOptions): Promise<ExtractResult>;
