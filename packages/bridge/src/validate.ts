// Strict check of bridge bodies and parameters (bridge-api.yaml): by the schemas from the contract (schemas.gen.ts).
// Its own, not the shared one from @memory/wire: the bridge needs format uuid, maxProperties and not, and the @memory/wire leaf lacks them
// (edge-mcp chose the same path, src/validate.ts). Exactly what the generator lets through is supported (KEYWORDS in
// scripts/gen-schemas.mjs); the generator does not let an unknown keyword into the code.
//
// A refusal is the first violation: the path to the field (JSON Pointer, names only if «name-like», otherwise «?») and the schema keyword. Field
// values reach neither the refusal nor the log. An unknown field has its own code unknown_field (contract: «unknown field → 400»).
// Integers — only safe ones (|n| ≤ 2^53 − 1): otherwise JSON.parse has already lost precision, and a generation would be distorted silently.
import { BRIDGE_SCHEMAS } from "./schemas.gen.ts";

export type Schema = Readonly<Record<string, unknown>>;
export interface Violation {
  /** unknown_field — a field not from the schema; invalid_body — everything else */
  code: "unknown_field" | "invalid_body";
  path: string;
  keyword: string;
}

const UUID = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
const DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})[Tt](\d{2}):(\d{2}):(\d{2})(\.\d{1,9})?([Zz]|[+-]\d{2}:\d{2})$/;
const SAFE_SEGMENT = /^[A-Za-z0-9_-]{1,64}$/;
const patterns = new Map<string, RegExp>();

function re(p: string): RegExp {
  let r = patterns.get(p);
  if (!r) {
    r = new RegExp(p, "u");
    patterns.set(p, r);
  }
  return r;
}

function dateTimeOk(s: string): boolean {
  const m = DATE_TIME.exec(s);
  if (!m) return false;
  const [mo, d, h, mi, se] = [m[2], m[3], m[4], m[5], m[6]].map(Number) as [number, number, number, number, number];
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59 || se > 60) return false;
  return Number.isFinite(Date.parse(s));
}

/** String length in code points (as in JSON Schema), without walking long strings when the answer is clear from UTF-16. */
function codePoints(s: string, limit: number): number {
  if (s.length <= limit) return s.length;
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
      const d = s.charCodeAt(i + 1);
      if (d >= 0xdc00 && d <= 0xdfff) i++;
    }
    n++;
  }
  return n;
}

function typeOk(v: unknown, t: string): boolean {
  switch (t) {
    case "object":
      return !!v && typeof v === "object" && !Array.isArray(v);
    case "array":
      return Array.isArray(v);
    case "string":
      return typeof v === "string";
    case "integer":
      return typeof v === "number" && Number.isSafeInteger(v);
    case "number":
      return typeof v === "number" && Number.isFinite(v);
    case "boolean":
      return typeof v === "boolean";
    case "null":
      return v === null;
    default:
      return false;
  }
}

