// Limits on data from the edge at the Postgres protocol level: a captured edge owns edge-pg and its TLS
// key, so everything that reaches the bridge over the connection is foreign data. node-postgres collects a whole message in a Buffer (this is
// external memory, --max-old-space-size does not bound it) and all rows of a reply in an array, without a limit. The guard sits BETWEEN
// the connection stream (after TLS — decrypted) and the pg-protocol parser: the parser listens not to the stream but to the guard's output and
// gets only whole messages the guard has checked. The guard breaks the connection, and neither this message nor anything after it
// reaches the parser, as soon as:
//   - the declared length of one message is over EDGE_MSG_MAX_BYTES (a declared 1 GiB message, a 100 MiB row);
//   - rows in one reply are over EDGE_ROWS_MAX (10^6 rows) or reply bytes are over EDGE_REPLY_MAX_BYTES;
//   - server notifications and notices are over EDGE_ASYNC_PER_SEC per second (a NOTIFY flood on a LISTEN connection);
//   - columns in a row description (RowDescription) or in a row (DataRow) are over EDGE_COLUMNS_MAX: the bridge's queries have
//     at most seven, and tens of thousands of declared columns would grow on the heap to many times the bytes on the wire;
//   - a message is not by the protocol (malformed): the pg parser reads the body without checking the message length,
//     so a RowDescription or DataRow of length 4, a row whose value is declared longer than the message, or a NOTIFY
//     shorter than Int32 raised a RangeError right in its data listener, an unknown sign-in kind an exception in the same place (no
//     query handler catches them: the whole memory-relay with all its lanes went down), and an ErrorResponse or NoticeResponse without
//     the terminating zero an endless loop. The guard walks the body of each message with the same reads as the parser (checkMessage),
//     and each must fit in the body; message kinds never sent to the bridge (COPY, replication,
//     NegotiateProtocolVersion, unknown ones) are malformed too;
//   - the pg parser or a pg handler (including the bridge's notification and notice listeners) still threw synchronously
//     on a message that passed the check (handler): the guard catches it and breaks only this connection —
//     the call gets the same 502, the process lives, and the log shows that the message was by the protocol, so it is more likely a bug
//     in the bridge code than a captured edge.
// A break (by the guard, RST, FIN), an ErrorResponse with no query between queries and any connection error after sign-in pg.Client
// emits as an error event on the client (_handleErrorEvent) — always, even when the queries are already rejected. On a connection taken
// from a pool (pool.connect: claiming requests in a transaction), pg-pool removes its own error listener while the client is handed out, and an event without
// a listener is an unhandled exception — the whole memory-relay went down. So EdgePgClient has its own
// permanent listener: queries on such a connection are rejected (_errorAllQueries, then «not queryable»), the pool
// removes it by its own listener or on release, the LISTEN connection by its own.
// Bytes on the wire are not memory yet: pg parses each row value by the type OID the server declared, right when
// the row arrives, before any handler check. A captured edge will declare any column jsonb, and 1 MiB of «[{},{},…]»
// becomes tens of MiB of objects. So edge connections parse by their own type table EDGE_TYPES: by OID only
// simple values (bool, integers, bytea, time); everything else, including json, jsonb and arrays, stays a string as is.
// The handler parses JSON itself, only the expected columns and only after checking their length (jsonColumn in routes/types.ts).
// A break is an EdgeWireLimit error (code EEDGE_REPLY_LIMIT, keyword — what is violated): the call gets 502 edge_reply_invalid,
// the log gets a relay_edge_reply_invalid line {call, reason: keyword}, without values. pg itself rejects too many SCRAM
// iterations (scramMaxIterations, default 100 000; set explicitly in pg.ts). pg does give a password on a cleartext
// password request (checked by hostile-edge-pg.test.ts): it is the password of a role of that same edge database the attacker already owns,
// so no refusal is needed.
import { EventEmitter } from "node:events";
import type { Duplex } from "node:stream";
import pg from "pg";

/** One server message — no more: an edge log line (detail up to 8 KiB) and a back channel event are much smaller. */
export const EDGE_MSG_MAX_BYTES = 1024 * 1024;
/** Rows in one reply — no more: the longest page of the contract is the inventory, 5000 rows; one over it so that
 *  the handler sees «more than asked» and answers 502 itself. */
