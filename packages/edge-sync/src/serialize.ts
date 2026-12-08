// Serialisation of the export to the edge by the allow-list only (contracts/edge/export-whitelist.json): a row
// of a view becomes a bridge object key by key. A row key that is in none of the copy table columns,
// view service columns or link keys gives the exception WhitelistViolation: the batch does not go, the log has
// export_whitelist_violation (kind and field name, no value). The same for attrs keys outside the list. The test
// serialize.test.ts compares the constants below with the contract.
import { createHash } from "node:crypto";
import type { EdgeChunk, EdgeContent, EdgeEntity, EdgeLink, EdgePerson, EdgeRecord, EdgeSpace, LoginLink, ProjectionRow } from "@memory/wire/common";

/** Columns of the copy tables (export-whitelist.json → tables.*.columns). */
export const WHITELIST = {
  edge_people: ["person_id", "generation", "display_name", "active", "external_access", "login_lc", "email", "ad_ok_until", "paused"],
  edge_spaces: ["space_id", "generation", "slug", "title", "kind", "description", "readme"],
  edge_projection: ["person_id", "space_id", "can_read", "can_write_open", "until"],
  edge_records: ["id", "generation", "type", "event_kind", "space_id", "title", "summary_line", "occurred_at", "ingested_at", "updated_at", "owner_id",
                 "origin", "method", "confirmed", "parent_id", "locator", "version", "is_current", "domain_tags", "path", "org_review_state", "attrs", "agent_file"],
  edge_record_content: ["record_id", "generation", "markdown", "pages", "duration_sec", "language"],
  edge_placements: ["record_id", "space_id", "generation"],
  edge_record_people: ["record_id", "person_id", "generation"],
  edge_record_entities: ["record_id", "entity_id", "generation"],
  edge_chunks: ["id", "record_id", "generation", "ordinal", "text", "token_count", "section_path", "page_from", "page_to", "time_from_sec", "time_to_sec",
                "space_id", "type", "occurred_at"],
  edge_links: ["id", "generation", "src_id", "dst_id", "relation", "status", "src_quote", "dst_quote", "rationale"],
  edge_entities: ["entity_id", "generation", "kind", "name", "slug"],
  edge_originals: ["record_id", "generation", "mime", "bytes", "sha256", "data"],
  // sign-in links: their own pass of the revoke lane (export-store loginLinks selects these columns, loginLinkOf checks them)
  edge_login_links: ["link_id", "kind", "code_hash", "state", "person_id", "client_kind", "source_networks", "generation"],
} as const satisfies Record<string, readonly string[]>;

/** attrs keys of a record (tables.edge_records.attrs). */
export const RECORD_ATTRS = ["rationale", "alternatives", "approved_by", "outcome", "actors", "participants", "due", "pages", "quote"] as const;

/** Service columns of the views: the exporter needs them, they do not go to the edge (views.*.service_columns). */
export const SERVICE_COLUMNS: Readonly<Record<string, readonly string[]>> = {
  v_edge_trees: ["original_ok"],
  v_edge_content: ["original_key", "original_mime", "original_bytes"],
};

export class WhitelistViolation extends Error {
  readonly code = "export_whitelist_violation";
  constructor(readonly kind: string, readonly field: string) {
    super(`export_whitelist_violation ${kind}.${field}`);
  }
}

type Row = Record<string, unknown>;
const iso = (v: unknown): string => (v instanceof Date ? v.toISOString() : new Date(String(v)).toISOString());
const isoOrNull = (v: unknown): string | null => (v === null || v === undefined ? null : iso(v));
const num = (v: unknown): number => (typeof v === "number" ? v : Number(v));
const numOrNull = (v: unknown): number | null => (v === null || v === undefined ? null : num(v));
const strOrNull = (v: unknown): string | null => (v === null || v === undefined ? null : String(v));

/** Each row key is an allowed one (table columns, service columns, link keys); else WhitelistViolation. */
function checkKeys(kind: string, row: Row, allowed: readonly string[], extra: readonly string[] = []): void {
  for (const k of Object.keys(row)) if (!allowed.includes(k) && !extra.includes(k)) throw new WhitelistViolation(kind, k);
}

/** attrs of a record: only list keys (the view already selects them; an extra key means the view is broken). */
function recordAttrs(v: unknown): EdgeRecord["attrs"] {
  if (v === null || v === undefined) return {};
  if (typeof v !== "object" || Array.isArray(v)) throw new WhitelistViolation("edge_records", "attrs");
  for (const k of Object.keys(v as Row)) if (!(RECORD_ATTRS as readonly string[]).includes(k)) throw new WhitelistViolation("edge_records.attrs", k);
  return { ...(v as Row) } as EdgeRecord["attrs"];
}

/** A v_edge_trees row + path and the curators' parse state (memory_control) → a copy record. */
export function recordOf(row: Row, path: string, orgReviewState: string | null): EdgeRecord {
  checkKeys("edge_records", row, WHITELIST.edge_records, SERVICE_COLUMNS.v_edge_trees);
  return {
    id: String(row.id), type: row.type as EdgeRecord["type"], event_kind: (row.event_kind ?? null) as EdgeRecord["event_kind"], space_id: String(row.space_id),
    title: strOrNull(row.title), summary_line: strOrNull(row.summary_line), occurred_at: iso(row.occurred_at), ingested_at: iso(row.ingested_at),
    updated_at: iso(row.updated_at), owner_id: String(row.owner_id), origin: row.origin as EdgeRecord["origin"], method: row.method as EdgeRecord["method"],
    confirmed: row.confirmed === true, parent_id: strOrNull(row.parent_id), locator: (row.locator ?? null) as EdgeRecord["locator"], version: num(row.version),
    is_current: row.is_current === true, domain_tags: Array.isArray(row.domain_tags) ? row.domain_tags.map(String) : [], path,
    org_review_state: orgReviewState, attrs: recordAttrs(row.attrs), agent_file: row.agent_file === true,
  };
}

