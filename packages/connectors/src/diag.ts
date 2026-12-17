// Diagnostic events of connectors: remote text is not copied into diagnostics. A connector's log line, and every diagnostic line the core writes
// about connectors, is a projection by a CLOSED schema: event names and field names from exact lists, values the core
// chooses — a literal of a closed list, a band or a class the core computes, a counter or a duration the core measured —
// and local ids the core BINDS when it builds the connector's context (bindDiag, from its own rows; a kind only when the
// build's registry has it), never ids taken from a call's arguments. No number a connector supplies enters a line: the
// connector names an event; counts of items / events / pages are the runner's own (measure), a connector's `attempt`
// becomes a band. Nothing of the input is copied: the projection takes `unknown`, never spreads it, never calls a getter
// (an accessor is refused unread), refuses a proxy, an Error or any object that is not a plain object, and builds a NEW
// frozen object field by field in schema order from our own literals. The projection and the closed set a connector may
// log (CONNECTOR_LOG_EVENTS) are part of the SDK (sdk/log.ts), which the conformance kit uses too; this module holds the
// core's own events, the brand, the one writer and the per-run bounds.
//
// By construction, not by convention: a projected line carries a module-private brand, and the one writer here writes
// only branded lines (anything else becomes the core's constant refusal). A line is branded only here: one this module
// built, or the line of the SDK's projection that this module itself called. The package root exports only "project and
// write" functions (bindDiag, writeCoreDiag) — not the writer, not the projection, not an id minter. Per binding (one run)
// at most DIAG_ADMITTED_MAX lines and DIAG_REFUSED_MAX refusals are written; at a bound ONE constant event says which bound
// was reached and the rest are dropped silently. Refusals are constant events with the binding's ids only:
// `connector_log_refused` for a connector's call, `connector_diag_refused` for a core event its own schema refused (a
// programming error stays visible). A diagnostic object is at most 2 KiB of JSON, 20 fields, depth 1.
//
// redact.ts stays as the second layer on what the projection admitted: when it changes anything in the line, the whole
// event is refused (no cleaned fragment is written). Data sinks (item content, entities, cursor and state) are not
// diagnostics and do not pass here. What is promised is exactly "remote text is not copied into diagnostics"; the bands,
// classes and the runner's counts are a deliberate, bounded disclosure — not a promise that a malicious connector, which
// runs in the process and holds its secrets, has no channel of bits (the SDK is not a sandbox).
//
// Third-party connectors get only the fixed set CONNECTOR_LOG_EVENTS in this version; the set grows by a reviewed change
// of sdk/log.ts, never by names taken from a vendor's answer.
import { log } from "@memory/shared";
import { RUN_ERRORS } from "./run-codes.ts";
import { ENTITY_KINDS } from "./sdk/types.ts";
import {
  boundField as bound, buildFields, compileSchemas, connectorVerdict as projectConnectorCall, countField as count, enumField as oneOf,
  LINE_IDS, LOG_REFUSED, msField as ms, readInput, sealFields,
  type DiagIds, type DiagLine, type DiagValue, type FieldKind, type Measure, type Verdict,
} from "./sdk/log.ts";

// The closed set a connector may log, its limits and classes: defined in the SDK, re-exported here.
export {
  CONNECTOR_LOG_EVENTS, DIAG_COUNT_MAX, DIAG_MAX_BYTES, DIAG_MAX_FIELDS, DIAG_MS_MAX, httpClass, LOG_REFUSED, MEASURES, retryClass,
  type ConnectorLogEvent, type ConnectorLogFields, type DiagLine, type DiagRefusal, type DiagValue, type Measure, type Verdict,
} from "./sdk/log.ts";

/** Per binding (one run): lines written, and refusal events written. */
export const DIAG_ADMITTED_MAX = 200;
export const DIAG_REFUSED_MAX = 20;
/** The core's constant events: its own refusal, and the bound of a binding. */
export const DIAG_REFUSED = "connector_diag_refused";
export const DIAG_BOUNDED = "connector_log_bounded";

// ---------------------------------------------------------------- schemas

