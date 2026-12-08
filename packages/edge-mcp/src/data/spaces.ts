// The person's spaces at the edge: edge_projection rows (can_read, the until term not passed by the edge clock)
// ⋈ edge_spaces. The copy holds no role of the person in a space (owner, member, reader); it holds can_write_open — whether a
// write from outside may land there open (the gateway's write places, calls.md 15). A write itself goes through the call lane
// and is decided inside, at the call. Beyond the projection a record is visible to a person if the person is in its people
// list (edge_record_people), like a meeting's access list inside.
import type { EdgeQueryable } from "@memory/edge-core";
import type { Bind } from "../util.ts";

export type EdgeSpace = {
  id: string; slug: string; name: string; kind: string; description: string | null; readme: string | null;
  /** edge_projection.can_write_open: the person may write here and a record here would be open (memory_me, `can_write`) */
  can_write_open?: boolean;
};

/** The person's readable spaces: space_id → space, by slug. */
export async function readableSpaces(db: EdgeQueryable, personId: string): Promise<Map<string, EdgeSpace>> {
  const { rows } = await db.query<EdgeSpace>(
    `SELECT s.space_id AS id, s.slug, s.title AS name, s.kind, s.description, s.readme, p.can_write_open
       FROM edge_projection p JOIN edge_spaces s ON s.space_id = p.space_id
      WHERE p.person_id = $1 AND p.can_read AND (p.until IS NULL OR p.until > clock_timestamp())
      ORDER BY s.slug`, [personId]);
  return new Map(rows.map((r) => [r.id, r]));
}

/**
 * Space by argument: `me` is the person's own (kind personal among the readable), `org` the shared company knowledge (kind
 * org), otherwise a slug among the readable. None: null; foreign and missing are indistinguishable.
 */
export function resolveSpace(spaces: ReadonlyMap<string, EdgeSpace>, arg: string): EdgeSpace | null {
  const all = [...spaces.values()];
  if (arg === "me") return all.find((s) => s.kind === "personal") ?? null;
  if (arg === "org") return all.find((s) => s.kind === "org") ?? null;
  return all.find((s) => s.slug === arg) ?? null;
}

/** A path with the /me or /org alias becomes a space path; an unresolved alias: null (not_found). */
export function expandAlias(spaces: ReadonlyMap<string, EdgeSpace>, path: string): string | null {
  for (const alias of ["me", "org"]) if (path === `/${alias}` || path.startsWith(`/${alias}/`)) {
    const s = resolveSpace(spaces, alias);
    return s ? `/spaces/${s.slug}${path.slice(alias.length + 1)}` : null;
  }
  return path;
}

/** Space slugs by id: known ones from the readable, others (a record seen by placement or people list) from edge_spaces. */
export async function slugsOf(db: EdgeQueryable, ids: readonly string[], known: ReadonlyMap<string, EdgeSpace>): Promise<Map<string, string>> {
  const out = new Map<string, string>([...known.values()].map((s) => [s.id, s.slug]));
  const missing = [...new Set(ids)].filter((id) => !out.has(id));
  if (missing.length) for (const r of (await db.query<{ id: string; slug: string }>("SELECT space_id AS id, slug FROM edge_spaces WHERE space_id = ANY($1::uuid[])", [missing])).rows) out.set(r.id, r.slug);
  return out;
}

/** Record r is in the spaces (home or placement). */
export const inSpacesSql = (bind: Bind, spaceIds: readonly string[]): string => {
  const s = bind(spaceIds);
  return `(r.space_id = ANY(${s}::uuid[]) OR EXISTS (SELECT 1 FROM edge_placements pl WHERE pl.record_id = r.id AND pl.space_id = ANY(${s}::uuid[])))`;
};

/** Record r is visible to the person: in their spaces, or the person is in the record's people list. */
export const visibleSql = (bind: Bind, personId: string, spaceIds: readonly string[]): string =>
  `(${inSpacesSql(bind, spaceIds)} OR EXISTS (SELECT 1 FROM edge_record_people rp WHERE rp.record_id = r.id AND rp.person_id = ${bind(personId)}::uuid))`;
