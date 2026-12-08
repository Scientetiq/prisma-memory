// A bridge request body with a limit: over the limit — 413 before parsing. A declared length over the limit
// (up to 64 MiB) — the body is read to the end without storing and dropped, then 413, the connection lives; declared even more or
// the limit exceeded mid-stream without Content-Length — 413, and the connection is closed. JSON — only valid UTF-8, without repeated
// keys; the check against the contract schema is in validate.ts. The raw body text reaches neither the log nor the refusal.
import type { IncomingMessage } from "node:http";
import { RelayError } from "./errors.ts";
import { findDuplicateKey } from "./validate.ts";

const utf8 = new TextDecoder("utf-8", { fatal: true });

/** The body type from the header without parameters (charset etc.), in lower case. */
export function mediaType(req: Pick<IncomingMessage, "headers">): string {
  return String(req.headers["content-type"] ?? "").split(";")[0]!.trim().toLowerCase();
}

/** A declared extra body up to this many bytes is read to the end and dropped: the client is sure to get the 413 answer. */
const DISCARD_MAX = 64 * 1024 * 1024;

/** Read the body to the end and drop it (without storing), then refuse. */
function discardThen(req: IncomingMessage, err: RelayError): Promise<never> {
  return new Promise((_, reject) => {
    req.on("data", () => undefined);
    req.on("end", () => reject(err));
    req.on("error", () => reject(new RelayError(err.status, err.code, err.message, true)));
    req.resume();
  });
}

/** Read a body no longer than limit bytes. limit = 0 — there must be no body. */
export function readBody(req: IncomingMessage, limit: number): Promise<Buffer> {
  const declared = req.headers["content-length"];
  if (declared !== undefined) {
    const n = Number(declared);
    if (!/^[0-9]{1,15}$/.test(String(declared)) || !Number.isSafeInteger(n)) return Promise.reject(new RelayError(400, "invalid_length", "Content-Length is not a number", true));
    if (n > limit) {
      const err = limit === 0 ? new RelayError(400, "unexpected_body", "this call has no body") : new RelayError(413, "body_too_large", `body over ${limit} bytes`);
      return n <= DISCARD_MAX ? discardThen(req, err) : Promise.reject(new RelayError(err.status, err.code, err.message, true));
    }
  }
  return new Promise<Buffer>((resolve, reject) => {
    const parts: Buffer[] = [];
    let size = 0;
    let done = false;
    const finish = (err: RelayError | null): void => {
      if (done) return;
      done = true;
      if (err) reject(err);
      else resolve(Buffer.concat(parts, size));
    };
    req.on("data", (b: Buffer) => {
      if (done) return;
      size += b.length;
      if (size > limit) {
        finish(limit === 0 ? new RelayError(400, "unexpected_body", "this call has no body", true) : new RelayError(413, "body_too_large", `body over ${limit} bytes`, true));
        req.pause();
        return;
      }
      parts.push(b);
    });
    req.on("end", () => finish(null));
    req.on("error", () => finish(new RelayError(400, "body_aborted", "the body broke off", true)));
    req.on("aborted", () => finish(new RelayError(400, "body_aborted", "the body broke off", true)));
  });
}

/** Parse a JSON body: UTF-8, JSON, without repeated keys. */
export function parseJsonBody(buf: Buffer): unknown {
  let text: string;
  try {
    text = utf8.decode(buf);
  } catch {
    throw new RelayError(400, "invalid_json", "the body is not UTF-8");
  }
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    throw new RelayError(400, "invalid_json", "the body is not JSON");
  }
  if (v !== null && typeof v === "object" && findDuplicateKey(text) !== null) throw new RelayError(400, "duplicate_key", "a repeated key in the body");
  return v;
}