/** Codes a core diagnostic may name: the run codes (they include every egress code) and a few of the core; others → internal. */
const DIAG_CODES = Object.freeze([...new Set(["ok", "internal", "pack_disabled", "storage_unavailable", ...Object.keys(RUN_ERRORS)])]);
const code = oneOf(DIAG_CODES, "internal");

/** Diagnostic events the core writes about connectors (runner, cleanup, entity linking, entity lookup, webhook hooks). */
export const CORE_DIAG_EVENTS = {
  connector_cursor_refused: { connector_id: bound("connector_id"), run_id: bound("run_id") },
  connectors_cleanup: { bodies: count, orphans: count, events: count, runs: count, interrupted: count, failed: count },
  entities_linked: { record_id: bound("record_id"), linked: count, unlinked: count, dropped: count, external_lookups: count, child_links: count },
  entity_lookup: { connector_id: bound("connector_id"), entity_kind: oneOf(ENTITY_KINDS), code, hits: count, ms },
  connector_hook_rate_limited: { scope: oneOf(["address", "connector"]) },
  connector_hook_refusals_suppressed: { connector_id: bound("connector_id"), count },
  connector_secret_unreadable: { connector_id: bound("connector_id"), which: oneOf(["push_token"]) },
  connector_hook_failed: { connector_id: bound("connector_id"), code },
} as const satisfies Record<string, Record<string, FieldKind>>;
export type CoreDiagEvent = keyof typeof CORE_DIAG_EVENTS;

/** The constant events, with their fields (ids of the binding; the bound event also names which bound). */
const CONSTANT_EVENTS = {
  [LOG_REFUSED]: LINE_IDS,
  [DIAG_REFUSED]: LINE_IDS,
  [DIAG_BOUNDED]: { ...LINE_IDS, bound: oneOf(["admitted", "refused"]) },
} as const satisfies Record<string, Record<string, FieldKind>>;

/** The registered schemas as maps (own entries only), checked once when the module loads. */
const CORE_SCHEMAS = compileSchemas(CORE_DIAG_EVENTS, false);
const CONSTANT_SCHEMAS = compileSchemas(CONSTANT_EVENTS, false);

// ---------------------------------------------------------------- branded lines

/** Lines this module branded; the writer writes no other object. */
const BRAND = new WeakSet<object>();
function mkLine(level: "info" | "warn", event: string, fields: Record<string, DiagValue>): DiagLine {
  const line = Object.freeze({ level, event, fields: Object.freeze(fields) });
  BRAND.add(line);
  return line;
}

/** A constant event with the ids it may carry. */
function constantLine(event: keyof typeof CONSTANT_EVENTS, ids: DiagIds, extra?: Record<string, unknown>): DiagLine {
  const out: Record<string, DiagValue> = {};
  try {
    buildFields(CONSTANT_SCHEMAS.get(event)!, new Map(Object.entries(extra ?? {})), ids, undefined, out);
  } catch { /* the constant events are built from our own values only */ }
  return mkLine("warn", event, out);
}

/**
 * The verdict on one connector log call (module-internal; the kit uses the SDK's projection directly): the line
 * `connector_log` (ids, `connector_event`, the projected fields), branded here, or the reason of the refusal. Never
 * throws, whatever the input is.
 */
export function connectorVerdict(ids: DiagIds, event: unknown, fields: unknown, redact?: (t: string) => string, measures?: () => Partial<Record<Measure, number>>): Verdict {
  const v = projectConnectorCall(ids, event, fields, redact, measures);
  if (v.ok) BRAND.add(v.line);   // the new frozen line of the projection this module just called
  return v;
}

/** A core event projected by its schema, or its own constant refusal. Module-internal. Never throws. */
export function coreLine(ids: DiagIds, event: CoreDiagEvent, fields: unknown, level: "info" | "warn" = "info", redact?: (t: string) => string): DiagLine {
  try {
    const schema = CORE_SCHEMAS.get(event as string);
    if (!schema) return constantLine(DIAG_REFUSED, ids);
    const out: Record<string, DiagValue> = {};
    buildFields(schema, readInput(fields, schema), ids, undefined, out);
    sealFields(event, out, redact);
    return mkLine(level, event, out);
  } catch {
    return constantLine(DIAG_REFUSED, ids);
  }
}

