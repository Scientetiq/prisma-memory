// Bridge refusals (bridge-api.yaml, components.responses.Error): body {code, message?}, code — ^[a-z_]{1,64}$, message —
// without values from the request and without edge-pg error text (it may carry pieces of data). Errors of the edge functions
// are mapped by SQLSTATE: the e01 functions raise their own states for each kind of refusal.
// An edge reply outside the contract — 502 edge_reply_invalid: the reply schema, more rows than asked, a field over the
// limit, the protocol guard (edge-wire.ts) broke the connection. This is a sign of a captured edge: values go neither into the refusal nor into the log.
import pg from "pg";
import { EdgeWireLimit } from "./edge-wire.ts";

export class RelayError extends Error {
  /** close — the body was left unread mid-stream: the connection is closed after the answer */
  constructor(readonly status: number, readonly code: string, message = code, readonly close = false) {
    super(message);
    this.name = "RelayError";
  }
}

/** The edge database reply is outside the contract; keyword — what is violated (schema key, max_rows, field_size, protocol guard). */
export class EdgeReplyInvalid extends RelayError {
  constructor(readonly keyword: string) {
    super(502, "edge_reply_invalid", "edge database reply outside the contract");
    this.name = "EdgeReplyInvalid";
  }
}

/** SQLSTATE of the edge functions → bridge answer. Unknown — 503 edge_error (the internal service retries with the same batch). */
const SQLSTATE: Readonly<Record<string, [number, string, string]>> = {
  "22023": [400, "invalid_value", "the edge refused a value of the batch"],
  "22P02": [400, "invalid_value", "the edge could not parse a value of the batch"],
  "22P05": [400, "invalid_value", "the batch text holds a character the database does not store"],
  "22007": [400, "invalid_value", "the edge could not parse a date of the batch"],
  "22008": [400, "invalid_value", "a date of the batch is out of range"],
  "22003": [400, "invalid_value", "a number of the batch is out of range"],
  "22000": [400, "data_mismatch", "the sum or the count does not match the body"],
  "54000": [413, "original_too_large", "the original exceeds the edge limit (originals_max_mib)"],
  "23505": [409, "batch_reused", "batch_id is already applied by another call"],
  "42883": [409, "schema_mismatch", "the edge database has no function of this version"],
  "57014": [503, "edge_timeout", "the call did not finish within the edge-pg time limit"],
  "40001": [503, "edge_busy", "edge-pg transaction conflict — retry"],
  "40P01": [503, "edge_busy", "deadlock in edge-pg — retry"],
  "53300": [503, "edge_busy", "edge-pg has run out of connections"],
  "57P01": [503, "edge_unavailable", "edge-pg is restarting"],
};

const SQLSTATE_RE = /^[0-9A-Z]{5}$/;
const NET_CODE = /^E[A-Z0-9_]{2,40}$/;

/** edge-pg error code for the log: SQLSTATE or a network code (no text). */
export function pgErrorCode(e: unknown): string {
  const code = e && typeof e === "object" ? (e as { code?: unknown }).code : undefined;
  if (typeof code !== "string") return "unknown";
  // an error code from the server (DatabaseError) is written by the edge server: the log gets only the five SQLSTATE characters, not a «network code» of any length
  if (e instanceof pg.DatabaseError) return SQLSTATE_RE.test(code) ? code : "unknown";
  if (SQLSTATE_RE.test(code) || NET_CODE.test(code)) return code;
  return "unknown";
}

/** edge-pg call error → bridge refusal. internal = true — unexpected: alarm relay_edge_pg_error. */
export function fromPg(e: unknown): { err: RelayError; internal: boolean } {
  if (e instanceof RelayError) return { err: e, internal: false };
  if (e instanceof EdgeWireLimit) return { err: new EdgeReplyInvalid(e.keyword), internal: false };
  const code = pgErrorCode(e);
  const known = SQLSTATE[code];
  if (known) return { err: new RelayError(known[0], known[1], known[2]), internal: known[0] >= 500 };
  if (NET_CODE.test(code) || code === "unknown") return { err: new RelayError(503, "edge_unavailable", "edge-pg unavailable"), internal: true };
  return { err: new RelayError(503, "edge_error", "edge-pg refused"), internal: true };
}
