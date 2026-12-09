// memory_list at the edge: the path is computed, not stored. `/` is the edge root (its readme calls the copy read-only only
// where no write tool can be listed — mayOfferWrites, the source of the first line of the instructions); `/spaces` the projection spaces;
// `/spaces/<slug>` type folders with counts and readme; `/spaces/<slug>/<type>[/<year>[/<month>]]` records, newest first
// (the "time + id" cursor of @memory/mcp-core); `/entities/project:<slug>` the project records by edge_record_entities. People
// (`/people/…`) are absent at the edge: no logins outside, so not_found. Hidden closed rows and their counts are absent (as in
// the outside channel): the edge knows nothing of the closed class. Text: @memory/mcp-core listText.
import {
  decodeKeyset, encodeKeyset, entityKeyParts, inTypeOrder, invalid, listText, MONTH_UTC_SQL, monthsLine, notFound, originOf, spaceAbout, typeCountsLine,
} from "@memory/mcp-core";
import type { Caller, EdgeMcpContext } from "../context.ts";
import { EDGE_TEXTS } from "../text.ts";
import { mayOfferWrites } from "./me.ts";
import { expandAlias, readableSpaces, resolveSpace, slugsOf, visibleSql } from "../data/spaces.ts";
import { orgReviewOf, TOKENS_SQL } from "../data/records.ts";
import { binder, isUuid, parsePath, RECORD_TYPES, recordPath, type Bind } from "../util.ts";

export interface ListArgs { path?: string; limit?: number; cursor?: string; filters?: { archived?: boolean } }

export interface Entry {
  path: string; kind: "folder" | "record"; type?: string | null; title: string; summary_line?: string | null; occurred_at?: string | null;
  token_count?: number | null; count?: number | null; origin?: string | null; confirmed?: boolean | null; class?: "open"; org_review?: string;
  /** In a space's list: a record placed here from another space — the slug of its home space (its path is the home path). */
  home_space?: string;
}

/** The first sentence of the root readme where no write tool can be in the connection's tool list. */
const ROOT_FIRST_READ_ONLY = "The company's core memory, a read-only copy for agents outside.";
/**
 * The first sentence where write tools may be listed (mayOfferWrites, as the first line of the instructions). The readme goes
 * through the instruction-like check of the data block: "agents" near "open" with the tool names of the rest would mark the
 * whole readme as an instruction, so the sentence names neither agents nor an action word beside them.
 */
export const ROOT_FIRST_MAY_WRITE = "The company's core memory, an outside copy of its open records; memory_me says what this connection can write.";
/** The root readme of a connection where write tools may be listed: only the first sentence differs. */
export const rootReadme = (mayWrite: boolean): string =>
  (mayWrite ? `${ROOT_FIRST_MAY_WRITE}${EDGE_ROOT_README.slice(ROOT_FIRST_READ_ONLY.length)}` : EDGE_ROOT_README);

export const EDGE_ROOT_README = "The company's core memory, a read-only copy for agents outside. /me — your space; /org — \"Company knowledge\": policies and reference books (use this name with people); /spaces — your teams and projects; /entities/project:<slug> — records the memory linked to that project. Search with memory_search first, then memory_read the whole record and cite its path and locator.";
export const ENTITIES_README = "Give the project key: /entities/project:<slug>";

const selectionReadme = (title: string): string =>
  `Records the memory linked to "${title}" (those you can read). The memory sets these links itself and can miss some: also run memory_search with the name.`;

/**
 * Are the space description templates on? The setting onboarding.readme_templates_enabled comes in edge_meta.settings under
 * the name readme_templates_enabled; absent means off, as the seed default and readmeEnabled of the gateway (only an explicit
 * true). The description rule is spaceAbout of @memory/mcp-core, the same as at the gateway.
 */
export const readmeTemplatesOn = (ctx: Pick<EdgeMcpContext, "meta">): boolean => ctx.meta.current().settings["readme_templates_enabled"] === true;

type PageRow = {
  id: string; type: string; space_id: string; title: string | null; summary_line: string | null; occurred_at: Date; at_key: string; method: string;
  confirmed: boolean; org_review_state: string | null; token_count: number;
};

/**
 * Record r shows in the space `sid`: its home is there or it is placed there (`placed` — placedIds), as inSpacesSql reads it.
 * Without placements it is the condition of the index by space alone: an OR with the placements per record makes the
 * planner scan the whole table for every space.
 */
const hereSql = (bind: Bind, sid: string, placed: readonly string[]): string => placed.length
  ? `(r.space_id = ${bind(sid)}::uuid OR r.id = ANY(${bind(placed)}::uuid[]))` : `r.space_id = ${bind(sid)}::uuid`;