/** The constant refusal of a connector call with these ids (module-internal). */
export const connectorRefusal = (ids: DiagIds = {}): DiagLine => constantLine(LOG_REFUSED, ids);

/** The one writer: a branded line through the shared log; any other object becomes the core's constant refusal. */
export function writeLine(input: unknown): void {
  const line = typeof input === "object" && input !== null && BRAND.has(input) ? (input as DiagLine) : constantLine(DIAG_REFUSED, {});
  const fields: Record<string, DiagValue> = {};
  for (const [k, v] of Object.entries(line.fields)) fields[k] = v;
  if (line.level === "warn") log.warn(line.event, fields);
  else log.info(line.event, fields);
}

// ---------------------------------------------------------------- what the package root exports: project AND write

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const KIND = /^[a-z][a-z0-9_]{0,31}$/;

/** What the core knows when it builds a connector's context: its own row, its run, the build's registry. */
export interface DiagOrigin {
  /** The connector row's id (a local UUID). */
  connectorId?: string;
  /** The claimed run's id (a local UUID). */
  runId?: string;
  /** A record's id (a local UUID). */
  recordId?: string;
  /** The row's kind: written only when the registry of this build has it. */
  kind?: string;
  registry?: { kinds: { has(kind: string): boolean } };
  /** The run's redactor: the second layer over every line. */
  redact?: (text: string) => string;
  /** What the runner counted so far in this run (items, events, pages). */
  measures?: () => Partial<Record<Measure, number>>;
}

export interface DiagBinding {
  /** One call of ConnectorCtx.log: projected by the closed set and written, or the constant refusal. Never throws. */
  connector(event: unknown, fields?: unknown): void;
  /** A core event with the binding's ids. Never throws. */
  core(event: CoreDiagEvent, fields?: unknown, level?: "info" | "warn"): void;
}

/** Binds the ids of one connector context (one run) and returns its writers, with the per-run bounds. */
export function bindDiag(o: DiagOrigin): DiagBinding {
  const ids: DiagIds = {};
  if (typeof o.connectorId === "string" && UUID.test(o.connectorId)) ids.connector_id = o.connectorId;
  if (typeof o.runId === "string" && UUID.test(o.runId)) ids.run_id = o.runId;
  if (typeof o.recordId === "string" && UUID.test(o.recordId)) ids.record_id = o.recordId;
  try {
    if (typeof o.kind === "string" && KIND.test(o.kind) && o.registry?.kinds.has(o.kind) === true) ids.kind = o.kind;
  } catch { /* a registry that throws: no kind */ }
  Object.freeze(ids);
  let admitted = 0, refused = 0;
  const put = (line: DiagLine, isRefusal: boolean): void => {
    if (isRefusal) {
      refused++;
      if (refused <= DIAG_REFUSED_MAX) writeLine(line);
      else if (refused === DIAG_REFUSED_MAX + 1) writeLine(constantLine(DIAG_BOUNDED, ids, { bound: "refused" }));
    } else {
      admitted++;
      if (admitted <= DIAG_ADMITTED_MAX) writeLine(line);
      else if (admitted === DIAG_ADMITTED_MAX + 1) writeLine(constantLine(DIAG_BOUNDED, ids, { bound: "admitted" }));
    }
  };
  return Object.freeze({
    connector(event: unknown, fields?: unknown): void {
      const v = connectorVerdict(ids, event, fields, o.redact, o.measures);
      put(v.ok ? v.line : constantLine(LOG_REFUSED, ids), !v.ok);
    },
    core(event: CoreDiagEvent, fields?: unknown, level: "info" | "warn" = "info"): void {
      const line = coreLine(ids, event, fields, level, o.redact);
      put(line, line.event === DIAG_REFUSED);
    },
  });
}

/** A core event without ids (for example the cleanup of all connectors), projected and written. Never throws. */
export function writeCoreDiag(event: CoreDiagEvent, fields?: unknown, level: "info" | "warn" = "info"): void {
  writeLine(coreLine({}, event, fields, level));
}
