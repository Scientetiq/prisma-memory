// Items: validation against the contract, the canonical form and its hash, and the sanitiser.
//
// Identity and idempotency (contract `connectors` 1.0.0): `(connector, type, external_id)` is the item key; the content
// hash is SHA-256 of the canonical JSON of the item without transport fields. The canonical JSON has sorted keys, strings
// in Unicode NFC and numbers in the shortest form (-0 is 0); file bytes enter by their SHA-256, so the same file sent as
// base64 through a webhook and as bytes by a pull connector has one hash.
//
// The sanitiser is for items that a pull connector builds from vendor data: one-line fields lose control, line-break
// and direction characters and are capped by length (an optional one that is or becomes empty is dropped, references
// the contract would refuse are dropped); bodies lose NUL; lone surrogates become U+FFFD everywhere; strings
// are written in NFC. Fields that identify an item are never changed — an item whose id would need a change is refused,
// and so is a body over the contract's length (bodies are never cut).
//
// The outer shape of a pull event (pullEventVariant, which is also the one gate of an event that names a deletion, in
// either of its forms, and gives an item's identity as given, of well-formed text alone; and the check that the copy a
// caller acts on agrees with it, identity included, copyAgrees) is decided here once, for the runner and the
// conformance kit alike, and so are a record (isPlainRecord: an ordinary object, isOrdinaryObject; the objects of
// built-in kinds util.types names, which are no record whatever their prototype, hasBuiltinSlots; among them those the
// kit keeps as they are, isBufferViewOrDate), the text a property holds on a value's prototype chain (textOnChain), the
// text that is well-formed (isWellFormedText) and the deletion an event names (deletionOf). What the record rule does
// not tell apart is said at isOrdinaryObject.
import { createHash } from "node:crypto";
import { types as utilTypes } from "node:util";
import type { ValidateFunction } from "ajv/dist/2020.js";
import { ajvProblems, contractSchema } from "./contract.ts";
import { ENTITY_KINDS, ITEM_TYPES, type Item, type ItemType, type Problem } from "./types.ts";
import { nf } from "./nf.ts";

/** The names of the five variants of a pull event (PullEvent). */
export const PULL_EVENT_KEYS = ["item", "cursor", "deleted", "complete", "skipped"] as const;
export type PullEventKey = (typeof PULL_EVENT_KEYS)[number];

/**
 * The identity of an item as given, which the gate gives with its answer for an `item` event: the text its `type` and
 * its `external_id` hold, each found by textOnChain (a data property holding text, on the item or on its prototype
 * chain, read from the descriptor) and well-formed (isWellFormedText); null where it is not one. Text that is not
 * well-formed is no part of an identity: UTF-8 would turn its lone half of a surrogate pair into U+FFFD on its way to
 * the database, where it would name another item.
 */
export interface ItemIdentity { type: string | null; external_id: string | null }

/**
 * The gate's answer for a pull event (pullEventVariant): its variant, its value (the one read of the event's field),
 * whether the gate accepted it as a deletion, in the form its variant names (`deleted`, or an `item` of type delete),
 * for an `item` event alone the item's identity as given (`identity`), and for a `skipped` event alone its reason as
 * given (`reason`: the text `reason` holds, textOnChain, where the value is an object of one own enumerable key, neither
 * a proxy nor a list; else null).
 */
export interface PullEventAnswer { key: PullEventKey; value: unknown; deletion: boolean; identity?: ItemIdentity; reason?: string | null }

/**
 * The one variant of a pull event, the outer shape the runner and the conformance kit both decide with this function:
 * a record (isPlainRecord: not a proxy, an array, a class instance or an object of another built-in kind) whose own
 * keys — enumerable or not, strings or symbols — are exactly one, the name of a variant, held by a data property (an
 * accessor is refused unread); its value is not undefined, and `complete` is only `true`. The field is read once, from
 * its descriptor, and the answer gives its value: a caller takes the value from the answer and does not read the event
 * again.
 *
 * It is also the one gate of a deletion, in both of its forms: an event names a deletion when it is `deleted` and its
 * value is one (deletionOf), or when it is `item` and the item may name one (mayNameDeletion: a `type` found on the item
 * or anywhere on its prototype chain is the text `delete`, or an accessor). Such an event is in addition an ordinary
 * object by the structured clone, and in the `item` form the item as given, before any copy that tidies it, is a
 * deletion of the contract's shape (isDeletionItem): a record of the deletion contract's fields alone, each of its
 * type. Past those checks the event holds nothing but the deletion's fields of plain data, so the clone decides for the
 * event as it decides for the deletion's own record (isOrdinaryObject). An event that names a deletion and fails the
 * gate is an event of a wrong shape for the runner and for the kit, before anything is acted on. A callable is no item:
 * an `item` event whose value is a function (a class, a callable proxy) is an event of a wrong shape, told by its kind
 * and read in no part. The gate answers on the event as given, before a caller copies it; the answer says whether it
 * accepted a deletion (`deletion`), and for an item gives its identity as given (`identity`: its `type` and
 * `external_id` by textOnChain, so no code of the item runs, each only when it is well-formed text), which a caller uses
 * where it has no copy to read (a sighting of an item whose copy is refused); for a skip it gives the reason as given
 * (`reason`), read the same way. The copy a caller then acts on passes the gate again and must agree with that answer,
 * its identity included (copyAgrees). Null for any other event. What the value must hold beyond that (an item, a
 * cursor, a deletion's type of item and id, a skip reason of the kind's list) is each caller's own check.
 */
