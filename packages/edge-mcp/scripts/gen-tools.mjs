#!/usr/bin/env node
// Generator of the edge-mcp tools from the contracts: the edge build has no contracts/ folder, so what the
// process needs is put into code, packages/edge-mcp/src/tools.gen.ts:
//   - the C1 tools of contracts/edge/mcp-tools-edge.json: name, title, description, input schema and hints come
//     from contracts/mcp-tools.json as is (the skill works unchanged), the output schema is the edge's (derive rule); the input
//     schema gets only the input.set values of the edge (its own max_tokens default for memory_read; the edge has no settings);
//     a C1 entry with its own `description` (memory_me: the answer outside has other fields) is served with that one;
//     memory_search and memory_list get one outside sentence after the inner description (C1_SENTENCES);
//   - the C2 tools (writes, contracts/edge/calls.md 9.1): the input schema is the inner one with input.set and input.drop, and
//     the argument named by body.argument is never required (without it the answer is an upload link); the output schema is
//     oneOf [derive(inner output), c2.accepted] and, for a tool with a body, c2.upload_link; derive applies the same
//     rule as deriveEdgeOutputSchema in packages/shared/src/edge-calls.ts; the description is the inner one without a sentence
//     that names a forbidden string, followed by the edge sentences of calls.md 9.2 that apply (EDGE_SENTENCES); memory_status
//     comes from edge_only as written there;
//   - the never names do not enter the build; a call of one gets tool_unavailable with the same text as an unknown name (the
//     never names are in the list of forbidden strings);
//   - the edge-mcp refusal texts of section 1b, three gate policy refusals of section 1e and the quota refusal of section 1d
//     (quota_exceeded), the section 1f refusal asking for a login with a code (mfa_login_required) and the refusals of the
//     calls lane of section 4, from contracts/edge/error-codes.json;
//   - the daily quota kind of each C1 and C2 tool and the list of kinds from contracts/edge/mcp-tools-edge.json#/quota:
//     take is the kind a call spends before the call, textTokens adds ceil(characters / 4) of the kind
//     text_tokens after the answer, bytes is the kind of bytes (C2); null means the call spends no quota;
//   - the MCP server name, title and version from contracts/mcp-tools.json (server).
// Texts are English, the canonical contract as is: the edge does not receive the setting locale.mcp_language. The overlay
// contracts/locales/ru/mcp-tools.json is read and checked (a stale overlay is an error here) but not applied, so on an
// installation with `locale.mcp_language = ru` the edge serves English tool titles and descriptions while the gateway
// serves those of the `ru` overlay. The server title is the same on both: the overlay does not translate it.
// The output can hold no string of tools/edge/forbidden-strings.json: such a string is a generator error.
// The output follows the contracts; --check fails on any difference.
// Run: node packages/edge-mcp/scripts/gen-tools.mjs [--check]. With --check it writes nothing and fails on a difference.
import { createHash } from "node:crypto";
import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
export const TOOLS_OUT = `${ROOT}packages/edge-mcp/src/tools.gen.ts`;
/** Formats and keywords the edge check understands: the same names as FORMAT_NAMES and KEYWORD_NAMES of src/validate.ts. */
export const FORMATS = new Set(["date", "date-time", "email", "uri", "uuid"]);
export const KEYWORDS = new Set(["$comment", "$defs", "$ref", "$schema", "additionalProperties", "allOf", "anyOf", "const", "contentEncoding",
  "contentMediaType", "default", "description", "else", "enum", "examples", "exclusiveMaximum", "exclusiveMinimum", "format", "if", "items",
  "maxItems", "maxLength", "maxProperties", "maximum", "minItems", "minLength", "minProperties", "minimum", "not", "oneOf", "pattern",
  "properties", "required", "then", "title", "type", "uniqueItems"]);
/** Language of the edge answers (texts of @memory/mcp-core) — English, like the edge tool texts. */
export const EDGE_TEXT_LANGUAGE = "en";
/** Token gate policy refusals of section 1e of error-codes.json: the token is sound, a tool call gets a refusal as text. */
export const GATE_1E = ["external_access_off", "ad_stale", "client_disabled"];
/** Refusals of section 1d of error-codes.json that edge-mcp shows: the quota is used up. */
export const CODES_1D = ["quota_exceeded"];
/** Refusals of section 1f of error-codes.json that edge-mcp shows: the grace without a second factor is over. */
export const CODES_1F = ["mfa_login_required"];
/** Refusals of the calls lane (section 4 of error-codes.json, contracts/edge/calls.md 2.3) and the two edge answers that are not refusals. */
export const CODES_4 = ["c2_off", "action_off", "consent_required", "connection_invalid", "access_off", "account_paused", "too_large", "expired",
  "busy", "upload_busy", "upload_links_limit", "unreachable", "call_accepted", "call_answer_lost", "status_unavailable"];

