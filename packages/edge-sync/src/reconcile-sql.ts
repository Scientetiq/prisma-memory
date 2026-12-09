// Own SQL of the reconciler (independent of the export SQL): what must be on the edge, by the base
// columns of memory_control and memory_open, without the v_edge_* views and without gate functions. An error in a view
// (a condition off, an extra key) is not repeated here: the reconciler sees the extra on the edge and removes it.
// Rights of memory_reconciler are per column (schema files 10 and 11); no closed database, no content off list.

/** control: conditions 1–5 (ok15 also for every ancestor), 9 (control part), canary, path and parse state. */
export const SQL_CONTROL_RECORDS = `
SELECT l.record_id::text AS id,
       (l.class = 'open' AND NOT l.deleted
        AND NOT EXISTS (SELECT 1 FROM class_moves m WHERE m.record_id = l.record_id AND m.status IN ('pending', 'copying', 'verifying'))
        AND NOT EXISTS (SELECT 1 FROM edge_hold h WHERE h.record_id = l.record_id)
        AND l.open_check IS NULL
        AND NOT EXISTS (SELECT 1 FROM org_reviews o WHERE o.record_id = l.record_id AND o.held_at IS NOT NULL)) AS ok15,
       (s.archived_at IS NULL AND s.slug <> 'demo-showcase'
        AND NOT (COALESCE(op.attrs->>'demo', '') = 'true' OR COALESCE(lower(op.login) = ANY (tp_showcase_logins()), false))
        AND NOT EXISTS (SELECT 1 FROM people sp WHERE sp.id = s.owner_id
                           AND (COALESCE(sp.attrs->>'demo', '') = 'true' OR COALESCE(lower(sp.login) = ANY (tp_showcase_logins()), false)))
        AND NOT EXISTS (SELECT 1 FROM org_units u WHERE u.id = s.org_unit_id AND u.code = 'demo')) AS ok9,
       EXISTS (SELECT 1 FROM edge_canaries c WHERE c.record_id = l.record_id) AS canary,
       l.space_id::text AS space_id, l.owner_id::text AS owner_id, s.slug,
       (SELECT o.state FROM org_reviews o WHERE o.record_id = l.record_id ORDER BY o.state LIMIT 1) AS org_review_state,
       es.exported_gen::text AS exported_gen, es.tomb_gen::text AS tomb_gen
  FROM record_locations l
  JOIN spaces s ON s.id = l.space_id
  LEFT JOIN people op ON op.id = l.owner_id
  LEFT JOIN edge_state es ON es.kind = 'record' AND es.id = l.record_id`;

/** open: conditions 7, 8 and the open part of 9 by own recursion over parent_id; chain: ancestors bottom-up. */
export const SQL_OPEN_RECORDS = `
WITH RECURSIVE up(root, id, parent_id, depth, bad, held, converting) AS (
    SELECT r.id, r.id, r.parent_id, 0,
           (r.deleted_at IS NOT NULL OR r.hidden_at IS NOT NULL OR NOT r.is_current),
           COALESCE(r.attrs->'conversion'->>'error_kind', '') = 'open_check_fallback_failed',
           (r.attrs ? 'conversion' AND COALESCE(r.attrs->'conversion'->>'status', '') <> 'done')
      FROM records r
    UNION ALL
    SELECT u.root, p.id, p.parent_id, u.depth + 1,
           (p.deleted_at IS NOT NULL OR p.hidden_at IS NOT NULL OR NOT p.is_current),
           COALESCE(p.attrs->'conversion'->>'error_kind', '') = 'open_check_fallback_failed',
           (p.attrs ? 'conversion' AND COALESCE(p.attrs->'conversion'->>'status', '') <> 'done')
      FROM up u JOIN records p ON p.id = u.parent_id
     WHERE u.depth < 64),
agg AS (
    SELECT root, bool_or(parent_id IS NULL) AS whole, bool_or(bad) AS bad, bool_or(held) AS held, bool_or(converting) AS converting,
           COALESCE(array_agg(id::text ORDER BY depth) FILTER (WHERE depth > 0), '{}') AS chain
      FROM up GROUP BY root)
SELECT r.id::text AS id,
       (a.whole AND NOT a.bad AND NOT a.held AND NOT a.converting AND r.audience = 'space'
        AND NOT EXISTS (SELECT 1 FROM record_stages st WHERE st.record_id = r.id AND st.stage = 'converted'
                           AND st.status NOT IN ('done', 'skipped'))) AS ok_open,
       a.chain
  FROM records r JOIN agg a ON a.root = r.id`;

