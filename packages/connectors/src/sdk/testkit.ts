// Conformance kit: runConformance(connector, fixtures) checks a connector against the rules of the SDK without a
// database or a network — the manifest and the config, test(), pull(), fetch() against the pull, parseWebhook(),
// lookup(), the state cap and the log rules.
// Its scope. The kit finds the mistakes of an author who writes a connector in good faith: a secret left in an output,
// a malformed value, a broken pull. It runs in the connector's own process and cannot defend against code written to
// deceive it, and it does not try. Outside its scope: a value that answers differently on two reads; an accessor, a
// proxy, an inherited getter or an overridden built-in method (forEach, every, toJSON and the like) placed to steer the
// kit; a fixture of an unusual shape (a secret held by an accessor); a request whose fields change while the kit reads
// them. The kit expects ordinary data: plain objects and arrays, maps and sets, strings, numbers, booleans and null,
// and dates and binary values where the contract has them. A value the kit cannot read by its own means (a function, a
// proxy, an accessor, an instance of a class, a boxed primitive or another object of a built-in kind that is no
// collection, buffer, view or date) fails the check where the kit meets it
// (search_incomplete); the kit does not promise to meet every such value in every place. A value it can read but of
// the wrong shape for its place (a date or a binary value where a record is expected) fails that place's own check,
// where the kit checks that place (event_invalid, test_invalid, webhook_invalid, lookup_invalid and the like).
// The pulls. Each pull is read up to the event limit (maxEvents); every pull the kit stops there is named in a warning,
// and its later events are neither checked nor searched. Every pull has the outer shape of each event checked. The
// first pull also has every item checked against the contract (sanitised, validated, of a type the manifest produces,
// its key unique in the run) and each deletion, cursor and skipped event checked; the repeat and the incremental pull
// have each item sanitised as the runtime would, each deletion held by a date or a binary value refused, and each
// cursor that is an object read for whether it is ordinary data. Each pull keeps one hash for each item key, that of
// the last item with the key: the repeat pull must keep the first pull's keys with the same hashes, and the incremental
// pull, from the first pull's cursor, no key with the hash the first pull kept for it.
// What it reads. The SDK's checks of a kind (validateManifest, connectorShapeProblems) read the connector and its
// manifest as the registry does. After them the kit's checks read its own copy (kitCopy) of the manifest, the skip
// reasons, the answers of validate(), test(), fetch(), parseWebhook() and lookup(), and the value of each pull event,
// so that no method or accessor of ordinary data answers for a check (dates and binary values are kept as they are,
// and refused where a check expects a record: a deletion, a skipped event, an answer, a lookup hit); the events
// themselves come through the iteration pull() returns, as at run time.
// The secret search. No secret of the fixtures (the value of each own data property of their secrets, enumerable or
// not, and the OAuth token) may appear in what the connector gives out. The search reads raw strings (not their JSON
// text), keys too, in their own and in NFC form, each when it is given and before any check of the kit refuses or
// drops it: every event of every pull within its limit, as given (items, cursors, deletions, skipped events and events
// of another shape), and the sanitised form of each item the sanitiser accepts there or in an answer of fetch() or
// parseWebhook(); each answer of test(), validate(), fetch(), parseWebhook() and lookup(), as given; every value a
// method threw (the own message of an error, any other value as given; the text a context gave its own refusal of a
// state write is the kit's, searched once the connector changed it); each value given to state.set, before the
// context's checks, and each JSON text the context makes of it, as the worker makes them (the kit makes none of its
// own), with the strings of that text as stored; and each log call, its event and its fields. It walks the ordinary
// data above by its own means, each object once. Not searched: the events of a pull past its limit; the bytes of a
// buffer or a view, and the element keys of a typed array (a canonical index below its length), whose other own
// properties are searched, except the string keys of a typed array of more than 65,536 elements, of which only the
// symbol keys are read (the JSON text of a state write holds what its serialization writes: the enumerable properties
// of most typed arrays, only the bytes of a Node.js Buffer); and a secret of the fixtures of fewer than 4 UTF-16 code
// units (an OAuth token of fewer than OAUTH_TOKEN_MIN units is refused instead). Of what it searches, the search keeps
// only whether a secret was found. Each of its three searches (of what the connector gives out, of its state writes, of
// its log calls) stops at its first match: the later values of its kind are not searched, so one of them the kit
// cannot read adds no search_incomplete there (the other checks of that value still run).
// For its other checks the kit keeps harness data: the items, their hashes and the deletions of each pull and its
// cursor while the run lasts, and the log calls; the report returns the first pull's items, deletions and cursor.
// Every failure and warning is a fixed text of the kit (a code and a local position, never a string of the connector
// or the remote side); publishable() is the form for CI or publishing. The connector gets its config with the
// manifest's defaults filled in, as the runtime gives it. The kit is available to connector authors.
import { applyConfigDefaults, connectorShapeProblems, validateConfig, validateManifest } from "./manifest.ts";
import { STATE_MAX_BYTES, stateCheck } from "./ctx.ts";
import { connectorRefusal, connectorVerdict, type DiagLine, type DiagRefusal } from "./log.ts";
import { types as utilTypes } from "node:util";
import { copyAgrees, deletionOf, isBufferViewOrDate, isEventId, isOrdinaryObject, isPlainRecord, itemHash, pullEventVariant, sanitiseItem, validateItem } from "./items.ts";
import {
  ITEM_TYPES,
  type Connector,
  type ConnectorCtx,
  type ConnectorManifest,
  type EgressClient,
  type EgressRequest,
  type EgressResponse,
  type EntityKind,
  type FolderAccess,
  type Item,
  type ItemType,
  type LogFields,
  type Problem,
} from "./types.ts";
import { nf } from "./nf.ts";

export { STATE_MAX_BYTES };

export interface LoggedEvent { event: string; fields: LogFields }

/** A ConnectorCtx for tests, with what the connector did to it. */
export type TestCtx<C> = ConnectorCtx<C> & {
  /** Every log call, as given (the synthetic harness only: own data fields, no getter called; never published). */
  logs: LoggedEvent[];
  /** The line the runtime writes for each log call: the projection of the closed schema or the refusal (log.ts). */
  diagnostics: DiagLine[];
  /** Problems of log and state calls (the calls that break a rule also throw, as the real runtime does for state). */
  problems: Problem[];
  /** The number of writes state.set accepted (their values are not kept: see TestCtxOptions.onStateWrite). */
  stateWrites: number;
};

