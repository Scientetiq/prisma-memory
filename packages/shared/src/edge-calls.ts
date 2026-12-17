// Calls from outside (contracts/edge/calls.md): what the inner side reads from contracts/edge/mcp-tools-edge.json — which
// tools are C2, their actions and body argument, and the input schema the edge serves (the inner one with input.set and
// input.drop). The gateway checks a call against these, never against what the executor says about a tool.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Ajv2020, type ValidateFunction } from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import { CONTRACTS_DIR, mcpContract } from "./contracts.ts";

const addFormats = ((addFormatsModule as unknown as { default?: unknown }).default ?? addFormatsModule) as (a: Ajv2020) => void;

/** The media type of a request on the `calls` listener (contracts/edge/calls.md 8.3): the gateway and memory-callexec share it. */
export const EDGE_CALL_CONTENT_TYPE = "application/vnd.memory.edge-call";

/** Constants of the lane (calls.md section 19). */
export const EDGE_CALL_LIMITS = Object.freeze({
  maxAgeMs: 120_000,
  maxFutureMs: 10_000,
  maxLinkAgeMs: 1_020_000,
  headMaxBytes: 524_288,
  payloadMaxBytes: 52_428_800,
  resultMaxBytes: 262_144,
});

/** Tools never served from outside, whatever the settings or the edge table say (calls.md 2.2). The gateway's own list. */
export const NEVER_FROM_OUTSIDE: ReadonlySet<string> = new Set([
  "memory_promote", "memory_open", "memory_space_create", "memory_space_add_member", "memory_space_remove_member", "memory_process_now",
]);

export interface EdgeC2Tool {
  name: string;
  actions: string[];
  /**
   * Arguments that need more actions (calls.md 2.2): a call that gives the argument a value (a non-empty list, any other value
   * but null) needs every action named for it, besides one of `actions`.
   */
  argumentActions?: Record<string, string[]>;
  /** The argument that travels as the body of the call (calls.md 5), with its encoding on the edge. */
  body?: { field: string; argument: string; encoding: "base64" | "utf8" };
  input?: { set?: Record<string, unknown>; drop?: string[] };
  derive?: { from: string; root?: string; drop?: string[]; set?: Record<string, unknown> };
}

interface EdgeToolsFile {
  tools: Record<string, { class?: string; actions?: string[]; argument_actions?: Record<string, string[]>; body?: EdgeC2Tool["body"]; input?: EdgeC2Tool["input"];
                          derive?: EdgeC2Tool["derive"] }>;
  actions: { names: string[] };
}

let cached: EdgeToolsFile | null = null;
function edgeTools(): EdgeToolsFile {
  return (cached ??= JSON.parse(readFileSync(resolve(CONTRACTS_DIR, "edge", "mcp-tools-edge.json"), "utf8")) as EdgeToolsFile);
}

/** The action names of edge.c2_actions (mcp-tools-edge.json#/actions/names). */
export function edgeCallActions(): readonly string[] {
  return edgeTools().actions.names;
}

/** A C2 tool of the edge table, or null: not C2, never from outside, or not an inner tool. */
export function edgeC2Tool(name: string): EdgeC2Tool | null {
  if (NEVER_FROM_OUTSIDE.has(name) || !/^memory_[a-z_]{1,40}$/.test(name)) return null;
  const t = Object.prototype.hasOwnProperty.call(edgeTools().tools, name) ? edgeTools().tools[name] : undefined;
  if (!t || t.class !== "C2" || !Array.isArray(t.actions) || !t.actions.length) return null;
  if (!mcpContract().tools.some((x) => x.name === name)) return null;
  return { name, actions: [...t.actions], ...(t.argument_actions ? { argumentActions: structuredClone(t.argument_actions) } : {}), ...(t.body ? { body: t.body } : {}), ...(t.input ? { input: t.input } : {}), ...(t.derive ? { derive: t.derive } : {}) };
}

/**
 * The action of memory_upload by the DECLARED type — the route's early refusal only. text/markdown, text/x-markdown and
 * text/plain are text files (the text types of upload() in the gateway), every other format a document. The tool itself
 * decides the kind by the bytes and refuses a call whose declared kind differs (gateway write.ts, edgeUploadKind).
 */
export function uploadAction(mime: unknown): "text_file" | "document" {
  const m = typeof mime === "string" ? mime.split(";")[0]!.trim().toLowerCase() : "";
  return m === "text/markdown" || m === "text/x-markdown" || m === "text/plain" ? "text_file" : "document";
}

