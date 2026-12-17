// Handling of a bridge call (bridge-api.yaml) — in order, the first refusal answers:
//   1. the contract route (no path — 404, no method — 405);
//   2. who calls: the client certificate fingerprint from the anchors with the same CN (otherwise 403 relay_cn_denied);
//   3. header Memory-Bridge-Api: 1 (otherwise 400 api_version);
//   4. the call is allowed for the CN (bridge.client_certs[].calls; otherwise 403 relay_cn_denied); inbox only for the CN
//      memory-callexec, whatever the anchors list for another CN (anchors issued before the executor existed gave inbox to
//      memory-intake);
//   5. a call whose body is not implemented in this build — 404 not_implemented;
//   6. a foreign edge schema version — 409 schema_mismatch for publication calls (unknown — 503 edge_unavailable);
//   7. path and query parameters and headers by the contract; the body — limit (413), JSON without duplicates, schema (400);
//   8. one edge_* function in its own lane; the answer is the function's result;
//   9. the answer follows the contract's 200 reply schema (the same check as for requests): not by the schema, more rows than
//      asked, a field over the limit, the protocol guard broke the connection (edge-wire.ts) — the answer does not go out, 502
//      edge_reply_invalid.
// Log — relay_call {call, cn, outcome, ms, items} for each call, without bodies and values; a certificate refusal —
// relay_cn_denied; an unexpected edge-pg error — relay_edge_pg_error; an edge reply outside the contract —
// relay_edge_reply_invalid {call, reason} (a schema key or a limit, without values).
import type { IncomingMessage, ServerResponse } from "node:http";
import { BRIDGE_API_HEADER, BRIDGE_API_VERSION, type BridgeCall } from "@memory/wire/common";
import { mediaType, parseJsonBody, readBody } from "./body.ts";
import type { CanarySource } from "./canary-scan.ts";
import { EdgeReplyInvalid, fromPg, pgErrorCode, RelayError } from "./errors.ts";
import type { SchemaGuard } from "./meta.ts";
import { identify, peerOf, type ClientMap, type PeerCert } from "./mtls.ts";
import { LANES, type BridgeDb } from "./pg.ts";
import { match, PUBLICATION_OPS, type RouteEntry } from "./routes/table.ts";
import type { RelayLog, SelfAnchors } from "./routes/types.ts";
import { BRIDGE_SCHEMAS } from "./schemas.gen.ts";
import { validate, type Schema } from "./validate.ts";

export interface RelayDeps {
  db: BridgeDb;
  clients: ClientMap;
  schema: SchemaGuard;
  canaries: CanarySource;
  log: RelayLog;
  /** anchors accepted by the bridge at start (GET /v1/health returns their serial and trust root) */
  anchors?: SelfAnchors;
  /** the peer certificate; by default the one of the request's TLS socket */
  peer?: (req: IncomingMessage) => PeerCert | null;
  now?: () => number;
  /** at most this many publication calls at once (bodies in memory); over that — 503 relay_busy. Default — MAX_PUBLISH_IN_FLIGHT */
  maxPublishInFlight?: number;
}

/**
 * The limit of concurrent publication calls — one publication pool connection per call (4). Bodies are read and parsed before
 * the pool queue, so the limit bounds the process memory. Sized for mem_limit 1g of the memory-relay container (the same code on
 * a bridge host): the worst call — a 20 MiB original or a 16 MiB tree — holds the raw body, its parse (about three body sizes),
 * the jsonb parameter text and the pg write buffer — about 130 MiB; 4 × 130 ≈ 520 MiB, edge replies under the edge-wire.ts guard —
 * at most 16 MiB per connection (11 connections — up to 180 MiB), the process itself — about 100 MiB: about 800 MiB in total, below
 * 1 GiB. At about 130 MiB of working memory per call, eight simultaneous calls would exceed 1 GiB before other process costs.
 * The exporter publishes one batch at a time; over the limit — 503 relay_busy before the body is read, the client retries. Revocation and the watermark
 * are not counted against the limit.
 */
export const MAX_PUBLISH_IN_FLIGHT = LANES.publish.max;