/** Equality of JSON values (for const, enum and uniqueItems). */
function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === (b as unknown[]).length && a.every((x, i) => same(x, (b as unknown[])[i]));
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && same((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}

const seg = (k: string | number): string => (typeof k === "number" ? String(k) : SAFE_SEGMENT.test(k) ? k : "?");

class Fail {
  constructor(readonly v: Violation) {}
}

function check(v: unknown, s: Schema, path: string, schemas: Readonly<Record<string, Schema>>): void {
  const fail = (keyword: string, code: Violation["code"] = "invalid_body"): never => {
    throw new Fail({ code, path: path || "/", keyword });
  };
  if (typeof s.$ref === "string") {
    const target = schemas[s.$ref];
    if (!target) fail("$ref");
    check(v, target!, path, schemas);
  }
  if (s.type !== undefined) {
    const types = Array.isArray(s.type) ? (s.type as string[]) : [s.type as string];
    if (!types.some((t) => typeOk(v, t))) fail("type");
  } else if (typeof v === "number" && !Number.isFinite(v)) fail("type");
  if ("const" in s && !same(v, s.const)) fail("const");
  if (Array.isArray(s.enum) && !s.enum.some((e) => same(v, e))) fail("enum");

  if (typeof v === "string") {
    if (typeof s.maxLength === "number" && codePoints(v, s.maxLength) > s.maxLength) fail("maxLength");
    if (typeof s.minLength === "number" && codePoints(v, s.minLength) < s.minLength) fail("minLength");
    if (typeof s.pattern === "string" && !re(s.pattern).test(v)) fail("pattern");
    if (s.format === "uuid" && !UUID.test(v)) fail("format");
    if (s.format === "date-time" && !dateTimeOk(v)) fail("format");
  }
  if (typeof v === "number") {
    if (typeof s.minimum === "number" && v < s.minimum) fail("minimum");
    if (typeof s.maximum === "number" && v > s.maximum) fail("maximum");
  }
  if (Array.isArray(v)) {
    if (typeof s.minItems === "number" && v.length < s.minItems) fail("minItems");
    if (typeof s.maxItems === "number" && v.length > s.maxItems) fail("maxItems");
    if (s.uniqueItems === true) {
      const seen = new Set<string>();
      for (const x of v) {
        const key = typeof x === "string" ? `s${x}` : `j${JSON.stringify(x)}`;
        if (seen.has(key)) fail("uniqueItems");
        seen.add(key);
      }
    }
    if (s.items && typeof s.items === "object") for (let i = 0; i < v.length; i++) check(v[i], s.items as Schema, `${path}/${i}`, schemas);
  }
  if (v && typeof v === "object" && !Array.isArray(v)) {
    const o = v as Record<string, unknown>;
    const keys = Object.keys(o);
    if (typeof s.maxProperties === "number" && keys.length > s.maxProperties) fail("maxProperties");
    if (Array.isArray(s.required)) for (const r of s.required as string[]) if (!Object.prototype.hasOwnProperty.call(o, r)) throw new Fail({ code: "invalid_body", path: `${path}/${seg(r)}`, keyword: "required" });
    const props = (s.properties ?? {}) as Record<string, Schema>;
    for (const k of keys) {
      const p = `${path}/${seg(k)}`;
      if (s.propertyNames && typeof s.propertyNames === "object") check(k, s.propertyNames as Schema, p, schemas);
      if (Object.prototype.hasOwnProperty.call(props, k)) check(o[k], props[k]!, p, schemas);
      else if (s.additionalProperties === false) throw new Fail({ code: "unknown_field", path: p, keyword: "additionalProperties" });
      else if (s.additionalProperties && typeof s.additionalProperties === "object") check(o[k], s.additionalProperties as Schema, p, schemas);
    }
  }
  if (Array.isArray(s.oneOf)) {
    let n = 0;
    for (const alt of s.oneOf as Schema[]) if (passes(v, alt, path, schemas)) n++;
    if (n !== 1) fail("oneOf");
  }
  if (Array.isArray(s.anyOf) && !(s.anyOf as Schema[]).some((alt) => passes(v, alt, path, schemas))) fail("anyOf");
  if (s.not && typeof s.not === "object" && passes(v, s.not as Schema, path, schemas)) fail("not");
  if (s.if && typeof s.if === "object") {
    if (passes(v, s.if as Schema, path, schemas)) {
      if (s.then && typeof s.then === "object") check(v, s.then as Schema, path, schemas);
    } else if (s.else && typeof s.else === "object") check(v, s.else as Schema, path, schemas);
  }
}

function passes(v: unknown, s: Schema, path: string, schemas: Readonly<Record<string, Schema>>): boolean {
  try {
    check(v, s, path, schemas);
    return true;
  } catch (e) {
    if (e instanceof Fail) return false;
    throw e;
  }
}

/** Check a value against a schema (or a component schema name). null — the value fits. */
export function validate(v: unknown, schema: Schema | string, schemas: Readonly<Record<string, Schema>> = BRIDGE_SCHEMAS): Violation | null {
  const s = typeof schema === "string" ? schemas[schema] : schema;
  if (!s) return { code: "invalid_body", path: "/", keyword: "$ref" };
  try {
    check(v, s, "", schemas);
    return null;
  } catch (e) {
    if (e instanceof Fail) return e.v;
    throw e;
  }
}

/**
 * The first repeated key of an object in JSON text, or null. JSON.parse silently takes the last of the repeats — while the check,
 * the exporter and the edge could read the body differently. The text must already be valid JSON (otherwise the answer is undefined).
 */
export function findDuplicateKey(text: string): string | null {
  const stack: (Set<string> | null)[] = [];
  let expectKey = false;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c === 0x22) {
      // a string: up to an unescaped quote
      let j = i + 1;
      while (j < text.length) {
        const d = text.charCodeAt(j);
        if (d === 0x5c) j += 2;
        else if (d === 0x22) break;
        else j++;
      }
      const top = stack[stack.length - 1];
      if (top && expectKey) {
        const key = JSON.parse(text.slice(i, j + 1)) as string;
        if (top.has(key)) return key;
        top.add(key);
        expectKey = false;
      }
      i = j;
    } else if (c === 0x7b) {
      stack.push(new Set());
      expectKey = true;
    } else if (c === 0x5b) {
      stack.push(null);
    } else if (c === 0x7d || c === 0x5d) {
      stack.pop();
      expectKey = false;
    } else if (c === 0x2c) {
      expectKey = stack[stack.length - 1] !== null && stack.length > 0;
    }
  }
  return null;
}