/** The ids of the records placed into the space: a short list, most often empty. */
const placedIds = async (ctx: EdgeMcpContext, sid: string): Promise<string[]> =>
  (await ctx.db.query<{ record_id: string }>("SELECT record_id FROM edge_placements WHERE space_id = $1", [sid])).rows.map((r) => r.record_id);

async function pageOfRecords(ctx: EdgeMcpContext, c: Caller, spaceIds: string[], extra: (bind: Bind) => string, limit: number, cursor?: string): Promise<{ page: PageRow[]; next: string | null }> {
  const cur = decodeKeyset(cursor);
  const args: unknown[] = [], bind = binder(args);
  const cond = ["r.is_current", visibleSql(bind, c.personId, spaceIds), extra(bind)];
  if (cur) cond.push(`(r.occurred_at, r.id) < (${bind(cur.at)}::timestamptz, ${bind(cur.id)}::uuid)`);
  const rows = (await ctx.db.query<PageRow>(
    `SELECT r.id, r.type, r.space_id, r.title, r.summary_line, r.occurred_at, r.method, r.confirmed, r.org_review_state,
            to_char(r.occurred_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS at_key, ${TOKENS_SQL} AS token_count
       FROM edge_records r WHERE ${cond.join(" AND ")} ORDER BY r.occurred_at DESC, r.id DESC LIMIT ${limit + 1}`, args)).rows;
  const page = rows.slice(0, limit), last = page[page.length - 1];
  return { page, next: rows.length > limit && last ? encodeKeyset(last.at_key, last.id) : null };
}

const recordEntry = (r: PageRow, slug: string): Entry => {
  const org = orgReviewOf(r.org_review_state);
  return {
    path: recordPath(slug, r.type, r.occurred_at, r.id), kind: "record", type: r.type, title: r.title ?? "", summary_line: r.summary_line,
    occurred_at: new Date(r.occurred_at).toISOString(), token_count: r.token_count, count: null, origin: originOf(r.method), confirmed: r.confirmed, class: "open",
    ...(org ? { org_review: org } : {}),
  };
};