export function pullEventVariant(ev: unknown): PullEventAnswer | null {
  // a record (isPlainRecord) of one own key, decided with the one read of its field: the steps of isPlainRecord and
  // isOrdinaryObject for an object of a single property, so the field's descriptor is read here alone
  if (typeof ev !== "object" || ev === null || utilTypes.isProxy(ev)) return null;
  const proto: unknown = Object.getPrototypeOf(ev);
  if ((proto !== Object.prototype && proto !== null) || hasBuiltinSlots(ev)) return null;
  const keys = Reflect.ownKeys(ev);
  if (keys.length !== 1) return null;
  const key = keys[0];
  if (typeof key !== "string" || !(PULL_EVENT_KEYS as readonly string[]).includes(key)) return null;
  const d = Reflect.getOwnPropertyDescriptor(ev, key);
  if (!d || !Object.hasOwn(d, "value")) return null;
  const value: unknown = d.value;
  // an event whose one field holds plain data is told from an object of another kind by the structured clone, as
  // isOrdinaryObject tells it
  const held = (typeof value === "object" && value !== null) || typeof value === "function" || typeof value === "symbol";
  if (!held && !clonedAsOrdinary(ev)) return null;
  if (value === undefined || (key === "complete" && value !== true)) return null;
  // the gate of a deletion; the item's shape is read before the clone, so the clone reads plain data alone
  if (key === "deleted") {
    if (deletionOf(value) === null) return { key, value, deletion: false };
    return clonedAsOrdinary(ev) ? { key, value, deletion: true } : null;
  }
  if (key === "skipped") return { key, value, deletion: false, reason: skipReasonOf(value) };
  if (key !== "item") return { key: key as PullEventKey, value, deletion: false };
  // a callable is no item: told by its kind alone, so neither a class nor a callable proxy is read
  if (typeof value === "function") return null;
  let deletion = false;
  if (mayNameDeletion(value)) {
    if (!(isDeletionItem(value) && clonedAsOrdinary(ev))) return null;
    deletion = true;
  }
  return { key, value, deletion, identity: { type: identityText(value, "type"), external_id: identityText(value, "external_id") } };
}

/** A part of an item's identity (ItemIdentity): the text textOnChain finds for `key`, when it is well-formed; else null. */
function identityText(v: unknown, key: string): string | null {
  const t = textOnChain(v, key);
  return t !== null && isWellFormedText(t) ? t : null;
}

/**
 * The text a property `key` holds where it is found first on a value or on its prototype chain: its value when that is
 * a data property holding text; null when it is an accessor (not called), holds anything else or is not there, when the
 * value is neither an object nor a function, and when a proxy is met on the chain before it (the proxy is not read).
 * Each object or function of the chain is read by its own descriptor of `key` and its prototype, so no code of the value
 * runs.
 */
export function textOnChain(v: unknown, key: string): string | null {
  if ((typeof v !== "object" && typeof v !== "function") || v === null) return null;
  for (let o: object | null = v; o !== null; o = Object.getPrototypeOf(o) as object | null) {
    if (utilTypes.isProxy(o)) return null;
    const d = Reflect.getOwnPropertyDescriptor(o, key);
    if (d !== undefined) return Object.hasOwn(d, "value") && typeof d.value === "string" ? d.value : null;
  }
  return null;
}

/**
 * The reason of a `skipped` event's value as given: the text `reason` holds (textOnChain) where the value is an object of
 * one own enumerable key (nothing else in the event), neither a proxy (not read) nor a list; null otherwise. Its own
 * keys are listed by the engine and its fields read from their descriptors, so no code of the value runs.
 */
function skipReasonOf(v: unknown): string | null {
  if (typeof v !== "object" || v === null || utilTypes.isProxy(v) || Array.isArray(v)) return null;
  let keys: string[];
  try {
    keys = Object.keys(v);
  } catch {
    // an object of the host whose keys cannot be listed (a module namespace before its bindings are set)
    return null;
  }
  return keys.length === 1 ? textOnChain(v, "reason") : null;
}