/**
 * The edge sentences of a C2 description (contracts/edge/calls.md 9.2, 15): written here once, in English, after the inner
 * description. own — the tool acts only on the caller's own records; proposal — another's record is a proposal; open — no
 * closed target and the saved_closed answer of a note; open_document — the same for a document, whose text is checked
 * after extraction when the check is enabled, with an outcome that depends on the space and the installation's settings;
 * later — the copy sees the change a few seconds later; formats — no formats or size limit in advance (memory_me has no
 * upload outside), asynchronous processing that may leave no text, and no progress in a read; body — the upload link
 * without the body argument ({argument}); links — how many upload links wait at a time, one upload after another (the caps of
 * calls.md 9.5, CALLS_MAX_PENDING_LINKS_PER_CONNECTION and _PER_PERSON of the wire, the published limit constants); bulk — the two plan operations; slug — a project's slug from outside always takes a
 * random suffix (spaces.ts projectSlugCandidates); accepted — what accepted means (every C2 tool).
 */
export const EDGE_SENTENCES = {
  own: "From outside it acts only on records whose author is the person of this connection; the rights of a space owner over other people's records are not used.",
  proposal: "From outside, a record of another person is always a proposal (`status: proposed`), whatever the person's role in the space; a record of the person is corrected at once.",
  open: "From outside, a space that keeps closed records is refused; a record that fails the open-data check is saved closed in the person's personal space and the answer has `saved_closed`: tell the person in plain words that colleagues and agents do not see it, and give them its link.",
  later: "A search here may see the change a few seconds later.",
  open_document: "From outside, a space that keeps closed records is refused. When the open check is enabled, it runs after extraction. "
    + "What happens if the document cannot be checked or a finding is reported depends on the space and the installation's settings; "
    + "an answer with `saved_closed` means that the document was saved closed in the person's personal space: tell the person in plain words that colleagues and agents do not see it, and give them its link if the answer has one.",
  formats: "From outside the accepted formats and the size limit are not listed in advance: the answer or a refusal says (`too_large` names the limit). "
    + "Processing is asynchronous, the text may be unavailable, and a read from outside shows no progress.",
  meeting: "From outside the answer has the meeting's `id` and `path` and no link: a link is `record_links.base` of memory_me followed by the path. "
    + "Participants keep a `status` only where this memory allows it, up to 300 a person a day; `check_only` is refused where it does not.",
  bulk: "From outside only the operations `delete` and `close`, with `ids` or `criteria`.",
  slug: "From outside the slug always gets a random suffix, whether or not it is taken: use the `slug` and `path` of the answer.",
  members: "From outside `members` takes at most 20 addresses and only where this memory allows naming colleagues from outside; otherwise the call is refused and nothing is created. "
    + "The answer never says who was found: the person sees who joined on the project's page in the workplace.",
  body: "Without `{argument}` the answer is a one-time upload link (`mode: upload`) with a ready command and the `call.id`.",
  links: "Up to 16 upload links of a connection (32 of a person) wait for their files at a time, and the files are uploaded one after another; at the cap the answer is `upload_links_limit` with the seconds to wait.",
  accepted: "When the memory does not finish within the wait, the answer is `call.state: accepted` with `call.id`: the call is recorded and still running; call memory_status with that id in a minute and do not repeat the call.",
};
/**
 * Outside sentences of a C1 description, after the inner one, which stays as it is: memory_search — hybrid and semantic are
 * carried out with the inner server, and when it cannot answer the search runs as keyword with one note of the reason
 * (src/tools/search.ts, FALLBACK_NOTES); memory_list — no logins outside, /people/<login> is not_found (src/tools/list.ts).
 */
export const C1_SENTENCES = {
  memory_search: "From outside, `hybrid` and `semantic` are carried out with the memory's inner server; when it cannot answer, the search runs as `keyword` and `notes` says why.",
  memory_list: "From outside there is no `/people/<login>`: logins are not shown.",
};
/** Which edge sentences each C2 tool gets, in this order (accepted is added to every one). */
export const C2_SENTENCES = {
  memory_remember: ["open", "later"],
  memory_upload: ["formats", "open_document", "body", "links", "later"],
  memory_meeting_upload: ["body", "meeting"],
  memory_close: ["own", "later"],
  memory_delete: ["own", "later"],
  memory_correct: ["proposal", "later"],
  memory_plan: ["bulk", "own"],
  memory_apply: ["own", "later"],
  memory_project_create: ["slug", "members", "later"],
};

const read = (rel) => readFileSync(`${ROOT}${rel}`, "utf8");

/** All strings of forbidden-strings.json (every section). */
export function forbiddenStrings(jsonText) {
  const doc = JSON.parse(jsonText);
  return (doc.sections ?? []).flatMap((s) => s.strings ?? []);
}

/**
 * A schema the edge checks data against (an input, or an answer the edge checks before it shows it): every keyword and format
 * must be one src/validate.ts knows, or the build fails — never a live answer (validate.ts throws on an unknown one).
 */