// ---------------------------------------------------------------- JSON pointers (RFC 6901): "" is the whole document, every
// other pointer starts with "/", "~1" stands for "/" and "~0" for "~"; an array index has no sign and no leading zero
const parts = (ptr: string): string[] => {
  if (ptr === "") return [];
  if (!ptr.startsWith("/")) throw new Error(`pointer ${ptr}: must start with /`);
  return ptr.slice(1).split("/").map((p) => p.replace(/~1/g, "/").replace(/~0/g, "~"));
};
const index = (p: string): number => {
  if (!/^(0|[1-9][0-9]*)$/.test(p)) throw new Error(`array index ${p} is not an RFC 6901 index`);
  return Number(p);
};
type Node = Record<string, unknown> | unknown[];
function at(doc: unknown, ps: string[]): unknown {
  let cur = doc;
  for (const p of ps) {
    if (Array.isArray(cur)) cur = cur[index(p)];
    else if (cur && typeof cur === "object" && Object.prototype.hasOwnProperty.call(cur, p)) cur = (cur as Record<string, unknown>)[p];
    else throw new Error(`pointer /${ps.join("/")}: no node`);
  }
  return cur;
}

/** Removes the node at ptr; a removed property also leaves the `required` lists of its object schema (unrequire). */
export function dropPointer(doc: Node, ptr: string): void {
  const ps = parts(ptr);
  const name = ps.at(-1);
  if (name === undefined) throw new Error("drop: the root cannot be dropped");
  const parent = at(doc, ps.slice(0, -1));
  if (Array.isArray(parent) || !parent || typeof parent !== "object") throw new Error(`drop ${ptr}: removing from a list is not supported`);
  if (!Object.prototype.hasOwnProperty.call(parent, name)) throw new Error(`drop ${ptr}: no node`);
  delete (parent as Record<string, unknown>)[name];
  if (ps.length >= 2 && ps.at(-2) === "properties") unrequire(at(doc, ps.slice(0, -2)), name);
}

/**
 * A dropped property leaves every required list that applies to the same object: the owner's own and those of its
 * then / else / allOf / anyOf / oneOf branches, at every depth of them (not `if`: there it is a condition).
 */
function unrequire(owner: unknown, name: string): void {
  if (!owner || typeof owner !== "object" || Array.isArray(owner)) return;
  const o = owner as Record<string, unknown>;
  if (Array.isArray(o.required)) o.required = (o.required as unknown[]).filter((r) => r !== name);
  for (const k of ["then", "else"]) unrequire(o[k], name);
  for (const k of ["allOf", "anyOf", "oneOf"]) if (Array.isArray(o[k])) for (const b of o[k] as unknown[]) unrequire(b, name);
}

/** Puts a copy of value at ptr (a new node or a replacement). */
export function setPointer(doc: Node, ptr: string, value: unknown): void {
  const ps = parts(ptr);
  const name = ps.at(-1);
  if (name === undefined) throw new Error("set: the root cannot be replaced");
  const parent = at(doc, ps.slice(0, -1));
  if (Array.isArray(parent)) parent[index(name)] = structuredClone(value);
  else if (parent && typeof parent === "object") (parent as Record<string, unknown>)[name] = structuredClone(value);
  else throw new Error(`set ${ptr}: the parent is not an object`);
}

/**
 * The input schema of a C2 tool as the inner side checks a call: the inner schema with input.set and input.drop of the
 * edge table, and without the body argument — the body travels as the payload, never inside `arguments`.
 */
export function edgeInputSchema(tool: EdgeC2Tool): Record<string, unknown> {
  const inner = mcpContract().tools.find((t) => t.name === tool.name);
  if (!inner) throw new Error(`${tool.name}: not an inner tool`);
  const schema = structuredClone(inner.inputSchema) as Record<string, unknown>;
  for (const [ptr, value] of Object.entries(tool.input?.set ?? {})) setPointer(schema, ptr, value);
  for (const ptr of tool.input?.drop ?? []) dropPointer(schema, ptr);
  const props = schema.properties as Record<string, unknown> | undefined;
  if (tool.body && props && Object.prototype.hasOwnProperty.call(props, tool.body.argument)) dropPointer(schema, `/properties/${tool.body.argument}`);
  return schema;
}

const ajv = new Ajv2020({ strict: false, allErrors: true, useDefaults: true, coerceTypes: false });
addFormats(ajv);
const validators = new Map<string, ValidateFunction>();

/** Checks the arguments of a call against the edge input schema of its tool (calls.md 8.4, step 10). */
export function validateEdgeCallInput(tool: EdgeC2Tool, args: unknown): { ok: true } | { ok: false; message: string } {
  let v = validators.get(tool.name);
  if (!v) { v = ajv.compile(edgeInputSchema(tool)); validators.set(tool.name, v); }
  if (v(args)) return { ok: true };
  const errs = (v.errors ?? []).map((e) => e.keyword === "additionalProperties"
    ? { ...e, message: `${e.message}: ${(e.params as { additionalProperty?: string }).additionalProperty}` } : e);
  return { ok: false, message: ajv.errorsText(errs, { separator: "; " }) };
}