export interface TestCtxOptions<C> {
  config: C;
  /** When given, the connector sees `config` with this manifest's defaults filled in (as the runtime gives it). */
  manifest?: ConnectorManifest;
  secrets?: Record<string, string>;
  http?: EgressClient;
  files?: FolderAccess;
  /** The clock; default 2026-01-01T00:00:00Z. */
  now?: Date;
  state?: unknown;
  signal?: AbortSignal;
  /** ctx.oauth of a kind with an OAuth provider: the access token of the pull and the time the grant was completed. */
  oauth?: { token: string; grantedAt: string };
  /**
   * Called with each write state.set accepts, when it accepts it and before any copy is made: the value given and its
   * JSON text, the text the worker writes to the database, so that a test sees every write while the context keeps no
   * history of the values written, however many writes there are. The context then keeps a copy of the value, as the
   * worker does after its write; a value whose JSON text or copy cannot be made is refused with `state_not_json`, the
   * copy's failure after the write was given (as the worker's call fails after its write). The conformance kit searches
   * each value given to state.set itself, before these checks, and each JSON text the context makes of it.
   */
  onStateWrite?: (value: unknown, text: string) => void;
}

/** What a context of the conformance kit tells the kit besides what a test sees. */
interface KitHooks {
  /**
   * Each JSON text the context makes of a value given to state.set, when it makes it: its check's, then its write's.
   */
  stateText?: (text: string) => void;
}

/**
 * The refusals of a state write each test context threw: the context, and the message it gave the error. The kit
 * passes over only a refusal its own context recorded, and reads none of the context's own text as the connector's.
 */
const stateRefusals = new WeakMap<object, { ctx: object; message: string }>();

/** A value the runtime cannot write or keep: its JSON text or its copy cannot be made. A new object for each refusal, so
 * that a change to the problem one context recorded reaches no other. */
const stateNotWritten = (): Problem => ({
  code: "state_not_json",
  message: "connector state must be plain JSON: its JSON text or its copy could not be made as the runtime makes them",
});

export class ConnectorStateError extends Error {
  constructor(readonly code: string, message: string) {
    super(`${code}: ${message}`);
  }
}

/** An egress client that refuses every request: a connector under test reaches the network only through a fixture. */
export function refusingHttp(): EgressClient {
  return {
    request: async () => {
      throw new Error("egress_not_configured: the test gives this connector no network");
    },
  };
}

/**
 * What a test transport answers: a status, headers and a body — `body` sent as it is, else `json` serialised as the
 * server would send it, else nothing.
 */
export interface TestAnswer { status: number; json?: unknown; headers?: Record<string, string>; body?: Uint8Array }

/**
 * The error of a test transport for an answer longer than the request's maxBytes, in the form of the real client's
 * error after the head was read: the code, the HTTP status and the Retry-After header as answered.
 */
export class TestTransportError extends Error {
  readonly code = "egress_too_large";
  constructor(readonly status: number, readonly retryAfter: string | null) {
    super("egress_too_large");
    this.name = "TestTransportError";
  }
}

/**
 * An egress client for tests that answers every request through the handler, with no network and no policy: the
 * stand-in of the real client where a test drives a connector or the lookup of the workers (instead of a stub of the
 * global fetch). Header names of the answer are lowercased; an answer longer than the request's maxBytes is rejected
 * with "egress_too_large" (TestTransportError) and json() of a body that is not JSON throws "egress_bad_json", as the
 * real client does. The request's maxBytes is read once, when the request is made, before the handler sees it.
 * Production code never imports the testkit.
 */