export function checkFormats(schema, where) {
  const walk = (n, at) => {
    if (!n || typeof n !== "object" || Array.isArray(n)) return;
    for (const k of Object.keys(n)) if (!KEYWORDS.has(k)) throw new Error(`${where}: keyword ${k} at ${at || "/"} is not supported by src/validate.ts`);
    if (n.format !== undefined && !FORMATS.has(n.format)) throw new Error(`${where}: format ${n.format} is not supported by src/validate.ts`);
    for (const k of ["properties", "$defs"]) if (n[k] && typeof n[k] === "object") for (const [p, sub] of Object.entries(n[k])) walk(sub, `${at}/${k}/${p}`);
    for (const k of ["items", "not", "if", "then", "else", "additionalProperties"]) walk(n[k], `${at}/${k}`);
    for (const k of ["anyOf", "oneOf", "allOf"]) if (Array.isArray(n[k])) n[k].forEach((sub, i) => walk(sub, `${at}/${k}/${i}`));
  };
  walk(schema, "");
}

const pointerSegs = (pointer, name, what) => {
  const segs = pointer.split("/").slice(1).map((x) => x.replace(/~1/g, "/").replace(/~0/g, "~"));
  if (!pointer.startsWith("/") || !segs.length) throw new Error(`mcp-tools-edge.json: ${name}: ${what} ${pointer} is not a pointer`);
  return segs;
};
const isObj = (n) => n !== null && typeof n === "object" && !Array.isArray(n);
const parentOf = (root, segs) => {
  let node = root;
  for (const x of segs.slice(0, -1)) {
    node = isObj(node) && Object.hasOwn(node, x) ? node[x] : undefined;
    if (node === undefined) break;
  }
  return node;
};

/**
 * The input schema the edge serves: the internal one as it is, with the values of `input.set` of mcp-tools-edge.json put in
 * (memory_read keeps the edge default max_tokens 24,000 and says so — the gateway's text names the instance setting,
 * which the edge does not have) and the nodes of `input.drop` removed (a property name leaves `required` of its object too).
 * A pointer whose parent is not an object of the schema, or a drop of a node that is not there, is an error, not a new branch.
 */
export function edgeInput(schema, input, name) {
  if (input === undefined) return schema;
  const set = input?.set ?? {}, drop = input?.drop ?? [];
  if (!isObj(input) || !isObj(set) || !Array.isArray(drop) || Object.keys(input).some((k) => k !== "set" && k !== "drop")
      || (input.set === undefined && input.drop === undefined))
    throw new Error(`mcp-tools-edge.json: ${name}: input is only { set: { pointer: value }, drop: [pointer] }`);
  const out = structuredClone(schema);
  for (const [pointer, value] of Object.entries(set)) {
    const segs = pointerSegs(pointer, name, "input.set");
    const node = parentOf(out, segs);
    if (!isObj(node)) throw new Error(`mcp-tools-edge.json: ${name}: input.set ${pointer} — no such place in the input schema`);
    node[segs[segs.length - 1]] = structuredClone(value);
  }
  for (const pointer of drop) {
    const segs = pointerSegs(String(pointer), name, "input.drop");
    const node = parentOf(out, segs), key = segs[segs.length - 1];
    if (!isObj(node) || !Object.hasOwn(node, key)) throw new Error(`mcp-tools-edge.json: ${name}: input.drop ${pointer} — no such node in the input schema`);
    delete node[key];
    if (segs.length >= 2 && segs[segs.length - 2] === "properties") {
      const owner = parentOf(out, segs.slice(0, -1));
      if (isObj(owner) && Array.isArray(owner.required)) owner.required = owner.required.filter((r) => r !== key);
    }
  }
  return out;
}

/** The input schema of a C2 tool: edgeInput, and the body argument is never required (without it: an upload link). */
export function c2Input(schema, entry, name) {
  const out = structuredClone(edgeInput(schema, entry.input, name));
  const arg = entry.body?.argument;
  if (arg !== undefined) {
    if (!isObj(out.properties) || !Object.hasOwn(out.properties, arg)) throw new Error(`mcp-tools-edge.json: ${name}: body.argument ${arg} is not a property of the input`);
    if (Array.isArray(out.required)) out.required = out.required.filter((r) => r !== arg);
  }
  return out;
}

// RFC 6901 pointers of a derive rule: "" is the whole document, every other pointer starts with "/", "~1" stands for "/"
// and "~0" for "~", and an array index has no sign and no leading zero.
const ruleParts = (ptr) => {
  if (ptr === "") return [];
  if (!ptr.startsWith("/")) throw new Error(`derive: pointer ${JSON.stringify(ptr)} must start with /`);
  return ptr.slice(1).split("/").map((p) => p.replace(/~1/g, "/").replace(/~0/g, "~"));
};
const ruleGet = (doc, parts) => {
  for (const p of parts) {
    if (Array.isArray(doc)) {
      if (!/^(0|[1-9][0-9]*)$/.test(p) || Number(p) >= doc.length) throw new Error(`derive: array index ${JSON.stringify(p)}`);
      doc = doc[Number(p)];
    } else if (isObj(doc) && Object.hasOwn(doc, p)) doc = doc[p];
    else throw new Error(`derive: no node ${JSON.stringify(p)}`);
  }
  return doc;
};

/**
 * A dropped property leaves every required list that applies to the same object: the owner's own and those of its then / else /
 * allOf / anyOf / oneOf branches, at every depth of them (not `if`: there it is a condition).
 */