/** A handler's answer follows the operation's 200 reply schema; a violation — EdgeReplyInvalid with the schema key. */
export function checkReply(op: { reply: string | null }, body: unknown): void {
  if (!op.reply) return;
  const schema = BRIDGE_SCHEMAS[op.reply];
  if (!schema) throw new EdgeReplyInvalid("schema_missing");
  const v = validate(body, schema);
  if (v) throw new EdgeReplyInvalid(v.keyword);
}

const API_HEADER = BRIDGE_API_HEADER.toLowerCase();
/** The one client certificate CN that may make the inbox calls (calls from outside, contracts/edge/calls.md 18). */
export const INBOX_CN = "memory-callexec";

function send(res: ServerResponse, status: number, body: unknown, close = false): void {
  if (res.headersSent) {
    res.destroy();
    return;
  }
  const buf = Buffer.from(JSON.stringify(body), "utf8");
  res.writeHead(status, {
    "content-type": "application/json",
    "content-length": buf.length,
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    ...(close ? { connection: "close" } : {}),
  });
  res.end(buf);
}

/**
 * An integer path or query parameter: digits only, at most 16 characters and exactly representable in JS (≤ 2^53 − 1). Generations
 * are epoch microseconds (edge_next_gen), now 16 digits (about 1.79·10^15): a 15-digit limit would refuse every
 * PUT /v1/originals/{id}/{generation}.
 */
export function parseIntParam(raw: string): number | null {
  if (!/^[0-9]{1,16}$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) ? n : null;
}

/** Path and query parameters by the contract: an extra query parameter or a repeat — refused; numbers are integers of digits. */
function params(entry: RouteEntry, pathValues: Record<string, string>, search: URLSearchParams): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  const conv = (spec: { name: string; schema: Readonly<Record<string, unknown>> }, raw: string): string | number => {
    if (spec.schema.type === "integer") {
      const n = parseIntParam(raw);
      if (n === null) throw new RelayError(400, "invalid_param", `parameter ${spec.name}: not an integer`);
      return n;
    }
    return raw;
  };
  for (const spec of entry.op.path) {
    const raw = pathValues[spec.name];
    if (raw === undefined) throw new RelayError(400, "invalid_param", `missing parameter ${spec.name}`);
    const v = conv(spec, raw);
    if (validate(v, spec.schema as Schema)) throw new RelayError(400, "invalid_param", `parameter ${spec.name}: not by the contract`);
    out[spec.name] = v;
  }
  const known = new Set(entry.op.query.map((q) => q.name));
  const seen = new Set<string>();
  for (const k of search.keys()) {
    if (!known.has(k)) throw new RelayError(400, "unknown_field", "query parameter not in the contract");
    if (seen.has(k)) throw new RelayError(400, "invalid_param", `parameter ${k} repeated`);
    seen.add(k);
  }
  for (const spec of entry.op.query) {
    const raw = search.get(spec.name);
    if (raw === null) {
      if (spec.required) throw new RelayError(400, "invalid_param", `missing parameter ${spec.name}`);
      if (spec.default !== undefined) out[spec.name] = spec.default as string | number;
      continue;
    }
    const v = conv(spec, raw);
    if (validate(v, spec.schema as Schema)) throw new RelayError(400, "invalid_param", `parameter ${spec.name}: not by the contract`);
    out[spec.name] = v;
  }
  return out;
}

function opHeaders(entry: RouteEntry, req: IncomingMessage): Record<string, string> {
  const out: Record<string, string> = {};
  for (const spec of entry.op.headers) {
    const raw = req.headers[spec.name];
    if (raw === undefined) {
      if (spec.required) throw new RelayError(400, "invalid_header", `missing header ${spec.name}`);
      continue;
    }
    if (typeof raw !== "string" || validate(raw, spec.schema as Schema)) throw new RelayError(400, "invalid_header", `header ${spec.name}: not by the contract`);
    out[spec.name] = raw;
  }
  return out;
}

