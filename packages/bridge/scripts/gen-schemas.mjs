#!/usr/bin/env node
// Generator of the bridge body check schemas from the contract: the bridge build carries only package sources
// (tools/edge/allowed-deps.json, targets[].sources), it has no contracts/ folder — so the request body schemas of the calls
// (and of /v1/revoke) are put into code:
//   packages/bridge/src/schemas.gen.ts  ← contracts/edge/bridge-api.yaml (components.schemas referred to by the bodies
//                                         of requests and 200 replies, and for each operation — body kind, reply schema, path,
//                                         query and header parameters).
// Replies are checked by the same check as requests: the bridge does not pass on an edge database reply outside the contract.
// Descriptions, examples and x-* fields do not go into code: the bridge needs only the check rules. Bodies the contract
// does not describe yet (x-stage) get body kind "stage", the bridge answers «not implemented».
// packages/bridge/test/gen.test.ts (and --check here) keeps it equal to the contract.
// Run: node packages/bridge/scripts/gen-schemas.mjs [--check]. With --check it writes nothing and fails on a difference.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

export const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const API = `${ROOT}contracts/edge/bridge-api.yaml`;
export const OUT = `${ROOT}packages/bridge/src/schemas.gen.ts`;
const METHODS = ["get", "put", "post", "delete"];
/** JSON Schema keywords the bridge check understands (src/validate.ts). Anything else in a body schema is a generator error. */
export const KEYWORDS = ["type", "const", "enum", "required", "properties", "additionalProperties", "propertyNames", "items", "minItems", "maxItems",
  "uniqueItems", "minimum", "maximum", "minLength", "maxLength", "pattern", "format", "oneOf", "anyOf", "if", "then", "else", "not", "maxProperties", "$ref"];
/** Annotation keywords: they do not go into code. */
const DROP = ["description", "examples", "default", "contentMediaType", "title"];
const FORMATS = ["uuid", "date-time"];

const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const REF = /^#\/components\/schemas\/([A-Za-z0-9_]+)$/;

/** A schema without annotations; references — by component schema name. An unclear keyword is an error, not a silent skip. */
function clean(schema, where, refs) {
  if (schema === true || (isObj(schema) && Object.keys(schema).length === 0)) return {};
  if (!isObj(schema)) throw new Error(`${where}: the schema is not an object`);
  const out = {};
  for (const [k, v] of Object.entries(schema)) {
    if (DROP.includes(k) || k.startsWith("x-")) continue;
    if (!KEYWORDS.includes(k)) throw new Error(`${where}: keyword ${k} is not supported by the bridge check`);
    if (k === "$ref") {
      const m = REF.exec(v);
      if (!m) throw new Error(`${where}: reference ${v}`);
      refs.add(m[1]);
      out.$ref = m[1];
    } else if (k === "properties") {
      out.properties = Object.fromEntries(Object.entries(v).map(([p, s]) => [p, clean(s, `${where}.${p}`, refs)]));
    } else if (["items", "additionalProperties", "propertyNames", "if", "then", "else", "not"].includes(k) && typeof v !== "boolean") {
      out[k] = clean(v, `${where}.${k}`, refs);
    } else if (k === "oneOf" || k === "anyOf") {
      out[k] = v.map((s, i) => clean(s, `${where}.${k}[${i}]`, refs));
    } else if (k === "format") {
      if (!FORMATS.includes(v)) throw new Error(`${where}: format ${v} is not supported`);
      out.format = v;
    } else out[k] = v;
  }
  return out;
}

/** A path, query or header parameter: name, whether required, schema. */
function param(p, where, refs) {
  return { name: p.name, required: p.required === true, schema: clean(p.schema ?? {}, `${where}.${p.name}`, refs), ...(p.schema?.default !== undefined ? { default: p.schema.default } : {}) };
}

