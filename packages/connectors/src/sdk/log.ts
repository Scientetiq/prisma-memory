// What a connector may log, and how one call of ConnectorCtx.log is projected: remote text is not copied into
// diagnostics. A connector names an event of the closed set CONNECTOR_LOG_EVENTS; the projection builds a NEW frozen
// object field by field in schema order from our own literals — event names and field names from the exact lists below,
// values a literal of a closed list, a band or a class computed here, a counter the runner measured — and local ids
// bound by the runtime (never ids taken from a call's arguments). No number a connector supplies enters a line: counts
// of items / events / pages are the runner's own (measure), a connector's `attempt` becomes a band. Nothing of the
// input is copied: the projection takes `unknown`, never spreads it, never calls a getter (an accessor is refused
// unread), refuses a proxy, an Error or any object that is not a plain object. A diagnostic object is at most 2 KiB of
// JSON, 20 fields, depth 1. The redactor of the run is the second layer over what the projection admitted: when it
// changes anything in the line, the whole call is refused.
//
// The conformance kit (testkit.ts) and the runtime use this same projection. The runtime's writer, its per-run bounds
// and the core's own diagnostic events are not part of the SDK (packages/connectors/src/diag.ts); they compile their
// schemas with compileSchemas and project them with readInput, buildFields and sealFields of this module.
//
// Third-party connectors get only the fixed set CONNECTOR_LOG_EVENTS in this version; the set grows by a reviewed change
// of this file, never by names taken from a vendor's answer.
import { Buffer } from "node:buffer";
import { types } from "node:util";

/** Limits of one diagnostic object (the line's fields with its event name). */
export const DIAG_MAX_BYTES = 2048;
export const DIAG_MAX_FIELDS = 20;
/** Core counters saturate here. */
export const DIAG_COUNT_MAX = 100_000;
/** Core-clock durations: at most one day, in milliseconds. */
export const DIAG_MS_MAX = 86_400_000;
/** The constant event of a refused connector call. */
export const LOG_REFUSED = "connector_log_refused";

const HTTP_CLASSES = ["success", "redirect", "auth", "rate_limit", "client_error", "server_error", "invalid"] as const;
const RETRY_CLASSES = ["none", "short", "medium", "long"] as const;
/** Bands of a count only the connector knows (its attempt): 0, 1, 2–3, 4–9, 10 and more. */
const BANDS = ["none", "one", "few", "several", "many"] as const;
type HttpClass = (typeof HTTP_CLASSES)[number];
type RetryClass = (typeof RETRY_CLASSES)[number];

/** The class of an HTTP status; anything that is not an integer 100 … 599 is `invalid`. */
export function httpClass(status: unknown): HttpClass {
  if (typeof status !== "number" || !Number.isInteger(status) || status < 100 || status > 599) return "invalid";
  if (status === 401 || status === 403) return "auth";
  if (status === 429) return "rate_limit";
  if (status >= 500) return "server_error";
  if (status >= 400) return "client_error";
  if (status >= 300) return "redirect";
  if (status >= 200) return "success";
  return "invalid";
}

/** The class of a parsed Retry-After in seconds (null — none was sent): ≤ 60 short, ≤ 3600 medium, longer long. */
export function retryClass(sec: number | null): RetryClass {
  if (sec === null) return "none";
  return sec <= 60 ? "short" : sec <= 3600 ? "medium" : "long";
}

const band = (n: number): (typeof BANDS)[number] => (n === 0 ? "none" : n === 1 ? "one" : n <= 3 ? "few" : n <= 9 ? "several" : "many");

// ---------------------------------------------------------------- schemas

/** What the runner measured itself during the run. */
export const MEASURES = ["items", "events", "pages"] as const;
export type Measure = (typeof MEASURES)[number];
/** Ids the runtime binds. */
const BOUND = ["connector_id", "kind", "run_id", "record_id"] as const;
type Bound = (typeof BOUND)[number];

export type FieldKind =
  | { readonly t: "count" }                                   // core side: a counter the core computed
  | { readonly t: "ms" }                                      // core side: a duration by the core's clock
  | { readonly t: "measure"; readonly m: Measure }            // connector side: the runner's own count of that name
  | { readonly t: "band" }                                    // connector side: a count only it knows → a band
  | { readonly t: "http" }
  | { readonly t: "retry" }
  | { readonly t: "enum"; readonly of: readonly string[]; readonly fallback?: string }
  | { readonly t: "bound"; readonly b: Bound };               // core side: an id of the binding; never from the input