function unrequire(owner, name) {
  if (!isObj(owner)) return;
  if (Array.isArray(owner.required) && owner.required.includes(name)) owner.required = owner.required.filter((r) => r !== name);
  for (const k of ["then", "else"]) unrequire(owner[k], name);
  for (const k of ["allOf", "anyOf", "oneOf"]) if (Array.isArray(owner[k])) for (const b of owner[k]) unrequire(b, name);
}

/**
 * The edge output schema from an internal one by a derive rule {root?, drop?, set?}: root makes a subschema the root (keeping $schema and $defs); drop removes nodes (a
 * property name leaves the required lists of its object, unrequire); set puts a schema at a place (a new node or a replacement).
 */
export function derive(internal, rule = {}) {
  const src = structuredClone(internal);
  let out;
  if (rule.root) {
    const root = structuredClone(ruleGet(src, ruleParts(rule.root)));
    out = {};
    if (Object.hasOwn(src, "$schema")) out.$schema = src.$schema;
    Object.assign(out, root);
    if (Object.hasOwn(src, "$defs")) out.$defs = src.$defs;
  } else out = src;
  for (const ptr of rule.drop ?? []) {
    const parts = ruleParts(ptr), parent = ruleGet(out, parts.slice(0, -1)), name = parts[parts.length - 1];
    if (Array.isArray(parent)) throw new Error(`derive: drop ${ptr}: removal from a list is not supported`);
    if (!isObj(parent) || !Object.hasOwn(parent, name)) throw new Error(`derive: drop ${ptr}: no such node in the internal schema`);
    delete parent[name];
    if (parts.length >= 2 && parts[parts.length - 2] === "properties") unrequire(ruleGet(out, parts.slice(0, -2)), name);
  }
  for (const [ptr, value] of Object.entries(rule.set ?? {})) {
    const parts = ruleParts(ptr), parent = ruleGet(out, parts.slice(0, -1));
    if (!isObj(parent)) throw new Error(`derive: set ${ptr}: the parent is not an object`);
    parent[parts[parts.length - 1]] = structuredClone(value);
  }
  return out;
}

/** The edge output schema of a C2 tool: oneOf [derive(inner), c2.accepted] (+ c2.upload_link with a body); $schema and $defs stay at the root. */
export function c2Output(derived, c2, withBody) {
  const { $schema, $defs, ...answer } = derived;
  return {
    ...($schema !== undefined ? { $schema } : {}),
    type: "object",
    oneOf: [answer, structuredClone(c2.accepted), ...(withBody ? [structuredClone(c2.upload_link)] : [])],
    ...($defs !== undefined ? { $defs } : {}),
  };
}