/** schemas.gen.ts text from the bridge-api.yaml text. */
export function genSchemas(yamlText) {
  const doc = YAML.parse(yamlText);
  const comps = doc?.components?.schemas;
  if (!isObj(doc?.paths) || !isObj(comps)) throw new Error("bridge-api.yaml: no paths or components.schemas");
  const refs = new Set();
  const ops = {};
  for (const [path, item] of Object.entries(doc.paths)) {
    for (const m of METHODS) {
      const op = item[m];
      if (!op) continue;
      const where = `${m.toUpperCase()} ${path}`;
      if (typeof op.operationId !== "string" || typeof op["x-call"] !== "string") throw new Error(`${where}: no operationId or x-call`);
      const stage = String(op["x-stage"] ?? "P0");
      const params = (op.parameters ?? []).filter((p) => !p.$ref);
      let body = "none";
      let schema = null;
      const rb = op.requestBody;
      if (rb?.$ref) body = "stage";
      else if (rb) {
        const content = rb.content ?? {};
        if (content["application/json"]) {
          const s = content["application/json"].schema;
          if (s?.["x-stage"]) body = "stage";
          else {
            const m2 = REF.exec(s?.$ref ?? "");
            if (!m2) throw new Error(`${where}: a JSON body only as a reference to components.schemas`);
            refs.add(m2[1]);
            body = "json";
            schema = m2[1];
          }
        } else if (content["application/octet-stream"]) body = "octet";
        else throw new Error(`${where}: body type ${Object.keys(content).join(", ")}`);
      }
      // the 200 reply schema only as a reference to components.schemas; a reply given by reference to components.responses — no schema
      let reply = null;
      const ok = op.responses?.["200"];
      if (ok && !ok.$ref) {
        const rs = ok.content?.["application/json"]?.schema;
        const m3 = REF.exec(rs?.$ref ?? "");
        if (!m3) throw new Error(`${where}: a 200 reply only as a reference to components.schemas`);
        refs.add(m3[1]);
        reply = m3[1];
      }
      ops[op.operationId] = {
        call: op["x-call"],
        stage,
        body,
        schema,
        reply,
        path: params.filter((p) => p.in === "path").map((p) => param(p, where, refs)),
        query: params.filter((p) => p.in === "query").map((p) => param(p, where, refs)),
        headers: params.filter((p) => p.in === "header").map((p) => ({ ...param(p, where, refs), name: p.name.toLowerCase() })),
      };
    }
  }
  // closure of references: a component pulls its own references
  const schemas = {};
  const queue = [...refs];
  while (queue.length) {
    const name = queue.shift();
    if (schemas[name]) continue;
    if (!comps[name]) throw new Error(`bridge-api.yaml: no schema ${name}`);
    const inner = new Set();
    schemas[name] = clean(comps[name], name, inner);
    for (const r of inner) if (!schemas[r]) queue.push(r);
  }
  const sorted = Object.fromEntries(Object.keys(schemas).sort().map((k) => [k, schemas[k]]));
  return [
    "// GENERATED by packages/bridge/scripts/gen-schemas.mjs from contracts/edge/bridge-api.yaml — do not edit by hand.",
    "// Bridge request and reply body schemas (without annotations) and for each operation — body kind, reply schema, path,",
    "// query and header parameters.",
    "// Check — src/validate.ts: an unknown field → 400, a body over the limit → 413 (limits — src/routes/table.ts).",
    "",
    "export type BodyKind = \"json\" | \"octet\" | \"none\" | \"stage\";",
    "export interface ParamSpec { readonly name: string; readonly required: boolean; readonly schema: Readonly<Record<string, unknown>>; readonly default?: unknown }",
    "export interface OpSpec {",
    "  readonly call: string;",
    "  readonly stage: string;",
    "  readonly body: BodyKind;",
    "  readonly schema: string | null;",
    "  /** the 200 reply schema (null — the contract has no reply yet) */",
    "  readonly reply: string | null;",
    "  readonly path: readonly ParamSpec[];",
    "  readonly query: readonly ParamSpec[];",
    "  readonly headers: readonly ParamSpec[];",
    "}",
    "",
    `export const BRIDGE_SCHEMAS: Readonly<Record<string, Readonly<Record<string, unknown>>>> = ${JSON.stringify(sorted, null, 2)};`,
    "",
    `export const BRIDGE_OPS: Readonly<Record<string, OpSpec>> = ${JSON.stringify(ops, null, 2)};`,
    "",
  ].join("\n");
}

function main() {
  const check = process.argv.includes("--check");
  const text = genSchemas(readFileSync(API, "utf8"));
  let cur = "";
  try {
    cur = readFileSync(OUT, "utf8");
  } catch {
    // no file yet
  }
  if (cur === text) return;
  if (check) {
    console.error(`${OUT.slice(ROOT.length)} is stale — node packages/bridge/scripts/gen-schemas.mjs`);
    process.exitCode = 1;
  } else {
    writeFileSync(OUT, text);
    console.log(`written ${OUT.slice(ROOT.length)}`);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