export type Schema = ReadonlyMap<string, FieldKind>;

/** Field kinds of a schema: what each field of a line may hold. */
export const countField: FieldKind = Object.freeze({ t: "count" });
export const msField: FieldKind = Object.freeze({ t: "ms" });
const measure = (m: Measure): FieldKind => Object.freeze({ t: "measure", m });
const banded: FieldKind = Object.freeze({ t: "band" });
const http: FieldKind = Object.freeze({ t: "http" });
const retry: FieldKind = Object.freeze({ t: "retry" });
export const boundField = (b: Bound): FieldKind => Object.freeze({ t: "bound", b });
export const enumField = (of: readonly string[], fallback?: string): FieldKind =>
  Object.freeze({ t: "enum", of: Object.freeze([...of]), ...(fallback !== undefined ? { fallback } : {}) });
const oneOf = enumField;

/**
 * The events a connector may log through ConnectorCtx.log, with their fields. A connector names the event; `items`,
 * `events`, `pages` are written as the RUNNER counted them (a value the connector passes for them is type-checked and
 * discarded); `attempt` is written as a band; an HTTP status the connector received is written as its class, a
 * Retry-After in seconds (or null) as its class; an outcome is one of the listed words. No field takes free text.
 */
export const CONNECTOR_LOG_EVENTS = {
  "page.done": { items: measure("items"), events: measure("events"), pages: measure("pages") },
  "mock.page": { events: measure("events") },
  "auth.check": { outcome: oneOf(["ok", "refused", "failed"]) },
  "vendor.call": { status: http, attempt: banded },
  "vendor.retry": { status: http, retry_after: retry, attempt: banded },
} as const satisfies Record<string, Record<string, FieldKind>>;
export type ConnectorLogEvent = keyof typeof CONNECTOR_LOG_EVENTS;

/** What a connector passes for a field of the closed set (the type side; the runtime checks it again). */
type InputOf<K> = K extends { t: "measure" } ? number : K extends { t: "band" } ? number : K extends { t: "http" } ? number
  : K extends { t: "retry" } ? number | null : K extends { t: "enum"; of: readonly (infer S)[] } ? S : never;
export type ConnectorLogFields<E extends ConnectorLogEvent> = { [F in keyof (typeof CONNECTOR_LOG_EVENTS)[E]]?: InputOf<(typeof CONNECTOR_LOG_EVENTS)[E][F]> };

/** Fields the runtime adds to a connector's line, in this order; a connector field never takes one of these names. */
export const LINE_IDS = Object.freeze({ connector_id: boundField("connector_id"), kind: boundField("kind"), run_id: boundField("run_id") });
const LINE_EVENT = "connector_log";
const LINE_NAME = "connector_event";

const NAME = /^[a-z][a-z0-9_]*(\.[a-z0-9_]+)*$/;
const FIELD = /^[a-z][a-z0-9_]{0,39}$/;
/** Names of the shared log line (packages/shared/src/log.ts): no schema field of either side may take one. */
const SHARED = new Set(["at", "level", "component", "event"]);
/** Names a connector field may not take besides those: the ids and the event name of its line. */
const CONNECTOR_RESERVED = new Set([...Object.keys(LINE_IDS), LINE_NAME]);
const CONNECTOR_KINDS = new Set<FieldKind["t"]>(["measure", "band", "http", "retry", "enum"]);
const CORE_KINDS = new Set<FieldKind["t"]>(["count", "ms", "bound", "enum", "http", "retry"]);