export const EDGE_ROWS_MAX = 5001;
/** Bytes in one reply (from the query to ReadyForQuery) — no more: 1000 log rows of 8 KiB — about 8.5 MiB. */
export const EDGE_REPLY_MAX_BYTES = 16 * 1024 * 1024;
/** Server notifications (NOTIFY) and notices (NOTICE) per second — no more; sign-in requests come a few per second. */
export const EDGE_ASYNC_PER_SEC = 200;
/** Columns in a row description and in a row — no more: the bridge's widest query (edge logs) has seven. */
export const EDGE_COLUMNS_MAX = 32;

export type WireKeyword = "message_size" | "rows" | "reply_size" | "async_flood" | "columns" | "malformed" | "handler";

/** The connection to the edge was broken by the guard: the edge reply is out of limits. */
export class EdgeWireLimit extends Error {
  readonly code = "EEDGE_REPLY_LIMIT";
  constructor(readonly keyword: WireKeyword) {
    super(`edge database reply out of limits (${keyword})`);
    this.name = "EdgeWireLimit";
  }
}

export interface WireLimits { msgMax: number; rowsMax: number; replyMax: number; asyncPerSec: number; columnsMax: number }
export const EDGE_WIRE_LIMITS: Readonly<WireLimits> = {
  msgMax: EDGE_MSG_MAX_BYTES, rowsMax: EDGE_ROWS_MAX, replyMax: EDGE_REPLY_MAX_BYTES, asyncPerSec: EDGE_ASYNC_PER_SEC,
  columnsMax: EDGE_COLUMNS_MAX,
};

/**
 * OIDs parsed by type: bool, int8 (as a string, as pg does by default), int2, int4, bytea (from hex — smaller than
 * the source), timestamp, timestamptz. None grows on the heap beyond its length on the wire.
 */
const PARSED_OIDS: ReadonlySet<number> = new Set([16, 17, 20, 21, 23, 1114, 1184]);
const asIs = (v: string): string => v;
/** Type table of edge connections (the pg types parameter): everything else is a string as is, the handler parses JSON. */
export const EDGE_TYPES = {
  getTypeParser: (oid: number, format?: string) =>
    PARSED_OIDS.has(oid) && (format === undefined || format === "text") ? pg.types.getTypeParser(oid, "text") : asIs,
} as unknown as NonNullable<pg.ClientConfig["types"]>;

const T_DATA_ROW = 0x44; // 'D'
const T_ROW_DESC = 0x54; // 'T'
const T_READY = 0x5a; // 'Z'
const T_NOTIFY = 0x41; // 'A'
const T_NOTICE = 0x4e; // 'N'
const T_ERROR = 0x45; // 'E'
const T_AUTH = 0x52; // 'R'
const T_PARAM_STATUS = 0x53; // 'S'
const T_KEY_DATA = 0x4b; // 'K'
const T_COMMAND = 0x43; // 'C'
const T_PARAM_DESC = 0x74; // 't'
/** No body for the parser: ParseComplete, BindComplete, CloseComplete, NoData, PortalSuspended, EmptyQueryResponse. */
const NO_BODY: ReadonlySet<number> = new Set([0x31, 0x32, 0x33, 0x6e, 0x73, 0x49]);
/** Sign-in kinds the pg parser knows (it throws on others): Ok, cleartext password, MD5, SASL, SASL continue and final. */
const AUTH_CODES: ReadonlySet<number> = new Set([0, 3, 5, 10, 11, 12]);

/**
 * The layout of one whole server message (m — type, length and body): the same reads the pg-protocol parser does
 * (parser.ts), each inside the body; extra bytes at the end of the body the parser skips, they do no harm. null — the message
 * may go to the parser; columns — more columns than columnsMax; malformed — the parser would read past the end of the message
 * (or past the end of the buffer — RangeError), would throw, would loop forever, or the bridge is never sent this kind.
 */