export function testTransport(handler: (req: EgressRequest) => Promise<TestAnswer>): EgressClient {
  return {
    async request(req: EgressRequest): Promise<EgressResponse> {
      const cap = req.maxBytes;
      const a = await handler(req);
      const body = a.body !== undefined ? new Uint8Array(a.body) : a.json === undefined ? new Uint8Array() : new TextEncoder().encode(JSON.stringify(a.json));
      const headers = Object.fromEntries(Object.entries(a.headers ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
      if (cap !== undefined && body.byteLength > cap) throw new TestTransportError(a.status, headers["retry-after"] ?? null);
      const text = (): string => new TextDecoder().decode(body);
      return {
        status: a.status, headers, body, text,
        json: () => {
          try { return JSON.parse(text()) as unknown; } catch { throw new Error("egress_bad_json"); }
        },
      };
    },
  };
}

export function createTestCtx<C>(opts: TestCtxOptions<C>): TestCtx<C> {
  return makeTestCtx(opts, {});
}

function makeTestCtx<C>(opts: TestCtxOptions<C>, hooks: KitHooks): TestCtx<C> {
  let state: unknown = opts.state === undefined ? {} : structuredClone(opts.state);
  /** The context's refusal of a state write: recorded in its problems, and known to the kit as this context's. */
  const refusal = (p: Problem): ConnectorStateError => {
    ctx.problems.push(p);
    const e = new ConnectorStateError(p.code, p.message);
    stateRefusals.set(e, { ctx, message: e.message });
    return e;
  };
  const now = opts.now ?? new Date("2026-01-01T00:00:00Z");
  const config =
    opts.manifest && typeof opts.config === "object" && opts.config !== null && !Array.isArray(opts.config)
      ? (applyConfigDefaults(opts.manifest, opts.config as Record<string, unknown>) as C)
      : opts.config;
  const ctx: TestCtx<C> = {
    config,
    // a name is read only as a string: no conversion of another value runs its code (the runtime's lookup does not either)
    secret: (name) => (typeof name === "string" && opts.secrets && Object.hasOwn(opts.secrets, name) ? opts.secrets[name]! : null),
    http: opts.http ?? refusingHttp(),
    ...(opts.files ? { files: opts.files } : {}),
    state: {
      get: async () => structuredClone(state),
      set: async (v) => {
        // the worker's two serializations, in its order: the check's (stateProblem), then the write's
        const check = stateCheck(v);
        if (check.text !== null) hooks.stateText?.(check.text);
        if (check.problem) throw refusal(check.problem);
        // the text the worker writes (JSON.stringify of the value given), made before any copy
        let text: unknown;
        try { text = JSON.stringify(v); } catch { text = undefined; }
        if (typeof text !== "string") throw refusal(stateNotWritten());
        hooks.stateText?.(text);
        ctx.stateWrites += 1;
        opts.onStateWrite?.(v, text);
        // the copy the context keeps, made after the write as the worker makes it
        let copy: unknown;
        try {
          copy = structuredClone(v);
        } catch {
          throw refusal(stateNotWritten());
        }
        state = copy;
      },
    },
    log: (event: unknown, fields?: unknown) => {
      const v = connectorVerdict({}, event, fields);
      if (!v.ok) ctx.problems.push({ code: v.reason, message: LOG_REFUSALS[v.reason] });
      ctx.diagnostics.push(v.ok ? v.line : connectorRefusal());
      ctx.logs.push({ event: typeof event === "string" ? event : "(not a string)", fields: harnessCopy(fields) });
    },
    signal: opts.signal ?? new AbortController().signal,
    now: () => new Date(now.getTime()),
    ...(opts.oauth ? { oauth: Object.freeze({ token: opts.oauth.token, grantedAt: opts.oauth.grantedAt }) } : {}),
    logs: [],
    diagnostics: [],
    problems: [],
    stateWrites: 0,
  };
  return ctx;
}

/** What the kit tells an author about a refused log call (the runtime itself writes only the constant refusal). */
const LOG_REFUSALS: Readonly<Record<DiagRefusal, string>> = {
  log_event_invalid: "a log event is a name of the closed set CONNECTOR_LOG_EVENTS, not free text",
  log_field_invalid: "a log field is a field of its event's schema in CONNECTOR_LOG_EVENTS",
  log_not_scalar: "log fields are an object of numbers, null and listed words",
  log_value_refused: "a log value is a counter (integer 0 or more), an HTTP status, a Retry-After in seconds or a listed word",
  log_too_many_fields: "at most 20 log fields",
  log_input_unreadable: "log fields are a plain object of data properties (no getter, proxy or Error)",
  log_too_large: "a log line is at most 2 KiB",
  log_redacted: "the log line carries a secret of the connector",
};

/** The harness copy of a log call's fields: own data properties with scalar values, read through descriptors. */
function harnessCopy(fields: unknown): LogFields {
  const out: LogFields = {};
  try {
    if (typeof fields !== "object" || fields === null || utilTypes.isProxy(fields)) return out;
    for (const k of Object.keys(fields)) {
      const d = Object.getOwnPropertyDescriptor(fields, k);
      const v: unknown = d && Object.hasOwn(d, "value") ? d.value : undefined;
      if (typeof v === "string" || typeof v === "boolean" || (typeof v === "number" && Number.isFinite(v))) out[k] = v;
    }
  } catch { /* an unreadable input: nothing */ }
  return out;
}

export interface ConformanceFixtures<C> {
  config: C;
  secrets?: Record<string, string>;
  http?: EgressClient;
  files?: FolderAccess;
  now?: Date;
  /**
   * A kind with an OAuth provider: ctx.oauth of its pulls (not of test(), as at run time). The token counts as a secret
   * the output is searched for; a token shorter than OAUTH_TOKEN_MIN characters is refused (oauth_fixture_invalid).
   */
  oauth?: { token: string; grantedAt: string };
  /** The code test() must answer; default "ok". */
  expectTest?: string;
  /** A pull from the last cursor gives nothing already seen unchanged; default true. */
  incremental?: boolean;
  /** Two full pulls give the same items; default true. */
  deterministic?: boolean;
  webhooks?: Array<{ body: Uint8Array | string; headers?: Record<string, string> }>;
  lookups?: Array<{ kind: EntityKind; name: string; limit?: number }>;
  /** Events read from one pull at most; default 10 000. */
  maxEvents?: number;
  /** Pulled items checked through fetch(); default 20. */
  fetchSample?: number;
}

export interface ConformanceReport {
  ok: boolean;
  failures: Problem[];
  warnings: Problem[];
  /** The checks that ran. */
  checks: string[];
  /**
   * HARNESS DATA — items of the first full pull (sanitised). They may contain remote text: not for publishing or CI
   * output; publishable() gives the form for that (counts only).
   */
  items: Item[];
  /** HARNESS DATA — deletions of the first full pull (may contain remote ids; not for publishing). */
  deletions: Array<{ of: ItemType; external_id: string }>;
  /** HARNESS DATA — the last cursor of the first full pull (may contain remote text or a token; not for publishing). */
  cursor: string | null;
  /**
   * HARNESS DATA — what the incremental pull (the pull from the first full pull's last cursor) gave, as the kit took
   * it: its items and the deletions it accepted; null when that pull did not run. Not for publishing.
   */
  incremental: { items: Item[]; deletions: Array<{ of: ItemType; external_id: string }> } | null;
  /** The diagnostic lines of the log calls as the runtime writes them (log.ts): the projection or the refusal. */
  logs: LoggedEvent[];
}

const CODE = /^[a-z][a-z0-9_]*(:[a-z0-9_]+)?$/;
/** The shortest OAuth token of a fixture the secret search accepts (a shorter one is refused, never left unsearched). */
export const OAUTH_TOKEN_MIN = 8;

/** The report in the form meant for CI output or publishing: the kit's own results, the projected log lines, counts. */
export interface PublishableReport {
  ok: boolean;
  failures: Problem[];
  warnings: Problem[];
  checks: string[];
  logs: LoggedEvent[];
  counts: { items: number; deletions: number; cursor: boolean };
}

/** The publishable form of a report: no item, deletion or cursor — only what the kit counted. */
export function publishable(r: ConformanceReport): PublishableReport {
  return {
    ok: r.ok, failures: r.failures.map((p) => ({ ...p })), warnings: r.warnings.map((p) => ({ ...p })), checks: [...r.checks],
    logs: r.logs.map((l) => ({ event: l.event, fields: { ...l.fields } })),
    counts: { items: r.items.length, deletions: r.deletions.length, cursor: r.cursor !== null },
  };
}

/**
 * The fixed text of every failure and warning of the kit: a code and, where the kit knows it, a local
 * position ("pull event 3", "webhook 1 item 2") — never a string of the connector or the remote side, and never a
 * fragment cleaned by a redactor.
 */
const KIT_TEXT: Readonly<Record<string, string>> = {
  secret_in_log: "a log call carries a secret value",
  secret_in_output: "an event, an item, a deletion, a cursor, a state write, an answer of test(), validate(), fetch(), parseWebhook() or lookup(), or a value a method threw carries a secret value",
  search_incomplete: "a value the connector gave out is not ordinary data the kit reads by its own means: either the kit could not make its own copy of it for the checks, or it could not be searched in full for the secrets",
  oauth_fixture_invalid: `the fixture's OAuth token must be a string of at least ${OAUTH_TOKEN_MIN} characters, so that the output can be searched for it`,
  item_invalid: "an item does not pass the contract",
  item_not_clean: "the sanitiser changed an item",
  item_type_not_produced: "an item or a deletion has a type the manifest does not produce",
  duplicate_item: "the same item key came twice in one run",
  test_invalid: "test() must answer {ok: boolean, code: stable code}",
  test_not_ok: "test() did not answer the expected code",
  test_wrote_state: "test() must not write state",
  pull_capped: "the kit stopped reading the pulls named here at its event limit: their later events were neither checked nor searched",
  event_invalid: "an event is exactly one of {item}, {cursor}, {deleted}, {complete: true}, {skipped}",
  skip_reason_invalid: "a skipped event carries one reason of the connector's skipReasons and nothing else",
  cursor_invalid: "a cursor is one line of 1–4096 characters",
  no_cursor: "the pull gave items and no cursor: a run that stops cannot resume",
  pull_not_deterministic: "two full pulls from no cursor gave different items",
  cursor_ignored: "a pull from the last cursor gave items the first pull already gave unchanged",
  fetch_mismatch: "fetch() did not give the item the pull gave",
  fetch_unknown_not_null: "fetch() of an id the source does not have must answer null",
  webhook_missing: "webhook fixtures were given but the connector has no parseWebhook()",
  webhook_invalid: "parseWebhook() answers {items} or {refetch} with valid ids",
  lookup_invalid: "lookup() must answer at most the limit of hits of the declared kinds with an id and a one-line name",
  connector_validate_refused: "the connector's validate() refused the configuration",
  state_not_json: "connector state must be plain JSON",
  state_too_large: "connector state is larger than 16 KiB as stored",
};
function kitText(code: string): string {
  if (Object.hasOwn(KIT_TEXT, code)) return KIT_TEXT[code]!;
  if (code.startsWith("threw:")) return "the method threw an exception; its text is not copied into the report";
  if (code.startsWith("log_")) return "a log call is refused by the closed set of diagnostic events";
  if (code.startsWith("manifest") || code.startsWith("config")) return "the manifest or the configuration does not pass the contract";
  return "the check failed";
}
/** Sub-codes of the kit's own validators, for an item failure (codes only, no path). */
const codesOf = (ps: readonly Problem[]): string => [...new Set(ps.map((p) => p.code).filter((c) => CODE.test(c)))].sort().join(", ");
const CTL = /[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]/;
const MAX_CURSOR = 4096;
const MAX_REFETCH = 1000;

/**
 * An id the contract refuses, wherever the kit reads one on purpose: a webhook's ids to fetch again and a lookup's hits
 * take the rule of an event's id (isEventId) on purpose, well-formed text included, so a lone half of a surrogate pair
 * fails those checks as it fails a deletion. It counts characters (code points), not UTF-16 units.
 */
const idProblem = (v: unknown): boolean => !isEventId(v);

/** Thrown by the search for a value it cannot inspect completely without running code of the value. */
class Uninspectable extends Error {}
/** The test of a walk that only decides whether a value is ordinary data: it looks for no string. */
const nothing = (): boolean => false;
// the kit's own readers of a map and a set, taken (with the `call` that runs them) before any connector runs: a method
// or a property of the value searched is never called
const MAP_ENTRIES = Map.prototype.entries;
const SET_VALUES = Set.prototype.values;
const mapEntries = MAP_ENTRIES.call.bind(MAP_ENTRIES) as (m: object) => IterableIterator<[unknown, unknown]>;
const setValues = SET_VALUES.call.bind(SET_VALUES) as (s: object) => IterableIterator<unknown>;
// the length of a typed array by its internal slot (the getter of %TypedArray%.prototype, taken before any connector
// runs), never by a property of the value
const TYPED_LENGTH = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype) as object, "length")!.get!;
const typedLength = TYPED_LENGTH.call.bind(TYPED_LENGTH) as (t: object) => number;
/** Above this many elements only the symbol keys of a typed array are read: its other own keys would list every index. */
const TYPED_KEYS_MAX = 65_536;
/**
 * Whether an own key of a typed array of `length` elements names one of its elements, the position of a value that is
 * not read: a key the typed array itself answers for, a canonical index below its length. Any other own key (one that
 * only looks like a number, as 01 or 9007199254740993) is an ordinary property.
 */