/**
 * Whether the copy a caller acts on agrees with the gate's answer for the event as given (`given`, pullEventVariant):
 * the copy, held by an event of its own (`copy`: `{ item: <the tidy copy> }`, or `{ deleted: <the deletion read from
 * the value> }`, null when it holds none), passes the gate as the same variant, is a deletion exactly when the event
 * as given was accepted as one, and, for an item, has the identity as given: its `type` and its `external_id`, read by
 * the gate's same rule (ItemIdentity), are each the same text as the item's as given, or no text on both sides. All
 * that the gate answers on the item as given before the copy is so compared after it. The runner and the kit act on
 * their copy alone, and only when it agrees; a disagreement is an event of a wrong shape, as a refusal of the gate is.
 * A copy can differ from the item as given when making it runs code of the item (an accessor of another field that
 * changes its `type` or its id, say, or an accessor that holds the id), which the gate, reading descriptors only, never
 * runs. A caller compares once the tidy copy passed the sanitiser.
 */
export function copyAgrees(given: PullEventAnswer, copy: unknown): boolean {
  const c = pullEventVariant(copy);
  if (c === null || c.key !== given.key || c.deletion !== given.deletion) return false;
  if (given.key !== "item") return true;
  return c.identity !== undefined && given.identity !== undefined
    && c.identity.type === given.identity.type && c.identity.external_id === given.identity.external_id;
}

/**
 * Whether the item of an `item` event may name a deletion: a property `type` found on the item or anywhere on its
 * prototype chain holds the text `delete`, or is an accessor, which is not called (a copy of the item would call it).
 * The walk goes through every object and every function of the chain to its end (a class used as a prototype, and the
 * classes it inherits from, are read like any object), and each is read by its own descriptor of `type` and its
 * prototype, so no code of the item runs; a proxy on the chain, the item itself included, could answer `type` only
 * through its traps, so it is taken as one that may name a deletion, unread. Such an item passes the gate only as a
 * record of the deletion contract's fields alone (isDeletionItem), so an item that takes `type` from its class or from
 * another prototype is an event of a wrong shape. An item that is itself a function never reaches this walk: the gate
 * refuses it by its kind.
 */
function mayNameDeletion(v: unknown): boolean {
  if ((typeof v !== "object" && typeof v !== "function") || v === null) return false;
  for (let o: object | null = v; o !== null; o = Object.getPrototypeOf(o) as object | null) {
    if (utilTypes.isProxy(o)) return true;
    const d = Reflect.getOwnPropertyDescriptor(o, "type");
    if (d !== undefined && (!Object.hasOwn(d, "value") || d.value === "delete")) return true;
  }
  return false;
}

/** The fields of the deletion contract (delete.schema.json), read once from the compiled schema: all and the required. */
let deletionFields: { all: ReadonlySet<string>; required: readonly string[] } | null = null;
function deletionContract(): { all: ReadonlySet<string>; required: readonly string[] } {
  if (deletionFields) return deletionFields;
  const s = contractSchema("delete").schema as { properties?: Record<string, unknown>; required?: string[] };
  deletionFields = { all: new Set(Object.keys(s.properties ?? {})), required: [...(s.required ?? [])] };
  return deletionFields;
}

/**
 * Whether an item, as the connector gave it, is a deletion of the contract's shape: a record (isPlainRecord: its
 * prototype Object.prototype or null, an ordinary object) whose own keys are fields of the deletion contract
 * (delete.schema.json), its required ones among them, and nothing else (no other field, no symbol), each held by an
 * enumerable data property of its type: text, as every field of that contract is, and `type` the text `delete`. The
 * fields are read from their descriptors, so no code of the item runs. The values themselves (a type of item, an id)
 * are each caller's own check, as for `deleted`.
 */
function isDeletionItem(x: unknown): boolean {
  if (!isPlainRecord(x)) return false;
  const { all, required } = deletionContract();
  const keys = Reflect.ownKeys(x);
  for (const k of keys) {
    if (typeof k !== "string" || !all.has(k)) return false;
    const d = Reflect.getOwnPropertyDescriptor(x, k);
    if (!d || !Object.hasOwn(d, "value") || d.enumerable !== true || typeof d.value !== "string") return false;
    if (k === "type" && d.value !== "delete") return false;
  }
  return required.every((k) => keys.includes(k));
}

/**
 * Whether the structured clone copies an object as an ordinary object (an object, not a list, whose prototype is
 * Object.prototype); false when it refuses the object (a weak reference, a finalization registry, an iterator of an
 * array or of a text, an Intl object and every other kind it has no copy for) or copies it as an object of another
 * kind. The clone reads the own enumerable properties of the object and of each object it holds, and no prototype: it is
 * called only where each of them is a data property, so no code of the value runs.
 */
function clonedAsOrdinary(x: object): boolean {
  try {
    const copy: unknown = structuredClone(x);
    return typeof copy === "object" && copy !== null && !Array.isArray(copy) && Object.getPrototypeOf(copy) === Object.prototype;
  } catch {
    return false;
  }
}

/**
 * Whether a value is a buffer, a view or a date: an object with bytes or a time of its own, told by its kind and not by
 * its prototype (none included). Such a value is no record, whatever own properties it carries: the runner refuses a
 * deletion held by one as an event of a wrong shape, and the conformance kit refuses it where it expects a record.
 */
