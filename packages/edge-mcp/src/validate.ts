// Tool argument check at the edge (error-codes.json invalid_argument: the same text as the internal
// gateway's for this tool). The gateway checks the contracts/mcp-tools.json input schema with ajv (draft 2020-12, allErrors,
// useDefaults, ajv-formats full) and prints ajv.errorsText with "; " between errors and the extra property name. ajv does not
// fit the edge: it builds the check with new Function, and the edge processes run with --disallow-code-generation-from-strings.
// Here the schema is walked by hand for the subset of keywords found in the C1 and C2 input schemas, in the same
// order as ajv and with the same words. An unknown keyword is a developer error (an exception), not a silent
// skip: the contract changes the schema, and the parity test (test/validate.test.ts) will notice it.
//
// The ajv order (compile/rules.ts, validate/index.ts): first the keywords without a type ($ref; const, enum; not, anyOf, oneOf,
// allOf, if/then/else), then the type groups number → string → array → object, each only if the data has that type; in
// the array group items comes before uniqueItems (ajv declares items "before: uniqueItems").
// A type error: if the schema has one type and keywords of its group, at the end of that group (the data are not of that
// type); otherwise before all groups. Property defaults (useDefaults) are set at the start of the object group, before required.

type Json = null | boolean | number | string | Json[] | { [k: string]: Json };
type Schema = Record<string, unknown>;
interface Err { path: string; message: string }

/** RFC 3339 full-date with the day checked against the month (ajv-formats full mode `date`). */
const DATE = /^(\d\d\d\d)-(\d\d)-(\d\d)$/;
const DAYS = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const isLeap = (y: number): boolean => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
const fullDate = (str: string): boolean => {
  const m = DATE.exec(str);
  if (!m) return false;
  const y = +m[1]!, mo = +m[2]!, d = +m[3]!;
  return mo >= 1 && mo <= 12 && d >= 1 && d <= (mo === 2 && isLeap(y) ? 29 : DAYS[mo]!);
};
/** RFC 3339 time with a required zone, a leap second only at 23:59 UTC (ajv-formats full mode, strict time zone). */
const TIME = /^(\d\d):(\d\d):(\d\d(?:\.\d+)?)(z|([+-])(\d\d)(?::?(\d\d))?)?$/i;
const fullTime = (str: string): boolean => {
  const m = TIME.exec(str);
  if (!m) return false;
  const hr = +m[1]!, min = +m[2]!, sec = +m[3]!, tz = m[4], sign = m[5] === "-" ? -1 : 1, tzH = +(m[6] || 0), tzM = +(m[7] || 0);
  if (tzH > 23 || tzM > 59 || !tz) return false;
  if (hr <= 23 && min <= 59 && sec < 60) return true;
  const utcMin = min - tzM * sign, utcHr = hr - tzH * sign - (utcMin < 0 ? 1 : 0);
  return (utcHr === 23 || utcHr === -1) && (utcMin === 59 || utcMin === -1) && sec < 61;
};