/** A dictionary of events as maps (own entries only), checked once when the module that owns it loads. */
export function compileSchemas(set: Record<string, Record<string, FieldKind>>, connectorSide: boolean): ReadonlyMap<string, Schema> {
  const out = new Map<string, Schema>();
  for (const [event, fields] of Object.entries(set)) {
    if (event.length > 64 || !NAME.test(event)) throw new Error(`diag: event name of the dictionary is not a name (${event.length})`);
    const m = new Map<string, FieldKind>();
    for (const [f, k] of Object.entries(fields)) {
      if (!FIELD.test(f) || SHARED.has(f)) throw new Error("diag: field name of the dictionary is not a name or takes a name of the shared line");
      if (connectorSide && (CONNECTOR_RESERVED.has(f) || !CONNECTOR_KINDS.has(k.t))) throw new Error("diag: a connector field takes a core name or kind");
      if (!connectorSide && !CORE_KINDS.has(k.t)) throw new Error("diag: a core field takes a connector kind");
      if (k.t === "enum" && k.of.some((v) => v.length > 64 || !/^[a-z][a-z0-9_:]*$/.test(v))) throw new Error("diag: enum value is not a code");
      m.set(f, k);
    }
    if (m.size + (connectorSide ? Object.keys(LINE_IDS).length + 1 : 0) > DIAG_MAX_FIELDS) throw new Error("diag: schema over the field limit");
    out.set(event, m);
  }
  return out;
}
const CONNECTOR_SCHEMAS = compileSchemas(CONNECTOR_LOG_EVENTS, true);
/** The refusal of a connector call carries the ids of the binding only. */
const REFUSAL_SCHEMAS = compileSchemas({ [LOG_REFUSED]: LINE_IDS }, false);
const CONNECTOR_EVENT_NAMES: readonly string[] = Object.freeze([...CONNECTOR_SCHEMAS.keys()]);

// ---------------------------------------------------------------- projection

/**
 * Why a call was refused — for the conformance kit only (a synthetic harness under the developer's control). The runtime
 * never writes it: its refusal event is constant.
 */
export type DiagRefusal =
  | "log_event_invalid" | "log_field_invalid" | "log_not_scalar" | "log_value_refused" | "log_too_many_fields"
  | "log_input_unreadable" | "log_too_large" | "log_redacted";

export type DiagValue = string | number;
export interface DiagLine {
  readonly level: "info" | "warn";
  readonly event: string;
  readonly fields: Readonly<Record<string, DiagValue>>;
}
export type Verdict = { ok: true; line: DiagLine } | { ok: false; reason: DiagRefusal };

/** A new frozen line. */
const frozenLine = (level: "info" | "warn", event: string, fields: Record<string, DiagValue>): DiagLine =>
  Object.freeze({ level, event, fields: Object.freeze(fields) });

class Refused { constructor(readonly reason: DiagRefusal) {} }
const refuse = (reason: DiagRefusal): never => { throw new Refused(reason); };

/** The ids a binding holds, checked once when the runtime binds them. */
export interface DiagIds { connector_id?: string; kind?: string; run_id?: string; record_id?: string }
export type DiagMeasures = () => Partial<Record<Measure, number>>;

const satCount = (v: unknown): number | undefined =>
  typeof v === "number" && Number.isSafeInteger(v) && v >= 0 ? Math.min(v, DIAG_COUNT_MAX) : undefined;

function value(k: FieldKind, v: unknown, ids: DiagIds, measures: DiagMeasures | undefined): DiagValue | undefined {
  switch (k.t) {
    case "count":
      return satCount(v) ?? refuse("log_value_refused");
    case "ms":
      if (typeof v !== "number" || !Number.isSafeInteger(v) || v < 0) return refuse("log_value_refused");
      return Math.min(v, DIAG_MS_MAX);
    case "measure": {
      // the connector's value is only type-checked; the line carries what the runner counted (absent: not measured)
      if (v !== undefined && satCount(v) === undefined) return refuse("log_value_refused");
      return measures ? satCount(measures()[k.m]) : undefined;
    }
    case "band": {
      const n = satCount(v);
      return n === undefined ? refuse("log_value_refused") : band(n);
    }
    case "http":
      if (typeof v !== "number" || !Number.isInteger(v) || v < 100 || v > 599) return refuse("log_value_refused");
      return httpClass(v);
    case "retry":
      if (v === null) return "none";
      if (typeof v !== "number" || !Number.isFinite(v) || v < 0) return refuse("log_value_refused");
      return retryClass(v);
    case "enum": {
      if (typeof v !== "string") return k.fallback ?? refuse("log_not_scalar");
      // the literal of OUR list, found by comparison; the input string itself is never kept
      for (const x of k.of) if (x === v) return x;
      return k.fallback ?? refuse("log_value_refused");
    }
    case "bound":
      return ids[k.b];
  }
}

/**
 * The own data properties of a plain object, read once each through their descriptors (no getter, no proxy trap).
 * Throws a refusal when the input breaks a rule.
 */
