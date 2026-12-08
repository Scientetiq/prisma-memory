// Copy records: the edge_records rows and what belongs to them. Chunks are read only together with the record
// (edge_chunks ⋈ edge_records). Search and lists use only current versions (is_current); reading by id, any visible version
// as well. Visibility: data/spaces.ts.
import type { EdgeQueryable } from "@memory/edge-core";
import { binder } from "../util.ts";
import { inSpacesSql, visibleSql } from "./spaces.ts";

export type RecordRow = {
  id: string; generation: string; type: string; event_kind: string | null; space_id: string; title: string | null; summary_line: string | null;
  occurred_at: Date; ingested_at: Date; owner_id: string; origin: string; method: string; confirmed: boolean; parent_id: string | null;
  locator: Record<string, unknown> | null; version: number; is_current: boolean; domain_tags: string[]; org_review_state: string | null; agent_file: boolean;
  /** visible through its own spaces (home or placement), not only by the people list: a link to the original only then */
  by_space: boolean;
  /** tokens of the record text (the gateway's estimate on the text) */
  token_count: number;
};

const COLS = `r.id, r.generation, r.type, r.event_kind, r.space_id, r.title, r.summary_line, r.occurred_at, r.ingested_at, r.owner_id, r.origin,
              r.method, r.confirmed, r.parent_id, r.locator, r.version, r.is_current, r.domain_tags, r.org_review_state, r.agent_file`;
/** Token estimate of a text, as estimateTokens of the gateway: code points / 4 rounded up, empty: 0. */
export const TOKENS_SQL = `COALESCE((SELECT CASE WHEN char_length(ct.markdown) = 0 THEN 0 ELSE ceil(char_length(ct.markdown) / 4.0)::int END
                                     FROM edge_record_content ct WHERE ct.record_id = r.id), 0)`;

/** Visible records by id (only the current ones with current). */
export async function visibleRecords(db: EdgeQueryable, personId: string, spaceIds: readonly string[], ids: readonly string[], o: { current: boolean }): Promise<RecordRow[]> {
  if (!ids.length) return [];
  const args: unknown[] = [], bind = binder(args);
  const where = [`r.id = ANY(${bind(ids)}::uuid[])`, visibleSql(bind, personId, spaceIds)];
  if (o.current) where.push("r.is_current");
  const { rows } = await db.query<RecordRow>(
    `SELECT ${COLS}, ${inSpacesSql(bind, spaceIds)} AS by_space, ${TOKENS_SQL} AS token_count FROM edge_records r WHERE ${where.join(" AND ")}`, args);
  return rows;
}

export type OriginalRow = { record_id: string; generation: string; mime: string; bytes: string };

/** Originals of records (without bytes): only the records' own generations, otherwise it is a leftover of an older version. */
export async function originalsOf(db: EdgeQueryable, recs: ReadonlyArray<Pick<RecordRow, "id" | "generation">>): Promise<Map<string, OriginalRow>> {
  if (!recs.length) return new Map();
  const { rows } = await db.query<OriginalRow>("SELECT record_id, generation, mime, bytes FROM edge_originals WHERE record_id = ANY($1::uuid[])", [recs.map((r) => r.id)]);
  const gen = new Map(recs.map((r) => [r.id, String(r.generation)]));
  return new Map(rows.filter((o) => gen.get(o.record_id) === String(o.generation)).map((o) => [o.record_id, o]));
}

/** Display names of people by id (edge_mcp reads no logins: column rights of e01). */
export async function displayNames(db: EdgeQueryable, ids: readonly string[]): Promise<Map<string, string>> {
  const uniq = [...new Set(ids)];
  if (!uniq.length) return new Map();
  const { rows } = await db.query<{ person_id: string; display_name: string }>("SELECT person_id, display_name FROM edge_people WHERE person_id = ANY($1::uuid[])", [uniq]);
  return new Map(rows.map((r) => [r.person_id, r.display_name]));
}

/** Record locator: a non-empty object as it is, otherwise null. */
export const locatorOf = (l: unknown): Record<string, unknown> | null =>
  l && typeof l === "object" && !Array.isArray(l) && Object.keys(l).length ? (l as Record<string, unknown>) : null;

/** The shared company knowledge state of a record: only the contract's words. */
export const ORG_REVIEW = ["unreviewed", "confirmed", "community", "disputed"] as const;
export const orgReviewOf = (s: string | null): (typeof ORG_REVIEW)[number] | null =>
  s && (ORG_REVIEW as readonly string[]).includes(s) ? (s as (typeof ORG_REVIEW)[number]) : null;