/** RFC 3986 absolute URI (ajv-formats full mode `uri`, the same expression): the format of the addresses in the C2 answers. */
const NOT_URI_FRAGMENT = /\/|:/;
const URI = /^(?:[a-z][a-z0-9+\-.]*:)(?:\/?\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:]|%[0-9a-f]{2})*@)?(?:\[(?:(?:(?:(?:[0-9a-f]{1,4}:){6}|::(?:[0-9a-f]{1,4}:){5}|(?:[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){4}|(?:(?:[0-9a-f]{1,4}:){0,1}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){3}|(?:(?:[0-9a-f]{1,4}:){0,2}[0-9a-f]{1,4})?::(?:[0-9a-f]{1,4}:){2}|(?:(?:[0-9a-f]{1,4}:){0,3}[0-9a-f]{1,4})?::[0-9a-f]{1,4}:|(?:(?:[0-9a-f]{1,4}:){0,4}[0-9a-f]{1,4})?::)(?:[0-9a-f]{1,4}:[0-9a-f]{1,4}|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?))|(?:(?:[0-9a-f]{1,4}:){0,5}[0-9a-f]{1,4})?::[0-9a-f]{1,4}|(?:(?:[0-9a-f]{1,4}:){0,6}[0-9a-f]{1,4})?::)|[Vv][0-9a-f]+\.[a-z0-9\-._~!$&'()*+,;=:]+)\]|(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)|(?:[a-z0-9\-._~!$&'()*+,;=]|%[0-9a-f]{2})*)(?::\d*)?(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*|\/(?:(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)?|(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})+(?:\/(?:[a-z0-9\-._~!$&'()*+,;=:@]|%[0-9a-f]{2})*)*)(?:\?(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?(?:#(?:[a-z0-9\-._~!$&'()*+,;=:@/?]|%[0-9a-f]{2})*)?$/i;

/**
 * ajv-formats formats in full mode: those found in the C1 and C2 input schemas and in the C2 output schemas the edge checks its
 * answers against (scripts/gen-tools.mjs checks every one of them against FORMAT_NAMES, so an unknown one fails the build).
 */
const FORMATS: Readonly<Record<string, (s: string) => boolean>> = {
  uri: (s) => NOT_URI_FRAGMENT.test(s) && URI.test(s),
  uuid: (s) => /^(?:urn:uuid:)?[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(s),
  email: (s) => /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(s),
  date: fullDate,
  "date-time": (s) => {
    const parts = s.split(/t|\s/i);
    return parts.length === 2 && fullDate(parts[0]!) && fullTime(parts[1]!);
  },
};

/** Keywords the check understands; descriptive ones are skipped. */
const NUMBER_KW = ["maximum", "minimum", "exclusiveMaximum", "exclusiveMinimum"];
const STRING_KW = ["maxLength", "minLength", "pattern", "format"];
const ARRAY_KW = ["maxItems", "minItems", "uniqueItems", "items"];
const OBJECT_KW = ["minProperties", "maxProperties", "required", "additionalProperties", "properties"];
const ANY_KW = ["$ref", "const", "enum", "not", "anyOf", "oneOf", "allOf", "if", "then", "else", "type"];
const META_KW = ["$schema", "$defs", "description", "title", "default", "examples", "$comment", "contentEncoding", "contentMediaType"];
const KNOWN = new Set([...NUMBER_KW, ...STRING_KW, ...ARRAY_KW, ...OBJECT_KW, ...ANY_KW, ...META_KW]);
/** The keywords and formats the check understands — scripts/gen-tools.mjs keeps its own copy, test/gen.test.ts keeps them equal. */
export const KEYWORD_NAMES: readonly string[] = [...KNOWN].sort();
export const FORMAT_NAMES: readonly string[] = Object.keys(FORMATS).sort();

const patterns = new Map<string, RegExp>();
const patternOf = (p: string): RegExp => {
  let re = patterns.get(p);
  if (!re) {
    re = new RegExp(p, "u");
    patterns.set(p, re);
  }
  return re;
};

const typeOf = (d: unknown): string =>
  d === null ? "null" : Array.isArray(d) ? "array" : typeof d === "number" ? (Number.isInteger(d) ? "integer" : "number") : typeof d;
const isType = (d: unknown, t: string): boolean => {
  const have = typeOf(d);
  return t === have || (t === "number" && have === "integer");
};
/** The ajv group for a given type, integer and number being the number group. */
const groupOf = (t: string): string => (t === "integer" ? "number" : t);
const GROUP_KW: Readonly<Record<string, readonly string[]>> = { number: NUMBER_KW, string: STRING_KW, array: ARRAY_KW, object: OBJECT_KW };
const hasGroupRules = (s: Schema, group: string): boolean => (GROUP_KW[group] ?? []).some((k) => k in s);
/** String length in code points (ajv ucs2length). */
const ucs2 = (s: string): number => {
  let n = 0;
  for (const _ of s) n++;
  return n;
};
const ptr = (path: string, key: string | number): string => `${path}/${String(key).replace(/~/g, "~0").replace(/\//g, "~1")}`;
const equal = (a: unknown, b: unknown): boolean => {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === (b as unknown[]).length && a.every((x, i) => equal(x, (b as unknown[])[i]));
  const ka = Object.keys(a as object), kb = Object.keys(b as object);
  return ka.length === kb.length && ka.every((k) => Object.hasOwn(b as object, k) && equal((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
};

class Walker {
  readonly errors: Err[] = [];
  private readonly root: Schema;
  constructor(root: Schema) {
    this.root = root;
  }

  private resolve(ref: string): Schema {
    const m = /^#\/\$defs\/([^/]+)$/.exec(ref);
    const s = m ? (this.root.$defs as Record<string, Schema> | undefined)?.[m[1]!] : undefined;
    if (!s) throw new Error(`validate: reference ${ref} is not supported`);
    return s;
  }

  /** Check data against schema s; returns whether it passed. Errors gather in errors (allErrors). */
  check(s: Schema, data: unknown, path: string): boolean {
    for (const k of Object.keys(s)) if (!KNOWN.has(k)) throw new Error(`validate: keyword ${k} is not supported`);
    const before = this.errors.length;
    const types = s.type === undefined ? [] : Array.isArray(s.type) ? (s.type as string[]) : [s.type as string];
    const single = types.length === 1 ? types[0]! : null;
    const deferType = single !== null && GROUP_KW[groupOf(single)] !== undefined && single !== "integer" && hasGroupRules(s, groupOf(single));
    const typeOk = !types.length || types.some((t) => isType(data, t));
    if (types.length && !deferType && !typeOk) this.err(path, `must be ${types.join(",")}`);

    // keywords without a type ($ref; const, enum; anyOf; if/then/else)
    if (typeof s.$ref === "string") this.check(this.resolve(s.$ref), data, path);
    if ("const" in s && !equal(data, s.const)) this.err(path, "must be equal to constant");
    if (Array.isArray(s.enum) && !s.enum.some((v) => equal(v, data))) this.err(path, "must be equal to one of the allowed values");
    // ajv applies no defaults inside not, anyOf, oneOf and if (a composite rule): the walk does the same
    if (s.not !== undefined) {
      const mark = this.errors.length;
      const ok = this.composite(() => this.check(s.not as Schema, data, path));
      this.errors.length = mark;
      if (ok) this.err(path, "must NOT be valid");
    }
    if (Array.isArray(s.anyOf)) {
      const mark = this.errors.length;
      const ok = this.composite(() => (s.anyOf as Schema[]).map((sub) => this.check(sub, data, path))).some(Boolean);
      if (ok) this.errors.length = mark;
      else this.err(path, "must match a schema in anyOf");
    }
    if (Array.isArray(s.oneOf)) {
      const mark = this.errors.length;
      const passed = this.composite(() => (s.oneOf as Schema[]).map((sub) => this.check(sub, data, path))).filter(Boolean).length;
      if (passed === 1) this.errors.length = mark;
      else this.err(path, "must match exactly one schema in oneOf");
    }
    if (Array.isArray(s.allOf)) for (const sub of s.allOf as Schema[]) this.check(sub, data, path);
    if (s.if !== undefined && (s.then !== undefined || s.else !== undefined)) {
      const mark = this.errors.length;
      const cond = this.composite(() => this.check(s.if as Schema, data, path));
      this.errors.length = mark;
      const branch = cond ? "then" : "else";
      if (s[branch] !== undefined && !this.check(s[branch] as Schema, data, path)) this.err(path, `must match "${branch}" schema`);
    }

    // type groups
    if (typeof data === "number") {
      if (typeof s.maximum === "number" && !(data <= s.maximum)) this.err(path, `must be <= ${s.maximum}`);
      if (typeof s.minimum === "number" && !(data >= s.minimum)) this.err(path, `must be >= ${s.minimum}`);
      if (typeof s.exclusiveMaximum === "number" && !(data < s.exclusiveMaximum)) this.err(path, `must be < ${s.exclusiveMaximum}`);
      if (typeof s.exclusiveMinimum === "number" && !(data > s.exclusiveMinimum)) this.err(path, `must be > ${s.exclusiveMinimum}`);
    } else if (deferType && groupOf(single!) === "number" && !typeOk) this.err(path, `must be ${single}`);
    if (typeof data === "string") {
      if (typeof s.maxLength === "number" && ucs2(data) > s.maxLength) this.err(path, `must NOT have more than ${s.maxLength} characters`);
      if (typeof s.minLength === "number" && ucs2(data) < s.minLength) this.err(path, `must NOT have fewer than ${s.minLength} characters`);
      if (typeof s.pattern === "string" && !patternOf(s.pattern).test(data)) this.err(path, `must match pattern "${s.pattern}"`);
      if (typeof s.format === "string") {
        const ok = FORMATS[s.format];
        if (!ok) throw new Error(`validate: format ${s.format} is not supported`);
        if (!ok(data)) this.err(path, `must match format "${s.format}"`);
      }
    } else if (deferType && single === "string" && !typeOk) this.err(path, `must be ${single}`);
    if (Array.isArray(data)) {
      if (typeof s.maxItems === "number" && data.length > s.maxItems) this.err(path, `must NOT have more than ${s.maxItems} items`);
      if (typeof s.minItems === "number" && data.length < s.minItems) this.err(path, `must NOT have fewer than ${s.minItems} items`);
      // ajv declares items "before: uniqueItems": item errors come before duplicates
      if (s.items && typeof s.items === "object") data.forEach((d, i) => this.check(s.items as Schema, d, ptr(path, i)));
      if (s.uniqueItems === true) this.unique(s, data, path);
    } else if (deferType && single === "array" && !typeOk) this.err(path, `must be ${single}`);
    if (typeOf(data) === "object") {
      const o = data as Record<string, unknown>;
      const props = (s.properties ?? {}) as Record<string, Schema>;
      if (!this.inComposite) for (const [k, sub] of Object.entries(props)) if (o[k] === undefined && sub && "default" in sub) o[k] = structuredClone(sub.default);
      const n = Object.keys(o).length;
      if (typeof s.maxProperties === "number" && n > s.maxProperties) this.err(path, `must NOT have more than ${s.maxProperties} properties`);
      if (typeof s.minProperties === "number" && n < s.minProperties) this.err(path, `must NOT have fewer than ${s.minProperties} properties`);
      if (Array.isArray(s.required)) for (const k of s.required as string[]) if (o[k] === undefined) this.err(path, `must have required property '${k}'`);
      if (s.additionalProperties === false) for (const k in o) if (!Object.hasOwn(props, k)) this.err(path, `must NOT have additional properties: ${k}`);
      for (const [k, sub] of Object.entries(props)) if (o[k] !== undefined) this.check(sub, o[k], ptr(path, k));
    } else if (deferType && single === "object" && !typeOk) this.err(path, `must be ${single}`);
    return this.errors.length === before;
  }

  /** uniqueItems for simple items (as ajv loopN): from the end, the first duplicate gives "items ## j and i". */
  private unique(s: Schema, data: unknown[], path: string): void {
    if (data.length <= 1) return;
    const itemTypes = s.items && typeof s.items === "object" && (s.items as Schema).type !== undefined
      ? ([] as string[]).concat((s.items as Schema).type as string | string[]) : [];
    const scalar = itemTypes.length > 0 && !itemTypes.some((t) => t === "object" || t === "array");
    if (scalar) {
      const seen = new Map<unknown, number>();
      for (let i = data.length - 1; i >= 0; i--) {
        let item = data[i];
        if (!itemTypes.some((t) => isType(item, t))) continue;
        if (itemTypes.length > 1 && typeof item === "string") item = `${item}_`;
        const j = seen.get(item);
        if (j !== undefined) {
          this.err(path, `must NOT have duplicate items (items ## ${j} and ${i} are identical)`);
          return;
        }
        seen.set(item, i);
      }
      return;
    }
    for (let i = data.length - 1; i > 0; i--)
      for (let j = i - 1; j >= 0; j--)
        if (equal(data[i], data[j])) {
          this.err(path, `must NOT have duplicate items (items ## ${j} and ${i} are identical)`);
          return;
        }
  }

  private compositeDepth = 0;
  private get inComposite(): boolean { return this.compositeDepth > 0; }
  private composite<T>(f: () => T): T {
    this.compositeDepth++;
    try {
      return f();
    } finally {
      this.compositeDepth--;
    }
  }

  private err(path: string, message: string): void {
    this.errors.push({ path, message });
  }
}

/**
 * Check tool arguments by the input schema: valid gives ok (property defaults already set in args, as useDefaults of the
 * gateway); invalid gives the error text "data/<path> <what is wrong>" joined by "; ".
 */
export function validateInput(schema: Readonly<Record<string, unknown>>, args: unknown): { ok: true } | { ok: false; message: string } {
  const w = new Walker(schema as Schema);
  if (w.check(schema as Schema, args, "")) return { ok: true };
  return { ok: false, message: w.errors.map((e) => `data${e.path} ${e.message}`).join("; ") };
}

/**
 * Top-level integer parameters are clamped into the schema bounds with rounding (as clampArgs of the gateway): limit 0 → 1,
 * max_tokens 200 → 1000. Numbers only; the rest is left to the check.
 */
export function clampArgs(schema: Readonly<Record<string, unknown>>, args: Record<string, unknown>): void {
  const props = (schema.properties ?? {}) as Record<string, { type?: string; minimum?: number; maximum?: number }>;
  for (const [k, s] of Object.entries(props)) {
    const v = args[k];
    if (s.type !== "integer" || typeof v !== "number" || !Number.isFinite(v)) continue;
    args[k] = Math.round(Math.min(s.maximum ?? v, Math.max(s.minimum ?? v, v)));
  }
}

export type { Json };
