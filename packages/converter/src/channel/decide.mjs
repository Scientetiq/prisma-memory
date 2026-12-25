// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. The parent's decision table for a finished single-use child: the outcome from the child's status,
// its signal, its channel and its diagnostics (whether the heap was seen in them as they arrived, and their kept tail).
// What a payload must be is the caller's: the table is given a payload check. Also the search for the two expressions of
// an exhausted heap in diagnostics that arrive in deliveries (heapScanner).
//
// The contract of a payload check, checkPayload(type, payload):
//   - it is synchronous: it is called without `await`, and a promise it returned would be taken as the payload;
//   - it is called for exactly one frame, of the result type or of the failure type, alone in the channel, once the rows of
//     the time limit, status 84, the memory watcher and the processor limit did not apply, whatever the child's end; so its
//     answer can be dropped;
//   - it returns the checked payload. The answer keeps it on three rows only: status 81 (`resource_limit`), SIGABRT with a
//     failure frame (`resource_limit`), status 0 with a result frame (`success`); every other row drops it (status 80, 82,
//     83, any other status or signal, `memory_limit`);
//   - it refuses a payload by throwing ChannelError: any ChannelError, whatever its code, makes the channel count as one
//     that holds no valid frame. Any other error it throws leaves decideRun() as it is (a failure of the launch).

import { ChannelError, EXIT, TYPE, readFrames } from "./frame.mjs";

// The two expressions of an exhausted heap, each without regard to case: the heap, and its failure (either literal). The
// literals are lower case and hold no character that is special in a pattern.
// The rule reads the wording of the diagnostics and is a heuristic. Both expressions count wherever they stand in the
// stream, far apart and in unrelated lines too: a text with a word that contains `heap` (such as `cheap`) and a later,
// unrelated `allocation failed` before an abort is named an exhausted heap (`memory_limit`). An exhaustion whose
// diagnostics lack either expression or hold a line break inside one, or that ends by another signal than SIGABRT, is
// decided by the other rows.
const HEAP_LITERAL = "heap";
const FAILURE_LITERALS = ["out of memory", "allocation failed"];
const HEAP = new RegExp(HEAP_LITERAL, "i");
const HEAP_FAILURE = new RegExp(FAILURE_LITERALS.join("|"), "i");
/** Whether a text holds both expressions, anywhere and in either order. */
const namesExhaustedHeap = (text) => HEAP.test(text) && HEAP_FAILURE.test(text);

// The longest literal of the two expressions, `allocation failed`, has 17 characters. An occurrence that the newest
// delivery completes begins at most 16 characters before it, so the last 16 characters of what was read before are
// carried into each search: an expression split between deliveries, at any position and over any number of them, is found.
const CARRIED = 16;

/**
 * A search for the two expressions of an exhausted heap in diagnostics that arrive in deliveries. push() takes one
 * delivery (a Buffer or Uint8Array) and reads it one character per byte (Latin-1); the text is lowered and searched for the
 * literals as they are, without a regular expression. Lowering Latin-1 text turns A-Z, and no other character, into an
 * ASCII letter, so this finds what a search of the decoded text without regard to case finds. seen() is true once both
 * expressions were found, each anywhere in the stream, however far apart and in whatever lines (the heuristic described
 * above). Between deliveries it keeps one flag for each expression and the last 16 characters read, copied out of the
 * delivery into a string of their own, so that no delivery, its buffer or a text made of it stays referenced; once both
 * expressions were found it keeps no characters and reads nothing more.
 */
export function heapScanner() {
  let carried = "";
  let heap = false;
  let failure = false;
  return {
    push(chunk) {
      if (heap && failure) return;
      const text = carried + Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength).toString("latin1");
      const lowered = text.toLowerCase();
      if (!heap) heap = lowered.includes(HEAP_LITERAL);
      if (!failure) failure = FAILURE_LITERALS.some((literal) => lowered.includes(literal));
      // A slice of the joined text can refer to all of it: the carry is decoded anew from its own bytes.
      carried = heap && failure ? "" : Buffer.from(text.slice(-CARRIED), "latin1").toString("latin1");
    },
    seen() {
      return heap && failure;
    },
  };
}

/**
 * run: { status (number or null), signal (string or null), file (Buffer), stderrTail (string), heapSeen (optional boolean:
 * both expressions of an exhausted heap were seen in the diagnostics as they arrived), timeout, memoryWatcher, cpuLimit,
 * productChild (boolean) }; checkPayload: see above. Returns { outcome, payload? }. The heap counts as exhausted when
 * heapSeen is true or the kept tail holds both expressions; it is looked at only on the row of the abort signal.
 */
export function decideRun(run, checkPayload) {
  if (run.timeout) return { outcome: "timeout" };
  // The child's own deadline: decided before the channel is parsed.
  if (run.status === EXIT.DEADLINE) return { outcome: "timeout" };
  if (run.memoryWatcher) return { outcome: "memory_limit" };
  if (run.cpuLimit) return { outcome: "cpu_limit" };
  const heap = run.heapSeen === true || namesExhaustedHeap(run.stderrTail ?? "");
  const resultType = run.productChild ? TYPE.RESULT : TYPE.LAB_RESULT;
  const failureType = run.productChild ? TYPE.FAILURE : TYPE.LAB_FAILURE;
  let shape = "other", payload;
  if (run.file.length === 0) shape = "empty";
  else {
    try {
      const frames = readFrames(run.file);
      if (frames.length === 1 && frames[0].type === resultType) { payload = checkPayload(resultType, frames[0].payload); shape = "result"; }
      else if (frames.length === 1 && frames[0].type === failureType) { payload = checkPayload(failureType, frames[0].payload); shape = "failure"; }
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