/** Sentences of a description (split after . ! ? before a capital, a backtick or a quote). */
const sentences = (text) => text.split(/(?<=[.!?])\s+(?=[A-Z`"«])/);

/**
 * Inner sentences that say what is not so from outside, by their words (each tool): kept out of the C2 descriptions with the
 * sentences that name a field the edge drops or a tool it does not serve (c2Drops).
 */
export const C2_DROP_PHRASES = {
  // the formats and the size are in memory_me.upload inside only; a read from outside has no conversion (sentence formats instead)
  memory_upload: ["refuses it in a shared open space", "`memory_me.upload`", "`conversion.phase`"],
  memory_delete: ["(the link is in the answer)"],
  // from outside the actions project_create and project_members of edge.c2_actions decide, not the installation's settings for
  // agents inside
  memory_project_create: ["Whether an agent may create a project"],
};

/** Property names never in an answer from outside (contracts/edge/calls.md 10.2): a sentence naming one is not for the edge. */
export const NEVER_IN_ANSWER = ["hidden_closed", "hidden", "workplace_url", "open_check", "open_check_accepted", "personal_class",
  "personal_class_reason", "extended_write", "extended_open", "key_expires_at", "expires_warning", "trash_url"];

/**
 * What a C2 description must not name: tools the edge does not serve (class never), the names never in an answer, the
 * fields its input.drop and derive.drop remove (as `field`), the enum values its input.set removes (as `property: value`), and the
 * phrases of C2_DROP_PHRASES.
 */
export function c2Drops(name, innerTool, edgeEntry, edgeTools) {
  const words = Object.entries(edgeTools).filter(([, t]) => t.class === "never").map(([n]) => n);
  for (const f of NEVER_IN_ANSWER) words.push(`\`${f}\``);
  const last = (ptr) => ptr.split("/").pop().replace(/~1/g, "/").replace(/~0/g, "~");
  for (const ptr of [...(edgeEntry.input?.drop ?? []), ...(edgeEntry.derive?.drop ?? [])]) words.push(`\`${last(ptr)}\``);
  for (const [prop, sub] of Object.entries(innerTool.inputSchema?.properties ?? {})) {
    const edgeEnum = edgeEntry.input?.set?.[`/properties/${prop}`]?.enum ?? edgeEntry.input?.set?.[`/properties/${prop}/enum`];
    if (Array.isArray(sub?.enum) && Array.isArray(edgeEnum))
      for (const v of sub.enum) if (!edgeEnum.includes(v)) words.push(`\`${prop}: ${v}\``);
  }
  return [...words, ...(C2_DROP_PHRASES[name] ?? [])];
}

/**
 * The description of a C2 tool: the inner one without the sentences that name a forbidden string or one of drops (they
 * speak of tools the edge does not serve, of fields it drops, or say what is not so from outside), then the edge sentences
 * of C2_SENTENCES and the sentence on accepted.
 */
export function c2Description(inner, name, body, forbidden = [], drops = []) {
  const kept = sentences(inner).filter((x) => ![...forbidden, ...drops].some((f) => f && x.includes(f)));
  const extra = [...(C2_SENTENCES[name] ?? []), "accepted"].map((k) => EDGE_SENTENCES[k].replace("{argument}", body?.argument ?? ""));
  return [...kept, ...extra].join(" ");
}

/** The text of tools.gen.ts from the texts of the three contracts and the list of forbidden strings. */
export function genTools(toolsText, edgeText, errorsText, forbidden = []) {
  const inner = JSON.parse(toolsText), edge = JSON.parse(edgeText), errors = JSON.parse(errorsText);
  if (edge.format !== "memory-mcp-tools-edge/1") throw new Error("mcp-tools-edge.json: expected format memory-mcp-tools-edge/1");
  for (const [name, t] of Object.entries(edge.tools ?? {}))
    if (!["C1", "C2", "never"].includes(t.class)) throw new Error(`mcp-tools-edge.json: ${name}: class ${t.class}`);
  const c1 = [], c2 = [];
  const actionNames = edge.actions?.names;
  if (!Array.isArray(actionNames) || !actionNames.length || !actionNames.every((a) => typeof a === "string" && /^[a-z][a-z0-9_]*$/.test(a)))
    throw new Error("mcp-tools-edge.json: actions.names must be a non-empty list of action names");
  for (const k of ["accepted", "upload_link"]) if (!isObj(edge.c2?.[k])) throw new Error(`mcp-tools-edge.json: no c2.${k}`);
  for (const t of inner.tools ?? []) {
    const e = edge.tools?.[t.name];
    if (!e) throw new Error(`mcp-tools-edge.json: no tool ${t.name}`);
    if (e.class === "C1") {
      if (!e.outputSchema) throw new Error(`mcp-tools-edge.json: ${t.name} (C1) has no outputSchema`);
      const inputSchema = edgeInput(t.inputSchema, e.input, t.name);
      checkFormats(inputSchema, t.name);
      if (e.description !== undefined && (typeof e.description !== "string" || !e.description.trim())) throw new Error(`mcp-tools-edge.json: ${t.name} (C1): description must be a non-empty string`);
      c1.push({ name: t.name, title: t.title, description: e.description ?? [t.description, ...(C1_SENTENCES[t.name] ? [C1_SENTENCES[t.name]] : [])].join(" "), inputSchema, outputSchema: e.outputSchema, annotations: t.annotations ?? {} });
    } else if (e.class === "C2") {
      if (!Array.isArray(e.actions) || !e.actions.length || !e.actions.every((a) => actionNames.includes(a)))
        throw new Error(`mcp-tools-edge.json: ${t.name} (C2): actions must name actions of actions.names`);
      if (e.outputSchema !== undefined) throw new Error(`mcp-tools-edge.json: ${t.name} (C2): outputSchema is built from derive, not stored`);
      const body = e.body === undefined ? null : e.body;
      // argument_actions: an inner input argument → the actions it needs besides one of the tool's (the edge refuses the call
      // with action_off when the argument has a value and one of them is not allowed, calls.md 8.4 step 8)
      const argumentActions = e.argument_actions === undefined ? null : e.argument_actions;
      if (argumentActions !== null && (!isObj(argumentActions) || !Object.entries(argumentActions).every(([arg, acts]) =>
        isObj(t.inputSchema?.properties?.[arg]) && Array.isArray(acts) && acts.length > 0 && acts.every((a) => actionNames.includes(a)))))
        throw new Error(`mcp-tools-edge.json: ${t.name} (C2): argument_actions maps input arguments to lists of action names`);
      if (body !== null && (!isObj(body) || !["content", "text"].includes(body.field) || typeof body.argument !== "string" || !["base64", "utf8"].includes(body.encoding)))
        throw new Error(`mcp-tools-edge.json: ${t.name} (C2): body is { field: content|text, argument, encoding: base64|utf8 }`);
      const inputSchema = c2Input(t.inputSchema, e, t.name);
      checkFormats(inputSchema, t.name);
      const outputSchema = c2Output(derive(t.outputSchema, e.derive ?? {}), edge.c2, body !== null);
      checkFormats(outputSchema, `${t.name} (output)`);
      c2.push({ name: t.name, title: t.title, description: c2Description(t.description, t.name, body, forbidden, c2Drops(t.name, t, e, edge.tools)), inputSchema, outputSchema,
                annotations: t.annotations ?? {}, actions: [...e.actions], ...(argumentActions ? { argumentActions: structuredClone(argumentActions) } : {}), body });
    }
  }
  if (!c1.length) throw new Error("mcp-tools-edge.json: no C1 tools");
  // memory_status: the edge-only tool of the lane, as written in edge_only
  const st = edge.edge_only?.memory_status;
  if (!isObj(st) || st.class !== "C2" || typeof st.title !== "string" || typeof st.description !== "string" || !isObj(st.inputSchema) || !isObj(st.outputSchema))
    throw new Error("mcp-tools-edge.json: edge_only.memory_status (C2) with title, description, inputSchema and outputSchema");
  checkFormats(st.inputSchema, "memory_status");
  checkFormats(st.outputSchema, "memory_status (output)");
  checkFormats(edge.c2.accepted, "c2.accepted");
  checkFormats(edge.c2.upload_link, "c2.upload_link");
  const status = { name: "memory_status", title: st.title, description: st.description, inputSchema: st.inputSchema, outputSchema: st.outputSchema,
                   annotations: st.annotations ?? {} };
  // daily quotas: each C1 tool has a row in quota.tools (null: spends no quota), the kinds come from quota.kinds
  const kinds = edge.quota?.kinds;
  if (!Array.isArray(kinds) || !kinds.length || !kinds.every((k) => typeof k === "string" && /^[a-z][a-z0-9_]*$/.test(k)))
    throw new Error("mcp-tools-edge.json: quota.kinds must be a non-empty list of kinds");
  const quota = {};
  for (const t of [...c1, ...c2, status]) {
    const q = edge.quota?.tools?.[t.name];
    if (q === undefined) throw new Error(`mcp-tools-edge.json: ${t.name} has no quota.tools row`);
    if (q === null) { quota[t.name] = null; continue; }
    const kind = (k, what) => {
      if (k === undefined || k === null) return null;
      if (!kinds.includes(k)) throw new Error(`mcp-tools-edge.json: quota.tools.${t.name}.${what} — kind ${k} is not in quota.kinds`);
      return k;
    };
    if (q.text_tokens !== undefined && typeof q.text_tokens !== "boolean") throw new Error(`mcp-tools-edge.json: quota.tools.${t.name}.text_tokens must be true or false`);
    quota[t.name] = { take: kind(q.take, "take"), textTokens: q.text_tokens === true, bytes: kind(q.bytes, "bytes") };
  }
  const srv = inner.server ?? {};
  for (const k of ["name", "title", "version"]) if (typeof srv[k] !== "string" || !srv[k]) throw new Error(`mcp-tools.json: no server.${k}`);
  const server = { name: srv.name, title: srv.title, version: srv.version };
  const texts = {};
  for (const s of errors.sections ?? []) {
    if (!["1b", "1e", "1d", "1f", "4"].includes(s["x-stage"])) continue;
    for (const c of s.codes ?? []) {
      if (!String(c.where).split(/,\s*/).includes("edge-mcp")) continue;
      // from section 1e only the gate policy refusals, from 1d only the quota refusal: edge-mcp shows nothing else
      if (s["x-stage"] === "1e" && !GATE_1E.includes(c.code)) continue;
      if (s["x-stage"] === "1d" && !CODES_1D.includes(c.code)) continue;
      if (s["x-stage"] === "1f" && !CODES_1F.includes(c.code)) continue;
      if (s["x-stage"] === "4" && !CODES_4.includes(c.code)) continue;
      texts[c.code] = { text: c.text, ...(typeof c.http === "number" ? { http: c.http } : {}) };
    }
  }
  for (const need of GATE_1E) if (!texts[need]) throw new Error(`error-codes.json: no code ${need} (edge-mcp, 1e)`);
  for (const need of CODES_1D) if (!texts[need]) throw new Error(`error-codes.json: no code ${need} (edge-mcp, 1d)`);
  for (const need of CODES_1F) if (!texts[need]) throw new Error(`error-codes.json: no code ${need} (edge-mcp, 1f)`);
  for (const need of CODES_4) if (!texts[need]) throw new Error(`error-codes.json: no code ${need} (edge-mcp, 4)`);
  for (const need of ["unauthorized", "edge_off", "edge_stale", "tool_unavailable", "rate_limited", "original_unavailable", "original_stale"])
    if (!texts[need]) throw new Error(`error-codes.json: no code ${need} (edge-mcp, 1b)`);
  const out = [
    "// Generated by packages/edge-mcp/scripts/gen-tools.mjs from contracts/mcp-tools.json, contracts/edge/mcp-tools-edge.json and",
    "// contracts/edge/error-codes.json — do not edit by hand.",
    "",
    "export interface EdgeToolSpec {",
    "  readonly name: string; readonly title: string; readonly description: string;",
    "  readonly inputSchema: Readonly<Record<string, unknown>>; readonly outputSchema: Readonly<Record<string, unknown>>;",
    "  readonly annotations: Readonly<Record<string, unknown>>;",
    "}",
    "",
    "/**",
    " * Name, title and version of the MCP server — the gateway's (contracts/mcp-tools.json server; the ru overlay does not translate",
    " * the title): the skill and clients do not tell them apart. The tool texts are the English canonical contract whatever",
    " * locale.mcp_language says: the edge does not receive that setting, and changing it affects the gateway only, so on an",
    " * installation with `locale.mcp_language = ru` the edge's tool titles and descriptions are English while the gateway's are Russian.",
    " */",
    `export const EDGE_SERVER = ${JSON.stringify(server)} as const;`,
    "",
    "/**",
    " * Language of the words the edge prints into its answers (@memory/mcp-core texts: data markers, search, read, list, me and",
    " * error lines) — the same language as its tool texts above: the edge serves English tool descriptions and answer text",
    " * and does not receive locale.mcp_language.",
    " */",
    `export const EDGE_TEXT_LANGUAGE = ${JSON.stringify(EDGE_TEXT_LANGUAGE)} as const;`,
    "",
    "/** Tools of class C1 (reading) — in the order of contracts/mcp-tools.json. */",
    `export const EDGE_C1_TOOLS: readonly EdgeToolSpec[] = ${JSON.stringify(c1, null, 2)};`,
    "",
    "/**",
    " * A write tool (C2): actions — one of them must be in edge.c2_actions; argumentActions — an argument that needs these",
    " * actions as well when the call gives it a value; body — the argument that travels as the sealed body.",
    " */",
    "export interface EdgeC2ToolSpec extends EdgeToolSpec {",
    "  readonly actions: readonly string[];",
    "  readonly argumentActions?: Readonly<Record<string, readonly string[]>>;",
    "  readonly body: { readonly field: \"content\" | \"text\"; readonly argument: string; readonly encoding: \"base64\" | \"utf8\" } | null;",
    "}",
    "",
    "/** Tools of class C2 (writes, contracts/edge/calls.md) — in the order of contracts/mcp-tools.json; listed only by the gate of a C2 call. */",
    `export const EDGE_C2_TOOLS: readonly EdgeC2ToolSpec[] = ${JSON.stringify(c2, null, 2)};`,
    "",
    "/** memory_status — the edge-only tool of the calls lane, listed whenever a C2 tool is (mcp-tools-edge.json#/edge_only). */",
    `export const EDGE_STATUS_TOOL: EdgeToolSpec = ${JSON.stringify(status, null, 2)};`,
    "",
    "/** The action names of edge.c2_actions (mcp-tools-edge.json#/actions/names). */",
    `export const EDGE_C2_ACTIONS: readonly string[] = ${JSON.stringify(actionNames)};`,
    "",
    "/** Refusal texts of edge-mcp (sections 1b, 1e, 1d, 1f and 4 of error-codes.json); http — the answer code if the refusal is not a tool text. */",
    `export const EDGE_ERROR_TEXTS: Readonly<Record<string, { readonly text: string; readonly http?: number }>> = ${JSON.stringify(texts, null, 2)};`,
    "",
    "/** The daily quota kind of a tool: take — before the call, textTokens — after the answer, bytes — the kind of bytes; null — spends nothing. */",
    "export interface EdgeToolQuota { readonly take: string | null; readonly textTokens: boolean; readonly bytes: string | null }",
    "",
    "/** Daily quota kinds (mcp-tools-edge.json#/quota/kinds). */",
    `export const EDGE_QUOTA_KINDS: readonly string[] = ${JSON.stringify(kinds)};`,
    "",
    "/** The quota of each C1 and C2 tool (mcp-tools-edge.json#/quota/tools). */",
    `export const EDGE_TOOL_QUOTA: Readonly<Record<string, EdgeToolQuota | null>> = ${JSON.stringify(quota, null, 2)};`,
    "",
  ].join("\n");
  for (const s of forbidden) if (s && out.includes(s)) throw new Error(`tools.gen.ts: forbidden string ${JSON.stringify(s)} in the output (tools/edge/forbidden-strings.json)`);
  return out;
}

const LOCALE_FORMAT = "prisma-mcp-locale/2";
const sourceFingerprint = (text) => createHash("sha256").update(text, "utf8").digest("hex").slice(0, 12);
/** The identity of an array item: its name, or the required names of a schema without a name; null — none. */
function itemIdentity(item) {
  if (item === null || typeof item !== "object" || Array.isArray(item)) return null;
  if (typeof item.name === "string") return item.name;
  const req = item.required;
  return Array.isArray(req) && req.length > 0 && req.every((r) => typeof r === "string") ? `required:${req.join(",")}` : null;
}
const mapOfStrings = (v) => v !== null && typeof v === "object" && !Array.isArray(v) && Object.values(v).every((x) => typeof x === "string");

/**
 * The contract text with the texts of a locale put over it (contracts/locales/<lang>/mcp-tools.json, format
 * prisma-mcp-locale/2) — by the rules of @memory/shared applyMcpLocale: a pointer that does not name a string of the contract, a translation
 * of another English text (its source fingerprint), an indexed pointer whose array item is not the anchored one, a text
 * without a source, a source or an anchor without a text — an error, not a text at the wrong place.
 */
export function withLocale(toolsText, localeText, language = "ru") {
  const doc = JSON.parse(toolsText), locale = JSON.parse(localeText);
  const bad = (msg) => { throw new Error(`mcp locale ${language}: ${msg}`); };
  if (locale === null || typeof locale !== "object" || locale.format !== LOCALE_FORMAT || locale.locale !== language
      || locale.source !== "contracts/mcp-tools.json" || locale.texts === null || typeof locale.texts !== "object" || Array.isArray(locale.texts)
      || !mapOfStrings(locale.sources) || !mapOfStrings(locale.anchors))
    bad(`format ${LOCALE_FORMAT} expected — format, locale ${language}, source contracts/mcp-tools.json, texts, and sources and anchors as objects of strings`);
  const { texts, sources, anchors } = locale, used = new Set();
  for (const [pointer, text] of Object.entries(texts)) {
    if (typeof text !== "string") bad(`${pointer}: the translation is not a string`);
    if (!pointer.startsWith("/")) bad(`${pointer} does not name a text of mcp-tools.json`);
    const segs = pointer.slice(1).split("/");
    let node = doc;
    for (let i = 0; i < segs.length - 1; i++) {
      const part = segs[i].replace(/~1/g, "/").replace(/~0/g, "~");
      if (Array.isArray(node)) {
        if (!/^(0|[1-9][0-9]*)$/.test(part) || Number(part) >= node.length) bad(`${pointer} does not name a text of mcp-tools.json`);
        const prefix = "/" + segs.slice(0, i + 1).join("/"), item = node[Number(part)], id = itemIdentity(item);
        if (!Object.hasOwn(anchors, prefix)) bad(`${pointer} goes through the array item ${prefix} without an anchor`);
        if (id !== anchors[prefix])
          bad(`${prefix} is anchored to '${anchors[prefix]}' in the overlay, but the item there is ${id === null ? "None" : `'${id}'`}: the array item at this pointer does not match the identity recorded in the locale file`);
        if (node.filter((x) => itemIdentity(x) === id).length > 1)
          bad(`${prefix}: the identity '${id}' is not unique in its array — the anchor cannot tell the items apart`);
        used.add(prefix);
        node = item;
      } else if (node !== null && typeof node === "object" && Object.hasOwn(node, part)) node = node[part];
      else bad(`${pointer} does not name a text of mcp-tools.json`);
    }
    const key = segs[segs.length - 1].replace(/~1/g, "/").replace(/~0/g, "~");
    if (node === null || typeof node !== "object" || Array.isArray(node) || !Object.hasOwn(node, key) || typeof node[key] !== "string")
      bad(`${pointer} does not name a text of mcp-tools.json`);
    if (!Object.hasOwn(sources, pointer)) bad(`${pointer} has no source fingerprint: the \`ru\` overlay contracts/locales/ru/mcp-tools.json is stale against contracts/mcp-tools.json — use the contract and generated files of the release as shipped`);
    const now = sourceFingerprint(node[key]);
    if (sources[pointer] !== now)
      bad(`${pointer} translates another English text (source ${sources[pointer]}, the English text now ${now}): the \`ru\` overlay contracts/locales/ru/mcp-tools.json is stale against contracts/mcp-tools.json — use the contract and generated files of the release as shipped`);
    node[key] = text;
  }
  for (const pointer of Object.keys(sources)) if (!Object.hasOwn(texts, pointer)) bad(`${pointer}: source fingerprint without a text`);
  for (const prefix of Object.keys(anchors)) if (!used.has(prefix)) bad(`${prefix}: anchor used by no text`);
  return JSON.stringify(doc);
}

/** The text from the files of the repository. */
export function genFromRepo() {
  const tools = read("contracts/mcp-tools.json");
  withLocale(tools, read("contracts/locales/ru/mcp-tools.json"));
  return genTools(tools, read("contracts/edge/mcp-tools-edge.json"),
    read("contracts/edge/error-codes.json"), forbiddenStrings(read("tools/edge/forbidden-strings.json")));
}

const readOut = () => {
  try {
    return readFileSync(TOOLS_OUT, "utf8");
  } catch {
    return "";
  }
};

/**
 * Why tools.gen.ts is not what the contracts give, or null: a stale overlay — the reason withLocale
 * gives (the pointer and the stale overlay); another text — the generator to run. One check for --check here and for the
 * edge build (tools/edge/build.mjs buildRelease), which bundles tools.gen.ts as written.
 */
export function staleProblem() {
  let want;
  try {
    want = genFromRepo();
  } catch (e) {
    return `contracts → tools.gen.ts: ${e instanceof Error ? e.message : String(e)}`;
  }
  return readOut() === want ? null : "tools.gen.ts does not match the contracts: node packages/edge-mcp/scripts/gen-tools.mjs";
}

function main() {
  if (process.argv.includes("--check")) {
    const problem = staleProblem();
    if (problem === null) return;
    process.stderr.write(`${problem}\n`);
    process.exit(1);
  }
  const want = genFromRepo();
  if (readOut() !== want) writeFileSync(TOOLS_OUT, want);
}

// Run as itself — by the realpath of both paths, as tools/edge/build.mjs: Node opens the main module by its
// real path while process.argv[1] keeps a symbolic link (a link to the tree, macOS /var → /private/var), so a run
// through a link still calls main.
const runAsMain = () => {
  try {
    return realpathSync(process.argv[1] ?? "") === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};
if (runAsMain()) main();
