-- Rollback of section [4] of edge/e01-replica.sql: the edge schema version 6 → 5; the pause of an account leaves the
-- edge (the bodies of the call gate, the original gate and edge_apply_refs of section [1e] and of edge_inventory of
-- section [1b] come back, the column edge_people.paused goes). Database memory_edge. Run together
-- with rollback/edge/e03-calls.4.down.sql, after the rollback of version 7 (rollback/edge/e01-replica.7.down.sql, 7 → 6)
-- and before the rollbacks of earlier versions (section [5], version 5 → 4). Safe to repeat.
DO $$ BEGIN
    IF to_regclass('public.edge_meta') IS NULL THEN RETURN; END IF;
    UPDATE edge_meta SET schema_version = 5, updated_at = now() WHERE id AND schema_version = 6;
END $$;

CREATE OR REPLACE FUNCTION edge_call_gate(p_hash bytea)
RETURNS TABLE(reason text, connection_id uuid, person_id uuid, client_id text, client_kind text, resource text, mfa_level text,
              created_at timestamptz, expires_at timestamptz, enabled boolean, age_ms bigint, theta_sec int, schema_ok boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
#variable_conflict use_column
BEGIN
    RETURN QUERY
    SELECT CASE WHEN c.connection_id IS NULL THEN 'unknown'
                WHEN c.state <> 'active' OR c.revoked_at IS NOT NULL THEN 'revoked'
                WHEN pp.person_id IS NULL OR NOT pp.active THEN 'revoked'
                WHEN t.expires_at <= now() OR c.expires_at <= now() THEN 'expired'
                WHEN c.idle_expires_at <= now() THEN 'idle'
                WHEN NOT pp.external_access THEN 'external_access_off'
                WHEN COALESCE(jsonb_typeof(m.settings->'disabled_clients') = 'array' AND (m.settings->'disabled_clients') ? c.client_id, false)
                     OR EXISTS (SELECT 1 FROM edge_client_blocks b WHERE b.client_id = c.client_id) THEN 'client_disabled'
                WHEN pp.ad_ok_until IS NULL OR pp.ad_ok_until <= now() THEN 'ad_stale'
                ELSE 'ok' END,
           c.connection_id, c.person_id, c.client_id, c.client_kind, c.resource, c.mfa_level, c.created_at, c.expires_at,
           m.enabled, edge_age_ms(), edge_theta_sec(),
           (m.expected_schema_version IS NOT NULL AND m.schema_version = m.expected_schema_version)
      FROM edge_meta m
      LEFT JOIN edge_tokens t ON t.hash = p_hash AND t.kind = 'at'
      LEFT JOIN edge_connections c ON c.connection_id = t.connection_id
      LEFT JOIN edge_people pp ON pp.person_id = c.person_id
     WHERE m.id;
END $$;

CREATE OR REPLACE FUNCTION edge_original_gate(p_record uuid, p_generation bigint, p_connection uuid)
RETURNS TABLE(ok boolean, why text, age_ms bigint, theta_sec int)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
#variable_conflict use_column
DECLARE
    m     record;
    c     record;
    age   bigint := edge_age_ms();
    theta int := edge_theta_sec();
    v_why text;
BEGIN
    SELECT * INTO m FROM edge_meta WHERE id;
    SELECT * INTO c FROM edge_connections x WHERE x.connection_id = p_connection;
    v_why := CASE
        WHEN NOT m.enabled OR m.expected_schema_version IS NULL OR m.schema_version <> m.expected_schema_version THEN 'edge_off'
        WHEN age IS NULL OR age > theta::bigint * 1000 THEN 'edge_stale'
        WHEN c.connection_id IS NULL THEN 'not_found'
        WHEN c.state <> 'active' OR c.revoked_at IS NOT NULL THEN 'revoked'
        WHEN NOT EXISTS (SELECT 1 FROM edge_people pp WHERE pp.person_id = c.person_id AND pp.active AND pp.external_access
                                                         AND pp.ad_ok_until > now()) THEN 'revoked'
        WHEN COALESCE(jsonb_typeof(m.settings->'disabled_clients') = 'array' AND (m.settings->'disabled_clients') ? c.client_id, false)
             OR EXISTS (SELECT 1 FROM edge_client_blocks b WHERE b.client_id = c.client_id) THEN 'revoked'
        WHEN c.expires_at <= now() OR c.idle_expires_at <= now() THEN 'expired'
        WHEN NOT EXISTS (
            SELECT 1 FROM edge_records r JOIN edge_originals o ON o.record_id = r.id
             WHERE r.id = p_record AND r.generation = p_generation AND r.agent_file
               AND (EXISTS (SELECT 1 FROM edge_projection pr
                             WHERE pr.person_id = c.person_id AND pr.can_read AND (pr.until IS NULL OR pr.until > clock_timestamp())
                               AND (pr.space_id = r.space_id OR EXISTS (SELECT 1 FROM edge_placements x WHERE x.record_id = r.id AND x.space_id = pr.space_id)))
                    OR EXISTS (SELECT 1 FROM edge_record_people rp WHERE rp.record_id = r.id AND rp.person_id = c.person_id)))
            THEN 'not_found'
        ELSE 'ok' END;
    RETURN QUERY SELECT v_why = 'ok', v_why, age, theta;
END $$;

CREATE OR REPLACE FUNCTION edge_apply_refs(p_kind text, p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    v_batch uuid := (p->>'batch_id')::uuid;
    v_tomb  text := CASE p_kind WHEN 'people' THEN 'person' WHEN 'spaces' THEN 'space' WHEN 'entities' THEN 'entity' END;
    v_key   text := CASE p_kind WHEN 'people' THEN 'person_id' WHEN 'spaces' THEN 'space_id' WHEN 'entities' THEN 'entity_id' END;
    prev    jsonb;
    r       jsonb;
    rid     uuid;
    g       bigint;
    cur     bigint;
    n       int := 0;
    stale   text[] := '{}';
BEGIN
    IF v_tomb IS NULL THEN
        RAISE EXCEPTION 'edge_apply_refs: kind people, spaces, entities' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF jsonb_typeof(p->'rows') <> 'array' OR jsonb_array_length(p->'rows') > 5000 THEN
        RAISE EXCEPTION 'edge: rows — an array of at most 5000' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    prev := edge_batch_seen(v_batch, p_kind);
    IF prev IS NOT NULL THEN
        RETURN prev;
    END IF;
    PERFORM edge_lock_ids(ARRAY(SELECT e->>v_key FROM jsonb_array_elements(p->'rows') e));
    FOR r IN SELECT e FROM jsonb_array_elements(p->'rows') e ORDER BY e->>v_key LOOP
        rid := (r->>v_key)::uuid;
        g := (r->>'generation')::bigint;
        cur := CASE p_kind WHEN 'people' THEN (SELECT x.generation FROM edge_people x WHERE x.person_id = rid)
                           WHEN 'spaces' THEN (SELECT x.generation FROM edge_spaces x WHERE x.space_id = rid)
                           ELSE (SELECT x.generation FROM edge_entities x WHERE x.entity_id = rid) END;
        IF g IS NULL OR g <= edge_tomb(v_tomb, rid::text) OR g <= COALESCE(cur, 0) THEN
            stale := stale || rid::text;
            CONTINUE;
        END IF;
        IF p_kind = 'people' THEN
            INSERT INTO edge_people AS x (person_id, generation, display_name, active, external_access, login_lc, email, ad_ok_until)
            VALUES (rid, g, r->>'display_name', (r->>'active')::boolean, COALESCE((r->>'external_access')::boolean, false),
                    CASE WHEN (r->>'external_access')::boolean THEN r->>'login_lc' END, CASE WHEN (r->>'external_access')::boolean THEN r->>'email' END,
                    CASE WHEN (r->>'external_access')::boolean
                         THEN COALESCE((r->>'ad_ok_until')::timestamptz, '-infinity'::timestamptz) END)
            ON CONFLICT (person_id) DO UPDATE SET generation = EXCLUDED.generation, display_name = EXCLUDED.display_name, active = EXCLUDED.active,
                external_access = EXCLUDED.external_access, login_lc = EXCLUDED.login_lc, email = EXCLUDED.email, ad_ok_until = EXCLUDED.ad_ok_until;
        ELSIF p_kind = 'spaces' THEN
            INSERT INTO edge_spaces AS x (space_id, generation, slug, title, kind, description, readme)
            VALUES (rid, g, r->>'slug', r->>'title', r->>'kind', r->>'description', r->>'readme')
            ON CONFLICT (space_id) DO UPDATE SET generation = EXCLUDED.generation, slug = EXCLUDED.slug, title = EXCLUDED.title,
                kind = EXCLUDED.kind, description = EXCLUDED.description, readme = EXCLUDED.readme;
        ELSE
            INSERT INTO edge_entities AS x (entity_id, generation, kind, name, slug)
            VALUES (rid, g, r->>'kind', r->>'name', r->>'slug')
            ON CONFLICT (entity_id) DO UPDATE SET generation = EXCLUDED.generation, kind = EXCLUDED.kind, name = EXCLUDED.name, slug = EXCLUDED.slug;
        END IF;
        n := n + 1;
    END LOOP;
    RETURN edge_batch_done(v_batch, p_kind, jsonb_build_object('applied', n, 'skipped_stale', to_jsonb(stale)));
END $$;

-- the inventory of section [1b]: the people line without the pause
CREATE OR REPLACE FUNCTION edge_inventory(p_kind text, p_cursor text, p_lim int) RETURNS TABLE(id text, generation bigint, sha256 text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
#variable_conflict use_column
DECLARE
    lim int := least(greatest(COALESCE(p_lim, 1000), 1), 5000);
    cur text := COALESCE(p_cursor, '');
BEGIN
    IF p_kind = 'records' THEN
        RETURN QUERY
        SELECT r.id::text, r.generation, encode(sha256(convert_to(jsonb_build_array(
                   r.id, r.type, r.event_kind, r.space_id, r.title, r.summary_line, edge_ts(r.occurred_at), edge_ts(r.ingested_at),
                   edge_ts(r.updated_at), r.owner_id, r.origin, r.method, r.confirmed, r.parent_id, r.locator, r.version, r.is_current,
                   to_jsonb(r.domain_tags), r.path, r.org_review_state, r.attrs, r.agent_file,
                   (SELECT jsonb_build_array(encode(sha256(convert_to(c.markdown, 'UTF8')), 'hex'), c.pages, c.duration_sec, c.language)
                      FROM edge_record_content c WHERE c.record_id = r.id),
                   COALESCE((SELECT jsonb_agg(jsonb_build_array(k.id, k.ordinal, encode(sha256(convert_to(k.text, 'UTF8')), 'hex')) ORDER BY k.ordinal, k.id)
                               FROM edge_chunks k WHERE k.record_id = r.id), '[]'::jsonb),
                   COALESCE((SELECT jsonb_agg(x.space_id::text ORDER BY x.space_id::text) FROM edge_placements x WHERE x.record_id = r.id), '[]'::jsonb),
                   COALESCE((SELECT jsonb_agg(x.person_id::text ORDER BY x.person_id::text) FROM edge_record_people x WHERE x.record_id = r.id), '[]'::jsonb),
                   COALESCE((SELECT jsonb_agg(x.entity_id::text ORDER BY x.entity_id::text) FROM edge_record_entities x WHERE x.record_id = r.id), '[]'::jsonb)
               )::text, 'UTF8')), 'hex')
          FROM edge_records r WHERE r.id::text > cur ORDER BY r.id::text LIMIT lim;
    ELSIF p_kind = 'links' THEN
        RETURN QUERY
        SELECT k.id::text, k.generation, encode(sha256(convert_to(jsonb_build_array(
                   k.id, k.src_id, k.dst_id, k.relation, k.status, k.src_quote, k.dst_quote, k.rationale)::text, 'UTF8')), 'hex')
          FROM edge_links k WHERE k.id::text > cur ORDER BY k.id::text LIMIT lim;
    ELSIF p_kind = 'people' THEN
        RETURN QUERY
        SELECT x.person_id::text, x.generation, encode(sha256(convert_to(jsonb_build_array(
                   x.person_id, x.display_name, x.active, x.external_access, x.login_lc, x.email)::text, 'UTF8')), 'hex')
          FROM edge_people x WHERE x.person_id::text > cur ORDER BY x.person_id::text LIMIT lim;
    ELSIF p_kind = 'spaces' THEN
        RETURN QUERY
        SELECT x.space_id::text, x.generation, encode(sha256(convert_to(jsonb_build_array(
                   x.space_id, x.slug, x.title, x.kind, x.description, x.readme)::text, 'UTF8')), 'hex')
          FROM edge_spaces x WHERE x.space_id::text > cur ORDER BY x.space_id::text LIMIT lim;
    ELSIF p_kind = 'entities' THEN
        RETURN QUERY
        SELECT x.entity_id::text, x.generation, encode(sha256(convert_to(jsonb_build_array(
                   x.entity_id, x.kind, x.name, x.slug)::text, 'UTF8')), 'hex')
          FROM edge_entities x WHERE x.entity_id::text > cur ORDER BY x.entity_id::text LIMIT lim;
    ELSIF p_kind = 'projection' THEN
        RETURN QUERY
        SELECT x.person_id::text, NULL::bigint,
               encode(sha256(convert_to(string_agg(x.space_id::text || ':' || CASE WHEN x.can_read THEN '1' ELSE '0' END || ':'
                                                   || CASE WHEN x.can_write_open THEN '1' ELSE '0' END || ':' || COALESCE(edge_ts(x.until), ''),
                                                   E'\n' ORDER BY x.space_id::text COLLATE "C"), 'UTF8')), 'hex')
          FROM edge_projection x WHERE x.person_id::text > cur GROUP BY x.person_id ORDER BY x.person_id::text LIMIT lim;
    ELSIF p_kind = 'originals' THEN
        RETURN QUERY
        SELECT x.record_id::text, x.generation, x.sha256 FROM edge_originals x WHERE x.record_id::text > cur ORDER BY x.record_id::text LIMIT lim;
    ELSIF p_kind = 'tombstones' THEN
        RETURN QUERY
        SELECT t.kind || ':' || t.id, t.tomb_gen, encode(sha256(convert_to(t.kind || ':' || t.id || ':' || t.tomb_gen::text, 'UTF8')), 'hex')
          FROM edge_tombstones t WHERE t.kind || ':' || t.id > cur ORDER BY t.kind || ':' || t.id LIMIT lim;
    ELSE
        RAISE EXCEPTION 'edge_inventory: kind %', p_kind USING ERRCODE = 'invalid_parameter_value';
    END IF;
END $$;

DO $$ BEGIN
    IF to_regclass('public.edge_people') IS NULL THEN RETURN; END IF;
    ALTER TABLE edge_people DROP COLUMN IF EXISTS paused;
END $$;