const isElement = (k: string | symbol, length: number): boolean => {
  if (typeof k !== "string") return false;
  const n = Number(k);
  return Number.isInteger(n) && n >= 0 && n < length && String(n) === k;
};

/**
 * Whether a string inside a value (keys too) passes `test`; it stops at the first one. It walks the containers it
 * supports (plain objects, arrays, maps, sets, dates, and array buffers and their views) by its own means, never by a
 * method or an accessor of the value, and reads every own key and value of each: an array's other properties as well
 * as its elements, a map's keys and values, a set's values. The bytes of a buffer or a view are not read: a typed
 * array's element keys are left out (isElement), and of a typed array of more than TYPED_KEYS_MAX elements only the
 * symbol keys are read, so that a large body costs no list of its indices; their other own properties are read as any
 * object's. Each object is read once, so
 * repeated and cyclic references end, and the walk keeps its own list, so a deep nesting does not reach the call
 * stack's limit. A value of another kind (a function, a proxy, an accessor, an instance of a class, a boxed
 * primitive) cannot be inspected completely: the search throws, and its caller fails the kit.
 */
function anyString(root: unknown, test: (s: string) => boolean): boolean {
  const seen = new Set<object>();
  const todo: unknown[] = [];
  const named = (k: string | symbol): boolean => (typeof k === "string" ? test(k) : k.description !== undefined && test(k.description));
  /** A string or a symbol is tested when it is read; anything else waits its turn in the list. */
  const look = (x: unknown): boolean => {
    if (typeof x === "string" || typeof x === "symbol") return named(x);
    todo.push(x);
    return false;
  };
  if (look(root)) return true;
  while (todo.length > 0) {
    const v = todo.pop();
    if (typeof v === "function") throw new Uninspectable();
    if (typeof v !== "object" || v === null || seen.has(v)) continue;
    seen.add(v);
    if (utilTypes.isProxy(v)) throw new Uninspectable();
    // a buffer or a view of any class: only its own properties are read below, never a byte
    const binary = ArrayBuffer.isView(v) || utilTypes.isAnyArrayBuffer(v);
    const length = utilTypes.isTypedArray(v) ? typedLength(v) : -1;
    if (utilTypes.isMap(v)) {
      for (const [k, x] of mapEntries(v)) if (look(k) || look(x)) return true;
    } else if (utilTypes.isSet(v)) {
      for (const x of setValues(v)) if (look(x)) return true;
    } else if (!binary && !Array.isArray(v) && !utilTypes.isDate(v)) {
      const proto: unknown = Object.getPrototypeOf(v);
      if (proto !== Object.prototype && proto !== null) throw new Uninspectable();
    }
    for (const k of length > TYPED_KEYS_MAX ? Object.getOwnPropertySymbols(v) : Reflect.ownKeys(v)) {
      if (length >= 0 && isElement(k, length)) continue;
      if (named(k)) return true;
      const d = Object.getOwnPropertyDescriptor(v, k);
      if (!d || !("value" in d)) throw new Uninspectable();
      if (look(d.value)) return true;
    }
  }
  return false;
}