export function checkMessage(m: Buffer, columnsMax: number): WireKeyword | null {
  let o = 5;
  const has = (n: number): boolean => {
    if (!(n >= 0) || o + n > m.length) return false;
    o += n;
    return true;
  };
  const cstr = (): boolean => {
    const z = m.indexOf(0, o);
    if (z < 0) return false;
    o = z + 1;
    return true;
  };
  // signed Int16 and Int32, as in the parser; no bytes — NaN (passes none of the checks below)
  const int16 = (): number => (has(2) ? m.readInt16BE(o - 2) : Number.NaN);
  const int32 = (): number => (has(4) ? m.readInt32BE(o - 4) : Number.NaN);
  const ok = (b: boolean): WireKeyword | null => (b ? null : "malformed");
  const columns = (n: number, each: () => boolean): WireKeyword | null => {
    if (!(n >= 0)) return "malformed"; // a negative number — new Array(n) in the parser throws RangeError
    if (n > columnsMax) return "columns";
    for (let k = 0; k < n; k++) if (!each()) return "malformed";
    return null;
  };
  const type = m[0]!;
  if (NO_BODY.has(type)) return null;
  switch (type) {
    case T_ROW_DESC: // Int16 fields; each has a name (a zero-terminated string) and 18 bytes: table, column, type, size, modifier, format
      return columns(int16(), () => cstr() && has(18));
    case T_DATA_ROW: // Int16 values; each has an Int32 length (−1 — NULL) and that many bytes
      return columns(int16(), () => {
        const len = int32();
        return len === -1 || has(len);
      });
    case T_PARAM_DESC: {
      const n = int16();
      return ok(n >= 0 && has(4 * n));
    }
    case T_COMMAND:
      return ok(cstr());
    case T_READY:
      return ok(has(1));
    case T_NOTIFY: // Int32 process, channel and payload — zero-terminated strings
      return ok(has(4) && cstr() && cstr());
    case T_PARAM_STATUS:
      return ok(cstr() && cstr());
    case T_KEY_DATA:
      return ok(has(8));
    case T_ERROR:
    case T_NOTICE: // fields «a kind byte, a zero-terminated string», the end is a zero byte; without it the parser would spin forever
      for (;;) {
        if (!has(1)) return "malformed";
        if (m[o - 1] === 0) return null;
        if (!cstr()) return "malformed";
      }
    case T_AUTH: {
      const code = int32();
      if (!AUTH_CODES.has(code)) return "malformed";
      if (code !== 10) return null; // MD5 and SASL continue read no more than the rest of the body (by the declared length)
      for (;;) { // SASL: mechanism names as zero-terminated strings, the end is an empty string
        const at = o;
        if (!cstr()) return "malformed";
        if (o === at + 1) return null;
      }
    }
    default:
      return "malformed";
  }
}

/**
 * A guard on the server message stream. Returns the output for the pg parser: its data events carry only whole messages
 * that passed the check, one at a time. Limits visible from the header (type and length) are checked at once on the header, before the body;
 * the message body (no more than limits.msgMax) the guard collects itself and checks its layout (checkMessage) — the parser
 * only has to parse a finished message, it never holds a half-collected one. A refusal is stream.destroy(EdgeWireLimit):
 * the rejected message and everything after it are not passed to the parser. An exception thrown synchronously while
 * passing a checked message (the parser, pg and bridge handlers) is also a refusal of this connection, with keyword handler
 * (not malformed: the message was by the protocol), not an unhandled exception in a data listener that would end the process.
 */
