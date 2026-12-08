// The publication lane (pool «publication», 4 connections): record trees, removal without narrowing, links, reference lists, the projection,
// originals, edge settings. Each call is one edge_* function (e01) in one statement; a repeated batch
// with the same batch_id the edge answers with the previous result and changes nothing.
import { createHash } from "node:crypto";
import { RelayError } from "../errors.ts";
import { len, one, type CallOutput, type Handler } from "./types.ts";

const staleOf = (r: Record<string, unknown>): number => len(r.skipped_stale);

const jsonCall = (sql: string, itemsOf: (b: Record<string, unknown>) => number, withStale = false): Handler => async (c): Promise<CallOutput> => {
  const r = await one(c.db, "publish", sql, [JSON.stringify(c.body)]);
  return { body: r, items: itemsOf(c.body as Record<string, unknown>), ...(withStale ? { stale: staleOf(r) } : {}) };
};

/** POST /v1/trees → edge_apply_tree: a whole record, if the generation is above the tombstone and the current one. */
export const applyTree = jsonCall("SELECT edge_apply_tree($1::jsonb) AS r", (b) => len(b.trees), true);
/** POST /v1/remove → edge_apply_remove: cleanup without narrowing. */
export const removeRecords = jsonCall("SELECT edge_apply_remove($1::jsonb) AS r", (b) => len(b.items));
/** POST /v1/links → edge_apply_links. */
export const putLinks = jsonCall("SELECT edge_apply_links($1::jsonb) AS r", (b) => len(b.links), true);
/** POST /v1/links/remove → edge_apply_links_remove. */
export const removeLinks = jsonCall("SELECT edge_apply_links_remove($1::jsonb) AS r", (b) => len(b.items), true);
/** POST /v1/projection/begin → edge_projection_begin: a bound by the edge clock for narrowings during the snapshot. */
export const projectionBegin = jsonCall("SELECT edge_projection_begin($1::jsonb) AS r", () => 0);
/** PUT /v1/projection/chunk → edge_projection_chunk. */
export const projectionChunk = jsonCall("SELECT edge_projection_chunk($1::jsonb) AS r", (b) => len(b.rows));
/** POST /v1/projection/commit → edge_projection_commit: the count and SHA-256 are compared with the accepted parts. */
export const projectionCommit = jsonCall("SELECT edge_projection_commit($1::jsonb) AS r", (b) => (typeof b.rows_total === "number" ? b.rows_total : 0));
/** PUT /v1/meta/settings → edge_set_meta: an old version does not overwrite a new one. */
export const putMetaSettings = jsonCall("SELECT edge_set_meta($1::jsonb) AS r", (b) => Object.keys((b.settings as object | undefined) ?? {}).length);

const refs = (kind: "spaces" | "people" | "entities"): Handler => async (c) => {
  const r = await one(c.db, "publish", "SELECT edge_apply_refs($1::text, $2::jsonb) AS r", [kind, JSON.stringify(c.body)]);
  return { body: r, items: len((c.body as { rows?: unknown }).rows), stale: staleOf(r) };
};
/** POST /v1/spaces, /v1/people, /v1/entities → edge_apply_refs(kind, batch). */
export const putSpaces = refs("spaces");
export const putPeople = refs("people");
export const putEntities = refs("entities");

/**
 * PUT /v1/originals/{id}/{generation} → edge_put_original: the bridge compares the body SHA-256 with X-Sha256 before writing (contract);
 * the size limit (edge_meta.settings.originals_max_mib, 1–20 MiB) is held by the function — 413.
 */
export const putOriginal: Handler = async (c) => {
  const want = c.headers["x-sha256"]!;
  const got = createHash("sha256").update(c.raw).digest("hex");
  if (got !== want) throw new RelayError(400, "sha_mismatch", "body SHA-256 does not equal X-Sha256");
  const r = await one(c.db, "publish", "SELECT edge_put_original($1::uuid, $2::bigint, $3::text, $4::text, $5::bytea) AS r",
    [c.params.id, c.params.generation, c.headers["x-mime"], want, c.raw]);
  return { body: r, items: 1 };
};

/** DELETE /v1/originals/{id} → edge_drop_original: the original of all generations. */
export const deleteOriginal: Handler = async (c) => {
  const r = await one(c.db, "publish", "SELECT edge_drop_original($1::uuid) AS r", [c.params.id]);
  return { body: r, items: 1 };
};
