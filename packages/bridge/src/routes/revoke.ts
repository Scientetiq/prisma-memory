// The revocation lane (pool «revocation», 2 connections): /v1/revoke and /v1/watermark. No publication call gets here —
// revocation does not wait for heavy batches.
import { len, one, type Handler } from "./types.ts";

/** POST /v1/revoke → edge_apply_revocations(jsonb): tombstones and removal in one transaction; a repeated batch_id — the previous result. */
export const revoke: Handler = async (c) => {
  const b = c.body as { items: unknown[] };
  const r = await one(c.db, "revoke", "SELECT edge_apply_revocations($1::jsonb) AS r", [JSON.stringify(c.body)]);
  return { body: r, items: len(b.items) };
};

/**
 * POST /v1/login-links → edge_apply_login_links(jsonb): the current rows of sign-in links (links.md, section 12), in the
 * revocation pool so that a freeze or a reissue does not wait behind publications; generation order, a repeated batch_id —
 * the previous result. The rows carry code hashes only.
 */
export const putLoginLinks: Handler = async (c) => {
  const b = c.body as { items: unknown[] };
  const r = await one(c.db, "revoke", "SELECT edge_apply_login_links($1::jsonb) AS r", [JSON.stringify(c.body)]);
  return { body: r, items: len(b.items) };
};

/** POST /v1/watermark → edge_watermark(age_ms, enabled, reason, sent_at): the receive time is by the edge clock. */
export const watermark: Handler = async (c) => {
  const b = c.body as { age_ms: number; sent_at: string; enabled: boolean; reason?: string };
  const r = await one(c.db, "revoke", "SELECT edge_watermark($1::bigint, $2::boolean, $3::text, $4::timestamptz) AS r", [b.age_ms, b.enabled, b.reason ?? null, b.sent_at]);
  return { body: r, items: 1 };
};
