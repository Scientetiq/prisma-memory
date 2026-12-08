// memory_search at the edge: full text over edge_chunks (the same ftsSql, ftsTitleSql and RANK_NORM expressions as the
// gateway, @memory/mcp-core, built from the configurations in edge_meta.fts_configs) and title matches of edge_records → RRF (k = 60) over chunks → the best chunk represents
// the record, the title adds its own RRF to the record → boosts break ties (rank.ts). No vectors at the edge: semantic and hybrid
// run as keyword with a mark in notes and in the answer header. The visibility filter: projection spaces, placements in
// them and the record's people list; current versions only. search_id is its own UUIDv7 (search-ids.ts). Filter dates by UTC.
import { entityKeyParts, ftsConfigList, ftsSql, ftsTitleSql, invalid, originOf, RANK_NORM, searchText, snippetOf } from "@memory/mcp-core";
import { metaInt } from "@memory/edge-core";
import type { Caller, EdgeMcpContext } from "../context.ts";
import { EDGE_TEXTS } from "../text.ts";
import { inSpacesSql, readableSpaces, resolveSpace, slugsOf, visibleSql, type EdgeSpace } from "../data/spaces.ts";
import { locatorOf, orgReviewOf, originalsOf, visibleRecords, type RecordRow } from "../data/records.ts";
import { originalUrl } from "../originals.ts";
import { CANDIDATES, CURRENT_SPACE_BOOST, finalScores, RECENT_CANDIDATES, RRF_K, TITLE_CANDIDATES, titleWords } from "../rank.ts";
import { binder, dateFilter, isUuid, newId, recordPath, type Bind, type DateBound } from "../util.ts";

export interface SearchArgs {
  query?: string; mode?: "hybrid" | "keyword" | "semantic" | "recent"; limit?: number; exclude_ids?: string[]; snippet_tokens?: number; current_space?: string;
  filters?: { space?: string; types?: string[]; event_kinds?: string[]; entity?: string; person?: string; from?: string; to?: string; domains?: string[]; archived?: boolean };
}

type Candidate = { chunk_id: string; record_id: string; text: string; ordinal: number; section_path: string | null; page_from: number | null; page_to: number | null; time_from_sec: number | null; time_to_sec: number | null };
interface Scored { rec: RecordRow; cand: Candidate | null; rrf: number; score: number; inCurrent?: boolean }

/** The mode mark: no vectors at the edge. */
export const KEYWORD_NOTE = "There is no vector search outside: the search ran as mode keyword (full text and title)";
export const PERSON_NOTE = "filters.person does not work outside (logins are not given to agents there) and gives no hits: remove filters.person and put the person's name in the query";

interface Prefilter {
  personId: string; spaceIds: string[]; scope: string[] | null; types?: string[]; eventKinds?: string[]; domains?: string[];
  from?: Date; to?: DateBound; only?: string[]; exclude: string[];
}

/** Selection condition on record r: visibility, current version, filters (all before the candidate LIMIT, as at the gateway). */
function prefilterSql(f: Prefilter, bind: Bind): string {
  const parts = ["r.is_current", visibleSql(bind, f.personId, f.spaceIds)];
  if (f.scope) parts.push(inSpacesSql(bind, f.scope));
  if (f.types?.length) parts.push(`r.type = ANY(${bind(f.types)}::text[])`);
  if (f.eventKinds?.length) parts.push(`r.event_kind = ANY(${bind(f.eventKinds)}::text[])`);
  if (f.domains?.length) parts.push(`r.domain_tags && ${bind(f.domains)}::text[]`);
  if (f.from) parts.push(`r.occurred_at >= ${bind(f.from)}`);
  if (f.to) parts.push(`r.occurred_at ${f.to.strict ? "<" : "<="} ${bind(f.to.at)}`);
  if (f.only) parts.push(`r.id = ANY(${bind(f.only)}::uuid[])`);
  if (f.exclude.length) parts.push(`r.id <> ALL(${bind(f.exclude)}::uuid[])`);
  return parts.join(" AND ");
}

const CHUNK_COLS = "c.id AS chunk_id, c.record_id, c.text, c.ordinal, c.section_path, c.page_from, c.page_to, c.time_from_sec, c.time_to_sec";

