// The outbound filter of a call from outside (contracts/edge/calls.md 10), run inside before the answer is stored or
// sealed: the structured result projected onto the edge schema of the tool (derive of mcp-tools-edge.json) and validated
// against it; the forbidden names removed at every depth; the text and every string searched for the installation's
// inner addresses; a refusal keeps only the detail keys allowed for it. An answer that fails is replaced by the tool
// refusal answer_withheld (the call was carried out), one over the size limit by answer_too_large.
import { domainToASCII, domainToUnicode } from "node:url";
import { deriveEdgeOutputSchema, EDGE_CALL_LIMITS, log, projectOntoSchema, publicBaseUrl, raiseAlert, stripForbidden, validateEdgeOutput, type EdgeC2Tool } from "@memory/shared";
import { trInstance } from "@memory/i18n/context";
import type { App } from "../context.ts";
import type { EdgeToolOutcome } from "../mcp.ts";
import { ALERT } from "../messages/alerts.ts";
import type { ToolResult } from "./record.ts";
import { recordPageLink } from "../workplace.ts";

/** The keys of error.details an edge caller may see (calls.md 10, point 4). */
export const ALLOWED_DETAIL_KEYS: ReadonlySet<string> = new Set(["field", "reason", "limit", "retry_after", "already_known", "root_id", "positions"]);
/** The path of the one value the address search skips (calls.md 10, point 6). */
export const SAVED_CLOSED_LINK = ["saved_closed", "link"] as const;

const plain = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === "object" && !Array.isArray(v);

/**
 * Host names of the installation's inner addresses (calls.md 10.3): access.workplace_url, access.public_base_url (or the
 * public address of the process, public-url.ts, when it is empty), access.cloud_agent_base_url, the panel's MEMORY_PANEL_URL
 * and access.agent_hosts — each in its written, ASCII (punycode) and Unicode form. A name without a dot ("memory",
 * "localhost") is left out: it would match ordinary words; it is logged once.
 */