export function guardWire(stream: Duplex, limits: WireLimits = EDGE_WIRE_LIMITS, now: () => number = Date.now): EventEmitter {
  const out = new EventEmitter();
  const head = Buffer.alloc(5);
  let headLen = 0;
  // a message collected from several chunks: header and the whole body (no more than 5 + limits.msgMax bytes), and how much has arrived
  let part: Buffer | null = null;
  let got = 0;
  let rows = 0;
  let reply = 0;
  let asyncStart = 0;
  let asyncN = 0;
  let dead = false;
  const kill = (k: WireKeyword): void => {
    dead = true;
    part = null;
    stream.destroy(new EdgeWireLimit(k));
  };
  /** Limits from the message header. */
  const checkHead = (type: number, len: number): WireKeyword | null => {
    if (len < 4 || len - 4 > limits.msgMax) return "message_size";
    if (type === T_NOTIFY || type === T_NOTICE) {
      const t = now();
      if (t - asyncStart >= 1000) { asyncStart = t; asyncN = 0; }
      return ++asyncN > limits.asyncPerSec ? "async_flood" : null;
    }
    reply += 1 + len;
    if (type === T_DATA_ROW && ++rows > limits.rowsMax) return "rows";
    if (reply > limits.replyMax) return "reply_size";
    if (type === T_READY) { rows = 0; reply = 0; }
    return null;
  };
  /** A whole message: layout check, then the parser; a synchronous exception breaks this connection (handler). */
  const pass = (m: Buffer): void => {
    const k = checkMessage(m, limits.columnsMax);
    if (k) return kill(k);
    try {
      out.emit("data", m);
    } catch {
      kill("handler");
    }
  };
  stream.on("data", (chunk: Buffer) => {
    let i = 0;
    while (!dead && i < chunk.length) {
      if (part) {
        const n = Math.min(part.length - got, chunk.length - i);
        chunk.copy(part, got, i, i + n);
        got += n;
        i += n;
        if (got < part.length) return;
        const m = part;
        part = null;
        pass(m);
        continue;
      }
      const n = Math.min(5 - headLen, chunk.length - i);
      chunk.copy(head, headLen, i, i + n);
      headLen += n;
      i += n;
      if (headLen < 5) return;
      headLen = 0;
      const len = head.readUInt32BE(1);
      const k = checkHead(head[0]!, len);
      if (k) return kill(k);
      const total = 1 + len;
      if (n === 5 && i - 5 + total <= chunk.length) {
        // header and body are in this chunk: no copy
        const at = i - 5;
        i = at + total;
        pass(chunk.subarray(at, i));
        continue;
      }
      part = Buffer.allocUnsafe(total);
      head.copy(part, 0, 0, 5);
      got = 5;
      if (got === total) {
        const m = part;
        part = null;
        pass(m);
      }
    }
  });
  stream.on("end", () => out.emit("end"));
  return out;
}

type ConnectionLike = { attachListeners(stream: Duplex): void };

/**
 * A pg client with the guard: the same pg.Client, but the message parser (attachListeners — both without TLS and after TLS
 * negotiation) listens not to the connection stream but to the output of guardWire, and types are parsed only by EDGE_TYPES — whatever is passed in
 * the settings. attachListeners in pg 8 only hangs the parser (parse) on the data and end events of the given stream; writing,
 * closing and errors pg still handles on the connection stream itself. The bridge pools create connections with this class
 * (pg.Pool, parameter Client). The client's error event always has a receiver (its own empty listener, see the top of the file):
 * a connection error rejects its queries but does not end the process, wherever the connection is — in the pool, handed out by
 * pool.connect or with the LISTEN lane.
 */
export class EdgePgClient extends pg.Client {
  /** The guard limits of this client class: a lane with larger rows (the calls lane) sets its own in a subclass. */
  static wireLimits: Readonly<WireLimits> = EDGE_WIRE_LIMITS;
  constructor(config?: string | pg.ClientConfig) {
    // a copy with all properties: the pg pool keeps the password non-enumerable (so it does not reach a log) — a «...» spread would lose it
    const own: pg.ClientConfig = typeof config === "string" ? { connectionString: config }
      : Object.defineProperties({}, Object.getOwnPropertyDescriptors(config ?? {})) as pg.ClientConfig;
    own.types = EDGE_TYPES;
    super(own);
    // the queries of this connection pg has already rejected (_errorAllQueries) or will reject («not queryable»); the pool and the LISTEN lane
    // set their own listeners next to it — this one only keeps an event without a listener from ending the process
    this.on("error", () => undefined);
    const conn = (this as unknown as { connection: ConnectionLike }).connection;
    const attach = conn.attachListeners.bind(conn);
    const limits = (new.target as typeof EdgePgClient).wireLimits;
    conn.attachListeners = (stream: Duplex) => attach(guardWire(stream, limits) as unknown as Duplex);
  }
}