export function readInput(input: unknown, schema: Schema): Map<string, unknown> {
  const got = new Map<string, unknown>();
  if (input === undefined) return got;
  if (typeof input !== "object" || input === null) return refuse("log_not_scalar");
  if (types.isProxy(input)) return refuse("log_input_unreadable");
  if (Array.isArray(input)) return refuse("log_not_scalar");
  const proto: unknown = Object.getPrototypeOf(input);
  if (proto !== Object.prototype && proto !== null) return refuse("log_not_scalar");   // Error, Map, String, class instances
  const keys = Reflect.ownKeys(input);
  if (keys.length > DIAG_MAX_FIELDS) return refuse("log_too_many_fields");
  const read: Array<[string, unknown]> = [];
  for (const key of keys) {
    if (typeof key !== "string") return refuse("log_field_invalid");
    const d = Reflect.getOwnPropertyDescriptor(input, key);
    if (!d || !Object.hasOwn(d, "value")) return refuse("log_input_unreadable");   // an accessor is refused unread
    const v: unknown = d.value;
    if ((typeof v === "object" && v !== null) || typeof v === "function" || typeof v === "symbol" || typeof v === "bigint") return refuse("log_not_scalar");
    read.push([key, v]);
  }
  // only names of the schema, and never a bound id; the input's key string is never kept (the output takes the schema's)
  for (const [key, v] of read) {
    const k = schema.get(key);
    if (!k || k.t === "bound") return refuse("log_field_invalid");
    got.set(key, v);
  }
  return got;
}

/** Fields of the schema in schema order; keys are the schema's own strings. Throws a refusal on a refused value. */
export function buildFields(schema: Schema, got: Map<string, unknown>, ids: DiagIds, measures: DiagMeasures | undefined, out: Record<string, DiagValue>): void {
  for (const [name, k] of schema) {
    if (k.t !== "bound" && k.t !== "measure" && !got.has(name)) continue;
    const v = value(k, got.get(name), ids, measures);
    if (v !== undefined) out[name] = v;
  }
}

/** Size, field count and the second layer over the finished object. Throws a refusal when one of them refuses it. */
export function sealFields(event: string, out: Record<string, DiagValue>, redact: ((t: string) => string) | undefined): void {
  if (Object.keys(out).length > DIAG_MAX_FIELDS) refuse("log_too_many_fields");
  const text = JSON.stringify({ event, ...out });
  if (Buffer.byteLength(text, "utf8") > DIAG_MAX_BYTES) refuse("log_too_large");
  if (redact) {
    let same = false;
    try { same = redact(text) === text; } catch { same = false; }
    if (!same) refuse("log_redacted");
  }
}

/**
 * The verdict on one connector log call: the line `connector_log` (ids, `connector_event`, the projected fields) or the
 * reason of the refusal. Never throws, whatever the input is.
 */
export function connectorVerdict(ids: DiagIds, event: unknown, fields: unknown, redact?: (t: string) => string, measures?: DiagMeasures): Verdict {
  try {
    if (typeof event !== "string") return { ok: false, reason: "log_event_invalid" };
    let name: string | undefined;
    for (const n of CONNECTOR_EVENT_NAMES) if (n === event) name = n;
    if (name === undefined) return { ok: false, reason: "log_event_invalid" };
    const schema = CONNECTOR_SCHEMAS.get(name)!;
    const got = readInput(fields, schema);
    const out: Record<string, DiagValue> = {};
    buildFields(REFUSAL_SCHEMAS.get(LOG_REFUSED)!, new Map(), ids, undefined, out);   // the ids, in their order
    out[LINE_NAME] = name;
    buildFields(schema, got, ids, measures, out);
    sealFields(LINE_EVENT, out, redact);
    return { ok: true, line: frozenLine("info", LINE_EVENT, out) };
  } catch (e) {
    return { ok: false, reason: e instanceof Refused ? e.reason : "log_input_unreadable" };
  }
}

/** The constant refusal of a connector call with these ids: the ids of the binding only. Never throws. */
export function connectorRefusal(ids: DiagIds = {}): DiagLine {
  const out: Record<string, DiagValue> = {};
  try {
    buildFields(REFUSAL_SCHEMAS.get(LOG_REFUSED)!, new Map(), ids, undefined, out);
  } catch { /* the constant event is built from our own values only */ }
  return frozenLine("warn", LOG_REFUSED, out);
}
