// memory_read at the edge: by id or path; a part up to the limit, contents and continuation: @memory/mcp-core (readPart,
// buildToc, readText), as at the gateway. The path must match the record (slug and type), else it is a guess at ids.
// An unknown, revoked, unpublished or foreign record is the same not_found. The owner and people of a record are display
// names (edge_mcp reads no logins). The original is a signed edge link (originals.ts) if one of this generation exists,
// agents may have it and it is at most originals_max_mib; larger: the line ORIGINAL_INSIDE_ONLY.
import { buildToc, invalid, notFound, originOf, readPart, readText, type Range } from "@memory/mcp-core";
import { metaInt } from "@memory/edge-core";
import type { Caller, EdgeMcpContext } from "../context.ts";
import { EDGE_TEXTS } from "../text.ts";
import { expandAlias, readableSpaces, slugsOf, visibleSql } from "../data/spaces.ts";
import { displayNames, locatorOf, orgReviewOf, originalsOf, visibleRecords } from "../data/records.ts";
import { originalUrl } from "../originals.ts";
import { binder, estimateTokens, parsePath, recordPath } from "../util.ts";

/**
 * Read limits of the edge in estimated tokens — the gateway's values before 0.27.0 (limits.read_default_tokens,
 * limits.read_max_tokens; settings do not reach the edge). The gateway's fresh default is 8,000; the edge keeps 24,000 (legacy
 * surface), and its input schema says so: input.set of contracts/edge/mcp-tools-edge.json (test/read-default.test.ts).
 */
export const READ_DEFAULT_TOKENS = 24000;
export const READ_MAX_TOKENS = 64000;
export const ORIGINAL_INSIDE_ONLY = "The original is available only inside: it is larger than the limit for agents outside.";

export interface ReadArgs { id?: string; path?: string; range?: Range; max_tokens?: number; search_id?: string }

export async function readRecord(ctx: EdgeMcpContext, c: Caller, a: ReadArgs): Promise<{ result: Record<string, unknown>; text: string; fromSearch: boolean }> {
  const maxTokens = Math.min(READ_MAX_TOKENS, Math.max(1, a.max_tokens ?? READ_DEFAULT_TOKENS));
  const spaces = await readableSpaces(ctx.db, c.personId);
  let target: { id: string; slug?: string; type?: string };
  if (a.id) target = { id: a.id };
  else {
    if (!a.path) throw invalid("Give an id or a path");
    const path = expandAlias(spaces, a.path);
    const p = path === null ? null : parsePath(path);
    if (!p || p.kind !== "record") throw notFound();
    target = { id: p.id, slug: p.slug, type: p.type };
  }
  const [rec] = await visibleRecords(ctx.db, c.personId, [...spaces.keys()], [target.id], { current: false });
  if (!rec) throw notFound();
  const slug = (await slugsOf(ctx.db, [rec.space_id], spaces)).get(rec.space_id) ?? "unknown";
  if (target.slug && (target.slug !== slug || target.type !== rec.type)) throw notFound();

  const content = (await ctx.db.query<{ markdown: string; pages: number | null; duration_sec: number | null }>(
    "SELECT markdown, pages, duration_sec FROM edge_record_content WHERE record_id = $1", [rec.id])).rows[0];
  const full = content?.markdown ?? "";
  const part = readPart(full, rec.type, a.range, maxTokens, EDGE_TEXTS, "estimated");

  const args: unknown[] = [], bind = binder(args);
  const derivedSql = `SELECT r.id, r.type, r.event_kind, r.title FROM edge_records r
                       WHERE r.parent_id = ${bind(rec.id)}::uuid AND r.is_current AND ${visibleSql(bind, c.personId, [...spaces.keys()])} ORDER BY r.occurred_at, r.id`;
  const [ents, ppl, derived, originals] = await Promise.all([
    ctx.db.query<{ kind: string; name: string; slug: string }>(
      "SELECT e.kind, e.name, e.slug FROM edge_record_entities re JOIN edge_entities e ON e.entity_id = re.entity_id WHERE re.record_id = $1 ORDER BY e.kind, e.slug", [rec.id]),
    ctx.db.query<{ person_id: string }>("SELECT person_id FROM edge_record_people WHERE record_id = $1", [rec.id]),
    ctx.db.query<{ id: string; type: string; event_kind: string | null; title: string | null }>(derivedSql, args),
    originalsOf(ctx.db, [rec]),
  ]);
  const names = await displayNames(ctx.db, [rec.owner_id, ...ppl.rows.map((p) => p.person_id)]);
  const o = originals.get(rec.id);
  const tooLarge = !!o && Number(o.bytes) > metaInt(ctx.meta.current(), "originals_max_mib", 20) * 1024 * 1024;
  const org = orgReviewOf(rec.org_review_state);
  // origin from the method, as at the gateway (the copy origin column as in the database: human or agent only)
  const origin = originOf(rec.method);
  const metadata = {
    id: rec.id, path: recordPath(slug, rec.type, rec.occurred_at, rec.id), type: rec.type, event_kind: rec.event_kind, title: rec.title ?? "", summary_line: rec.summary_line,
    space: slug, class: "open" as const, audience: "space" as const, owner: names.get(rec.owner_id) ?? "",
    parent_id: rec.parent_id, locator: locatorOf(rec.locator), method: rec.method, origin, confirmed: rec.confirmed,
    ...(org ? { org_review: { state: org, return_after: null } } : {}),
    occurred_at: new Date(rec.occurred_at).toISOString(), ingested_at: new Date(rec.ingested_at).toISOString(), domain_tags: rec.domain_tags ?? [],
    entities: ents.rows.map((e) => ({ ref: `${e.kind}:${e.slug}`, display_name: e.name, role: "mentioned" })),
    people: ppl.rows.map((p) => names.get(p.person_id)).filter((x): x is string => Boolean(x)).sort(),
    token_count: estimateTokens(full), version: rec.version, is_current: rec.is_current,
    ...(o && rec.agent_file ? {
      original: {
        mime: o.mime, bytes: Number(o.bytes), pages: content?.pages ?? null, duration_sec: content?.duration_sec ?? null,
        url: !tooLarge && rec.by_space ? originalUrl(ctx, c, rec.id, rec.generation, c.connectionId, c.mfaLevel) : null,
      },
    } : {}),
  };
  const result = {
    content: part.content, metadata, toc: buildToc(full, rec.type), truncated: part.truncated, next_range: part.next_range,
    derived: derived.rows.map((d) => ({ id: d.id, type: d.type, event_kind: d.event_kind, title: d.title ?? "" })),
  };
  const text = readText({
    path: metadata.path, type: rec.type, event_kind: rec.event_kind, occurred_at: metadata.occurred_at, ingested_at: metadata.ingested_at, origin, confirmed: rec.confirmed,
    class: "open", title: metadata.title, part, call: { id: rec.id, search_id: a.search_id, max_tokens: a.max_tokens },
  }, [o && rec.agent_file && tooLarge ? ORIGINAL_INSIDE_ONLY : ""], EDGE_TEXTS);
  return { result, text, fromSearch: ctx.searches.matches(a.search_id, c.connectionId, rec.id, ctx.now()) };
}