export function relayHandler(deps: RelayDeps): (req: IncomingMessage, res: ServerResponse) => void {
  const now = deps.now ?? Date.now;
  const peer = deps.peer ?? ((req: IncomingMessage) => peerOf(req.socket));
  const maxPublish = deps.maxPublishInFlight ?? MAX_PUBLISH_IN_FLIGHT;
  let publishInFlight = 0;

  return (req, res) => {
    const t0 = now();
    let call: BridgeCall | null = null;
    let cn: string | null = null;
    let items: number | undefined;
    let counted = false;
    const done = (outcome: string, level: "info" | "warn" = "info"): void => {
      if (call) deps.log(level, "relay_call", { call, cn, outcome, ms: now() - t0, ...(items !== undefined ? { items } : {}) });
    };
    const fail = (e: unknown): void => {
      const { err, internal } = fromPg(e);
      if (err instanceof EdgeReplyInvalid) deps.log("error", "relay_edge_reply_invalid", { call, reason: err.keyword });
      if (internal) deps.log("error", "relay_edge_pg_error", { call, error_code: e instanceof RelayError ? err.code : pgErrorCode(e) });
      // the body broke off mid-read — the connection is closed; a body not yet started the server reads and drops itself
      send(res, err.status, { code: err.code, message: err.message }, err.close);
      done(err.code, "warn");
    };

    void (async () => {
      let url: URL;
      try {
        url = new URL(req.url ?? "/", "https://relay.invalid");
      } catch {
        throw new RelayError(400, "invalid_path", "path not parsed");
      }
      const m = match(req.method ?? "", url.pathname);
      if (m.kind === "none") throw new RelayError(404, "not_found", "no such call");
      if (m.kind === "method") {
        call = m.call;
        throw new RelayError(405, "method_not_allowed", "wrong method");
      }
      const entry = m.entry;
      call = entry.call;
      const who = identify(peer(req), deps.clients);
      cn = who.cn;
      if (!who.ok) {
        deps.log("warn", "relay_cn_denied", { call, cn });
        throw new RelayError(403, "relay_cn_denied", "client certificate not from the anchors");
      }
      if (req.headers[API_HEADER] !== BRIDGE_API_VERSION) throw new RelayError(400, "api_version", `header ${BRIDGE_API_HEADER}: ${BRIDGE_API_VERSION} is required`);
      if (!who.calls.has(entry.call) || (entry.call === "inbox" && who.cn !== INBOX_CN)) {
        deps.log("warn", "relay_cn_denied", { call, cn });
        throw new RelayError(403, "relay_cn_denied", "call not allowed for this certificate");
      }
      if (!entry.handler) throw new RelayError(404, "not_implemented", `the call body comes with stage ${entry.op.stage}`);
      const publication = PUBLICATION_OPS.has(entry.route.operationId);
      if (publication) {
        if (deps.schema.state === "mismatch") throw new RelayError(409, "schema_mismatch", "the edge schema version differs from the bridge's");
        if (deps.schema.state === "unknown") throw new RelayError(503, "edge_unavailable", "the edge schema version is not checked yet");
        if (publishInFlight >= maxPublish) throw new RelayError(503, "relay_busy", "the bridge is busy — retry");
        publishInFlight++;
        counted = true;
      }
      const prm = params(entry, m.values, url.searchParams);
      const hdr = opHeaders(entry, req);
      let body: unknown;
      let raw: Buffer = Buffer.alloc(0);
      if (entry.op.body === "json") {
        if (mediaType(req) !== "application/json") throw new RelayError(400, "content_type", "body must be application/json");
        raw = await readBody(req, entry.limit);
        body = parseJsonBody(raw);
        const v = validate(body, entry.op.schema!);
        if (v) throw new RelayError(400, v.code, `${v.path}: ${v.keyword}`);
      } else if (entry.op.body === "octet") {
        if (mediaType(req) !== "application/octet-stream") throw new RelayError(400, "content_type", "body must be application/octet-stream");
        raw = await readBody(req, entry.limit);
      } else {
        raw = await readBody(req, 0);
      }
      // the client broke off before the answer: the answer is not sent yet, and the socket is closed — the handler sees it
      const gone = new AbortController();
      res.once("close", () => { if (!res.writableFinished) gone.abort(); });
      const out = await entry.handler({
        op: entry.route.operationId, db: deps.db, body, raw, params: prm, headers: hdr, schema: deps.schema, canaries: deps.canaries, log: deps.log,
        signal: gone.signal, anchors: deps.anchors,
      });
      checkReply(entry.op, out.body);
      items = out.items;
      if (out.stale) deps.log("info", "relay_stale_rejected", { call, count: out.stale });
      send(res, 200, out.body);
      done("ok");
    })()
      .catch(fail)
      .finally(() => {
        if (counted) publishInFlight--;
      });
  };
}