/** A v_edge_content row → content (record_id is the link key). */
export function contentOf(row: Row): EdgeContent {
  checkKeys("edge_record_content", row, ["record_id", "markdown", "pages", "duration_sec", "language"], SERVICE_COLUMNS.v_edge_content);
  return { markdown: String(row.markdown), pages: numOrNull(row.pages), duration_sec: numOrNull(row.duration_sec), language: strOrNull(row.language) };
}

/** A v_edge_chunks row → a fragment. */
export function chunkOf(row: Row): EdgeChunk {
  checkKeys("edge_chunks", row, WHITELIST.edge_chunks);
  return {
    id: String(row.id), ordinal: num(row.ordinal), text: String(row.text), token_count: num(row.token_count), section_path: strOrNull(row.section_path),
    page_from: numOrNull(row.page_from), page_to: numOrNull(row.page_to), time_from_sec: numOrNull(row.time_from_sec), time_to_sec: numOrNull(row.time_to_sec),
    space_id: String(row.space_id), type: row.type as EdgeChunk["type"], occurred_at: iso(row.occurred_at),
  };
}

/** A link: ends and status from v_edge_links_control (control), quotes from v_edge_link_details (open, may lack). */
export function linkOf(ctl: Row, detail: Row | null, generation: number): EdgeLink {
  checkKeys("edge_links", ctl, WHITELIST.edge_links);
  if (detail) checkKeys("edge_links", detail, WHITELIST.edge_links);
  return {
    id: String(ctl.id), src_id: String(ctl.src_id), dst_id: String(ctl.dst_id), relation: ctl.relation as EdgeLink["relation"], status: ctl.status as EdgeLink["status"],
    src_quote: strOrNull(detail?.src_quote), dst_quote: strOrNull(detail?.dst_quote), rationale: strOrNull(detail?.rationale), generation,
  };
}

/**
 * A person card. ad_ok_until is the directory data term (v_people_ad_until): everyone with external_access = true has
 * an ISO string or null (the edge treats null as expired: the gates give ad_stale); no outside access, no field.
 * paused (v_people_paused, calls.md 13.2): only for those with outside access, and only the literal true goes; otherwise no
 * field (the edge reads a missing field as not paused).
 */
export function personOf(row: Row, generation: number): EdgePerson {
  checkKeys("edge_people", row, WHITELIST.edge_people);
  const external = row.external_access === true;
  return { person_id: String(row.person_id), display_name: String(row.display_name), active: row.active === true, external_access: external,
           login_lc: strOrNull(row.login_lc), email: strOrNull(row.email), generation, ...(external ? { ad_ok_until: isoOrNull(row.ad_ok_until) } : {}),
           ...(external && row.paused === true ? { paused: true } : {}) };
}

export function spaceOf(row: Row, generation: number): EdgeSpace {
  checkKeys("edge_spaces", row, WHITELIST.edge_spaces);
  return { space_id: String(row.space_id), slug: String(row.slug), title: String(row.title), kind: row.kind as EdgeSpace["kind"],
           description: strOrNull(row.description), readme: strOrNull(row.readme), generation };
}

export function entityOf(row: Row, generation: number): EdgeEntity {
  checkKeys("edge_entities", row, WHITELIST.edge_entities);
  return { entity_id: String(row.entity_id), kind: "project", name: String(row.name), slug: String(row.slug), generation };
}

export function projectionRowOf(row: Row): ProjectionRow {
  checkKeys("edge_projection", row, WHITELIST.edge_projection);
  return { person_id: String(row.person_id), space_id: String(row.space_id), can_read: row.can_read === true, can_write_open: row.can_write_open === true, until: isoOrNull(row.until) };
}

/** A v_edge_login_links row → a sign-in link for the bridge: exactly the columns of the allow-list, anything more is a
 *  WhitelistViolation (the pass does not go). */
export function loginLinkOf(row: Row): LoginLink {
  checkKeys("edge_login_links", row, WHITELIST.edge_login_links);
  return { link_id: String(row.link_id), kind: row.kind as LoginLink["kind"], code_hash: row.code_hash as LoginLink["code_hash"],
           state: row.state as LoginLink["state"], person_id: strOrNull(row.person_id), client_kind: strOrNull(row.client_kind),
           source_networks: Array.isArray(row.source_networks) ? row.source_networks.map(String) : [], generation: num(row.generation) };
}

const MARKER = /CANARY-[0-9a-f]{32}/g;

/** How many canary markers are in a batch text: found by pattern, matched by SHA-256 (the exporter never reads markers). */
export function canaryHits(text: string, hashes: ReadonlySet<string>): number {
  if (!hashes.size) return 0;
  let n = 0;
  for (const m of text.match(MARKER) ?? []) if (hashes.has(createHash("sha256").update(m, "utf8").digest("hex"))) n++;
  return n;
}
