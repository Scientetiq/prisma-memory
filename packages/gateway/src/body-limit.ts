import type { Context, MiddlewareHandler } from "hono";
import { tr } from "@memory/i18n/context";
import { WORKPLACE_REQUEST } from "./messages/workplace-requests.ts";
import { REQUEST_ANSWER } from "./messages/request-answers.ts";
import { invalid, tooLarge } from "@memory/shared";

/**
 * Read the whole body first, at most maxSize bytes, before the route is entered: a body over the limit — declared, or
 * found while reading (the read stops at the first piece past the limit) — gets onError and the route never runs. For
 * small bodies whose routes may act before they read them (sign-in, sign-out). A body that breaks off before its end is
 * an invalid argument (400), and the route does not run either: a read that fails, a byte count other than the declared
 * Content-Length, a client that went away, or a message the server itself did not receive whole — an incomplete body
 * is never passed on as a whole one. A GET or HEAD request without a body passes as is. For every other method a
 * missing body is a body of zero bytes and meets the same checks: a declared length over the limit gets onError, a
 * declared length other than 0 or a transport that ended early is the same 400. A Content-Length that is not a plain
 * run of digits is the same 400 as well, with or without a body. The reader is released on every path.
 */
export function bodyReadFirst(maxSize: number, onError: (c: Context) => Response): MiddlewareHandler {
  return async (c, next) => {
    const req = c.req.raw;
    // no handler can read a body of GET or HEAD
    if (!req.body && (req.method === "GET" || req.method === "HEAD")) return next();
    const declared = req.headers.get("content-length");
    // a declared length is a plain run of digits; anything else (malformed, or two values joined by a comma) is not
    // "no length" but a broken declaration
    const malformed = declared !== null && !/^\d+$/.test(declared);
    const expected = declared !== null && !malformed ? Number(declared) : null;
    if (expected !== null && expected > maxSize) {
      void req.body?.cancel().catch(() => undefined);
      return onError(c);
    }
    if (malformed) {
      void req.body?.cancel().catch(() => undefined);
      throw invalid(tr(REQUEST_ANSWER.the_request_body_did_not));
    }
    // A method that can carry a body, with no body stream: zero bytes. (The node adapter also gives TRACE a null body;
    // no sign-in route accepts TRACE.)
    if (!req.body) {
      if ((expected !== null && expected !== 0) || cutShort(c, req)) throw invalid(tr(REQUEST_ANSWER.the_request_body_did_not));
      return next();
    }
    const reader = req.body.getReader();
    const pieces: Uint8Array[] = [];
    let bytes = 0;
    try {
      for (;;) {
        let chunk: ReadableStreamReadResult<Uint8Array>;
        try { chunk = await reader.read(); } catch {
          void reader.cancel().catch(() => undefined);
          throw invalid(tr(REQUEST_ANSWER.the_request_body_did_not));
        }
        if (chunk.done) break;
        bytes += chunk.value.byteLength;
        if (bytes > maxSize) {
          void reader.cancel().catch(() => undefined);
          return onError(c);
        }
        pieces.push(chunk.value);
      }
    } finally { reader.releaseLock(); }
    if ((expected !== null && bytes !== expected) || cutShort(c, req)) throw invalid(tr(REQUEST_ANSWER.the_request_body_did_not));
    c.req.raw = new Request(req, { body: Buffer.concat(pieces), duplex: "half" } as RequestInit);
    return next();
  };
}

/**
 * The transport ended before the message did: the request's signal is aborted (the client went away), or the server's
 * own message (Node's IncomingMessage under the node adapter) was not received whole — a stream destroyed before its
 * end can read as an empty, finished body. Outside the node adapter there is no such message and only the signal counts.
 */
function cutShort(c: Context, req: Request): boolean {
  if (req.signal?.aborted) return true;
  const incoming = (c.env as { incoming?: { complete?: unknown } } | undefined)?.incoming;
  return typeof incoming?.complete === "boolean" && !incoming.complete;
}

/** Count bytes on demand, without buffering or pulling a body before authentication. */
export function streamingBodyLimit(maxSize: number, onError: (c: Context) => Response): MiddlewareHandler {
  return async (c, next) => {
    const req = c.req.raw;
    if (!req.body) return next();
    const declared = req.headers.get("content-length");
    if (declared !== null && /^\d+$/.test(declared) && Number(declared) > maxSize) {
      void req.body.cancel().catch(() => undefined);
      return onError(c);
    }
    const reader = req.body.getReader();
    let bytes = 0, exceeded = false, finished = false, wrapperCancelled = false;
    // One clean-up, run at most once wherever the use of the reader ends (at the end of the body, past the limit, on a
    // failed read, on cancel): the source is cancelled where asked, and the reader is released.
    const finish = (cancel: boolean, reason?: unknown): Promise<void> => {
      if (finished) return Promise.resolve();
      finished = true;
      const cancelled = cancel ? reader.cancel(reason) : Promise.resolve();
      reader.releaseLock();
      return cancelled;
    };
    const body = new ReadableStream<Uint8Array>({
      async pull(controller) {
        try {
          const chunk = await reader.read();
          if (finished) return;                                // cancelled while the read was pending
          if (chunk.done) { void finish(false); controller.close(); return; }
          bytes += chunk.value.byteLength;
          if (bytes > maxSize) {
            exceeded = true;
            void finish(true).catch(() => undefined);
            // the source's cancel may cancel this stream synchronously; a cancelled stream is not touched again
            if (!wrapperCancelled) controller.error(tooLarge(tr(WORKPLACE_REQUEST.body_too_large_stream)));
            return;
          }
          controller.enqueue(chunk.value);
        } catch (e) {
          if (finished) return;
          void finish(false);
          controller.error(e);
        }
      },
      cancel(reason) { wrapperCancelled = true; return finish(true, reason); },
    }, { highWaterMark: 0 });
    try { c.req.raw = new Request(req, { body, duplex: "half" } as RequestInit); } catch (e) {
      void finish(true).catch(() => undefined);              // no replacement request: nothing stays locked
      throw e;
    }
    try {
      await next();
      // A body parser may catch the stream error and turn it into a validation error.
      if (exceeded) c.res = onError(c);
    } finally {
      // Authentication/Origin refusals leave the stream untouched; release the sender.
      if (!body.locked) void body.cancel().catch(() => undefined);
    }
  };
}