// ---------------------------------------------------------------- output: derive and projection (calls.md 10, point 1)
/** Property names that never leave in an answer to an edge caller (calls.md 10, point 2). */
export const EDGE_FORBIDDEN_NAMES: ReadonlySet<string> = new Set(["hidden_closed", "hidden", "workplace_url", "open_check", "open_check_accepted",
  "personal_class", "personal_class_reason", "extended_write", "extended_open", "key_expires_at", "expires_warning", "trash_url"]);

/**
 * The edge output schema of a C2 tool: `derive` of mcp-tools-edge.json over the inner output schema of the tool named by
 * `from` — `root` takes the schema at that pointer (with the `$schema` and `$defs` of the whole), `drop` removes each named property (and its name from every required
 * list that applies), `set` puts the given value at each pointer.
 */
export function deriveEdgeOutputSchema(tool: EdgeC2Tool): Record<string, unknown> {
  const rule = tool.derive ?? { from: tool.name };
  const inner = mcpContract().tools.find((t) => t.name === rule.from);
  if (!inner?.outputSchema) throw new Error(`${tool.name}: derive.from ${rule.from} has no output schema`);
  const src = structuredClone(inner.outputSchema) as Record<string, unknown>;
  let out: Record<string, unknown>;
  if (rule.root) {
    out = {};
    if ("$schema" in src) out.$schema = src.$schema;
    Object.assign(out, structuredClone(at(src, parts(rule.root)) as Record<string, unknown>));
    if ("$defs" in src) out.$defs = src.$defs;
  } else out = src;
  for (const ptr of rule.drop ?? []) dropPointer(out, ptr);
  for (const [ptr, value] of Object.entries(rule.set ?? {})) setPointer(out, ptr, value);
  return out;
}

type Schema = Record<string, unknown>;
function resolveRef(s: Schema, root: Schema): Schema {
  let cur = s;
  for (let i = 0; i < 16 && typeof cur.$ref === "string"; i++) {
    const ref = cur.$ref as string;
    if (!ref.startsWith("#")) return {};
    cur = at(root, parts(ref.slice(1))) as Schema;
  }
  return cur;
}
const plainObject = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === "object" && !Array.isArray(v);

/** Every property name a schema (with its allOf, if/then/else, oneOf and anyOf branches) names for an object. */
function namedProperties(s: Schema, root: Schema): Map<string, Schema[]> {
  const out = new Map<string, Schema[]>();
  const visit = (x: unknown, depth: number): void => {
    if (!plainObject(x) || depth > 8) return;
    const r = resolveRef(x, root);
    if (plainObject(r.properties)) for (const [k, v] of Object.entries(r.properties)) out.set(k, [...(out.get(k) ?? []), v as Schema]);
    for (const key of ["allOf", "oneOf", "anyOf"]) if (Array.isArray(r[key])) for (const b of r[key] as unknown[]) visit(b, depth + 1);
    for (const key of ["then", "else"]) visit(r[key], depth + 1);
  };
  visit(s, 0);
  return out;
}

/**
 * The result projected onto the edge schema: a property the schema does not name is removed, at every depth, and a
 * forbidden name is removed whatever the schema says. The caller then validates the projection against the schema.
 */
export function projectOntoSchema(value: unknown, schema: Schema, root: Schema = schema): unknown {
  const s = resolveRef(schema, root);
  if (Array.isArray(value)) {
    const items = plainObject(s.items) ? s.items as Schema : null;
    return value.map((v) => items ? projectOntoSchema(v, items, root) : stripForbidden(v));
  }
  if (!plainObject(value)) return value;
  const named = namedProperties(s, root);
  const open = s.additionalProperties !== undefined && s.additionalProperties !== false && named.size === 0;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value)) {
    if (EDGE_FORBIDDEN_NAMES.has(k)) continue;
    const sub = named.get(k);
    if (sub) out[k] = projectOntoSchema(v, sub[0]!, root);
    else if (open) out[k] = plainObject(s.additionalProperties) ? projectOntoSchema(v, s.additionalProperties as Schema, root) : stripForbidden(v);
  }
  return out;
}

/** Removes the forbidden names at every depth of a value no schema describes. */
export function stripForbidden(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(stripForbidden);
  if (!plainObject(v)) return v;
  return Object.fromEntries(Object.entries(v).filter(([k]) => !EDGE_FORBIDDEN_NAMES.has(k)).map(([k, x]) => [k, stripForbidden(x)]));
}

const ajvOut = new Ajv2020({ strict: false, allErrors: false, useDefaults: false, coerceTypes: false });
addFormats(ajvOut);
const outputValidators = new Map<string, ValidateFunction>();
/** Validates a projected result against the edge output schema of its tool. */
export function validateEdgeOutput(tool: EdgeC2Tool, value: unknown): boolean {
  let v = outputValidators.get(tool.name);
  if (!v) { v = ajvOut.compile(deriveEdgeOutputSchema(tool)); outputValidators.set(tool.name, v); }
  return v(value) === true;
}