/** The configuration of a copy without its meta row: the column default of edge_meta.fts_configs. */
export const FTS_DEFAULT = ["english"] as const;

/**
 * The text search configurations the stored vectors of the copy are built with (edge_meta.fts_configs, kept by
 * edge_fts_apply in the edge schema). Read once per search, so the chunk and title queries use the same list.
 */
export async function appliedFtsConfigs(ctx: EdgeMcpContext): Promise<string[]> {
  const row = (await ctx.db.query<{ fts_configs: unknown }>("SELECT fts_configs FROM edge_meta WHERE id")).rows[0];
  return ftsConfigList(Array.isArray(row?.fts_configs) ? row.fts_configs : FTS_DEFAULT);
}

export async function keywordCandidates(ctx: EdgeMcpContext, query: string, f: Prefilter, configs: readonly string[], k = CANDIDATES): Promise<Candidate[]> {
  const args: unknown[] = [query], bind = binder(args);
  const where = prefilterSql(f, bind);
  return (await ctx.db.query<Candidate>(
    `WITH ${ftsSql(configs)}
     SELECT ${CHUNK_COLS}
       FROM edge_chunks c JOIN edge_records r ON r.id = c.record_id, q
      WHERE ((q.fts IS NOT NULL AND c.tsv @@ q.fts) OR (q.raw IS NOT NULL AND c.raw_terms @@ q.raw)) AND ${where}
      ORDER BY COALESCE(ts_rank_cd(c.tsv, q.fts, ${RANK_NORM}), 0) + COALESCE(ts_rank_cd(c.raw_terms, q.raw, ${RANK_NORM}), 0) DESC, c.occurred_at DESC LIMIT ${k}`, args)).rows;
}

/**
 * Title matches: edge_records.title_tsv holds the title in every applied configuration, so its GIN index finds exactly
 * the rows of the gateway's OR of per-configuration matches (q.fts is an OR of single lexemes); the rank is the
 * gateway's expression (ftsTitleSql), so the order is the same.
 */
export async function titleCandidates(ctx: EdgeMcpContext, query: string, f: Prefilter, configs: readonly string[], k = TITLE_CANDIDATES): Promise<Candidate[]> {
  const args: unknown[] = [query], bind = binder(args);
  const where = prefilterSql(f, bind);
  const t = ftsTitleSql(configs);
  return (await ctx.db.query<Candidate>(
    `WITH ${ftsSql(configs)}
     SELECT COALESCE(c.id, r.id) AS chunk_id, r.id AS record_id, COALESCE(c.text, r.summary_line, r.title, '') AS text, COALESCE(c.ordinal, 0) AS ordinal,
            c.section_path, c.page_from, c.page_to, c.time_from_sec, c.time_to_sec
       FROM edge_records r LEFT JOIN edge_chunks c ON c.record_id = r.id AND c.ordinal = 0, q
      WHERE r.title IS NOT NULL AND ((q.fts IS NOT NULL AND r.title_tsv @@ q.fts) OR (q.raw IS NOT NULL AND to_tsvector('simple', r.title) @@ q.raw)) AND ${where}
      ORDER BY ${t.rank} + COALESCE(ts_rank_cd(to_tsvector('simple', r.title), q.raw, ${RANK_NORM}), 0) DESC, r.occurred_at DESC LIMIT ${k}`, args)).rows;
}

async function recentCandidates(ctx: EdgeMcpContext, f: Prefilter): Promise<string[]> {
  const args: unknown[] = [], bind = binder(args);
  return (await ctx.db.query<{ id: string }>(`SELECT r.id FROM edge_records r WHERE ${prefilterSql(f, bind)} ORDER BY r.occurred_at DESC LIMIT ${RECENT_CANDIDATES}`, args)).rows.map((r) => r.id);
}

function locatorFor(rec: RecordRow, c: Candidate | null): Record<string, unknown> | null {
  const own = locatorOf(rec.locator);
  if (own) return own;
  if (!c) return null;
  if (c.time_from_sec !== null) return { time_from: c.time_from_sec, ...(c.time_to_sec !== null ? { time_to: c.time_to_sec } : {}) };
  const loc: Record<string, unknown> = {};
  if (c.page_from !== null) { loc.page = c.page_from; if (c.page_to !== null && c.page_to !== c.page_from) loc.page_to = c.page_to; }
  if (c.section_path) loc.section = c.section_path;
  return Object.keys(loc).length ? loc : null;
}

