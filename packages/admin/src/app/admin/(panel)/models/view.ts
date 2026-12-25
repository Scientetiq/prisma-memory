// The panel's shapes of the answers of /api/v1/admin/models and its sub-routes. No credentials enter form snapshots.
export const ROLES = ["chat", "embeddings", "rerank"] as const;
export type Role = typeof ROLES[number];
export type Policy = "none" | "open" | "closed";
export interface ModelRoleView {
  role: Role; state: "ready" | "off" | "misconfigured";
  slot?: "a" | "b"; legacy?: boolean;
  settings_keys?: Record<"provider" | "base_url" | "api_key" | "model" | "params", string>;
  connection: { provider: string; base_url: string; api_key: string | null; model: string; preset: string | null; legacy: boolean } | null;
  capabilities?: Record<string, unknown> | null;
  data_policy: { open: boolean; closed: boolean; reason: string }; suggested_policy: "open" | "closed";
}
export interface Preset { id: string; role: Role; provider: string; base_url: string | null; model_list: boolean }
export interface ProbeCheck { id: string; ok: boolean | null; code: string; latency_ms?: number }
export interface ModelResult {
  ok: boolean; message: string; code?: string; checks?: ProbeCheck[]; suggested_policy?: "open" | "closed";
  tested?: string; approval?: string; saved?: true;
}
export interface UsageRow {
  group_key: string; calls: string; input_tokens: string; cached_input_tokens: string; output_tokens: string;
  search_units: string; cost_micros: string; unpriced_calls: string; estimated_calls: string;
}
export interface UsageResponse {
  rows: UsageRow[];
  budget: { enforced: boolean; unenforced?: "table_missing" | "read_failed"; exhausted: "daily" | "monthly" | null;
    warning: "daily" | "monthly" | null; currency: string; daily: number | null; monthly: number | null;
    spent_day: number; spent_month: number; day: string; read_at: string | null } | null;
}
/** The stop codes of the backfill, as the contract lists them (`AdminModelVectors.progress.stop`). The panel is built
 *  without the shared package, so the list is its own; a test compares it with the contract. */
export const STOP_CODES = ["provider", "config", "disk", "lock", "stalled"] as const;
/** The identifier rule of embedders, as the product holds it (`EMBEDDER_ID_RE` of the shared package): 3 to 63
 *  characters a-z, 0-9, dot and hyphen, the first a letter or a digit. The panel is built without the shared package,
 *  so the pattern is its own; a test compares it with the product's. */
export const EMBEDDER_ID = /^[a-z0-9][a-z0-9.-]{2,62}$/;
/** The answer of GET /api/v1/admin/models/vectors: the worker's last view of the stale vectors, ids and counts only.
 *  `progress.current` — the gateway's word that the numbers were stored after the rebuilding moment of the source;
 *  `progress.chunks` and `progress.done` null — the totals are not known. */
export interface StaleVectors {
  recompute_stale: boolean;
  sources: Array<{ id: string; rebuilding: boolean; stale: number | null; changed_at: string | null; adopted: boolean; adopted_vectors: number | null }>;
  progress: { to: string | null; at: string; current: boolean; chunks: number | null; done: number | null; stop: typeof STOP_CODES[number] | null } | null;
}

const record = (v: unknown): Record<string, unknown> | null => v !== null && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : null;
const count = (v: unknown): boolean => Number.isSafeInteger(v) && (v as number) >= 0;
const countOrNull = (v: unknown): boolean => v === null || count(v);
/** Whether an object has no member outside `keys` (the contract's `additionalProperties: false`). */
const only = (o: Record<string, unknown>, keys: readonly string[]): boolean => Object.keys(o).every((k) => keys.includes(k));
const DATE_TIME = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d):(\d\d)(?:\.\d+)?(?:Z|[+-](\d\d):(\d\d))$/;
/** A date-time of the contract: RFC 3339 with seconds, an optional fraction and a zone (`Z` or `±hh:mm`), that is a moment
 *  of the calendar — `Date.parse` turns 30 February into 2 March and 24:00 into the next day, so the day of the month
 *  (29 February only in a leap year), the hour, the minute, the second and the offset are checked too. The gateway
 *  holds the same rule; the panel is built without the shared package, so this copy is its own. */
