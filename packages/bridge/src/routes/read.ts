// Reading the copy and the logs: the inventory for reconciliation (publication lane), edge logs (pool «logs», role edge_logship;
// intake takes them through memory-relay itself), the state of the bridge and the edge (Health).
// More rows than asked or a log detail over 8 KiB — the edge reply is outside the contract: 502 edge_reply_invalid.
import { EdgeReplyInvalid } from "../errors.ts";
import { jsonColumn, len, type Handler } from "./types.ts";

/** detail of an edge log line (in JSON) — at most this many bytes. */
export const LOG_DETAIL_MAX_BYTES = 8 * 1024;

const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));
const iso = (v: unknown): string => (v instanceof Date ? v.toISOString() : new Date(String(v)).toISOString());

/**
 * GET /v1/inventory?kind&cursor&limit → edge_inventory: a page by id; next — the last id of a full page. Kind meta
 * — function edge_inventory_meta: edge_meta.settings keys and value hashes, without the values themselves.
 */
export const inventory: Handler = async (c) => {
  const limit = Number(c.params.limit ?? 1000);
  const cursor = c.params.cursor ?? null;
  const rows = c.params.kind === "meta"
    ? await c.db.query<{ id: string; generation: string | number | null; sha256: string }>("publish",
      "SELECT id, generation, sha256 FROM edge_inventory_meta($1::text, $2::int)", [cursor, limit])
    : await c.db.query<{ id: string; generation: string | number | null; sha256: string }>("publish",
      "SELECT id, generation, sha256 FROM edge_inventory($1::text, $2::text, $3::int)", [c.params.kind, cursor, limit]);
  if (rows.length > limit) throw new EdgeReplyInvalid("max_rows");
  const out = rows.map((r) => ({ id: String(r.id), generation: num(r.generation), sha256: String(r.sha256) }));
  return { body: { rows: out, next: out.length === limit && out.length > 0 ? out[out.length - 1]!.id : null }, items: out.length };
};

/** POST /v1/logs/pull → log_take(max): events without content; on the edge they are deleted only by acknowledgement. */
export const logsPull: Handler = async (c) => {
  const max = (c.body as { max: number }).max;
  const rows = await c.db.query<Record<string, unknown>>("logs", "SELECT id, at, code, connection_id, person_id, ip_prefix, detail FROM log_take($1::int)", [max]);
  if (rows.length > max) throw new EdgeReplyInvalid("max_rows");
  // detail comes as a string (edge-wire.ts): length before parsing, parsing only of its own column
  const details = rows.map((r) => jsonColumn(r.detail, LOG_DETAIL_MAX_BYTES));
  const items = rows.map((r, i) => {
    const detail = details[i];
    return {
      id: Number(r.id),
      at: iso(r.at),
      code: String(r.code),
      connection_id: (r.connection_id as string | null) ?? null,
      person_id: (r.person_id as string | null) ?? null,
      ip_prefix: (r.ip_prefix as string | null) ?? null,
      detail: detail && typeof detail === "object" && !Array.isArray(detail) ? detail : {},
    };
  });
  return { body: { items }, items: items.length };
};

/** POST /v1/logs/ack → log_ack(ids): what is acknowledged is deleted on the edge at once. */
export const logsAck: Handler = async (c) => {
  const ids = (c.body as { ids: number[] }).ids;
  const rows = await c.db.query<{ n: number }>("logs", "SELECT log_ack($1::bigint[]) AS n", [ids]);
  return { body: { acked: Number(rows[0]?.n ?? 0) }, items: len(ids) };
};

/**
 * GET /v1/health: the edge schema version (and its comparison with the bridge build), the projection version, the effective watermark age
 * (now() − watermark_received_at + age_ms by the edge clock), edge_meta.enabled as is, the bridge pool queues.
 * It answers with a foreign schema version too: the reconciler compares it (alarm schema_mismatch).
 * anchors — the anchors serial and the trust-root fingerprint of the bridge (accepted at start) and of the edge (edge_meta,
 * edge_anchors_seen, with the time of the last report); the reconciler puts them into service_heartbeats. The edge has not reported yet —
 * anchors.edge = null. These columns are read through to_jsonb(row): in an edge database without them (the edge schema not yet updated
 * by a release or rolled back) health answers as before, with anchors.edge = null, not with an error.
 */
export const health: Handler = async (c) => {
  const rows = await c.db.query<Record<string, unknown>>("publish",
    `SELECT m.schema_version, m.projection_version, m.enabled,
            to_jsonb(m) ->> 'anchors_serial_seen' AS anchors_serial_seen, to_jsonb(m) ->> 'anchors_root_sha256' AS anchors_root_sha256,
            to_jsonb(m) ->> 'anchors_seen_at' AS anchors_seen_at,
            CASE WHEN m.watermark_received_at IS NULL THEN NULL
                 ELSE floor(extract(epoch FROM (clock_timestamp() - m.watermark_received_at)) * 1000)::bigint + COALESCE(m.watermark_age_ms, 0) END AS age_ms
       FROM edge_meta m WHERE m.id`, []);
  const m = rows[0] ?? {};
  const schemaVersion = Number(m.schema_version ?? 0);
  c.schema.observe(schemaVersion);
  const age = num(m.age_ms);
  return {
    body: {
      api: 1,
      schema_version: schemaVersion,
      projection_version: num(m.projection_version),
      watermark_age_ms: age === null ? null : Math.max(0, age),
      enabled: m.enabled === true,
      queue_depth: { revoke_pool: c.db.waiting("revoke"), publish_pool: c.db.waiting("publish") },
      ...(c.anchors ? { anchors: { relay: { serial: c.anchors.serial, root_sha256: c.anchors.rootSha256 }, edge: edgeAnchorsSeen(m) } } : {}),
    },
  };
};

const HEX64 = /^[0-9a-f]{64}$/;

/** What the edge reported about its anchors (edge_meta): serial and root fingerprint — both or nothing; the report time — if any. */
export function edgeAnchorsSeen(m: Record<string, unknown>): { serial: number; root_sha256: string; seen_at?: string } | null {
  const serial = num(m.anchors_serial_seen);
  const root = typeof m.anchors_root_sha256 === "string" ? m.anchors_root_sha256 : "";
  if (serial === null || !Number.isSafeInteger(serial) || serial < 1 || !HEX64.test(root)) return null;
  const at = m.anchors_seen_at === null || m.anchors_seen_at === undefined ? NaN : new Date(m.anchors_seen_at as string | Date).getTime();
  return Number.isFinite(at) ? { serial, root_sha256: root, seen_at: new Date(at).toISOString() } : { serial, root_sha256: root };
}