export function innerHosts(settings: Pick<App["settings"], "get" | "str">,
                           o: { publicUrl?: string | null; panelUrl?: string | null } = { publicUrl: publicBaseUrl(), panelUrl: process.env.MEMORY_PANEL_URL }): string[] {
  const out = new Set<string>();
  const put = (h: string) => {
    const name = h.trim().toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
    if (!name) return;
    if (!name.includes(".") && !name.includes(":")) { singleLabel(name); return; }
    for (const form of [name, domainToASCII(name), domainToUnicode(name)]) if (form) out.add(form.toLowerCase());
  };
  const fromUrl = (raw: unknown) => {
    if (typeof raw !== "string" || !raw.trim()) return;
    try { put(decodeURIComponent(new URL(raw.trim()).hostname)); } catch { /* not an address */ }
    // the host as written, before the URL parser turns it into punycode
    const m = /^[a-z][a-z0-9+.-]*:\/\/([^/:?#@]+)/i.exec(raw.trim());
    if (m) { try { put(decodeURIComponent(m[1]!)); } catch { put(m[1]!); } }
  };
  fromUrl(settings.get<unknown>("access.workplace_url", ""));
  const pub = settings.str("access.public_base_url");
  fromUrl(typeof pub === "string" && pub.trim() ? pub : o.publicUrl);
  fromUrl(settings.get<unknown>("access.cloud_agent_base_url", ""));
  fromUrl(o.panelUrl);
  const hosts = settings.get<unknown>("access.agent_hosts", []);
  if (Array.isArray(hosts)) for (const h of hosts) if (typeof h === "string" && h.trim()) put(h);
  return [...out];
}

const warned = new Set<string>();
function singleLabel(name: string): void {
  if (warned.has(name)) return;
  warned.add(name);
  log.warn("edge_call_filter_host_skipped", { reason: "no_dot", length: name.length });
}

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Whether a text names one of the hosts (as a whole name, not a part of a longer one). */
export function namesHost(text: string, hosts: readonly string[]): boolean {
  const t = text.toLowerCase();
  return hosts.some((h) => new RegExp(`(^|[^a-z0-9.-])${escape(h)}($|[^a-z0-9-])`).test(t));
}

/** Every string of a value, except the one allowed link. */
function strings(v: unknown, path: string[] = [], out: string[] = []): string[] {
  if (typeof v === "string") {
    if (!(path.length === 2 && path[0] === SAVED_CLOSED_LINK[0] && path[1] === SAVED_CLOSED_LINK[1])) out.push(v);
  } else if (Array.isArray(v)) v.forEach((x, i) => strings(x, [...path, String(i)], out));
  else if (plain(v)) for (const [k, x] of Object.entries(v)) { out.push(k); strings(x, [...path, k], out); }
  return out;
}

/**
 * An upper bound of the size PostgreSQL gives the stored result (edge_calls.result: octet_length(result::text)): the text
 * form of jsonb puts a space after every ":" and "," of the compact JSON; each such character is counted once more.
 */
export function storedBytes(v: unknown): number {
  const json = JSON.stringify(v);
  let separators = 0;
  for (let i = 0; i < json.length; i++) { const ch = json.charCodeAt(i); if (ch === 44 || ch === 58) separators++; }
  return Buffer.byteLength(json, "utf8") + separators;
}

const withheld = (): ToolResult => ({ ok: false, error: { code: "answer_withheld", message: "The memory carried out the call but withheld its answer. Check the result with memory_search or memory_list." } });
const tooLarge = (): ToolResult => ({ ok: false, error: { code: "answer_too_large", message: "The memory carried out the call, but its answer is too large to return from outside. Check the result with memory_search or memory_list." } });

/**
 * The texts of a refusal of the open-data check for an edge caller (calls.md 10, point 4): fixed, naming no finding, rule or
 * position; "could not run" only when the refusal says the check did not run (details.open_check.unchecked).
 */
export const OPEN_CHECK_OUTSIDE = {
  found: "The content did not pass the open-data check and was not saved. Nothing was written. Leave out what must not be shared, or ask the person to save it in the workplace.",
  unchecked: "The open-data check could not run right now. Nothing was written. Try again in a few minutes.",
} as const;

function openCheckRefusal(e: { retry_after?: number; details?: Record<string, unknown> }): ToolResult {
  const oc = plain(e.details) ? e.details.open_check : undefined;
  const unchecked = plain(oc) && typeof oc.unchecked === "string" && oc.unchecked !== "";
  const out: { code: string; message: string; retry_after?: number } = { code: "open_check", message: unchecked ? OPEN_CHECK_OUTSIDE.unchecked : OPEN_CHECK_OUTSIDE.found };
  if (Number.isSafeInteger(e.retry_after) && e.retry_after! >= 0 && e.retry_after! <= 86_400) out.retry_after = e.retry_after;
  return { ok: false, error: out };
}

/** The error of a tool refusal as an edge caller may see it. */
export function filterError(e: { code: string; message: string; retry_after?: number; details?: Record<string, unknown> }, hosts: readonly string[]): ToolResult {
  // the open-data check: its own words name what it found; from outside, a fixed text and no details
  if (e.code === "open_check") return openCheckRefusal(e);
  const details = plain(e.details) ? Object.fromEntries(Object.entries(e.details).filter(([k]) => ALLOWED_DETAIL_KEYS.has(k)).map(([k, v]) => [k, stripForbidden(v)])) : undefined;
  const out: { code: string; message: string; retry_after?: number; details?: Record<string, unknown> } = { code: e.code, message: String(e.message).slice(0, 4000) };
  if (Number.isSafeInteger(e.retry_after) && e.retry_after! >= 0 && e.retry_after! <= 86_400) out.retry_after = e.retry_after;
  if (details && Object.keys(details).length) out.details = details;
  if (namesHost(out.message, hosts) || strings(out.details).some((s) => namesHost(s, hosts))) return withheld();
  return { ok: false, error: out };
}

/** The outcome of a tool for an edge caller after the filter; an alert when an answer was withheld. */
export async function filterOutcome(app: App, tool: EdgeC2Tool, outcome: EdgeToolOutcome, callId: string): Promise<ToolResult> {
  const hosts = innerHosts(app.settings);
  let result: ToolResult;
  let reason: string | null = null;
  if (!outcome.ok) {
    result = filterError(outcome.error, hosts);
    if (!result.ok && result.error.code === "answer_withheld") reason = "address";
  } else {
    const projected = projectOntoSchema(outcome.structured, structuredSchemaOf(tool));
    const link = plain(projected) ? savedClosedLink(app, tool.name, projected) : null;
    if (!plain(projected) || !validateEdgeOutput(tool, projected)) { result = withheld(); reason = "schema"; }
    // the one allowed address: the record's own page, once in the text (calls.md 10.6, 11); anything else names a host
    else if (link === false || namesHost(link ? outcome.text.replace(link, "") : outcome.text, hosts) || strings(projected).some((s) => namesHost(s, hosts))) { result = withheld(); reason = "address"; }
    else result = { ok: true, text: outcome.text.slice(0, 100_000), structured: projected };
  }
  if (storedBytes(result) > EDGE_CALL_LIMITS.resultMaxBytes - 1024) result = tooLarge();
  if (reason) {
    log.warn("edge_call_answer_filtered", { call_id: callId, tool: tool.name, reason });
    await raiseAlert({ control: app.db.control, audit: app.db.audit }, { instanceId: app.instanceId, level: "high", code: "call_answer_filtered",
      summary: trInstance(ALERT.callAnswerFiltered, { tool: tool.name }), details: { call_id: callId, tool: tool.name, reason }, dedupeKey: `call_answer_filtered:${callId}` });
  }
  return result;
}

/**
 * The link of a saved-closed answer (calls.md 11): null — none; the link — it is exactly the workplace page of the answer's
 * record (the saved record's `id`; for memory_correct the new version, `result_id`); false — any other value (another page,
 * another record, another host): the answer is withheld.
 */
function savedClosedLink(app: App, tool: string, projected: Record<string, unknown>): string | false | null {
  const sc = projected[SAVED_CLOSED_LINK[0]];
  if (!plain(sc) || sc[SAVED_CLOSED_LINK[1]] === undefined) return null;
  const link = sc[SAVED_CLOSED_LINK[1]];
  const id = tool === "memory_correct" ? projected.result_id : projected.id;
  if (typeof link !== "string" || typeof id !== "string") return false;
  return link === recordPageLink(app, id) ? link : false;
}

const schemas = new Map<string, Record<string, unknown>>();
function structuredSchemaOf(tool: EdgeC2Tool): Record<string, unknown> {
  let s = schemas.get(tool.name);
  if (!s) { s = deriveEdgeOutputSchema(tool); schemas.set(tool.name, s); }
  return s;
}