export function isBufferViewOrDate(x: unknown): boolean {
  return typeof x === "object" && x !== null && (ArrayBuffer.isView(x) || utilTypes.isAnyArrayBuffer(x) || utilTypes.isDate(x));
}

/**
 * Whether a value is a built-in collection: an array, a map, a set, a weak map or a weak set, told by what it is and not
 * by its prototype (none included). Such a value is no record, whatever own properties it carries; the kit's copy
 * makes again only an array, a map or a set with its own prototype, and fails every other collection.
 */
export function isCollection(x: unknown): boolean {
  return Array.isArray(x) || utilTypes.isMap(x) || utilTypes.isSet(x) || utilTypes.isWeakMap(x) || utilTypes.isWeakSet(x);
}

/**
 * Whether an object has the internal slots of one of the built-in kinds util.types names, told by what it is and not by
 * its prototype (none included): a collection (isCollection), a buffer, a view or a date (isBufferViewOrDate), a boxed
 * primitive, a regular expression, an error, a promise, a generator, an iterator of a map or a set, an arguments
 * object, a module namespace or a value of the host. Such an object is no record, whatever own properties it carries.
 */
export function hasBuiltinSlots(x: object): boolean {
  return isCollection(x) || isBufferViewOrDate(x) || utilTypes.isBoxedPrimitive(x) || utilTypes.isRegExp(x)
    || utilTypes.isNativeError(x) || utilTypes.isPromise(x) || utilTypes.isGeneratorObject(x) || utilTypes.isMapIterator(x)
    || utilTypes.isSetIterator(x) || utilTypes.isArgumentsObject(x) || utilTypes.isModuleNamespaceObject(x)
    || utilTypes.isExternal(x);
}

/**
 * Whether an object is an ordinary object, the only kind of object a record is: not a proxy, without the internal slots
 * of a kind util.types names (hasBuiltinSlots), and, when every own property is a data property holding neither an
 * object, a function nor a symbol, copied by the structured clone as an ordinary object (clonedAsOrdinary). The clone
 * copies an object of another kind as that kind (a boxed primitive, a date, an error) or refuses it (a weak reference,
 * a finalization registry, an iterator of an array or of a text, an Intl object and every other kind it has no copy
 * for), so this last step covers those kinds util.types does not name; it runs no code of the value, since nothing it
 * reads is an accessor or an object, and it reads no prototype.
 *
 * What the rule does not tell apart. An object the language itself treats as ordinary (an instance of a class written
 * in the language, the host's own such classes among them) is ordinary here, and a record when its prototype was
 * replaced by Object.prototype or null (isPlainRecord): neither util.types nor the clone sees its class. An object with
 * an accessor or an object among its own properties is told by util.types alone, so an object of a kind util.types does
 * not name that carries one of them, its prototype replaced, passes here. Held as a deletion it is none, since deletionOf
 * takes only fields of plain data, where the clone decides; as the event that names a deletion, in either form, it is
 * decided by the clone too (pullEventVariant); as the event of a variant whose value is itself an object and names no
 * deletion (an item that is no deletion, for one) it is read as a record: nothing of it is used but its one property,
 * and that value meets its own check. Neither gives a connector anything an ordinary event does not give it. The kit's copy fails an accessor and
 * copies an object's fields one by one, so the kit and the runner read such an object alike.
 */
export function isOrdinaryObject(x: object): boolean {
  if (utilTypes.isProxy(x) || hasBuiltinSlots(x)) return false;
  for (const k of Reflect.ownKeys(x)) {
    const d = Reflect.getOwnPropertyDescriptor(x, k);
    if (!d || !Object.hasOwn(d, "value")) return true;
    const v: unknown = d.value;
    if ((typeof v === "object" && v !== null) || typeof v === "function" || typeof v === "symbol") return true;
  }
  return clonedAsOrdinary(x);
}

/**
 * Whether a value is a record, by the rule the conformance kit applies to its own copy of an event's value: an object
 * whose prototype is Object.prototype or null and that is an ordinary object (isOrdinaryObject). An array, a map or a
 * set, a buffer, a view or a date, a boxed primitive and an object of every other kind util.types names, with its
 * prototype or without one, and a class instance with its class's prototype are no record, whatever own properties they
 * carry; an object of a built-in kind util.types does not name is none when its own properties are data holding text,
 * numbers, booleans, big integers, null or undefined (isOrdinaryObject says when else, and what the rule does not tell
 * apart).
 */
export function isPlainRecord(x: unknown): x is Record<string, unknown> {
  // a proxy first: its prototype is read through a trap
  if (typeof x !== "object" || x === null || utilTypes.isProxy(x)) return false;
  const proto: unknown = Object.getPrototypeOf(x);
  return (proto === Object.prototype || proto === null) && isOrdinaryObject(x);
}

/**
 * An id an event names, as the kit accepts it: well-formed text (no lone half of a surrogate pair, which UTF-8 would
 * turn into U+FFFD on its way to the database) of 1 to 200 characters (code points), no control, line-break or
 * direction character.
 */