/** Control links: active ones, details of the open class (the reconciler checks the ends against its expected set). */
export const SQL_CONTROL_LINKS = `
SELECT k.id::text AS id, k.src_id::text AS src_id, k.dst_id::text AS dst_id, k.relation, k.status,
       es.exported_gen::text AS exported_gen, es.tomb_gen::text AS tomb_gen
  FROM record_links k LEFT JOIN edge_state es ON es.kind = 'link' AND es.id = k.id
 WHERE k.status IN ('active', 'confirmed') AND k.detail_class = 'open'`;

/** Link details of the open class (a full check hashes the link row). */
export const SQL_OPEN_LINK_DETAILS = `SELECT link_id::text AS id, src_quote, dst_quote, rationale FROM record_link_details WHERE class = 'open'`;

/** People: fitness (not demo, not showcase), outside access, the pause (as v_people_paused of schema file 14), directory row fields; login and mail only with ad_ok (as v_people_min of schema file 10). */
export const SQL_CONTROL_PEOPLE = `
SELECT p.id::text AS id, p.display_name, p.active,
       (p.active AND EXISTS (SELECT 1 FROM external_access ea WHERE ea.person_id = p.id AND ea.enabled_at IS NOT NULL AND ea.disabled_at IS NULL)) AS external,
       (p.active AND EXISTS (SELECT 1 FROM external_access ea WHERE ea.person_id = p.id AND ea.enabled_at IS NOT NULL AND ea.disabled_at IS NULL
                                AND ea.paused_at IS NOT NULL)) AS paused,
       CASE WHEN EXISTS (SELECT 1 FROM external_access ea WHERE ea.person_id = p.id AND ea.ad_ok) THEN lower(p.login) END AS login_lc,
       CASE WHEN EXISTS (SELECT 1 FROM external_access ea WHERE ea.person_id = p.id AND ea.ad_ok) THEN p.login END AS email,
       (COALESCE(p.attrs->>'demo', '') <> 'true' AND NOT COALESCE(lower(p.login) = ANY (tp_showcase_logins()), false)) AS eligible,
       es.exported_gen::text AS exported_gen, es.tomb_gen::text AS tomb_gen
  FROM people p LEFT JOIN edge_state es ON es.kind = 'person' AND es.id = p.id`;

/**
 * Spaces: fitness, the directory row fields and open_project: an open project the copy holds before its first record
 * (calls.md 15): kind project, the open default class, a member in space_members_effective whose outside access is on.
 * Not archived and not a demo space is the fitness column; together they are the rule of v_edge_spaces for such a space.
 */
export const SQL_CONTROL_SPACES = `
SELECT s.id::text AS id, s.slug, s.name, s.kind, s.description, s.readme,
       (s.archived_at IS NULL AND s.slug <> 'demo-showcase'
        AND NOT EXISTS (SELECT 1 FROM people sp WHERE sp.id = s.owner_id
                           AND (COALESCE(sp.attrs->>'demo', '') = 'true' OR COALESCE(lower(sp.login) = ANY (tp_showcase_logins()), false)))
        AND NOT EXISTS (SELECT 1 FROM org_units u WHERE u.id = s.org_unit_id AND u.code = 'demo')) AS eligible,
       (s.kind = 'project' AND s.default_class = 'open'
        AND EXISTS (SELECT 1 FROM space_members_effective m
                      JOIN external_access ea ON ea.person_id = m.person_id AND ea.enabled_at IS NOT NULL AND ea.disabled_at IS NULL
                     WHERE m.space_id = s.id)) AS open_project,
       es.exported_gen::text AS exported_gen, es.tomb_gen::text AS tomb_gen
  FROM spaces s LEFT JOIN edge_state es ON es.kind = 'space' AND es.id = s.id`;