/**
 * The kit's own copy of a value the connector gave it, made by the kit's own means and only of objects the kit makes:
 * the checks read the copy, so no method, accessor or iteration of the value answers for a check. It copies every own
 * property of a plain object (an ordinary object, isOrdinaryObject, its prototype Object.prototype or null, kept) and
 * of an array, keys that are strings or symbols, each as enumerable as it is (so a check reads what a property read and
 * structuredClone of the value read), a map's entries and a set's values. A buffer, a view and a date are kept as they
 * are, for their bytes or their time: a check that expects a record refuses them (isRecord), and as an item the
 * sanitiser refuses them, since its structuredClone of one has no field of an item. A value it cannot read completely
 * throws Uninspectable: a function, a proxy, an accessor, an array, a map, a set or any other object whose prototype is
 * not the one of its plain kind, an object of another built-in kind (a weak map or set, a boxed primitive, a regular
 * expression, an error, a promise, an iterator and the like, told by what it is, with its prototype or without one:
 * the record rule of the SDK, isOrdinaryObject, which the runner applies too and which says what it tells by util.types
 * alone and what it does not tell apart). Each object is copied once (a repeated or a cyclic reference gives the same
 * copy), with the kit's own list, so a deep nesting does not reach the call stack's limit.
 */
/** Whether a value is one the kit's copy keeps as it is: a buffer, a view or a date (the SDK's test the runner uses too). */
const isKept = isBufferViewOrDate;
function kitCopy(root: unknown): unknown {
  const made = new Map<object, object>();
  const todo: Array<[object, object]> = [];
  const copyOf = (x: unknown): unknown => {
    if (typeof x === "function") throw new Uninspectable();
    if (typeof x !== "object" || x === null) return x;
    const known = made.get(x);
    if (known !== undefined) return known;
    if (utilTypes.isProxy(x)) throw new Uninspectable();
    let out: object;
    if (isKept(x)) out = x;
    else {
      const proto: unknown = Object.getPrototypeOf(x);
      const map = utilTypes.isMap(x), set = utilTypes.isSet(x), list = Array.isArray(x);
      if (list && proto === Array.prototype) out = [];
      else if (map && proto === Map.prototype) out = new Map<unknown, unknown>();
      else if (set && proto === Set.prototype) out = new Set<unknown>();
      else if ((proto === Object.prototype || proto === null) && isOrdinaryObject(x)) out = Object.create(proto) as object;
      else throw new Uninspectable();
      todo.push([x, out]);
    }
    made.set(x, out);
    return out;
  };
  const top = copyOf(root);
  while (todo.length > 0) {
    const [from, to] = todo.pop()!;
    if (to instanceof Map) for (const [k, x] of mapEntries(from)) to.set(copyOf(k), copyOf(x));
    else if (to instanceof Set) for (const x of setValues(from)) to.add(copyOf(x));
    for (const k of Reflect.ownKeys(from)) {
      const d = Object.getOwnPropertyDescriptor(from, k);
      if (!d || !("value" in d)) throw new Uninspectable();
      if (k === "length" && Array.isArray(to)) to.length = d.value as number;
      else Object.defineProperty(to, k, { value: copyOf(d.value), enumerable: d.enumerable === true, writable: true, configurable: true });
    }
  }
  return top;
}
/**
 * Whether a value of the kit's copy is a record: a plain object the copy made, by the SDK's rule the runner applies too
 * (isPlainRecord). A buffer, a view or a date the copy kept is not one, whatever its prototype (none included: it is told
 * by its kind before its prototype is looked at), nor is an array, a map or a set, so none of them answers for the
 * fields a check of a record reads.
 */
const isRecord = isPlainRecord;
const itemKey = (i: Item): string => (i.type === "delete" ? `delete:${i.of}:${i.external_id}` : `${i.type}:${i.external_id}`);

interface PullPass {
  hashes: Map<string, string>;
  items: Item[];
  deletions: Array<{ of: ItemType; external_id: string }>;
  cursor: string | null;
  ok: boolean;
}