export const isEventId = (v: unknown): v is string =>
  typeof v === "string" && v.length > 0 && [...v].length <= 200 && !CTL.test(v) && !HAS_LONE_SURROGATE.test(v);

/**
 * Whether `v` is well-formed text: a string with no lone half of a surrogate pair, which UTF-8 would turn into U+FFFD on
 * its way to the database, where it would name another item. Only such text is part of an identity (ItemIdentity), and
 * the runner records a sighting of no other id.
 */
export const isWellFormedText = (v: unknown): v is string => typeof v === "string" && !HAS_LONE_SURROGATE.test(v);

/**
 * The deletion the value of a `deleted` event names: a record (isPlainRecord) whose own properties, keyed by text or by
 * symbols, are all data properties holding text, a number, a boolean or null, `of` and `external_id` among them, its
 * `of` a type of item and its `external_id` an id (isEventId); null for any other value (a value with an accessor or a
 * function, a record holding an object or a list, a class instance, a collection or an object of another built-in kind
 * with its prototype or without one). The properties are read from their descriptors, so no code of the value runs. The
 * runner acts on a `deleted` event only through this function, and the kit decides by it on its own copy of the value.
 * It is not the whole of either: before it, both refuse as an event of a wrong shape an event that names a deletion and
 * is no ordinary object by the structured clone (pullEventVariant), the kit fails a value its copy cannot read (an
 * accessor, a function, a class instance, a collection or an object of another built-in kind without its prototype) and
 * the runner refuses a buffer, a view or a date as an event of a wrong shape; after it, the kit's first pull checks that
 * the manifest produces `of`.
 * A deletion item (type `delete`) is not read here: its shape is the gate's (pullEventVariant), and past it it is an
 * item, sanitised as one. What this function reads from a `deleted` event's value, and the sanitised copy of an item,
 * pass the gate again before they are acted on (copyAgrees).
 */
export function deletionOf(x: unknown): { of: ItemType; external_id: string } | null {
  if (!isPlainRecord(x)) return null;
  const fields = new Map<string | symbol, unknown>();
  for (const k of Reflect.ownKeys(x)) {
    const d = Reflect.getOwnPropertyDescriptor(x, k);
    if (!d || !Object.hasOwn(d, "value")) return null;
    const v: unknown = d.value;
    if (v !== null && typeof v !== "string" && typeof v !== "number" && typeof v !== "boolean") return null;
    fields.set(k, v);
  }
  const of = fields.get("of"), id = fields.get("external_id");
  return typeof of === "string" && (ITEM_TYPES as readonly string[]).includes(of) && isEventId(id) ? { of: of as ItemType, external_id: id } : null;
}