export const dateTime = (v: unknown): boolean => {
  const m = typeof v === "string" ? DATE_TIME.exec(v) : null;
  if (!m) return false;
  const n = (i: number): number => Number(m[i]);
  const year = n(1), leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][n(2) - 1];
  return days !== undefined && n(3) >= 1 && n(3) <= days && n(4) <= 23 && n(5) <= 59 && n(6) <= 59
    && (m[7] === undefined || (n(7) <= 23 && n(8) <= 59)) && !Number.isNaN(Date.parse(m[0]));
};
/** A time of the answer as the health line prints a stored moment: the UTC minute "YYYY-MM-DD hh:mm". Only for a
 *  value that `dateTime` accepts (isStaleVectors has checked the answer). The gateway holds the same rule
 *  (`utcMinute` of the shared package); the panel is built without that package, so this copy is its own. */
export const utcMinute = (at: string): string => new Date(at).toISOString().slice(0, 16).replace("T", " ");
const stopCode = (v: unknown): boolean => v === null || (STOP_CODES as readonly unknown[]).includes(v);
const VIEW_KEYS = ["recompute_stale", "sources", "progress"] as const;
const SOURCE_KEYS = ["id", "rebuilding", "stale", "changed_at", "adopted", "adopted_vectors"] as const;
const PROGRESS_KEYS = ["to", "at", "current", "chunks", "done", "stop"] as const;
const embedderId = (v: unknown): boolean => typeof v === "string" && EMBEDDER_ID.test(v);
/** Whether an answer is one of that route, within the contract: an empty or foreign one, one with a member the contract
 *  does not declare, a count that is no count, a time that is no contract date-time, a stop that is not listed, a
 *  source or a target whose identifier breaks the identifier rule, progress that is current without a target, totals
 *  of which one is known and the other not (the gateway gives both or neither), a known number of done chunks above the
 *  known number of chunks (the gateway counts the done chunks among the chunks), or a listed source that neither the
 *  rebuilding nor the adoption rule selects (both flags false), is a failed read, for the block and for the action. */
export function isStaleVectors(v: unknown): v is StaleVectors {
  const view = record(v), p = record(view?.progress);
  return !!view && only(view, VIEW_KEYS) && typeof view.recompute_stale === "boolean" && Array.isArray(view.sources)
    && view.sources.map(record).every((s) => !!s && only(s, SOURCE_KEYS) && embedderId(s.id) && typeof s.rebuilding === "boolean"
      && countOrNull(s.stale) && (s.changed_at === null || dateTime(s.changed_at)) && typeof s.adopted === "boolean" && countOrNull(s.adopted_vectors)
      && (s.rebuilding === true || s.adopted === true))
    && (view.progress === null || (!!p && only(p, PROGRESS_KEYS) && (p.to === null || embedderId(p.to)) && dateTime(p.at)
      && typeof p.current === "boolean" && !(p.current && p.to === null)
      && countOrNull(p.chunks) && countOrNull(p.done) && (p.chunks === null) === (p.done === null)
      && (p.chunks === null || (p.done as number) <= (p.chunks as number))
      && stopCode(p.stop)));
}

export function initialPolicy(r: ModelRoleView): Policy {
  return r.data_policy.closed ? "closed" : r.data_policy.open ? "open" : r.suggested_policy;
}

export function roleSnapshot(r: ModelRoleView): string {
  const c = r.connection;
  return JSON.stringify([r.role, r.state, r.slot ?? null, r.legacy ?? null, r.settings_keys ?? null,
    c ? [c.provider, c.base_url, c.model, c.preset, c.legacy, c.api_key !== null] : null, r.capabilities ?? null, r.data_policy]);
}

export function candidateId(preset: string, base: string, model: string): string {
  return JSON.stringify([preset, base.trim(), model.trim()]);
}

export function machineCode(code: unknown): string {
  return typeof code === "string" && /^[a-z][a-z0-9_]*(?::[a-z][a-z0-9_]*)?$/.test(code) && code.length <= 80 ? code : "not_available";
}