/** Entities: only memory projects. */
export const SQL_CONTROL_ENTITIES = `
SELECT e.id::text AS id, e.display_name AS name, e.external_id AS slug,
       es.exported_gen::text AS exported_gen, es.tomb_gen::text AS tomb_gen
  FROM entities e LEFT JOIN edge_state es ON es.kind = 'entity' AND es.id = e.id
 WHERE e.kind = 'project' AND e.external_system = 'memory' AND e.external_id IS NOT NULL`;

/** Record references of the open database: placements, members, entity mentions. */
export const SQL_OPEN_PLACEMENTS = `SELECT record_id::text AS k, space_id::text AS v FROM record_placements`;
export const SQL_OPEN_PEOPLE = `SELECT record_id::text AS k, person_id::text AS v FROM record_people`;
export const SQL_OPEN_ENTITIES = `SELECT record_id::text AS k, entity_id::text AS v FROM record_entities WHERE role = 'mentioned'`;

/**
 * The rights projection by own SQL: rule readableSpaces without archived: personal for owner, org for active non-demo,
 * the rest by active membership; only working people with outside access enabled. until is the membership term.
 * can_write_open is the gateway's write places from outside (calls.md 15), the same rule as v_edge_projection.
 */
export const SQL_CONTROL_PROJECTION = `
SELECT p.id::text AS person_id, s.id::text AS space_id,
       ((s.default_class = 'open' OR (s.kind = 'personal' AND s.owner_id = p.id AND p.notebook))
        AND ((s.kind = 'personal' AND s.owner_id = p.id)
             OR (s.kind <> 'personal' AND s.owner_id = p.id AND s.org_unit_id IS NULL)
             OR (s.kind <> 'personal' AND EXISTS (SELECT 1 FROM space_members_effective w
                                                  WHERE w.space_id = s.id AND w.person_id = p.id AND w.role IN ('owner', 'member'))))
        AND (COALESCE(p.attrs->>'demo', '') <> 'true' OR (s.kind = 'personal' AND s.owner_id = p.id) OR starts_with(s.slug, 'demo-'))) AS can_write_open,
       CASE WHEN s.kind = 'personal' OR (s.kind = 'org' AND COALESCE(p.attrs->>'demo', '') <> 'true') THEN NULL ELSE m.expires_at END AS until
  FROM people p
  JOIN external_access ea ON ea.person_id = p.id AND ea.enabled_at IS NOT NULL AND ea.disabled_at IS NULL
  JOIN spaces s ON s.instance_id = p.instance_id AND s.archived_at IS NULL
  LEFT JOIN space_members_effective m ON m.space_id = s.id AND m.person_id = p.id AND s.kind <> 'personal'
 WHERE p.active
   AND ((s.kind = 'personal' AND s.owner_id = p.id)
        OR (s.kind = 'org' AND COALESCE(p.attrs->>'demo', '') <> 'true')
        OR m.person_id IS NOT NULL)`;

/** Record rows for the tree hash (full check): the allow-list columns. */
export const SQL_OPEN_RECORD_ROWS = `
SELECT r.id::text AS id, r.type::text AS type, r.event_kind::text AS event_kind, r.space_id::text AS space_id, r.title, r.summary_line,
       r.occurred_at, r.ingested_at, r.updated_at, r.owner_id::text AS owner_id, r.origin::text AS origin, r.method::text AS method,
       (r.confirmed_at IS NOT NULL) AS confirmed, r.parent_id::text AS parent_id, r.locator, r.version, r.is_current, r.domain_tags, r.attrs
  FROM records r WHERE r.id = ANY($1::uuid[])`;