/** Characters the contract refuses in one-line fields (`not: {pattern: CTL}` of the schemas). */
const CTL = /[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]/;
/** Direction overrides and isolates: removed, not replaced by a space. */
const DIRECTION = /[\u202a-\u202e\u2066-\u2069]/g;
const CTL_ALL = new RegExp(CTL.source, "g");
const LONE_SURROGATE = /[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g;
/** The same pattern without the global flag, for a test that keeps no position between calls. */
const HAS_LONE_SURROGATE = new RegExp(LONE_SURROGATE.source);

/** Transport fields: not part of the content hash. A new source revision with the same content is `unchanged`. */
export const TRANSPORT_FIELDS = ["external_version"] as const;

/** Decoded file bytes the contract allows in `content_base64`. */
export const MAX_FILE_BYTES = 33_554_432;

const TIMESTAMP = /^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\.[0-9]{1,9})?(Z|[+-][0-9]{2}:[0-9]{2})$/;
const URL_FORM = /^https?:\/\/[A-Za-z0-9.\-[\]:]+([/?#][!-~]*)?$/;
const EMAIL = /^[^@ ]+@[^@ ]+$/;
const SYSTEM = /^[a-z][a-z0-9_]{1,31}$/;
const RESERVED_SYSTEMS = new Set(["people", "memory", "person", "project", "ext"]);
const LANGUAGE = /^[a-z]{2}(-[A-Z]{2})?$/;
const MIME = /^[a-z0-9][a-z0-9!#$&^_.+-]*\/[a-z0-9][a-z0-9!#$&^_.+-]*$/;
const ATTR_NAME = /^[a-z][a-z0-9_]{0,39}$/;
const RESERVED_ATTRS = new Set(["aliases", "source", "source_deleted_at"]);

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isBytes = (v: unknown): v is Uint8Array => v instanceof Uint8Array;
const problem = (code: string, path: string, message: string): Problem => ({ code, path, message });

// ---------------------------------------------------------------- canonical form

function enc(v: unknown): string {
  if (v === null) return "null";
  switch (typeof v) {
    case "boolean":
      return v ? "true" : "false";
    case "number":
      if (!Number.isFinite(v)) throw new TypeError("canonical JSON: a number must be finite");
      return JSON.stringify(Object.is(v, -0) ? 0 : v);
    case "string":
      return JSON.stringify(nf(v, "NFC"));
    case "object": {
      if (Array.isArray(v)) return `[${v.map((x) => (x === undefined ? "null" : enc(x))).join(",")}]`;
      if (ArrayBuffer.isView(v)) throw new TypeError("canonical JSON: bytes have no JSON form (canonicalItem hashes them)");
      const keys = Object.keys(v as object).filter((k) => (v as Record<string, unknown>)[k] !== undefined);
      const named = keys.map((k) => [nf(k, "NFC"), k] as const).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
      for (let i = 1; i < named.length; i++) {
        if (named[i]![0] === named[i - 1]![0]) throw new TypeError("canonical JSON: two keys with one NFC form");
      }
      return `{${named.map(([n, k]) => `${JSON.stringify(n)}:${enc((v as Record<string, unknown>)[k])}`).join(",")}}`;
    }
    default:
      throw new TypeError(`canonical JSON: a ${typeof v} has no JSON form`);
  }
}

/** Canonical JSON text: sorted keys, NFC strings, shortest numbers, no whitespace. Throws on values JSON cannot carry. */
export function canonicalJson(value: unknown): string {
  return enc(value);
}

const sha256 = (data: string | Uint8Array): string => createHash("sha256").update(data).digest("hex");

/** The item as hashed: without transport fields; file bytes replaced by `content_sha256`. */
export function canonicalItem(item: Item): Record<string, unknown> {
  const out: Record<string, unknown> = { ...(item as unknown as Record<string, unknown>) };
  for (const f of TRANSPORT_FIELDS) delete out[f];
  if (out.type === "document") {
    if (isBytes(out.content)) {
      out.content_sha256 = sha256(out.content);
      delete out.content;
    } else if (typeof out.content_base64 === "string") {
      out.content_sha256 = sha256(Buffer.from(out.content_base64, "base64"));
      delete out.content_base64;
    }
  }
  return out;
}

/** SHA-256 (hex) of the canonical item: equal hashes at one item key mean `unchanged`. */
export function itemHash(item: Item): string {
  return sha256(canonicalJson(canonicalItem(item)));
}

// ---------------------------------------------------------------- validation against the contract

const validators = new Map<string, ValidateFunction>();
function validatorFor(type: string): ValidateFunction {
  let v = validators.get(type);
  if (!v) {
    v = contractSchema(type);
    validators.set(type, v);
  }
  return v;
}

/** Code of one base64 alphabet character: A–Z, a–z, 0–9, + and /. */
const isB64Char = (c: number): boolean =>
  (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || (c >= 48 && c <= 57) || c === 43 || c === 47;

/**
 * Standard padded base64 as a strict decoder reads it: a length that is a multiple of four, the alphabet only, and `=`
 * only as the last one or two characters. A loop over character codes, not a regular expression: a body of tens of
 * megabytes must not overflow the stack of the regular expression engine.
 */
export function isStrictBase64(s: string): boolean {
  const n = s.length;
  if (n === 0 || n % 4 !== 0) return false;
  const pad = s.charCodeAt(n - 1) === 61 ? (s.charCodeAt(n - 2) === 61 ? 2 : 1) : 0;
  for (let i = 0; i < n - pad; i++) if (!isB64Char(s.charCodeAt(i))) return false;
  return true;
}

const decodedLength = (b64: string): number => Math.floor((b64.length * 3) / 4) - (b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0);

/**
 * Problems of an item against the contract schema of its type (at most 5), plus the SDK rules of file bodies: base64
 * that a strict decoder reads, and at most `maxBytes` (default 32 MiB) of file bytes. A document may carry its bytes as
 * `content` (SDK-internal) instead of `content_base64`.
 */
export function validateItem(item: unknown, opts: { maxBytes?: number } = {}): Problem[] {
  if (!isObject(item)) return [problem("item_invalid:type", "", "an item is an object")];
  const type = item.type;
  if (typeof type !== "string" || !([...ITEM_TYPES, "delete"] as string[]).includes(type))
    return [problem("item_invalid:type", "/type", `/type must be one of ${[...ITEM_TYPES, "delete"].join(", ")}`)];
  const maxBytes = Math.min(opts.maxBytes ?? MAX_FILE_BYTES, MAX_FILE_BYTES);
  const out: Problem[] = [];
  let wire: Record<string, unknown> = item;
  if (type === "document" && item.content !== undefined) {
    if (!isBytes(item.content)) return [problem("item_invalid:type", "/content", "/content must be bytes")];
    if (item.text !== undefined || item.content_base64 !== undefined)
      return [problem("item_invalid:oneof", "", "a document has exactly one body: text, content_base64 or content")];
    if (item.content.byteLength === 0) out.push(problem("item_invalid:minlength", "/content", "/content is empty"));
    if (item.content.byteLength > maxBytes) out.push(problem("too_large", "/content", `/content is larger than ${maxBytes} bytes`));
    wire = { ...item, content_base64: "AAAA" };
    delete wire.content;
  } else if (type === "document" && typeof item.content_base64 === "string") {
    const b64 = item.content_base64;
    if (!isStrictBase64(b64))
      out.push(problem("invalid_base64", "/content_base64", "/content_base64 is not standard padded base64"));
    else if (decodedLength(b64) > maxBytes) out.push(problem("too_large", "/content_base64", `/content_base64 decodes to more than ${maxBytes} bytes`));
  }
  if (type === "meeting" && Array.isArray(item.participants)) {
    // SDK rule beyond the contract: a calendar invitation is not presence. Under the `attended_emails` policy an
    // attended participant with an e-mail gets access to the meeting record, so an invitee is never attended.
    item.participants.forEach((p: unknown, i: number) => {
      if (isObject(p) && p.role === "invitee" && p.attended === true)
        out.push(problem("item_invalid:invitee_attended", `/participants/${i}`, `/participants/${i} is an invitee and cannot be attended`));
    });
  }
  const v = validatorFor(type);
  if (!v(wire)) out.push(...ajvProblems(v.errors, "item_invalid", 5));
  return out.slice(0, 5);
}

// ---------------------------------------------------------------- sanitiser

export type SanitiseResult = { ok: true; item: Item; changes: string[] } | { ok: false; problems: Problem[] };

/** Cut to at most `max` UTF-16 units on a code point boundary (JSON Schema counts code points: this is never longer). */
function cap(s: string, max: number): string {
  if (s.length <= max) return s;
  let out = "";
  for (const ch of s) {
    if (out.length + ch.length > max) break;
    out += ch;
  }
  return out;
}

const wellFormed = (s: string): string => s.replace(LONE_SURROGATE, "\ufffd");

/** A one-line field: NFC, no control or direction characters, single spaces, trimmed, capped. */
export function cleanLine(s: string, max: number): string {
  const t = nf(wellFormed(s), "NFC").replace(DIRECTION, "").replace(CTL_ALL, " ").replace(/ {2,}/g, " ").trim();
  return cap(t, max).trim();
}

/** A body: NFC, no NUL, no lone surrogates; line breaks and tabs kept. */
export function cleanBody(s: string): string {
  return nf(wellFormed(s).replace(/\u0000/g, ""), "NFC");
}

/** A file name capped with its extension kept. */
function cleanFilename(s: string, max: number): string {
  const t = cleanLine(s, Number.MAX_SAFE_INTEGER);
  if (t.length <= max) return t;
  const dot = t.lastIndexOf(".");
  const ext = dot > 0 && t.length - dot <= 16 ? t.slice(dot) : "";
  return `${cap(t.slice(0, ext ? dot : t.length), max - ext.length).trim()}${ext}`;
}

/** Why an identity field cannot be used as it is; null — it can. */
function identityProblem(v: unknown, max: number): string | null {
  if (typeof v !== "string" || v.length === 0) return "is empty";
  if ([...v].length > max) return `is longer than ${max} characters`;
  if (CTL.test(v)) return "holds a control, line-break or direction character";
  if (v !== wellFormed(v)) return "holds a lone surrogate";
  if (v === "." || v === "..") return "is a dot path segment";
  return null;
}

/**
 * The item with its fields cleaned (a new object; the given item is not changed) and the JSON pointers of the fields
 * that changed, or the problems that refuse it. Run validateItem() on the result before using it.
 */
export function sanitiseItem(input: Item): SanitiseResult {
  if (!isObject(input) || typeof input.type !== "string")
    return { ok: false, problems: [problem("item_invalid:type", "/type", "an item needs a type")] };
  const item = structuredClone(input) as unknown as Record<string, unknown>;
  const changes: string[] = [];
  const problems: Problem[] = [];

  const idWhy = identityProblem(item.external_id, 200);
  if (idWhy) problems.push(problem("item_invalid:external_id", "/external_id", `/external_id ${idWhy}`));

  const line = (obj: Record<string, unknown>, key: string, max: number, path: string, required = false): void => {
    const v = obj[key];
    if (typeof v !== "string") return;
    const c = cleanLine(v, max);
    // an empty string is checked first: vendors send "" for a missing value, and the contract wants one character
    if (c === v && c !== "") return;
    if (c === "") {
      if (required) {
        problems.push(problem("item_invalid:minlength", path, `${path} is empty once control characters are removed`));
        return;
      }
      delete obj[key];
    } else obj[key] = c;
    changes.push(path);
  };
  const body = (obj: Record<string, unknown>, key: string, max: number, path: string): void => {
    const v = obj[key];
    if (typeof v !== "string") return;
    const c = cleanBody(v);
    if (c.length > max && [...c].length > max) {
      problems.push(problem("too_large", path, `${path} is longer than ${max} characters`));
      return;
    }
    if (c !== v) {
      obj[key] = c;
      changes.push(path);
    }
  };
  const drop = (obj: Record<string, unknown>, key: string, path: string, keep: (v: unknown) => boolean): void => {
    if (obj[key] !== undefined && !keep(obj[key])) {
      delete obj[key];
      changes.push(path);
    }
  };
  /** A list: elements the callback answers null for are dropped, the rest capped at `max`; the path is a change only
   * when the list got shorter (the callback records changes inside an element itself). */
  const list = <T>(obj: Record<string, unknown>, key: string, path: string, max: number, each: (v: unknown, i: number) => T | null): void => {
    const v = obj[key];
    if (!Array.isArray(v)) return;
    const out: T[] = [];
    v.forEach((x, i) => {
      const c = each(x, i);
      if (c !== null && out.length < max) out.push(c);
    });
    obj[key] = out;
    if (out.length !== v.length) changes.push(path);
  };

  // common fields
  if (typeof item.external_version === "string") line(item, "external_version", 200, "/external_version");
  drop(item, "url", "/url", (v) => typeof v === "string" && v.length >= 8 && v.length <= 2048 && URL_FORM.test(v));
  drop(item, "occurred_at", "/occurred_at", (v) => typeof v === "string" && TIMESTAMP.test(v));
  if (item.type !== "entity" && item.type !== "delete") {
    line(item, "title", 300, "/title");
    list(item, "entities", "/entities", 20, (r) => {
      if (!isObject(r)) return null;
      if ("email" in r) return typeof r.email === "string" && r.email.length >= 3 && r.email.length <= 200 && EMAIL.test(r.email) && !CTL.test(r.email) ? r : null;
      return typeof r.system === "string" && SYSTEM.test(r.system) && !RESERVED_SYSTEMS.has(r.system) &&
        (ENTITY_KINDS as readonly unknown[]).includes(r.kind) && identityProblem(r.id, 128) === null ? r : null;
    });
  }

  switch (item.type) {
    case "document": {
      if (typeof item.filename === "string") {
        const f = cleanFilename(item.filename, 255);
        if (f === "" || f === "." || f === ".." || /[/\\]/.test(f)) problems.push(problem("item_invalid:filename", "/filename", "/filename is not a usable file name"));
        else if (f !== item.filename) {
          item.filename = f;
          changes.push("/filename");
        }
      }
      line(item, "path", 1024, "/path");
      drop(item, "mime", "/mime", (v) => typeof v === "string" && v.length <= 255 && MIME.test(v));
      body(item, "text", 2_000_000, "/text");
      break;
    }
    case "meeting": {
      drop(item, "language", "/language", (v) => typeof v === "string" && LANGUAGE.test(v));
      if (typeof item.started_at === "string" && !TIMESTAMP.test(item.started_at))
        problems.push(problem("item_invalid:pattern", "/started_at", "/started_at is not an RFC 3339 date-time with an offset"));
      list(item, "participants", "/participants", 200, (p, i) => {
        if (!isObject(p)) return null;
        const q = { ...p };
        line(q, "name", 200, `/participants/${i}/name`);
        if (q.email !== undefined && !(typeof q.email === "string" && q.email.length >= 3 && q.email.length <= 200 && EMAIL.test(q.email) && !CTL.test(q.email))) {
          delete q.email;
          changes.push(`/participants/${i}/email`);
        }
        return q.name === undefined && q.email === undefined ? null : q;
      });
      const t = item.transcript;
      if (isObject(t)) {
        body(t, "text", 2_000_000, "/transcript/text");
        if (Array.isArray(t.segments)) {
          t.segments.forEach((s: unknown, i: number) => {
            if (!isObject(s)) return;
            body(s, "text", 2_000_000, `/transcript/segments/${i}/text`);
            line(s, "speaker", 200, `/transcript/segments/${i}/speaker`);
          });
        }
      }
      break;
    }
    case "note":
      body(item, "text", 20_000, "/text");
      break;
    case "entity": {
      const why = identityProblem(item.id, 128);
      if (why) problems.push(problem("item_invalid:id", "/id", `/id ${why}`));
      line(item, "name", 300, "/name", true);
      list(item, "aliases", "/aliases", 20, (a, i) => {
        if (typeof a !== "string") return null;
        const c = cleanLine(a, 300);
        if (c !== "" && c !== a) changes.push(`/aliases/${i}`);
        return c === "" ? null : c;
      });
      if (isObject(item.attrs)) {
        const attrs: Record<string, unknown> = {};
        let changed = false;
        for (const [k, v] of Object.entries(item.attrs)) {
          if (!ATTR_NAME.test(k) || RESERVED_ATTRS.has(k) || Object.keys(attrs).length >= 20) { changed = true; continue; }
          if (typeof v === "string") {
            const c = cleanLine(v, 200);
            if (c !== v) changed = true;
            attrs[k] = c;
          } else if (typeof v === "boolean" || (typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= Number.MAX_SAFE_INTEGER)) {
            attrs[k] = v;
          } else changed = true;
        }
        if (changed) {
          item.attrs = attrs;
          changes.push("/attrs");
        }
      }
      break;
    }
    default:
      break;
  }

  if (problems.length > 0) return { ok: false, problems };
  return { ok: true, item: item as unknown as Item, changes: [...new Set(changes)] };
}
