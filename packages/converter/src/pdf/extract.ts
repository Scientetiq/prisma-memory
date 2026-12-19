// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. PDF text extraction: the public interface of the parent side. Each call starts at most one
// single-use child process (child.mjs) under the Node.js permission model and returns its typed outcome.
//
// There is no memory watcher and no processor limit here: what limits a run is the child's heap flags, the child's own
// deadline and the parent's time limit, and the two deadlines are timer targets, not exact moments (README).

import {
  DEFAULT_MAX_PAYLOAD, DEFAULT_TIMEOUT_MS, MAX_MAX_PAYLOAD, MAX_TIMEOUT_MS, MIN_MAX_PAYLOAD, childArgs, childDeadline, launch,
  workspaceRootOf, type Failure, type FailureCode, type Outcome, type PageText, type Success,
} from "./launch.ts";

export type ExtractFailureCode = FailureCode;
export type ExtractedPage = PageText;
export type ExtractSuccess = Success;
export type ExtractFailure = Failure;
export type ExtractResult = Outcome;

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

export { DEFAULT_MAX_PAYLOAD, DEFAULT_TIMEOUT_MS };

/**
 * One limit option: an omitted value (undefined, or the property absent) selects the default; an integer in [min, max] is
 * taken; everything else, null included, is the caller's error.
 */
function limitOption(value: unknown, name: string, fallback: number, min: number, max: number): number {
  if (value === undefined) return fallback;
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
    throw new RangeError(`extract: ${name} must be an integer from ${min} to ${max}`);
  }
  return value;
}

export async function extract(data: Uint8Array, options?: ExtractOptions): Promise<ExtractResult> {
  if (!(data instanceof Uint8Array)) throw new TypeError("extract: data must be a Uint8Array");
  const timeoutMs = limitOption(options?.timeoutMs, "timeoutMs", DEFAULT_TIMEOUT_MS, 1, MAX_TIMEOUT_MS);
  const maxPayload = limitOption(options?.maxPayload, "maxPayload", DEFAULT_MAX_PAYLOAD, MIN_MAX_PAYLOAD, MAX_MAX_PAYLOAD);
  const signal = options?.signal;
  if (signal !== undefined && !(signal instanceof AbortSignal)) throw new TypeError("extract: signal must be an AbortSignal");
  const deadlineMs = childDeadline(timeoutMs);
  const run = await launch({
    data,
    cwd: () => workspaceRootOf(import.meta.url),
    timeoutMs,
    maxPayload,
    signal,
    makeArgs: (jobDir, docPath, cwd) => childArgs(cwd, jobDir, docPath, maxPayload, deadlineMs),
  });
  return run.outcome;
}