export async function runConformance<C>(connector: Connector<C>, fx: ConformanceFixtures<C>): Promise<ConformanceReport> {
  const failures: Problem[] = [];
  const warnings: Problem[] = [];
  const checks: string[] = [];
  // every value ctx.secret can give: each own data property of the fixture's secrets, enumerable or not
  const given: unknown = fx.secrets;
  const fixtureSecrets = typeof given === "object" && given !== null
    ? Object.getOwnPropertyNames(given).map((k) => { const d = Object.getOwnPropertyDescriptor(given, k); return d && "value" in d ? (d.value as unknown) : undefined; })
    : [];
  const secrets = [...fixtureSecrets, fx.oauth?.token].filter((s): s is string => typeof s === "string" && s.length >= 4);
  /** Each secret in the forms a connector may give it back in (as given, NFC, NFD), longest first. */
  const forms = [...new Set(secrets.flatMap((s) => [s, nf(s, "NFC"), nf(s, "NFD")]))].sort((a, b) => b.length - a.length);
  const carries = (v: string): boolean => {
    const n = nf(v, "NFC");
    return forms.some((f) => v.includes(f) || n.includes(f));
  };
  // fixed texts only: `at` is a position the kit built from its own counters, or the kit's own sub-codes
  const text = (code: string, at?: string): string => (at ? `${kitText(code)} (${at})` : kitText(code));
  const fail = (code: string, at?: string): void => { failures.push({ code, message: text(code, at) }); };
  const warn = (code: string, at?: string): void => { warnings.push({ code, message: text(code, at) }); };
  /** Whether a string the connector gave out carried a secret: each output is searched when it is given, none is kept. */
  let outputCarried = false;
  /**
   * Searches what the connector gave out, as given and before any check of the kit refuses or drops it (each event of a
   * pull, each answer of a method, each state write and log call, the text of an error; also the sanitised form of an
   * item the sanitiser accepts), at once, and keeps only the result; the boundary is in the introduction of this file. A
   * value that cannot be read through fails the kit: an incomplete search is never taken as clean.
   */
  const emit = (v: unknown, where?: string): void => {
    if (forms.length === 0 || outputCarried) return;
    try {
      if (anyString(v, carries)) outputCarried = true;
    } catch {
      fail("search_incomplete", where);
    }
  };
  /**
   * The kit's own copy of a value the connector gave it (kitCopy), which every check of the value reads; null when it
   * cannot be read completely, and the kit then fails with the fixed text at `where`.
   */
  const take = (v: unknown, where: string): { value: unknown } | null => {
    try {
      return { value: kitCopy(v) };
    } catch {
      fail("search_incomplete", where);
      return null;
    }
  };
  /**
   * Whether a value is ordinary data through and through, decided by a walk that looks for no string, so with or
   * without a secret to look for: it also reads the own properties of a buffer, a view or a date, which the kit's copy
   * keeps as they are. One that is not fails the kit with the fixed text at `where`.
   */
  const readable = (v: unknown, where: string): void => {
    try {
      anyString(v, nothing);
    } catch {
      fail("search_incomplete", where);
    }
  };
  /**
   * Searches what a method threw, read by the kit's own means: a primitive's text, the own message of an error (never
   * an accessor: the error itself then stands for it, and the search cannot read it), any other value as given. The
   * message a context gave its own refusal of a state write is the kit's text, not the connector's: it is searched only
   * once the connector changed it.
   */
  const searchThrown = (method: string, e: unknown): void => {
    let given: unknown = (typeof e === "object" && e !== null) || typeof e === "function" ? e : String(e);
    if (typeof e === "object" && e !== null && !utilTypes.isProxy(e) && utilTypes.isNativeError(e)) {
      const d = Object.getOwnPropertyDescriptor(e, "message");
      given = d === undefined ? "" : "value" in d ? d.value : e;
      if (given === stateRefusals.get(e)?.message) given = "";
    }
    emit(given, method);
  };
  const threw = (method: string, e: unknown): void => {
    searchThrown(method, e);
    // the exception's text stays in the harness (the secret check reads it); the report does not copy it
    fail(`threw:${method}`);
  };
  // an OAuth token the search could not look for is refused, not left unsearched
  if (fx.oauth !== undefined && (typeof fx.oauth?.token !== "string" || fx.oauth.token.length < OAUTH_TOKEN_MIN)) fail("oauth_fixture_invalid");
  const report = (items: Item[], deletions: PullPass["deletions"], cursor: string | null, ctxs: TestCtx<C>[], later: PullPass | null = null): ConformanceReport => {
    for (const c of ctxs) for (const p of c.problems) fail(p.code);
    if (forms.length > 0) {
      // each log call was searched as given when it was made
      if (logCarried) fail("secret_in_log");
      // what the connector kept in its state is output too: each write was searched when it was made
      if (outputCarried || stateCarried)
        fail("secret_in_output");
    }
    if (secrets.length > 0) checks.push("secrets");
    const seen = new Set<string>();
    const unique = failures.filter((p) => {
      const k = `${p.code}\u0000${p.path ?? ""}\u0000${p.message}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    return {
      ok: unique.length === 0,
      failures: unique,
      warnings,
      checks,
      items,
      deletions,
      cursor,
      incremental: later ? { items: later.items, deletions: later.deletions } : null,
      // the projection the runtime writes, never the calls as given; a line that would carry a secret is the refusal
      logs: ctxs.flatMap((c) => c.diagnostics).map((l) => (forms.length > 0 && carries(JSON.stringify(l)) ? connectorRefusal() : l))
        .map((l) => ({ event: l.event, fields: { ...l.fields } })),
    };
  };
  // the config the connector sees: the fixture's with the manifest's defaults (set once the manifest is accepted)
  let config: C = fx.config;
  /**
   * Whether a state write carried a secret: each value given to state.set is searched when it is given, before the
   * context's checks refuse it or keep it and before any copy, none is kept — the value as given (searchState), and
   * each JSON text the context makes of it, as the worker makes them (its check's and its write's), with the strings of
   * that text as the database stores them (searchText); the kit makes no JSON text of its own, so the connector's
   * serialization runs as often as in the worker. Until a secret is found, whether the value is ordinary data is
   * decided for every write, whether or not the fixtures have a secret to look for: one that is not fails the kit
   * here, in the kit's own list; the write itself is not refused, so a connector that catches what its call rejects
   * does not hide the failure. A write the context refuses (`state_not_json`, `state_too_large`) is a problem of the
   * context, which fails the kit at the report.
   */
  let stateCarried = false;
  const searchState = (v: unknown): void => {
    if (stateCarried) return;
    try {
      if (anyString(v, forms.length === 0 ? nothing : carries)) stateCarried = true;
    } catch {
      fail("search_incomplete", "state write");
    }
  };
  const searchText = (written: string): void => {
    if (stateCarried || forms.length === 0) return;
    try {
      if (carries(written) || anyString(JSON.parse(written), carries)) stateCarried = true;
    } catch {
      fail("search_incomplete", "state write");
    }
  };
  /**
   * Whether a log call carried a secret: each call is searched as given when it is made, its event and its fields each
   * on its own, so that no key of a container of the kit's is searched with them.
   */
  let logCarried = false;
  const searchLog = (event: unknown, fields: unknown): void => {
    if (logCarried || forms.length === 0) return;
    try {
      if (anyString(event, carries) || anyString(fields, carries)) logCarried = true;
    } catch {
      fail("search_incomplete", "log");
    }
  };
  /** A context of the run: what the connector gives its state and its log is searched as given, before the context's own checks. */
  const newCtx = (oauth = false): TestCtx<C> => {
    const c = makeTestCtx({ config, secrets: fx.secrets, http: fx.http, files: fx.files, now: fx.now, ...(oauth && fx.oauth ? { oauth: fx.oauth } : {}) }, { stateText: searchText });
    const { get, set } = c.state;
    const log = c.log;
    c.state = { get, set: async (v) => { searchState(v); return set(v); } };
    c.log = (event: string, fields?: LogFields) => { searchLog(event, fields); log(event, fields); };
    return c;
  };

  // manifest and config: the SDK's checks of a kind read the manifest as the registry does; every read of the kit after
  // them is of its own copy
  const declared: unknown = connector.manifest;
  const mps = [...validateManifest(declared), ...(declared ? connectorShapeProblems(connector as Connector) : [])];
  for (const p of mps) fail(p.code);
  if (mps.length > 0) return report([], [], null, []);
  const ownManifest = take(declared, "manifest");
  if (!ownManifest) return report([], [], null, []);
  checks.push("manifest");
  const m = ownManifest.value as ConnectorManifest;
  const configProblems = validateConfig(m, fx.config);
  for (const p of configProblems) fail(p.code);
  if (configProblems.length === 0) config = applyConfigDefaults(m, fx.config as Record<string, unknown>) as C;
  try {
    const answer = connector.validate?.(config);
    emit(answer, "validate");
    const problems = take(answer, "validate");
    // the connector's own problem codes and texts are its strings: the report names only that it refused
    if (problems && ((problems.value ?? []) as { length: number }).length > 0) fail("connector_validate_refused");
  } catch (e) {
    threw("validate", e);
  }
  checks.push("config");

  /** Checks of one item (the kit's copy of it); answers the sanitised item, or null when it is refused. */
  const checkItem = (item: unknown, where: string, keys: Set<string>): Item | null => {
    const s = sanitiseItem(item as Item);
    if (!s.ok) {
      fail("item_invalid", `${where}: ${codesOf(s.problems)}`);
      return null;
    }
    // the item as given was searched with its event or its answer; the sanitised form, what the runtime stores, is
    // searched before the checks below refuse it
    emit(s.item, where);
    if (s.changes.length > 0) warn("item_not_clean", where);
    const vs = validateItem(s.item, { maxBytes: m.limits.maxBytesPerItem });
    if (vs.length > 0) {
      fail("item_invalid", `${where}: ${codesOf(vs)}`);
      return null;
    }
    const it = s.item;
    const t = it.type === "delete" ? it.of : it.type;
    if (!m.produces.includes(t)) fail("item_type_not_produced", where);
    const k = itemKey(it);
    if (keys.has(k)) fail("duplicate_item", where);
    keys.add(k);
    return it;
  };
  /**
   * An item (the kit's copy of it) of a pass that does not check items again (the repeat and the incremental pull):
   * sanitised as the runtime would; the sanitised form is searched too when the sanitiser accepts it (the item as given
   * was searched with its event), and a refused one is dropped (only the search's result is kept).
   */
  const passItem = (item: unknown, where: string): Item | null => {
    const s = sanitiseItem(item as Item);
    if (!s.ok) return null;
    emit(s.item, where);
    return s.item;
  };

  // test()
  const testCtx = newCtx();
  try {
    const r: unknown = await connector.test(testCtx);
    emit(r, "test");
    const own = take(r, "test");
    if (own) {
      const a = own.value;
      const shaped = isRecord(a) && typeof a.ok === "boolean" && typeof a.code === "string" && CODE.test(a.code);
      if (!shaped) fail("test_invalid");
      else {
        const expected = fx.expectTest ?? "ok";
        if (a.code !== expected || a.ok !== (expected === "ok")) fail("test_not_ok");
      }
    }
  } catch (e) {
    threw("test", e);
  }
  if (testCtx.stateWrites > 0) fail("test_wrote_state");
  checks.push("test");
  const ctxs = [testCtx];

  // pull()
  const maxEvents = fx.maxEvents ?? 10_000;
  const runCtx = newCtx(true);
  ctxs.push(runCtx);
  const listed: unknown = connector.skipReasons;
  const ownReasons = listed === undefined ? { value: [] } : take(listed, "skip reasons");
  const skipReasons: readonly unknown[] = ownReasons && Array.isArray(ownReasons.value) ? ownReasons.value : [];
  /** Whether a pull of this run gave an event of another outer shape. */
  let shapeRefused = false;
  /** The pulls the kit stopped at its event limit: every one is named, in one warning. */
  const capped: string[] = [];
  let cappedWarning: Problem | null = null;
  /** One pull: "pull" checks every event; the repeat and the incremental pull check the outer shape alone. */
  const pull = async (cursor: string | null, name: "pull" | "repeat pull" | "incremental pull"): Promise<PullPass> => {
    const validate = name === "pull";
    const pass: PullPass = { hashes: new Map(), items: [], deletions: [], cursor: null, ok: true };
    const keys = new Set<string>();
    let n = 0;
    try {
      for await (const ev of connector.pull!(runCtx, cursor)) {
        n += 1;
        if (n > maxEvents) {
          capped.push(name);
          if (cappedWarning) cappedWarning.message = text("pull_capped", capped.join(", "));
          else {
            cappedWarning = { code: "pull_capped", message: text("pull_capped", name) };
            warnings.push(cappedWarning);
          }
          break;
        }
        const where = `${name} event ${n}`;
        // the event as given, before any check refuses or drops it
        emit(ev, where);
        // the outer shape by the SDK's function the runner uses too (items.ts), which reads it by its own means and is
        // the gate of an event that names a deletion, as `deleted` or as an item of type delete: the event an ordinary
        // object by the structured clone, and such an item (by its own `type` or one of its prototype chain), as given, a
        // record of the deletion contract's fields alone; an item that is a function is none, unread. It answers before
        // the kit copies the event, and the kit takes the value from its answer and reads the event no more. The runner
        // refuses an event of another shape on every pull, so the kit fails on every pass: each such event of the first
        // pull, and on the repeat and the incremental pull the first one when no pull before was refused for it. The
        // copy the kit keeps passes the gate again and must agree with this answer, an item's identity as given included
        // (copyAgrees, below), as the runner's copy must
        const wrongShape = (): void => {
          if (validate || !shapeRefused) fail("event_invalid", where);
          shapeRefused = true;
        };
        const v = pullEventVariant(ev);
        if (!v) {
          wrongShape();
          continue;
        }
        if (v.key === "complete") continue;
        if (v.key === "cursor") {
          const c = v.value;
          // a later pull drops a refused cursor; one that is not ordinary data fails the kit there, whether or not the
          // fixtures have a secret to look for: the kit's copy decides it, and for what the copy keeps as it is (a
          // buffer, a view, a date) a walk of its own properties, made on the copy, which holds them; the first pull
          // refuses every cursor that is not a string
          if (!validate && ((typeof c === "object" && c !== null) || typeof c === "function")) {
            const own = take(c, where);
            if (own) readable(own.value, where);
          }
          if (typeof c !== "string" || c.length === 0 || c.length > MAX_CURSOR || CTL.test(c)) {
            if (validate) fail("cursor_invalid", where);
            continue;
          }
          pass.cursor = c;
          continue;
        }
        // the other variants hold a value: every check reads the kit's own copy of it
        const own = take(v.value, where);
        if (!own) continue;
        if (v.key === "skipped") {
          const s = own.value;
          const one = isRecord(s) && Object.keys(s).length === 1 && typeof s.reason === "string";
          if (validate && !(one && skipReasons.includes(s.reason))) fail("skip_reason_invalid", where);
        } else if (v.key === "deleted") {
          const d = own.value;
          // the SDK's rule of a deletion, the one the runner acts by (deletionOf); what it reads (del; null: no deletion)
          // passes the gate again and agrees with the answer for the event as given, else the event is of a wrong shape
          const del = deletionOf(d);
          if (!copyAgrees(v, { deleted: del })) {
            wrongShape();
            continue;
          }
          if (!del) {
            // a later pull drops a deletion whose fields are refused, as before; one held by a value the copy keeps as
            // it is (a buffer, a view, a date) is not a record, and fails the kit on every pull
            if (validate || isKept(d)) fail("event_invalid", where);
            continue;
          }
          if (validate && !m.produces.includes(del.of)) fail("item_type_not_produced", where);
          pass.deletions.push(del);
        } else {
          const it = validate ? checkItem(own.value, where, keys) : passItem(own.value, where);
          if (!it) continue;
          // the sanitised copy the kit keeps passes the gate again and agrees with the answer for the item as given: a
          // deletion exactly when the item as given was accepted as one, and the identity as given (its `type` and its
          // `external_id` the same text, or no text on both sides); else the event is of a wrong shape
          if (!copyAgrees(v, { item: it })) {
            wrongShape();
            continue;
          }
          pass.items.push(it);
          pass.hashes.set(itemKey(it), itemHash(it));
        }
      }
    } catch (e) {
      pass.ok = false;
      // every value thrown is searched; on a later pull a refusal this run's context recorded itself is already its
      // problem, and is not counted again
      if (validate || stateRefusals.get(e as object)?.ctx !== runCtx) threw("pull", e);
      else searchThrown("pull", e);
    }
    if (validate && pass.items.length > 0 && pass.cursor === null)
      warn("no_cursor");
    return pass;
  };

  let first: PullPass | null = null;
  let next: PullPass | null = null;
  if (connector.pull) {
    first = await pull(null, "pull");
    checks.push("pull");
    if (first.ok && fx.deterministic !== false) {
      const again = await pull(null, "repeat pull");
      const same = again.hashes.size === first.hashes.size && [...first.hashes].every(([k, h]) => again.hashes.get(k) === h);
      if (again.ok && !same) fail("pull_not_deterministic");
      checks.push("deterministic");
    }
    if (first.ok && first.cursor !== null && fx.incremental !== false) {
      next = await pull(first.cursor, "incremental pull");
      const old = [...next.hashes].filter(([k, h]) => first!.hashes.get(k) === h);
      if (old.length > 0) fail("cursor_ignored");
      checks.push("incremental");
    }
  }

  // fetch()
  if (connector.fetch) {
    const sample = (first?.items ?? []).filter((i) => i.type !== "delete").slice(0, fx.fetchSample ?? 20);
    for (const it of sample) {
      try {
        const got: unknown = await connector.fetch(runCtx, it.external_id);
        emit(got, "fetch");
        const own = take(got, "fetch");
        if (!own) continue;
        const s = own.value ? sanitiseItem(own.value as Item) : null;
        const fetched = s && s.ok ? s.item : null;
        if (fetched) emit(fetched, "fetch");
        if (!fetched || fetched.type !== it.type || fetched.external_id !== it.external_id || itemHash(fetched) !== itemHash(it))
          fail("fetch_mismatch");
      } catch (e) {
        threw("fetch", e);
      }
    }
    try {
      const missing: unknown = await connector.fetch(runCtx, `conformance-missing-${Date.now().toString(36)}`);
      emit(missing, "fetch");
      if (missing !== null) {
        fail("fetch_unknown_not_null");
        const own = take(missing, "fetch");
        const s = own ? sanitiseItem(own.value as Item) : null;
        if (s && s.ok) emit(s.item, "fetch");
      }
    } catch (e) {
      threw("fetch", e);
    }
    checks.push("fetch");
  }

  // parseWebhook()
  if (fx.webhooks?.length) {
    if (!connector.parseWebhook) fail("webhook_missing");
    else {
      for (const [i, w] of fx.webhooks.entries()) {
        const body = typeof w.body === "string" ? new TextEncoder().encode(w.body) : w.body;
        try {
          const answer: unknown = await connector.parseWebhook(runCtx, body, w.headers ?? {});
          const where = `webhook ${i + 1}`;
          emit(answer, where);
          // the checks read the kit's own copy: no method or iteration of the answer chooses what they see
          const own = take(answer, where);
          if (!own) continue;
          const r = isRecord(own.value) ? own.value : null;
          if (Array.isArray(r?.refetch) && r.items === undefined) {
            if (r.refetch.length > MAX_REFETCH || r.refetch.some(idProblem)) fail("webhook_invalid", where);
          } else if (Array.isArray(r?.items) && r.refetch === undefined) {
            const keys = new Set<string>();
            r.items.forEach((x: unknown, j: number) => checkItem(x, `${where} item ${j + 1}`, keys));
          } else fail("webhook_invalid", where);
        } catch (e) {
          threw("parseWebhook", e);
        }
      }
      checks.push("webhook");
    }
  }

  // lookup()
  if (connector.lookup && fx.lookups?.length) {
    const kinds = m.capabilities.entity_lookup ?? [];
    for (const q of fx.lookups) {
      const limit = q.limit ?? 5;
      try {
        const answer: unknown = await connector.lookup(runCtx, q.kind, q.name, limit);
        emit(answer, "lookup");
        const own = take(answer, "lookup");
        if (!own) continue;
        const hits = own.value;
        const bad = !Array.isArray(hits) || hits.length > limit || hits.some((h: unknown) =>
          !isRecord(h) || !kinds.includes(h.kind as EntityKind) || idProblem(h.id) || typeof h.name !== "string" || h.name.length === 0 || h.name.length > 300 || CTL.test(h.name));
        if (bad) fail("lookup_invalid");
      } catch (e) {
        threw("lookup", e);
      }
    }
    checks.push("lookup");
  }

  return report(first?.items ?? [], first?.deletions ?? [], first?.cursor ?? null, ctxs, next);
}