export const SQL_OPEN_CONTENT = `SELECT record_id::text AS id, text, pages, duration_sec, language, (original_key IS NOT NULL) AS has_original
  FROM record_content WHERE record_id = ANY($1::uuid[])`;
export const SQL_OPEN_CHUNKS = `SELECT id::text AS id, record_id::text AS record_id, ordinal, text FROM chunks WHERE record_id = ANY($1::uuid[])`;

/**
 * Queue rows pending or done later than a minute before the run ($1: the time before reading the inventory): their ids
 * are not compared: the change is on its way or reached the edge while the inventory was read.
 */
export const SQL_PENDING_CONTROL = `SELECT DISTINCT kind, id::text AS id FROM edge_outbox_control
 WHERE processed_at IS NULL OR processed_at > $1::timestamptz - interval '1 minute'`;
export const SQL_PENDING_OPEN = `SELECT DISTINCT kind, id::text AS id FROM edge_outbox
 WHERE processed_at IS NULL OR processed_at > $1::timestamptz - interval '1 minute'`;

/** Descendants of records by own recursion over parent_id (a pending narrowing of a head closes descendants too). */
export const SQL_OPEN_DESCENDANTS = `
WITH RECURSIVE d(id, depth) AS (
    SELECT u, 0 FROM unnest($1::uuid[]) u WHERE u IS NOT NULL
    UNION
    SELECT r.id, d.depth + 1 FROM d JOIN records r ON r.parent_id = d.id WHERE d.depth < 64)
SELECT DISTINCT id::text AS id FROM d`;

/**
 * Age of the oldest unprocessed revoke row and their number, by its own query (not by the exporter's word). Sign-in link
 * rows (kind login_link) go by a pass of their own and are not part of the revoke age.
 */
export const SQL_REVOKE_LAG_CONTROL = `
SELECT COALESCE(floor(extract(epoch FROM clock_timestamp() - min(created_at)) * 1000), 0)::bigint AS age_ms, count(*)::int AS pending
  FROM edge_outbox_control WHERE lane = 'revoke' AND processed_at IS NULL AND kind <> 'login_link'`;
export const SQL_REVOKE_LAG_OPEN = `
SELECT COALESCE(floor(extract(epoch FROM clock_timestamp() - min(created_at)) * 1000), 0)::bigint AS age_ms, count(*)::int AS pending
  FROM edge_outbox WHERE lane = 'revoke' AND processed_at IS NULL`;

/** All canaries (id): none may be in the edge inventory. */
export const SQL_CANARY_IDS = `SELECT record_id::text AS id FROM edge_canaries`;
/**
 * Fingerprints for the marker search: at most 256 newest, the same set as the bridge list (the bridge and edge accept
 * no more than 256). Search hits are record ids (edge_canary_scan returns record_id for fragments too).
 */
export const SQL_CANARY_HASHES = `SELECT marker_sha256 FROM v_edge_canary_scan_hashes`;

/** Export state (the exporter and earlier reconciler runs). */
export const SQL_EXPORT_STATUS = `
SELECT revoke_age_ms, revoke_pending, last_full_sync_at, last_light_at, last_full_at, reconcile_result, killed_at, killed_reason, canary_checked_at,
       canary_tripped_at, watermark_sent_at, last_result
  FROM edge_export_status WHERE one`;

/** Volume of the open corpus (volume-report): numbers only. */
export const SQL_VOLUME = `
SELECT count(*)::bigint AS records, COALESCE(sum(octet_length(c.text)), 0)::bigint AS text_bytes,
       count(c.original_key)::bigint AS originals
  FROM records r LEFT JOIN record_content c ON c.record_id = r.id
 WHERE r.deleted_at IS NULL AND r.hidden_at IS NULL AND r.is_current`;