export async function list(ctx: EdgeMcpContext, c: Caller, a: ListArgs): Promise<{ result: Record<string, unknown>; text: string; entries: number }> {
  const limit = Math.min(500, Math.max(1, a.limit ?? 100));
  const spaces = await readableSpaces(ctx.db, c.personId);
  const spaceIds = [...spaces.keys()];
  const path = expandAlias(spaces, (a.path ?? "/").trim() || "/");
  if (path === null) throw notFound();
  const p = parsePath(path);
  if (!p) throw notFound();
  let entries: Entry[] = [], readme: string | null = null, next: string | null = null;

  if (p.kind === "root") {
    readme = rootReadme(await mayOfferWrites(ctx, c));
    entries = [
      ...(resolveSpace(spaces, "me") ? [{ path: "/me", kind: "folder" as const, title: "Your space" }] : []),
      ...(resolveSpace(spaces, "org") ? [{ path: "/org", kind: "folder" as const, title: "Company knowledge" }] : []),
      { path: "/spaces", kind: "folder", title: "Spaces", count: spaces.size },
      { path: "/entities", kind: "folder", title: "Projects" },
    ];
  } else if (p.kind === "spaces") {
    entries = [...spaces.values()].sort((x, y) => x.slug.localeCompare(y.slug))
      .map((s) => ({ path: `/spaces/${s.slug}`, kind: "folder" as const, title: s.name, summary_line: s.description }));
  } else if (p.kind === "folder") {
    if (p.name !== "entities") throw notFound();
    readme = ENTITIES_README;
  } else if (p.kind === "space") {
    const s = resolveSpace(spaces, p.slug);
    if (!s || s.slug !== p.slug) throw notFound();
    if (!p.type) {
      // the records of the space are those whose home is here and those placed here (hereSql), each counted once
      const counts = new Map<string, number>();
      const cargs: unknown[] = [], here = hereSql(binder(cargs), s.id, await placedIds(ctx, s.id));
      for (const r of (await ctx.db.query<{ type: string; n: number }>(
        `SELECT r.type, count(*)::int AS n FROM edge_records r WHERE r.is_current AND ${here} GROUP BY r.type`, cargs)).rows) counts.set(r.type, r.n);
      const months = (await ctx.db.query<{ ym: string; n: number }>(
        // month by UTC, like the /<year>/<month> folders and the record path: the edge DB session zone does not change it
        `SELECT ${MONTH_UTC_SQL} AS ym, count(*)::int AS n FROM edge_records r WHERE r.is_current AND ${here} GROUP BY 1 ORDER BY 1 DESC LIMIT 6`, cargs)).rows;
      entries = RECORD_TYPES.filter((t) => counts.has(t)).map((t) => ({ path: `/spaces/${s.slug}/${t}`, kind: "folder", type: t, title: t, count: counts.get(t)! }));
      // rows: the same functions as at the gateway; the edge has no sentence about the default class: it does not talk of classes
      // (the strip rule of the maintainers' gateway comparison). Types in record_type order (at the gateway, the
      // order of the GROUP BY rows: compared without order, unordered rule)
      readme = [spaceAbout(s, readmeTemplatesOn(ctx)), typeCountsLine(inTypeOrder(counts), EDGE_TEXTS), monthsLine(months, EDGE_TEXTS)].filter(Boolean).join("\n");
    } else {
      const placed = await placedIds(ctx, s.id);
      const extra = (bind: Bind): string => `${hereSql(bind, s.id, placed)} AND r.type = ${bind(p.type)}`
        + (p.year ? ` AND extract(year from r.occurred_at AT TIME ZONE 'UTC') = ${bind(p.year)}` : "")
        + (p.month ? ` AND extract(month from r.occurred_at AT TIME ZONE 'UTC') = ${bind(p.month)}` : "");
      const res = await pageOfRecords(ctx, c, spaceIds, extra, limit, a.cursor);
      // a record placed here from another space: its own (home) path and the mark of its home space
      const homes = await slugsOf(ctx.db, res.page.filter((r) => r.space_id !== s.id).map((r) => r.space_id), spaces);
      entries = res.page.map((r) => r.space_id === s.id ? recordEntry(r, s.slug)
        : { ...recordEntry(r, homes.get(r.space_id) ?? "unknown"), home_space: homes.get(r.space_id) ?? "unknown" });
      next = res.next;
    }
  } else if (p.kind === "record") {
    throw invalid("This is a record path: use memory_read");
  } else if (p.kind === "entity") {
    let key: string;
    try {
      key = decodeURIComponent(p.key);
    } catch {
      throw notFound();
    }
    // the gateway's grammar: only a project resolves on the edge; any other key — by uuid or not_found
    const parts = entityKeyParts(key);
    const e = parts?.kind === "project"
      ? (await ctx.db.query<{ entity_id: string; name: string }>("SELECT entity_id, name FROM edge_entities WHERE kind = 'project' AND slug = $1", [parts.id])).rows[0]
      : isUuid(key) ? (await ctx.db.query<{ entity_id: string; name: string }>("SELECT entity_id, name FROM edge_entities WHERE entity_id = $1", [key])).rows[0] : undefined;
    if (!e) throw notFound();
    const extra = (bind: Bind): string => `EXISTS (SELECT 1 FROM edge_record_entities re WHERE re.record_id = r.id AND re.entity_id = ${bind(e.entity_id)}::uuid)`;
    // an entity with no visible current record counts as absent, with a cursor or not: guessing keys (or a cursor past the end
    // of the list) cannot read the name registry. Checked before the page and the name, as entityReadableById at the gateway.
    const vargs: unknown[] = [], vbind = binder(vargs);
    const seen = (await ctx.db.query<{ ok: boolean }>(
      `SELECT EXISTS (SELECT 1 FROM edge_records r WHERE r.is_current AND ${visibleSql(vbind, c.personId, spaceIds)} AND ${extra(vbind)}) AS ok`, vargs)).rows[0];
    if (!seen?.ok) throw notFound();
    const res = await pageOfRecords(ctx, c, spaceIds, extra, limit, a.cursor);
    const slugs = await slugsOf(ctx.db, res.page.map((r) => r.space_id), spaces);
    entries = res.page.map((r) => recordEntry(r, slugs.get(r.space_id) ?? "unknown"));
    next = res.next;
    readme = selectionReadme(e.name);
  } else {
    // /people/<login>: no logins on the edge
    throw notFound();
  }

  for (const e of entries) { e.type ??= null; e.summary_line ??= null; e.occurred_at ??= null; e.token_count ??= null; e.count ??= null; e.origin ??= null; e.confirmed ??= null; }
  const result = { path, readme, entries, next_cursor: next };
  const text = listText({ path, readme, entries: entries.map((e) => ({ path: e.path, kind: e.kind, title: e.title, count: e.count ?? null, summary_line: e.summary_line ?? null,
                                                                    ...(e.home_space ? { home_space: e.home_space } : {}) })), next_cursor: next }, [], EDGE_TEXTS);
  return { result, text, entries: entries.length };
}