/** Selection by entity: uuid or project:<slug> from edge_entities; other keys give nothing (none exist at the edge). */
async function entityRecords(ctx: EdgeMcpContext, key: string): Promise<string[]> {
  const k = key.trim();
  let id: string | undefined = isUuid(k) ? k : undefined;
  if (!id) {
    // the gateway's grammar: person, project and ext: keys; only a project resolves on the edge
    const p = entityKeyParts(k);
    if (!p) throw invalid(`Entity key not recognized: ${key}`);
    if (p.kind === "project") id = (await ctx.db.query<{ entity_id: string }>("SELECT entity_id FROM edge_entities WHERE kind = 'project' AND slug = $1", [p.id])).rows[0]?.entity_id;
  }
  if (!id) return [];
  return (await ctx.db.query<{ record_id: string }>("SELECT record_id FROM edge_record_entities WHERE entity_id = $1", [id])).rows.map((r) => r.record_id);
}

export async function search(ctx: EdgeMcpContext, c: Caller, a: SearchArgs): Promise<{ result: Record<string, unknown>; text: string; hits: number; recordIds: string[] }> {
  const asked = a.mode ?? "hybrid", limit = Math.min(50, Math.max(1, a.limit ?? 10)), snippetTokens = Math.min(400, Math.max(40, a.snippet_tokens ?? 120));
  const mode: "keyword" | "recent" = asked === "recent" ? "recent" : "keyword";
  const query = a.query?.trim();
  if (mode !== "recent" && !query) throw invalid("This mode needs a query; without a query use mode = recent");
  const f = a.filters ?? {};
  const { from, to } = dateFilter(f);
  const notes: string[] = [];
  if (asked === "semantic" || asked === "hybrid") notes.push(KEYWORD_NOTE);

  const spaces = await readableSpaces(ctx.db, c.personId);
  const current: EdgeSpace | null | undefined = a.current_space === undefined ? undefined : resolveSpace(spaces, a.current_space);
  const boost = current && mode !== "recent" ? CURRENT_SPACE_BOOST : 1;
  if (current === null) notes.push(`current_space: space ${a.current_space} is not among the spaces you can read — ordered without it`);
  if (current && mode === "recent") notes.push("current_space does not affect mode recent: for what is new in a project use filters.space");
  const currentEntity = current?.kind === "project"
    ? (await ctx.db.query<{ entity_id: string }>("SELECT entity_id FROM edge_entities WHERE kind = 'project' AND slug = $1", [current.slug])).rows[0]?.entity_id
    : undefined;

  let scope: string[] | null = null;
  if (f.space) { const s = resolveSpace(spaces, f.space); scope = s ? [s.id] : []; }
  let only: string[] | undefined;
  if (f.entity || f.person) {
    const ids = new Set<string>(f.entity ? await entityRecords(ctx, f.entity) : []);
    if (f.person) { notes.push(PERSON_NOTE); ids.clear(); }
    only = [...ids];
  }

  const empty = (scope !== null && !scope.length) || (only !== undefined && !only.length);
  const pre: Prefilter = { personId: c.personId, spaceIds: [...spaces.keys()], scope, types: f.types, eventKinds: f.event_kinds, domains: f.domains, from, to, only, exclude: a.exclude_ids ?? [] };
  const best = new Map<string, { cand: Candidate | null; rrf: number }>();
  if (!empty) {
    if (mode === "recent") (await recentCandidates(ctx, pre)).forEach((id, i) => best.set(id, { cand: null, rrf: 1 / (RRF_K + i + 1) }));
    else {
      const configs = await appliedFtsConfigs(ctx);
      const [keyword, title] = await Promise.all([keywordCandidates(ctx, query!, pre, configs), titleCandidates(ctx, query!, pre, configs)]);
      const byChunk = new Map<string, { cand: Candidate; rrf: number }>();
      keyword.forEach((cand, i) => {
        const cur = byChunk.get(cand.chunk_id) ?? { cand, rrf: 0 };
        cur.rrf += 1 / (RRF_K + i + 1);
        byChunk.set(cand.chunk_id, cur);
      });
      for (const v of byChunk.values()) { const cur = best.get(v.cand.record_id); if (!cur || v.rrf > cur.rrf) best.set(v.cand.record_id, v); }
      title.forEach((cand, i) => {
        const cur = best.get(cand.record_id);
        if (cur) cur.rrf += 1 / (RRF_K + i + 1); else best.set(cand.record_id, { cand, rrf: 1 / (RRF_K + i + 1) });
      });
    }
  }

  const rows = await visibleRecords(ctx.db, c.personId, pre.spaceIds, [...best.keys()], { current: true });
  let tagged = new Set<string>();
  if (currentEntity && rows.length)
    tagged = new Set((await ctx.db.query<{ record_id: string }>("SELECT DISTINCT record_id FROM edge_record_entities WHERE entity_id = $1 AND record_id = ANY($2::uuid[])",
      [currentEntity, rows.map((r) => r.id)])).rows.map((r) => r.record_id));
  let placedInCurrent = new Set<string>();
  if (current && rows.length)
    placedInCurrent = new Set((await ctx.db.query<{ record_id: string }>("SELECT record_id FROM edge_placements WHERE space_id = $1 AND record_id = ANY($2::uuid[])",
      [current.id, rows.map((r) => r.id)])).rows.map((r) => r.record_id));
  const scored: Scored[] = rows.map((rec) => {
    const b = best.get(rec.id)!;
    return { rec, cand: b.cand, rrf: b.rrf, score: b.rrf, inCurrent: !!current && (rec.space_id === current.id || placedInCurrent.has(rec.id) || tagged.has(rec.id)) };
  });
  const total = scored.length;
  const page = finalScores(scored, { mode, words: titleWords(query), me: c.personId, nowMs: ctx.now(), boost }).slice(0, limit);

  const slugs = await slugsOf(ctx.db, page.map((s) => s.rec.space_id), spaces);
  const originals = await originalsOf(ctx.db, page.filter((s) => s.rec.type === "document").map((s) => s.rec));
  const maxBytes = metaInt(ctx.meta.current(), "originals_max_mib", 20) * 1024 * 1024;
  const hits = page.map((s) => {
    const slug = slugs.get(s.rec.space_id) ?? "unknown";
    const o = originals.get(s.rec.id);
    const org = orgReviewOf(s.rec.org_review_state);
    return {
      id: s.rec.id, path: recordPath(slug, s.rec.type, s.rec.occurred_at, s.rec.id), type: s.rec.type, event_kind: s.rec.event_kind,
      title: s.rec.title ?? "", snippet: snippetOf(s.cand?.text ?? s.rec.summary_line ?? s.rec.title ?? "", query, snippetTokens),
      locator: locatorFor(s.rec, s.cand), occurred_at: new Date(s.rec.occurred_at).toISOString(), ingested_at: new Date(s.rec.ingested_at).toISOString(),
      // confidence: the same key as at the internal gateway; the model estimate (attrs.confidence) stays off the edge: null;
      // origin: from method by the gateway's function (the copy origin column is as in the database: human and agent only)
      space: slug, class: "open" as const, origin: originOf(s.rec.method), confirmed: s.rec.confirmed, confidence: null, score: Number(s.score.toFixed(6)), token_count: s.rec.token_count,
      original_url: s.rec.type === "document" && o && s.rec.agent_file && s.rec.by_space && Number(o.bytes) <= maxBytes
        ? originalUrl(ctx, c, s.rec.id, s.rec.generation, c.connectionId, c.mfaLevel) : null,
      ...(org ? { org_review: org } : {}),
    };
  });
  const searchId = newId(ctx.now());
  ctx.searches.remember(searchId, c.connectionId, hits.map((h) => h.id), ctx.now());
  const result = {
    search_id: searchId, hits, total_estimate: total, applied_filters: a.filters ?? {}, mode,
    ...(current === undefined ? {} : { current_space: current?.slug ?? null }), ...(notes.length ? { notes } : {}),
  };
  return { result, text: searchText({ hits, total_estimate: total, mode, current_space: current?.slug ?? null, search_id: searchId, notes }, { texts: EDGE_TEXTS }), hits: hits.length, recordIds: hits.map((h) => h.id) };
}

