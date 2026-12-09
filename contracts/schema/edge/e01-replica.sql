-- ============================================================================
-- Prisma Memory · external server · edge-pg (memory_edge), schema public: the copy of what is published
-- Order of application: the files of contracts/schema/edge in name order (e00 → e01 → e02). Only the bridge (edge_writer) and the functions write the copy.
-- The base part creates edge_meta, edge_connections and edge_tokens whole; the other copy tables come from the copy part, changes from the later
-- parts (the sign-in part changes only the body of edge_call_gate and adds columns).
-- Section rules: a stage writes only into its own section; one section creates a table, the others use ADD COLUMN
-- IF NOT EXISTS; GRANTs, foreign keys, views and SQL functions refer only backwards in file order; the values of
-- CHECK … IN (…) are set only by the helper memory_check_extend from the registry contracts/schema/enums.json.
-- ============================================================================

-- [P0]
-- The base part: the edge status row, agent connections and their tokens.
-- ---------------------------------------------------------------- edge_meta: one status row of the edge
-- settings — the process setting keys WITHOUT the category prefix (login_enabled, original_link_ttl_sec) and the derived mfa,
-- mfa_style, login_paused_until; the allowed set is contracts/edge/edge-meta.schema.json (from the policy).
-- the section of every stage raises schema_version (UPDATE … greatest); the bridge writes expected_schema_version.
CREATE TABLE IF NOT EXISTS edge_meta (
    id                      boolean PRIMARY KEY DEFAULT true CHECK (id),
    schema_version          int NOT NULL DEFAULT 0,
    expected_schema_version int,
    projection_version      bigint,
    enabled                 boolean NOT NULL DEFAULT false,
    disabled_reason         text,
    watermark_received_at   timestamptz,               -- by the edge clock
    watermark_age_ms        bigint,
    settings                jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(settings) = 'object'),
    settings_version        bigint NOT NULL DEFAULT 0,
    anchors_serial_seen     bigint,
    updated_at              timestamptz NOT NULL DEFAULT now()
);
INSERT INTO edge_meta (id) VALUES (true) ON CONFLICT (id) DO NOTHING;
ALTER TABLE edge_meta OWNER TO edge_owner;

-- ---------------------------------------------------------------- edge_connections: agent connections
-- Columns, types and NOT NULL are fixed by the contract (the maintainers' schema test compares them column by column). connection_id =
-- the future api_keys.id inside (intake, edge_accept_connection). edge_mcp does not see grant_id, challenge_hash and code_hash
-- (column privileges below). A connection without a code, a grant or an idle deadline is not created — such rows would have no
-- idle end and no link to the code (a repeated code would not find the connection to revoke).
CREATE TABLE IF NOT EXISTS edge_connections (
    connection_id   uuid PRIMARY KEY,
    person_id       uuid NOT NULL,
    client_id       text NOT NULL,
    client_kind     text NOT NULL,                     -- client kind from the anchors (clients[].kind)
    resource        text NOT NULL,
    grant_id        text NOT NULL,                     -- one-time grant from inside, base64url
    challenge_hash  text NOT NULL,                     -- PKCE S256 code_challenge (base64url SHA-256 of the verifier)
    code_hash       bytea NOT NULL UNIQUE,             -- SHA-256 of the authorization code the connection was issued for
    mfa_level       text NOT NULL,                     -- registry mfa_level
    consent_version smallint NOT NULL DEFAULT 1,       -- 1 — read only
    ip_prefix       cidr,                              -- sign-in network (/24 or /48), for the connection list and limits
    created_at      timestamptz NOT NULL DEFAULT now(),
    last_used_at    timestamptz,
    expires_at      timestamptz NOT NULL,
    idle_expires_at timestamptz NOT NULL,
    state           text NOT NULL DEFAULT 'active',    -- registry edge_connections.state
    revoked_at      timestamptz,
    revoked_reason  text
);
CREATE INDEX IF NOT EXISTS edge_connections_person_idx ON edge_connections (person_id) WHERE state = 'active';
SELECT memory_check_extend('edge_connections', 'edge_connections_mfa_level_check', 'mfa_level',
                           ARRAY['none', 'totp', 'recovery', 'radius_otp', 'push', 'passkey']);
SELECT memory_check_finish('edge_connections', 'edge_connections_mfa_level_check');
SELECT memory_check_extend('edge_connections', 'edge_connections_state_check', 'state', ARRAY['active', 'revoked']);
SELECT memory_check_finish('edge_connections', 'edge_connections_state_check');
ALTER TABLE edge_connections OWNER TO edge_owner;

-- ---------------------------------------------------------------- edge_tokens: access and refresh
-- Columns are fixed by the contract. Only the SHA-256 of a token is stored. edge_mcp does not read the table — only the function
-- edge_call_gate(hash). Cleanup by expires_at (+ 1 day).
CREATE TABLE IF NOT EXISTS edge_tokens (
    hash           bytea PRIMARY KEY CHECK (octet_length(hash) = 32),
    kind           text NOT NULL,                      -- registry edge_tokens.kind: at | rt
    connection_id  uuid NOT NULL REFERENCES edge_connections (connection_id) ON DELETE CASCADE,
    generation     int NOT NULL DEFAULT 0,
    k_rt_kid       smallint,                           -- HMAC key of the refresh successor
    expires_at     timestamptz NOT NULL,
    rotated_at     timestamptz,
    successor_hash bytea,
    replays        smallint NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS edge_tokens_connection_idx ON edge_tokens (connection_id);
SELECT memory_check_extend('edge_tokens', 'edge_tokens_kind_check', 'kind', ARRAY['at', 'rt']);
SELECT memory_check_finish('edge_tokens', 'edge_tokens_kind_check');
ALTER TABLE edge_tokens OWNER TO edge_owner;

-- ---------------------------------------------------------------- privileges
REVOKE ALL ON edge_meta, edge_connections, edge_tokens FROM PUBLIC;
GRANT SELECT ON edge_meta TO edge_mcp, edge_auth;
GRANT SELECT, UPDATE ON edge_meta TO edge_writer;
GRANT SELECT (connection_id, person_id, client_id, client_kind, resource, mfa_level, consent_version, ip_prefix, created_at,
              last_used_at, expires_at, idle_expires_at, state, revoked_at, revoked_reason) ON edge_connections TO edge_mcp;
GRANT SELECT, INSERT, UPDATE ON edge_connections, edge_tokens TO edge_auth;

-- [1a]

-- ---------------------------------------------------------------- which anchors the edge holds
-- After accepting anchors the edge-mcp process writes their number and the fingerprint of the trust root /etc/memory-edge/anchor-signers.pub
-- they were accepted with (rootFingerprint from @memory/wire/common) next to anchors_serial_seen, and repeats the report every 30 s
-- (anchors_seen_at is the time of the last report: the reconciler judges by it whether the edge process is alive). The bridge passes them
-- inside (GET /v1/health, anchors.edge), the reconciler stores them in the heartbeat row "edge" (09-external-access.sql, service_heartbeat_edge_side): with it
-- the external-access gate compares the edge anchors number, the readiness page compares the roots in advanced mode, and the alert anchors_signers_root_changed
-- catches a root change. This is information, not proof: a captured edge process can write anything.
-- The number never decreases — an old process living next to a new one cannot bring back the earlier number and root. The exception is
-- a report of a process started after the last report (p_started > anchors_seen_at): so an edge process after a
-- restart does not stay forever behind the number written by the previous process (including a captured one that was removed).
-- EXECUTE for edge_mcp only: edge_auth (the sign-in page) does not report anchors (it has only SELECT on edge_meta).
ALTER TABLE edge_meta ADD COLUMN IF NOT EXISTS anchors_root_sha256 text;
ALTER TABLE edge_meta ADD COLUMN IF NOT EXISTS anchors_seen_at timestamptz;
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'edge_meta'::regclass AND conname = 'edge_meta_anchors_root_sha256_check') THEN
        ALTER TABLE edge_meta ADD CONSTRAINT edge_meta_anchors_root_sha256_check CHECK (anchors_root_sha256 IS NULL OR anchors_root_sha256 ~ '^[0-9a-f]{64}$');
    END IF;
END $$;

CREATE OR REPLACE FUNCTION edge_anchors_seen(p_serial bigint, p_root text, p_started timestamptz DEFAULT NULL) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    n int;
BEGIN
    IF p_serial IS NULL OR p_serial < 1 OR p_root IS NULL OR p_root !~ '^[0-9a-f]{64}$' THEN
        RAISE EXCEPTION 'edge: anchors_seen — serial ≥ 1 and a root fingerprint (64 hexadecimal characters)' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF p_started IS NOT NULL AND p_started > clock_timestamp() + interval '5 minutes' THEN
        RAISE EXCEPTION 'edge: anchors_seen — process start time is in the future' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    UPDATE edge_meta SET anchors_serial_seen = p_serial, anchors_root_sha256 = p_root, anchors_seen_at = clock_timestamp()
     WHERE id AND (anchors_serial_seen IS NULL OR anchors_serial_seen <= p_serial OR anchors_seen_at IS NULL
                   OR (p_started IS NOT NULL AND anchors_seen_at < p_started));
    GET DIAGNOSTICS n = ROW_COUNT;
    RETURN n > 0;
END $$;
DROP FUNCTION IF EXISTS edge_anchors_seen(bigint, text);
ALTER FUNCTION edge_anchors_seen(bigint, text, timestamptz) OWNER TO edge_owner;
REVOKE ALL ON FUNCTION edge_anchors_seen(bigint, text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION edge_anchors_seen(bigint, text, timestamptz) TO edge_mcp;

-- [1b]
-- The copy part: the copy of what is published and the functions that write and read it.
-- The copy of what is published: only the bridge writes it, through SECURITY DEFINER functions (owner edge_owner);
-- edge-mcp reads it. Generations: a row is accepted only if its generation is above the tombstone and above the current one;
-- a revocation raises the tombstone and in the same transaction removes the record with its content, chunks, placements,
-- people, entity links and links; the original (bytes) is physically removed by edge_purge (≤ 10 min), until then it is
-- unreachable (edge_original_gate requires the record of this generation).

-- The bridge writes edge_meta only through functions (edge_watermark — by the edge clock and in the order of watermarks, edge_set_meta — by version);
-- directly — only the expected schema version. The privilege of the base part to update the whole row is revoked (revoke first, then grant the column).
REVOKE UPDATE ON edge_meta FROM edge_writer;
GRANT UPDATE (expected_schema_version) ON edge_meta TO edge_writer;
-- Send time of the last accepted watermark (exporter clock): a watermark that is not newer is not applied (edge_watermark).
ALTER TABLE edge_meta ADD COLUMN IF NOT EXISTS watermark_sent_at timestamptz;

-- ---------------------------------------------------------------- directories and the projection
-- login_lc and email exist only for people who enabled "Access from outside"; edge_mcp does not read them (column privileges).
CREATE TABLE IF NOT EXISTS edge_people (
    person_id       uuid PRIMARY KEY,
    generation      bigint NOT NULL CHECK (generation > 0),
    display_name    text NOT NULL,
    active          boolean NOT NULL,
    external_access boolean NOT NULL DEFAULT false,
    login_lc        text,
    email           text,
    CONSTRAINT edge_people_login_only_external CHECK (external_access OR (login_lc IS NULL AND email IS NULL))
);

CREATE TABLE IF NOT EXISTS edge_spaces (
    space_id    uuid PRIMARY KEY,
    generation  bigint NOT NULL CHECK (generation > 0),
    slug        text NOT NULL,
    title       text NOT NULL,
    kind        text NOT NULL,
    description text,
    readme      text
);

-- until — the membership end (space_members.expires_at inside); NULL — no end. A row with until ≤ now() by the edge clock is not
-- in force: edge_original_gate and the edge-mcp search ignore it (expiry inside does not write rows).
CREATE TABLE IF NOT EXISTS edge_projection (
    person_id      uuid NOT NULL,
    space_id       uuid NOT NULL,
    can_read       boolean NOT NULL,
    can_write_open boolean NOT NULL DEFAULT false,
    until          timestamptz,
    PRIMARY KEY (person_id, space_id)
);
CREATE INDEX IF NOT EXISTS edge_projection_space_idx ON edge_projection (space_id);

-- Full replacement of the projection: begin → chunk… → commit. The rows collect here, commit compares the count and the SHA-256
-- and replaces edge_projection in one transaction. started_at is the begin time by the edge clock: the exporter calls begin before
-- reading the snapshot, so a narrowing applied on the edge after started_at may be missing from the snapshot (edge_projection_commit).
CREATE TABLE IF NOT EXISTS edge_projection_tx (
    txid         uuid PRIMARY KEY,
    batch_id     uuid NOT NULL UNIQUE,
    started_at   timestamptz NOT NULL DEFAULT clock_timestamp(),
    committed_at timestamptz,
    version      bigint
);
CREATE TABLE IF NOT EXISTS edge_projection_staging (
    txid           uuid NOT NULL,
    seq            int NOT NULL,
    person_id      uuid NOT NULL,
    space_id       uuid NOT NULL,
    can_read       boolean NOT NULL,
    can_write_open boolean NOT NULL DEFAULT false,
    until          timestamptz,
    PRIMARY KEY (txid, person_id, space_id)
);

CREATE TABLE IF NOT EXISTS edge_entities (
    entity_id  uuid PRIMARY KEY,
    generation bigint NOT NULL CHECK (generation > 0),
    kind       text NOT NULL,
    name       text NOT NULL,
    slug       text NOT NULL
);

-- ---------------------------------------------------------------- records and their tree
-- attrs — only the keys of the whitelist (export-whitelist.json); org_review_state — a state word without people.
CREATE TABLE IF NOT EXISTS edge_records (
    id               uuid PRIMARY KEY,
    generation       bigint NOT NULL CHECK (generation > 0),
    type             text NOT NULL,
    event_kind       text,
    space_id         uuid NOT NULL,
    title            text,
    summary_line     text,
    occurred_at      timestamptz NOT NULL,
    ingested_at      timestamptz NOT NULL,
    updated_at       timestamptz NOT NULL,
    owner_id         uuid NOT NULL,
    origin           text NOT NULL,
    method           text NOT NULL,
    confirmed        boolean NOT NULL DEFAULT false,
    parent_id        uuid,
    locator          jsonb,
    version          int NOT NULL DEFAULT 1,
    is_current       boolean NOT NULL DEFAULT true,
    domain_tags      text[] NOT NULL DEFAULT '{}',
    path             text NOT NULL,
    org_review_state text,
    attrs            jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(attrs) = 'object'),
    agent_file       boolean NOT NULL DEFAULT false,
    applied_at       timestamptz NOT NULL DEFAULT now(),
    title_tsv        tsvector                          -- title in the applied full-text configurations (edge_fts_apply below)
);
CREATE INDEX IF NOT EXISTS edge_records_space_time_idx ON edge_records (space_id, type, occurred_at DESC) WHERE is_current;
CREATE INDEX IF NOT EXISTS edge_records_parent_idx ON edge_records (parent_id) WHERE parent_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS edge_records_title_tsv_idx ON edge_records USING gin (title_tsv) WHERE title IS NOT NULL;

CREATE TABLE IF NOT EXISTS edge_record_content (
    record_id    uuid PRIMARY KEY,
    generation   bigint NOT NULL CHECK (generation > 0),
    markdown     text NOT NULL,
    pages        int,
    duration_sec int,
    language     text
);

CREATE TABLE IF NOT EXISTS edge_placements (
    record_id  uuid NOT NULL,
    space_id   uuid NOT NULL,
    generation bigint NOT NULL CHECK (generation > 0),
    PRIMARY KEY (record_id, space_id)
);
CREATE INDEX IF NOT EXISTS edge_placements_space_idx ON edge_placements (space_id);

CREATE TABLE IF NOT EXISTS edge_record_people (
    record_id  uuid NOT NULL,
    person_id  uuid NOT NULL,
    generation bigint NOT NULL CHECK (generation > 0),
    PRIMARY KEY (record_id, person_id)
);
CREATE INDEX IF NOT EXISTS edge_record_people_person_idx ON edge_record_people (person_id);

CREATE TABLE IF NOT EXISTS edge_record_entities (
    record_id  uuid NOT NULL,
    entity_id  uuid NOT NULL,
    generation bigint NOT NULL CHECK (generation > 0),
    PRIMARY KEY (record_id, entity_id)
);
CREATE INDEX IF NOT EXISTS edge_record_entities_entity_idx ON edge_record_entities (entity_id);

-- Chunks: the filter fields are as in the internal chunks; the edge computes tsv and raw_terms itself (as 02-records.sql).
CREATE TABLE IF NOT EXISTS edge_chunks (
    id            uuid PRIMARY KEY,
    record_id     uuid NOT NULL,
    generation    bigint NOT NULL CHECK (generation > 0),
    ordinal       int NOT NULL,
    text          text NOT NULL,
    token_count   int NOT NULL,
    section_path  text,
    page_from     int,
    page_to       int,
    time_from_sec int,
    time_to_sec   int,
    space_id      uuid NOT NULL,
    type          text NOT NULL,
    occurred_at   timestamptz NOT NULL,
    tsv           tsvector,                         -- text in the applied full-text configurations (edge_fts_apply below)
    raw_terms     tsvector GENERATED ALWAYS AS (to_tsvector('simple'::regconfig, text)) STORED
);
CREATE INDEX IF NOT EXISTS edge_chunks_record_idx ON edge_chunks (record_id, ordinal);
CREATE INDEX IF NOT EXISTS edge_chunks_tsv_idx ON edge_chunks USING gin (tsv);
CREATE INDEX IF NOT EXISTS edge_chunks_raw_terms_idx ON edge_chunks USING gin (raw_terms);
CREATE INDEX IF NOT EXISTS edge_chunks_space_time_idx ON edge_chunks (space_id, occurred_at DESC);

-- ---------------------------------------------------------------- full-text language of the copy
-- edge_meta.fts_configs: the PostgreSQL text search configurations (1 to 3) that edge_chunks.tsv and edge_records.title_tsv
-- are built with; edge-mcp builds its queries from this list only (@memory/mcp-core ftsSql, ftsTitleSql). A new copy
-- starts with english, as a new core does. The exporter sends the list the core applied to its open records (settings key
-- fts_configs); edge_set_meta passes it to edge_fts_apply, which switches the list and rebuilds both vectors in the same
-- transaction. A missing key keeps the applied list; an invalid or unknown list is refused with a warning and kept too.
ALTER TABLE edge_meta ADD COLUMN IF NOT EXISTS fts_configs text[] NOT NULL DEFAULT '{english}'
    CHECK (cardinality(fts_configs) BETWEEN 1 AND 3 AND array_position(fts_configs, NULL) IS NULL
           AND array_to_string(fts_configs, ',') ~ '^[a-z_]{1,40}(,[a-z_]{1,40}){0,2}$');

-- The vector of a text in every configuration of the list, concatenated (the core's chunks.tsv is built the same way).
CREATE OR REPLACE FUNCTION edge_fts_vector(p_configs text[], p_text text) RETURNS tsvector
LANGUAGE plpgsql STABLE SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE
    cfg text;
    v   tsvector;
BEGIN
    IF p_text IS NULL THEN
        RETURN NULL;
    END IF;
    FOREACH cfg IN ARRAY COALESCE(p_configs, '{}') LOOP
        v := CASE WHEN v IS NULL THEN to_tsvector(cfg::regconfig, p_text) ELSE v || to_tsvector(cfg::regconfig, p_text) END;
    END LOOP;
    RETURN v;
END $$;

-- Writers fill the vectors from the applied list. VOLATILE on purpose: the list is read with a fresh snapshot, after the
-- writing statement holds its table lock, so a row written after a switch never keeps the old configurations.
CREATE OR REPLACE FUNCTION edge_chunks_fts_fill() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, public, pg_temp AS $$
BEGIN
    NEW.tsv := public.edge_fts_vector((SELECT m.fts_configs FROM public.edge_meta m WHERE m.id), NEW.text);
    RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION edge_records_fts_fill() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, public, pg_temp AS $$
BEGIN
    NEW.title_tsv := public.edge_fts_vector((SELECT m.fts_configs FROM public.edge_meta m WHERE m.id), NEW.title);
    RETURN NEW;
END $$;
CREATE OR REPLACE TRIGGER edge_chunks_fts_fill BEFORE INSERT OR UPDATE OF text ON edge_chunks FOR EACH ROW EXECUTE FUNCTION edge_chunks_fts_fill();
CREATE OR REPLACE TRIGGER edge_records_fts_fill BEFORE INSERT OR UPDATE OF title ON edge_records FOR EACH ROW EXECUTE FUNCTION edge_records_fts_fill();

-- Apply a list sent by the exporter (jsonb array of names). Returns true when the list changed and the vectors were
-- rebuilt. The rebuild blocks writers of the two tables (SHARE ROW EXCLUSIVE: rows committed before it are rebuilt,
-- rows written after it see the new list); readers keep the old vectors until the commit. Not a list (key missing) —
-- nothing changes; a list that fails the column's rule or names a configuration this server does not know — a warning,
-- the applied list stays, so the other settings of the same call are still taken.
-- Size cap: the exporter sends settings before the first tree, so a new copy switches while empty. A copy holding more
-- than 10000 passages is not rebuilt inside the settings call (its time budget); the list is refused with a warning on
-- every settings call until an administrator runs the rebuild by hand: SELECT edge_fts_apply('["german"]', true);
-- (as the database owner, without a statement timeout; writers wait and the copy may go edge_off meanwhile).
DROP FUNCTION IF EXISTS edge_fts_apply(jsonb);
CREATE OR REPLACE FUNCTION edge_fts_apply(p_configs jsonb, p_force boolean DEFAULT false) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    want text[];
    have text[];
BEGIN
    IF p_configs IS NULL OR jsonb_typeof(p_configs) <> 'array' THEN
        RETURN false;
    END IF;
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(p_configs) e WHERE jsonb_typeof(e) <> 'string') THEN
        RAISE WARNING 'edge: fts_configs is not a list of names; the applied list stays';
        RETURN false;
    END IF;
    want := ARRAY(SELECT e FROM jsonb_array_elements_text(p_configs) WITH ORDINALITY AS t(e, i) ORDER BY i);
    IF cardinality(want) NOT BETWEEN 1 AND 3 OR array_to_string(want, ',') !~ '^[a-z_]{1,40}(,[a-z_]{1,40}){0,2}$'
       OR cardinality(want) <> (SELECT count(DISTINCT x) FROM unnest(want) x) THEN
        RAISE WARNING 'edge: fts_configs needs 1 to 3 distinct configuration names; the applied list stays';
        RETURN false;
    END IF;
    IF EXISTS (SELECT 1 FROM unnest(want) x WHERE NOT EXISTS (
                 SELECT 1 FROM pg_catalog.pg_ts_config c WHERE c.cfgname = x AND pg_catalog.pg_ts_config_is_visible(c.oid))) THEN
        RAISE WARNING 'edge: fts_configs names a text search configuration this server does not have; the applied list stays';
        RETURN false;
    END IF;
    SELECT m.fts_configs INTO have FROM edge_meta m WHERE m.id FOR UPDATE;
    IF have = want THEN
        RETURN false;
    END IF;
    IF NOT p_force AND EXISTS (SELECT 1 FROM edge_chunks OFFSET 10000 LIMIT 1) THEN
        RAISE WARNING 'edge: fts_configs % differs from the applied list %, and the copy is too large to rebuild inside the settings call; run SELECT edge_fts_apply(%, true) by hand',
            want, have, quote_literal(to_jsonb(want)::text);
        RETURN false;
    END IF;
    LOCK TABLE edge_chunks, edge_records IN SHARE ROW EXCLUSIVE MODE;
    UPDATE edge_meta SET fts_configs = want, updated_at = now() WHERE id;
    UPDATE edge_chunks SET tsv = edge_fts_vector(want, text);
    UPDATE edge_records SET title_tsv = edge_fts_vector(want, title) WHERE title_tsv IS DISTINCT FROM edge_fts_vector(want, title);
    RETURN true;
END $$;

CREATE TABLE IF NOT EXISTS edge_links (
    id         uuid PRIMARY KEY,
    generation bigint NOT NULL CHECK (generation > 0),
    src_id     uuid NOT NULL,
    dst_id     uuid NOT NULL,
    relation   text NOT NULL,
    status     text NOT NULL,
    src_quote  text,
    dst_quote  text,
    rationale  text
);
CREATE INDEX IF NOT EXISTS edge_links_src_idx ON edge_links (src_id);
CREATE INDEX IF NOT EXISTS edge_links_dst_idx ON edge_links (dst_id);

-- Originals: only with agent_file, not above edge.originals_max_mib; sha256 is checked on write.
CREATE TABLE IF NOT EXISTS edge_originals (
    record_id  uuid PRIMARY KEY,
    generation bigint NOT NULL CHECK (generation > 0),
    mime       text NOT NULL CHECK (mime ~ '^[a-z0-9.+-]+/[a-z0-9.+-]+$'),
    bytes      bigint NOT NULL CHECK (bytes >= 0),
    sha256     text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
    data       bytea NOT NULL,
    stored_at  timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------- tombstones, the revocation log, the purge, batches
-- id is text: for the kind client it is the client_id, for the others a uuid. removed_at — the time of the last raise by the edge clock
-- (clock_timestamp: the restore-rebase check and the protection of the projection replacement from an old snapshot).
CREATE TABLE IF NOT EXISTS edge_tombstones (
    kind       text NOT NULL,
    id         text NOT NULL,
    tomb_gen   bigint NOT NULL,
    removed_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (kind, id)
);
SELECT memory_check_extend('edge_tombstones', 'edge_tombstones_kind_check', 'kind',
                           ARRAY['record', 'link', 'space', 'person', 'entity', 'original', 'person_projection', 'connection', 'client', 'session']);
SELECT memory_check_finish('edge_tombstones', 'edge_tombstones_kind_check');

-- The "revocation ≤ 5 s" measurement: applied_at by the edge clock against created_at of the queue row inside.
CREATE TABLE IF NOT EXISTS edge_revocation_log (
    seq        bigserial PRIMARY KEY,
    kind       text NOT NULL,
    obj_id     text NOT NULL,
    generation bigint,
    reason     text,
    batch_id   uuid,
    applied_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS edge_revocation_log_at_idx ON edge_revocation_log (applied_at);

CREATE TABLE IF NOT EXISTS edge_purge_queue (
    seq        bigserial PRIMARY KEY,
    kind       text NOT NULL,
    id         uuid NOT NULL,
    generation bigint NOT NULL,
    at         timestamptz NOT NULL DEFAULT now()
);
SELECT memory_check_extend('edge_purge_queue', 'edge_purge_queue_kind_check', 'kind', ARRAY['record', 'original']);
SELECT memory_check_finish('edge_purge_queue', 'edge_purge_queue_kind_check');

-- Idempotency of bridge batches (2 days): a repeat of the same batch_id returns the earlier result.
CREATE TABLE IF NOT EXISTS edge_batches (
    batch_id uuid PRIMARY KEY,
    call     text NOT NULL,
    result   jsonb NOT NULL,
    at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS edge_batches_at_idx ON edge_batches (at);

-- The log of the edge processes: edge-mcp writes it (no content and no queries: only a code and numbers), the bridge takes it (log_take,
-- log_ack — acknowledged rows are deleted at once).
CREATE TABLE IF NOT EXISTS edge_audit_events (
    id            bigserial PRIMARY KEY,
    at            timestamptz NOT NULL DEFAULT now(),
    code          text NOT NULL CHECK (code ~ '^[a-z][a-z0-9_]{0,63}$'),
    connection_id uuid,
    person_id     uuid,
    ip_prefix     cidr,
    detail        jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(detail) = 'object' AND octet_length(detail::text) <= 4096)
);
-- log retention (log_gc below): old rows are found by time, not by scanning the whole table, when the receiver does not take them for a long time
CREATE INDEX IF NOT EXISTS edge_audit_events_at_idx ON edge_audit_events (at);

DO $$
DECLARE
    t text;
BEGIN
    FOREACH t IN ARRAY ARRAY['edge_people', 'edge_spaces', 'edge_projection', 'edge_projection_tx', 'edge_projection_staging', 'edge_entities',
                             'edge_records', 'edge_record_content', 'edge_placements', 'edge_record_people', 'edge_record_entities',
                             'edge_chunks', 'edge_links', 'edge_originals', 'edge_tombstones', 'edge_revocation_log', 'edge_purge_queue',
                             'edge_batches', 'edge_audit_events'] LOOP
        EXECUTE format('ALTER TABLE %I OWNER TO edge_owner', t);
        EXECUTE format('REVOKE ALL ON %I FROM PUBLIC', t);
    END LOOP;
    -- leftover copy data: dead rows are removed at once
    FOREACH t IN ARRAY ARRAY['edge_people', 'edge_spaces', 'edge_projection', 'edge_projection_staging', 'edge_entities', 'edge_records',
                             'edge_record_content', 'edge_placements', 'edge_record_people', 'edge_record_entities', 'edge_chunks',
                             'edge_links', 'edge_originals', 'edge_audit_events'] LOOP
        EXECUTE format('ALTER TABLE %I SET (autovacuum_vacuum_scale_factor = 0.02, autovacuum_vacuum_cost_delay = 0)', t);
    END LOOP;
END $$;
ALTER SEQUENCE edge_revocation_log_seq_seq OWNER TO edge_owner;
ALTER SEQUENCE edge_purge_queue_seq_seq OWNER TO edge_owner;
ALTER SEQUENCE edge_audit_events_id_seq OWNER TO edge_owner;

-- Edge schema version: 1 — the copy part (the bridge and edge-mcp compare it with the expected one).
UPDATE edge_meta SET schema_version = greatest(schema_version, 1), updated_at = now() WHERE schema_version < 1;

-- ---------------------------------------------------------------- helper functions
-- Is the batch already applied? Takes a lock on batch_id (a repeat waits for the first), returns the earlier result or NULL.
CREATE OR REPLACE FUNCTION edge_batch_seen(p_batch uuid, p_call text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    prev record;
BEGIN
    IF p_batch IS NULL THEN
        RAISE EXCEPTION 'batch_id is required' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    PERFORM pg_advisory_xact_lock(hashtextextended('batch:' || p_batch::text, 0));
    SELECT b.call, b.result INTO prev FROM edge_batches b WHERE b.batch_id = p_batch;
    IF NOT FOUND THEN
        RETURN NULL;
    END IF;
    IF prev.call <> p_call THEN
        RAISE EXCEPTION 'batch_id is already used by call %', prev.call USING ERRCODE = 'unique_violation';
    END IF;
    RETURN prev.result;
END $$;

CREATE OR REPLACE FUNCTION edge_batch_done(p_batch uuid, p_call text, p_result jsonb) RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp AS $$
    INSERT INTO edge_batches (batch_id, call, result) VALUES (p_batch, p_call, p_result) ON CONFLICT (batch_id) DO NOTHING;
    SELECT p_result;
$$;

-- Locks by id in ascending order: one per object, as with all writers of the copy.
CREATE OR REPLACE FUNCTION edge_lock_ids(p_ids text[]) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    k text;
BEGIN
    FOR k IN SELECT DISTINCT u FROM unnest(p_ids) u WHERE u IS NOT NULL ORDER BY 1 LOOP
        PERFORM pg_advisory_xact_lock(hashtextextended(k, 0));
    END LOOP;
END $$;

CREATE OR REPLACE FUNCTION edge_tomb(p_kind text, p_id text) RETURNS bigint
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT COALESCE((SELECT t.tomb_gen FROM edge_tombstones t WHERE t.kind = p_kind AND t.id = p_id), 0)
$$;

-- Tombstone: never below the earlier one; removed_at — the moment of the raise by the edge clock.
CREATE OR REPLACE FUNCTION edge_tomb_raise(p_kind text, p_id text, p_gen bigint) RETURNS bigint
LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp AS $$
    INSERT INTO edge_tombstones AS t (kind, id, tomb_gen, removed_at) VALUES (p_kind, p_id, p_gen, clock_timestamp())
    ON CONFLICT (kind, id) DO UPDATE SET tomb_gen = greatest(t.tomb_gen, EXCLUDED.tomb_gen), removed_at = clock_timestamp()
    RETURNING t.tomb_gen;
$$;

-- The core of revoking and removing one object (the revoke and publish lanes): the tombstone, rows with a generation not above it,
-- the revocation log, the purge queue. Without a generation the tombstone takes the current generation on the edge (or the edge clock).
-- The record is removed together with its whole tree at once (a search finds no chunk of a revoked record even without a join with
-- edge_records); only the original goes to the purge queue. The revocation of a person, their projection and a space takes the shared
-- lock 'projection' (the projection replacement takes it exclusively): revocation and replacement run one after another.
-- before (RevokeItem) is not applied here: the revocation clears everything of the object, which is the safe side (the moment is handled in the sign-in part).
-- Returns true if the tombstone was set.
CREATE OR REPLACE FUNCTION edge_remove_one(p_type text, p_id text, p_gen bigint, p_reason text, p_keep uuid[], p_ea_off boolean, p_batch uuid)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    clock_gen bigint := floor(extract(epoch FROM clock_timestamp()) * 1e6)::bigint;
    cur  bigint;
    tomb bigint;
    uid  uuid;
BEGIN
    IF p_type <> 'client' THEN
        uid := p_id::uuid;
    END IF;
    IF p_type IN ('space', 'person', 'person_projection') THEN
        PERFORM pg_advisory_xact_lock_shared(hashtextextended('projection', 0));
    END IF;
    CASE p_type
    WHEN 'record' THEN
        SELECT r.generation INTO cur FROM edge_records r WHERE r.id = uid;
        tomb := edge_tomb_raise('record', p_id, COALESCE(p_gen, cur, clock_gen));
        -- chunks before records: the lock order of edge_apply_tree and edge_fts_apply
        DELETE FROM edge_chunks c WHERE c.record_id = uid AND c.generation <= tomb;
        DELETE FROM edge_records r WHERE r.id = uid AND r.generation <= tomb;
        IF FOUND THEN
            DELETE FROM edge_links k WHERE k.src_id = uid OR k.dst_id = uid;
            IF EXISTS (SELECT 1 FROM edge_originals o WHERE o.record_id = uid AND o.generation <= tomb) THEN
                INSERT INTO edge_purge_queue (kind, id, generation) VALUES ('original', uid, tomb);
            END IF;
        END IF;
        DELETE FROM edge_record_content c WHERE c.record_id = uid AND c.generation <= tomb;
        DELETE FROM edge_placements x WHERE x.record_id = uid AND x.generation <= tomb;
        DELETE FROM edge_record_people x WHERE x.record_id = uid AND x.generation <= tomb;
        DELETE FROM edge_record_entities x WHERE x.record_id = uid AND x.generation <= tomb;
    WHEN 'link' THEN
        SELECT k.generation INTO cur FROM edge_links k WHERE k.id = uid;
        tomb := edge_tomb_raise('link', p_id, COALESCE(p_gen, cur, clock_gen));
        DELETE FROM edge_links k WHERE k.id = uid AND k.generation <= tomb;
    WHEN 'space' THEN
        SELECT s.generation INTO cur FROM edge_spaces s WHERE s.space_id = uid;
        tomb := edge_tomb_raise('space', p_id, COALESCE(p_gen, cur, clock_gen));
        DELETE FROM edge_spaces s WHERE s.space_id = uid AND s.generation <= tomb;
        DELETE FROM edge_projection pr WHERE pr.space_id = uid;
    WHEN 'person' THEN
        SELECT p.generation INTO cur FROM edge_people p WHERE p.person_id = uid;
        tomb := edge_tomb_raise('person', p_id, COALESCE(p_gen, cur, clock_gen));
        DELETE FROM edge_people p WHERE p.person_id = uid AND p.generation <= tomb;
        DELETE FROM edge_projection pr WHERE pr.person_id = uid;
        PERFORM edge_tomb_raise('person_projection', p_id, greatest(tomb, clock_gen));
        UPDATE edge_connections c SET state = 'revoked', revoked_at = now(), revoked_reason = left(COALESCE(p_reason, 'person'), 64)
         WHERE c.person_id = uid AND c.state = 'active';
        DELETE FROM edge_tokens t USING edge_connections c WHERE t.connection_id = c.connection_id AND c.person_id = uid;
    WHEN 'person_projection' THEN
        tomb := edge_tomb_raise('person_projection', p_id, COALESCE(p_gen, clock_gen));
        IF COALESCE(p_ea_off, false) THEN
            -- turning access off also raises the tombstone of the person card with the generation from inside: an earlier publication
            -- of the card (with login and e-mail) cannot bring access back; without a generation it is not raised (the edge clock and the generations
            -- from inside are not comparable)
            IF p_gen IS NOT NULL THEN
                PERFORM edge_tomb_raise('person', p_id, p_gen);
            END IF;
            DELETE FROM edge_projection pr WHERE pr.person_id = uid;
            UPDATE edge_people p SET external_access = false, login_lc = NULL, email = NULL WHERE p.person_id = uid;
            UPDATE edge_connections c SET state = 'revoked', revoked_at = now(), revoked_reason = 'external_access_off'
             WHERE c.person_id = uid AND c.state = 'active';
            DELETE FROM edge_tokens t USING edge_connections c WHERE t.connection_id = c.connection_id AND c.person_id = uid;
        ELSE
            DELETE FROM edge_projection pr WHERE pr.person_id = uid AND NOT (pr.space_id = ANY (COALESCE(p_keep, '{}'::uuid[])));
        END IF;
    WHEN 'entity' THEN
        SELECT e.generation INTO cur FROM edge_entities e WHERE e.entity_id = uid;
        tomb := edge_tomb_raise('entity', p_id, COALESCE(p_gen, cur, clock_gen));
        DELETE FROM edge_entities e WHERE e.entity_id = uid AND e.generation <= tomb;
        DELETE FROM edge_record_entities re WHERE re.entity_id = uid AND re.generation <= tomb;
    WHEN 'original' THEN
        SELECT o.generation INTO cur FROM edge_originals o WHERE o.record_id = uid;
        tomb := edge_tomb_raise('original', p_id, COALESCE(p_gen, cur, clock_gen));
        DELETE FROM edge_originals o WHERE o.record_id = uid AND o.generation <= tomb;
    WHEN 'connection' THEN
        tomb := edge_tomb_raise('connection', p_id, COALESCE(p_gen, clock_gen));
        UPDATE edge_connections c SET state = 'revoked', revoked_at = now(), revoked_reason = left(COALESCE(p_reason, 'revoked'), 64)
         WHERE c.connection_id = uid AND c.state = 'active';
        DELETE FROM edge_tokens t WHERE t.connection_id = uid;
    WHEN 'client' THEN
        tomb := edge_tomb_raise('client', p_id, COALESCE(p_gen, clock_gen));
        UPDATE edge_connections c SET state = 'revoked', revoked_at = now(), revoked_reason = left(COALESCE(p_reason, 'client'), 64)
         WHERE c.client_id = p_id AND c.state = 'active';
        DELETE FROM edge_tokens t USING edge_connections c WHERE t.connection_id = c.connection_id AND c.client_id = p_id;
    WHEN 'session' THEN
        -- sign-in sessions live in the schema login (e02-login.sql): here only the tombstone
        tomb := edge_tomb_raise('session', p_id, COALESCE(p_gen, clock_gen));
    ELSE
        RAISE EXCEPTION 'edge: unknown revocation kind %', p_type USING ERRCODE = 'invalid_parameter_value';
    END CASE;
    INSERT INTO edge_revocation_log (kind, obj_id, generation, reason, batch_id) VALUES (p_type, p_id, tomb, left(p_reason, 64), p_batch);
    RETURN true;
END $$;

-- A revocation or removal batch: {batch_id, items:[{type, id, generation?, reason?, keep?, external_access_off?}]}.
CREATE OR REPLACE FUNCTION edge_remove_batch(p jsonb, p_call text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    v_batch uuid := (p->>'batch_id')::uuid;
    prev    jsonb;
    it      jsonb;
    ids     text[] := '{}';
    n       int := 0;
BEGIN
    IF jsonb_typeof(p->'items') <> 'array' OR jsonb_array_length(p->'items') > 2000 THEN
        RAISE EXCEPTION 'edge: items — an array of at most 2000' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    prev := edge_batch_seen(v_batch, p_call);
    IF prev IS NOT NULL THEN
        RETURN prev;
    END IF;
    PERFORM edge_lock_ids(ARRAY(SELECT e->>'id' FROM jsonb_array_elements(p->'items') e));
    FOR it IN SELECT e FROM jsonb_array_elements(p->'items') e ORDER BY e->>'id' LOOP
        IF edge_remove_one(it->>'type', it->>'id', (it->>'generation')::bigint, it->>'reason',
                           CASE WHEN jsonb_typeof(it->'keep') = 'array' THEN ARRAY(SELECT x::uuid FROM jsonb_array_elements_text(it->'keep') x) END,
                           (it->>'external_access_off')::boolean, v_batch) THEN
            n := n + 1;
            ids := ids || (it->>'id');
        END IF;
    END LOOP;
    RETURN edge_batch_done(v_batch, p_call, jsonb_build_object('applied', n, 'ids_tombstoned', to_jsonb(ids),
                                                              'at', to_char(clock_timestamp() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')));
END $$;

-- ---------------------------------------------------------------- bridge functions (edge_writer)
-- POST /v1/revoke (the revoke lane).
CREATE OR REPLACE FUNCTION edge_apply_revocations(p jsonb) RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT edge_remove_batch(p, 'revoke');
$$;

-- POST /v1/remove (the publish lane: remove what is published without hurry — not the current version, the entity is no longer needed).
CREATE OR REPLACE FUNCTION edge_apply_remove(p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(p->'items') e
                WHERE e->>'type' NOT IN ('record', 'link', 'space', 'person', 'entity', 'original') OR e->'generation' IS NULL) THEN
        RAISE EXCEPTION 'edge: /v1/remove — kind record, link, space, person, entity, original and generation' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    RETURN edge_remove_batch(p, 'remove');
END $$;

-- POST /v1/trees: the whole record tree (record, content, chunks, placements, people, entities) replaces the earlier one
-- if the generation is above the tombstone and the current one. The original stays and gets the new generation while the record allows the file
-- to agents; otherwise it is removed.
CREATE OR REPLACE FUNCTION edge_apply_tree(p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    v_batch uuid := (p->>'batch_id')::uuid;
    prev    jsonb;
    t       jsonb;
    rec     jsonb;
    rid     uuid;
    g       bigint;
    cur     bigint;
    applied text[] := '{}';
    stale   text[] := '{}';
BEGIN
    IF jsonb_typeof(p->'trees') <> 'array' OR jsonb_array_length(p->'trees') > 100 THEN
        RAISE EXCEPTION 'edge: trees — an array of at most 100' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    prev := edge_batch_seen(v_batch, 'trees');
    IF prev IS NOT NULL THEN
        RETURN prev;
    END IF;
    PERFORM edge_lock_ids(ARRAY(SELECT e->'record'->>'id' FROM jsonb_array_elements(p->'trees') e));
    FOR t IN SELECT e FROM jsonb_array_elements(p->'trees') e ORDER BY e->'record'->>'id' LOOP
        rec := t->'record';
        rid := (rec->>'id')::uuid;
        g := (t->>'generation')::bigint;
        SELECT r.generation INTO cur FROM edge_records r WHERE r.id = rid;
        IF g IS NULL OR g <= edge_tomb('record', rid::text) OR g <= COALESCE(cur, 0) THEN
            stale := stale || rid::text;
            CONTINUE;
        END IF;
        DELETE FROM edge_chunks c WHERE c.record_id = rid;
        DELETE FROM edge_record_content c WHERE c.record_id = rid;
        DELETE FROM edge_placements x WHERE x.record_id = rid;
        DELETE FROM edge_record_people x WHERE x.record_id = rid;
        DELETE FROM edge_record_entities x WHERE x.record_id = rid;
        INSERT INTO edge_records AS r (id, generation, type, event_kind, space_id, title, summary_line, occurred_at, ingested_at, updated_at,
                                       owner_id, origin, method, confirmed, parent_id, locator, version, is_current, domain_tags, path,
                                       org_review_state, attrs, agent_file, applied_at)
        VALUES (rid, g, rec->>'type', rec->>'event_kind', (rec->>'space_id')::uuid, rec->>'title', rec->>'summary_line',
                (rec->>'occurred_at')::timestamptz, (rec->>'ingested_at')::timestamptz, (rec->>'updated_at')::timestamptz,
                (rec->>'owner_id')::uuid, rec->>'origin', rec->>'method', COALESCE((rec->>'confirmed')::boolean, false),
                (rec->>'parent_id')::uuid, CASE WHEN jsonb_typeof(rec->'locator') = 'object' THEN rec->'locator' END,
                COALESCE((rec->>'version')::int, 1), COALESCE((rec->>'is_current')::boolean, true),
                ARRAY(SELECT x FROM jsonb_array_elements_text(COALESCE(rec->'domain_tags', '[]'::jsonb)) x),
                rec->>'path', rec->>'org_review_state', COALESCE(rec->'attrs', '{}'::jsonb), COALESCE((rec->>'agent_file')::boolean, false), now())
        ON CONFLICT (id) DO UPDATE SET
            generation = EXCLUDED.generation, type = EXCLUDED.type, event_kind = EXCLUDED.event_kind, space_id = EXCLUDED.space_id,
            title = EXCLUDED.title, summary_line = EXCLUDED.summary_line, occurred_at = EXCLUDED.occurred_at, ingested_at = EXCLUDED.ingested_at,
            updated_at = EXCLUDED.updated_at, owner_id = EXCLUDED.owner_id, origin = EXCLUDED.origin, method = EXCLUDED.method,
            confirmed = EXCLUDED.confirmed, parent_id = EXCLUDED.parent_id, locator = EXCLUDED.locator, version = EXCLUDED.version,
            is_current = EXCLUDED.is_current, domain_tags = EXCLUDED.domain_tags, path = EXCLUDED.path,
            org_review_state = EXCLUDED.org_review_state, attrs = EXCLUDED.attrs, agent_file = EXCLUDED.agent_file, applied_at = now();
        IF jsonb_typeof(t->'content') = 'object' THEN
            INSERT INTO edge_record_content (record_id, generation, markdown, pages, duration_sec, language)
            VALUES (rid, g, t->'content'->>'markdown', (t->'content'->>'pages')::int, (t->'content'->>'duration_sec')::int, t->'content'->>'language');
        END IF;
        INSERT INTO edge_chunks (id, record_id, generation, ordinal, text, token_count, section_path, page_from, page_to, time_from_sec,
                                 time_to_sec, space_id, type, occurred_at)
        SELECT (c->>'id')::uuid, rid, g, (c->>'ordinal')::int, c->>'text', (c->>'token_count')::int, c->>'section_path',
               (c->>'page_from')::int, (c->>'page_to')::int, (c->>'time_from_sec')::int, (c->>'time_to_sec')::int,
               (c->>'space_id')::uuid, c->>'type', (c->>'occurred_at')::timestamptz
          FROM jsonb_array_elements(COALESCE(t->'chunks', '[]'::jsonb)) c;
        INSERT INTO edge_placements (record_id, space_id, generation)
        SELECT DISTINCT rid, x::uuid, g FROM jsonb_array_elements_text(COALESCE(t->'placements', '[]'::jsonb)) x;
        INSERT INTO edge_record_people (record_id, person_id, generation)
        SELECT DISTINCT rid, x::uuid, g FROM jsonb_array_elements_text(COALESCE(t->'people', '[]'::jsonb)) x;
        INSERT INTO edge_record_entities (record_id, entity_id, generation)
        SELECT DISTINCT rid, x::uuid, g FROM jsonb_array_elements_text(COALESCE(t->'entities', '[]'::jsonb)) x;
        IF COALESCE((rec->>'agent_file')::boolean, false) THEN
            UPDATE edge_originals o SET generation = g WHERE o.record_id = rid AND o.generation < g;
        ELSE
            DELETE FROM edge_originals o WHERE o.record_id = rid;
        END IF;
        applied := applied || rid::text;
    END LOOP;
    RETURN edge_batch_done(v_batch, 'trees', jsonb_build_object('applied', to_jsonb(applied), 'skipped_stale', to_jsonb(stale)));
END $$;

-- POST /v1/people, /v1/spaces, /v1/entities: a directory as rows with a generation.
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
            INSERT INTO edge_people AS x (person_id, generation, display_name, active, external_access, login_lc, email)
            VALUES (rid, g, r->>'display_name', (r->>'active')::boolean, COALESCE((r->>'external_access')::boolean, false),
                    CASE WHEN (r->>'external_access')::boolean THEN r->>'login_lc' END, CASE WHEN (r->>'external_access')::boolean THEN r->>'email' END)
            ON CONFLICT (person_id) DO UPDATE SET generation = EXCLUDED.generation, display_name = EXCLUDED.display_name, active = EXCLUDED.active,
                external_access = EXCLUDED.external_access, login_lc = EXCLUDED.login_lc, email = EXCLUDED.email;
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

-- POST /v1/links: a link is accepted if its generation is fresh and both ends are already on the edge (otherwise skipped_stale, the exporter
-- sends it later). Locks are taken at once on the link ids and on both ends in one sorted list: the revocation of an end record
-- (the same lock by record id) and the acceptance of a link run one after another, and no link to a quote of a revoked record remains.
CREATE OR REPLACE FUNCTION edge_apply_links(p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    v_batch uuid := (p->>'batch_id')::uuid;
    prev    jsonb;
    l       jsonb;
    lid     uuid;
    g       bigint;
    cur     bigint;
    applied text[] := '{}';
    stale   text[] := '{}';
BEGIN
    IF jsonb_typeof(p->'links') <> 'array' OR jsonb_array_length(p->'links') > 2000 THEN
        RAISE EXCEPTION 'edge: links — an array of at most 2000' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    prev := edge_batch_seen(v_batch, 'links');
    IF prev IS NOT NULL THEN
        RETURN prev;
    END IF;
    PERFORM edge_lock_ids(ARRAY(SELECT x FROM jsonb_array_elements(p->'links') e,
                                     LATERAL (VALUES (e->>'id'), (e->>'src_id'), (e->>'dst_id')) v(x)));
    FOR l IN SELECT e FROM jsonb_array_elements(p->'links') e ORDER BY e->>'id' LOOP
        lid := (l->>'id')::uuid;
        g := (l->>'generation')::bigint;
        SELECT k.generation INTO cur FROM edge_links k WHERE k.id = lid;
        IF g IS NULL OR g <= edge_tomb('link', lid::text) OR g <= COALESCE(cur, 0)
           OR NOT EXISTS (SELECT 1 FROM edge_records r WHERE r.id = (l->>'src_id')::uuid)
           OR NOT EXISTS (SELECT 1 FROM edge_records r WHERE r.id = (l->>'dst_id')::uuid) THEN
            stale := stale || lid::text;
            CONTINUE;
        END IF;
        INSERT INTO edge_links AS k (id, generation, src_id, dst_id, relation, status, src_quote, dst_quote, rationale)
        VALUES (lid, g, (l->>'src_id')::uuid, (l->>'dst_id')::uuid, l->>'relation', l->>'status', l->>'src_quote', l->>'dst_quote', l->>'rationale')
        ON CONFLICT (id) DO UPDATE SET generation = EXCLUDED.generation, src_id = EXCLUDED.src_id, dst_id = EXCLUDED.dst_id,
            relation = EXCLUDED.relation, status = EXCLUDED.status, src_quote = EXCLUDED.src_quote, dst_quote = EXCLUDED.dst_quote,
            rationale = EXCLUDED.rationale;
        applied := applied || lid::text;
    END LOOP;
    RETURN edge_batch_done(v_batch, 'links', jsonb_build_object('applied', to_jsonb(applied), 'skipped_stale', to_jsonb(stale)));
END $$;

-- POST /v1/links/remove: {batch_id, items:[{id, generation}]}.
CREATE OR REPLACE FUNCTION edge_apply_links_remove(p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    v_batch uuid := (p->>'batch_id')::uuid;
    prev    jsonb;
    it      jsonb;
    applied text[] := '{}';
BEGIN
    IF jsonb_typeof(p->'items') <> 'array' OR jsonb_array_length(p->'items') > 2000 THEN
        RAISE EXCEPTION 'edge: items — an array of at most 2000' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    prev := edge_batch_seen(v_batch, 'links_remove');
    IF prev IS NOT NULL THEN
        RETURN prev;
    END IF;
    PERFORM edge_lock_ids(ARRAY(SELECT e->>'id' FROM jsonb_array_elements(p->'items') e));
    FOR it IN SELECT e FROM jsonb_array_elements(p->'items') e ORDER BY e->>'id' LOOP
        PERFORM edge_remove_one('link', it->>'id', (it->>'generation')::bigint, 'link_down', NULL, NULL, v_batch);
        applied := applied || (it->>'id');
    END LOOP;
    RETURN edge_batch_done(v_batch, 'links_remove', jsonb_build_object('applied', to_jsonb(applied), 'skipped_stale', '[]'::jsonb));
END $$;

-- Time by the edge clock in the canonical comparison form: UTC, milliseconds (as Date.toISOString).
CREATE OR REPLACE FUNCTION edge_ts(p timestamptz) RETURNS text
LANGUAGE sql IMMUTABLE AS $$
    SELECT to_char(p AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
$$;

-- The canonical projection line for SHA-256 (TS twin: projectionLine, @memory/wire/common/export-types.ts):
-- "person_id:space_id:R:W:until" (R, W — 1 or 0; until — edge_ts or empty), lines in ascending byte order,
-- joined by line feeds. The earlier form without until is dropped.
DROP FUNCTION IF EXISTS edge_projection_line(uuid, uuid, boolean, boolean);
CREATE OR REPLACE FUNCTION edge_projection_line(p_person uuid, p_space uuid, p_read boolean, p_write boolean, p_until timestamptz) RETURNS text
LANGUAGE sql IMMUTABLE AS $$
    SELECT p_person::text || ':' || p_space::text || ':' || CASE WHEN p_read THEN '1' ELSE '0' END || ':' || CASE WHEN p_write THEN '1' ELSE '0' END
           || ':' || COALESCE(edge_ts(p_until), '')
$$;

-- POST /v1/projection/begin: {batch_id} → {txid}; a repeat with the same batch_id gives the same txid. The exporter calls begin before
-- reading the snapshot (started_at is the bound for commit).
CREATE OR REPLACE FUNCTION edge_projection_begin(p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    v_batch uuid := (p->>'batch_id')::uuid;
    v_tx    uuid;
BEGIN
    IF v_batch IS NULL THEN
        RAISE EXCEPTION 'batch_id is required' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    INSERT INTO edge_projection_tx (txid, batch_id, started_at) VALUES (gen_random_uuid(), v_batch, clock_timestamp())
    ON CONFLICT (batch_id) DO NOTHING;
    SELECT x.txid INTO v_tx FROM edge_projection_tx x WHERE x.batch_id = v_batch;
    RETURN jsonb_build_object('txid', v_tx);
END $$;

-- PUT /v1/projection/chunk: {txid, seq, rows}; a repeat of the same seq replaces its rows.
CREATE OR REPLACE FUNCTION edge_projection_chunk(p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    v_tx  uuid := (p->>'txid')::uuid;
    v_seq int := (p->>'seq')::int;
    n     int;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM edge_projection_tx x WHERE x.txid = v_tx AND x.committed_at IS NULL) THEN
        RAISE EXCEPTION 'edge: projection %: no open replacement', v_tx USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF jsonb_typeof(p->'rows') <> 'array' OR jsonb_array_length(p->'rows') > 20000 THEN
        RAISE EXCEPTION 'edge: rows — an array of at most 20000' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    DELETE FROM edge_projection_staging s WHERE s.txid = v_tx AND s.seq = v_seq;
    INSERT INTO edge_projection_staging (txid, seq, person_id, space_id, can_read, can_write_open, until)
    SELECT v_tx, v_seq, (r->>'person_id')::uuid, (r->>'space_id')::uuid, (r->>'can_read')::boolean, COALESCE((r->>'can_write_open')::boolean, false),
           (r->>'until')::timestamptz
      FROM jsonb_array_elements(p->'rows') r;
    GET DIAGNOSTICS n = ROW_COUNT;
    RETURN jsonb_build_object('rows', n);
END $$;

-- POST /v1/projection/commit: {txid, version, rows_total, sha256}. When the row count and the SHA-256 match, the whole projection is replaced.
-- An old snapshot does not bring back what was revoked: a person or a space narrowed on the edge after begin (a tombstone
-- person_projection, person or space with removed_at ≥ started_at — both marks by the edge clock) gets only the
-- intersection of the snapshot with what is there now. version only orders the replacements (above the earlier one), it is not
-- compared with tombstones. The exclusive lock 'projection': the revocation of a person, a projection or a space waits for the replacement and vice versa.
-- A repeated commit returns the earlier version.
CREATE OR REPLACE FUNCTION edge_projection_commit(p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    v_tx    uuid := (p->>'txid')::uuid;
    v_ver   bigint := (p->>'version')::bigint;
    tx      record;
    n       bigint;
    digest  text;
BEGIN
    PERFORM pg_advisory_xact_lock(hashtextextended('projection', 0));
    SELECT * INTO tx FROM edge_projection_tx x WHERE x.txid = v_tx;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'edge: projection %: no such replacement', v_tx USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF tx.committed_at IS NOT NULL THEN
        RETURN jsonb_build_object('version', tx.version);
    END IF;
    IF v_ver IS NULL OR v_ver <= COALESCE((SELECT projection_version FROM edge_meta WHERE id), 0) THEN
        RAISE EXCEPTION 'edge: projection: version % is not newer than the current one', v_ver USING ERRCODE = 'invalid_parameter_value';
    END IF;
    SELECT count(*), encode(sha256(convert_to(COALESCE(string_agg(l, E'\n' ORDER BY l COLLATE "C"), ''), 'UTF8')), 'hex')
      INTO n, digest
      FROM (SELECT edge_projection_line(s.person_id, s.space_id, s.can_read, s.can_write_open, s.until) AS l
              FROM edge_projection_staging s WHERE s.txid = v_tx) q;
    IF n <> (p->>'rows_total')::bigint OR digest <> lower(p->>'sha256') THEN
        RAISE EXCEPTION 'edge: projection: row count or SHA-256 do not match' USING ERRCODE = 'data_exception';
    END IF;
    -- replacement: remove the rows missing from the snapshot, then insert the snapshot (for those narrowed after the snapshot — only the intersection)
    DELETE FROM edge_projection e
     WHERE NOT EXISTS (SELECT 1 FROM edge_projection_staging s WHERE s.txid = v_tx AND s.person_id = e.person_id AND s.space_id = e.space_id);
    INSERT INTO edge_projection AS e (person_id, space_id, can_read, can_write_open, until)
    SELECT s.person_id, s.space_id, s.can_read, s.can_write_open, s.until
      FROM edge_projection_staging s
     WHERE s.txid = v_tx
       AND (NOT EXISTS (SELECT 1 FROM edge_tombstones t
                         WHERE t.removed_at >= tx.started_at
                           AND ((t.kind IN ('person_projection', 'person') AND t.id = s.person_id::text)
                                OR (t.kind = 'space' AND t.id = s.space_id::text)))
            OR EXISTS (SELECT 1 FROM edge_projection x WHERE x.person_id = s.person_id AND x.space_id = s.space_id))
    ON CONFLICT (person_id, space_id) DO UPDATE SET can_read = EXCLUDED.can_read, can_write_open = EXCLUDED.can_write_open,
                                                    until = EXCLUDED.until;
    DELETE FROM edge_projection_staging s WHERE s.txid = v_tx;
    UPDATE edge_projection_tx SET committed_at = now(), version = v_ver WHERE txid = v_tx;
    UPDATE edge_meta SET projection_version = v_ver, updated_at = now() WHERE id;
    RETURN jsonb_build_object('version', v_ver);
END $$;

-- PUT /v1/originals/{id}/{generation}: the file is accepted if the record of this generation is on the edge and allows the file to agents,
-- the SHA-256 matches, the size is not above edge.originals_max_mib (1–20 MiB) and the generation is above the original's tombstone.
CREATE OR REPLACE FUNCTION edge_put_original(p_record uuid, p_generation bigint, p_mime text, p_sha256 text, p_data bytea) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    max_mib int;
    digest  text := encode(sha256(p_data), 'hex');
BEGIN
    SELECT CASE WHEN jsonb_typeof(m.settings->'originals_max_mib') = 'number'
                THEN least(greatest((m.settings->>'originals_max_mib')::numeric, 1), 20)::int ELSE 20 END
      INTO max_mib FROM edge_meta m WHERE m.id;
    IF digest <> lower(p_sha256) THEN
        RAISE EXCEPTION 'edge: original: SHA-256 does not match' USING ERRCODE = 'data_exception';
    END IF;
    IF octet_length(p_data) > COALESCE(max_mib, 20)::bigint * 1048576 THEN
        RAISE EXCEPTION 'edge: original is larger than % MiB', COALESCE(max_mib, 20) USING ERRCODE = 'program_limit_exceeded';
    END IF;
    PERFORM edge_lock_ids(ARRAY[p_record::text]);
    IF NOT EXISTS (SELECT 1 FROM edge_records r WHERE r.id = p_record AND r.generation = p_generation AND r.agent_file)
       OR p_generation <= edge_tomb('original', p_record::text) THEN
        RETURN jsonb_build_object('stored', false, 'sha256', digest);
    END IF;
    INSERT INTO edge_originals AS o (record_id, generation, mime, bytes, sha256, data)
    VALUES (p_record, p_generation, p_mime, octet_length(p_data), digest, p_data)
    ON CONFLICT (record_id) DO UPDATE SET generation = EXCLUDED.generation, mime = EXCLUDED.mime, bytes = EXCLUDED.bytes,
        sha256 = EXCLUDED.sha256, data = EXCLUDED.data, stored_at = now()
    WHERE o.generation <= EXCLUDED.generation;
    RETURN jsonb_build_object('stored', true, 'sha256', digest);
END $$;

-- DELETE /v1/originals/{id}: the original is no longer needed (no tombstone; a revocation is the kind original in /v1/revoke).
CREATE OR REPLACE FUNCTION edge_drop_original(p_record uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    n int;
BEGIN
    DELETE FROM edge_originals o WHERE o.record_id = p_record;
    GET DIAGNOSTICS n = ROW_COUNT;
    RETURN jsonb_build_object('removed', n);
END $$;

-- PUT /v1/meta/settings: {version, settings}; an older version does not overwrite a newer one.
CREATE OR REPLACE FUNCTION edge_set_meta(p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    v_ver bigint := (p->>'version')::bigint;
    cur   bigint;
BEGIN
    IF v_ver IS NULL OR jsonb_typeof(p->'settings') <> 'object' THEN
        RAISE EXCEPTION 'edge: meta — version and a settings object' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    UPDATE edge_meta SET settings = p->'settings', settings_version = v_ver, updated_at = now() WHERE id AND settings_version < v_ver;
    -- the same version again (the exporter re-sends every minute) retries a list refused before; an equal list is a no-op
    IF FOUND OR (SELECT m.settings_version = v_ver FROM edge_meta m WHERE m.id) THEN
        PERFORM edge_fts_apply(p->'settings'->'fts_configs');
    END IF;
    SELECT settings_version INTO cur FROM edge_meta WHERE id;
    RETURN jsonb_build_object('version', cur);
END $$;

-- POST /v1/watermark: the receive time is by the edge clock; enabled = false puts the edge into edge_off at once. Watermarks
-- are applied in send order (sent_at, exporter clock): a watermark not newer than the accepted one changes nothing (applied =
-- false). So a delayed "enabled" watermark does not turn the edge on after an "off" watermark (the kill switch, export turned off).
DROP FUNCTION IF EXISTS edge_watermark(bigint, boolean, text);
CREATE OR REPLACE FUNCTION edge_watermark(p_age_ms bigint, p_enabled boolean, p_reason text, p_sent_at timestamptz) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    at timestamptz := clock_timestamp();
    n  int;
BEGIN
    IF p_age_ms IS NULL OR p_age_ms < 0 OR p_enabled IS NULL OR p_sent_at IS NULL THEN
        RAISE EXCEPTION 'edge: watermark — age_ms ≥ 0, enabled and sent_at' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    UPDATE edge_meta SET watermark_received_at = at, watermark_age_ms = p_age_ms, watermark_sent_at = p_sent_at, enabled = p_enabled,
                         disabled_reason = CASE WHEN p_enabled THEN NULL ELSE COALESCE(left(p_reason, 32), 'export_disabled') END,
                         updated_at = now()
     WHERE id AND (watermark_sent_at IS NULL OR watermark_sent_at < p_sent_at);
    GET DIAGNOSTICS n = ROW_COUNT;
    RETURN jsonb_build_object('received_at', edge_ts(at), 'applied', n > 0);
END $$;

-- Physical purge after a revocation (≤ 10 min) and housekeeping: batches older than 2 days, tombstones older than 30 days,
-- unfinished projection replacements older than a day. Returns the number of processed purge queue rows.
CREATE OR REPLACE FUNCTION edge_purge(p_max int) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    q record;
    n int := 0;
BEGIN
    FOR q IN SELECT * FROM edge_purge_queue ORDER BY seq LIMIT least(greatest(COALESCE(p_max, 100), 1), 10000) FOR UPDATE SKIP LOCKED LOOP
        IF q.kind = 'record' THEN
            DELETE FROM edge_chunks c WHERE c.record_id = q.id AND c.generation <= q.generation;
            DELETE FROM edge_record_content c WHERE c.record_id = q.id AND c.generation <= q.generation;
            DELETE FROM edge_placements x WHERE x.record_id = q.id AND x.generation <= q.generation;
            DELETE FROM edge_record_people x WHERE x.record_id = q.id AND x.generation <= q.generation;
            DELETE FROM edge_record_entities x WHERE x.record_id = q.id AND x.generation <= q.generation;
        END IF;
        DELETE FROM edge_originals o WHERE o.record_id = q.id AND o.generation <= q.generation
           AND NOT EXISTS (SELECT 1 FROM edge_records r WHERE r.id = q.id AND r.generation > q.generation AND r.agent_file);
        DELETE FROM edge_purge_queue x WHERE x.seq = q.seq;
        n := n + 1;
    END LOOP;
    DELETE FROM edge_batches b WHERE b.at < now() - interval '2 days';
    DELETE FROM edge_tombstones t WHERE t.removed_at < now() - interval '30 days';
    DELETE FROM edge_projection_staging s USING edge_projection_tx x
     WHERE s.txid = x.txid AND x.committed_at IS NULL AND x.started_at < now() - interval '1 day';
    DELETE FROM edge_projection_tx x WHERE (x.committed_at IS NULL AND x.started_at < now() - interval '1 day')
                                         OR x.committed_at < now() - interval '2 days';
    DELETE FROM edge_revocation_log l WHERE l.applied_at < now() - interval '30 days';
    RETURN n;
END $$;

-- GET /v1/inventory: (id, generation, SHA-256 of the canonical line) per kind, in pages by id (the cursor is the last id).
-- The canonical line is the text of a jsonb array of the whitelist values in INVENTORY_COLUMNS order (TS twin:
-- inventorySha256, @memory/wire/common/export-types.ts; parity test: edge-sync/test/ddl/replica.pg.test.ts).
-- records — the record, SHA-256 of the content, chunks (id, number, SHA-256 of the text), placements, people, entities;
-- projection — per person; tombstones — id "kind:id", the generation is the tombstone (the revocation time inside).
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

-- POST /v1/canary-scan: the markers come from the bridge (its configuration), not from the database; the result is record ids and where they were found.
CREATE OR REPLACE FUNCTION edge_canary_scan(p_markers text[]) RETURNS TABLE(id uuid, kind text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
#variable_conflict use_column
BEGIN
    IF p_markers IS NULL OR cardinality(p_markers) = 0 THEN
        RETURN;
    END IF;
    IF cardinality(p_markers) > 256 THEN
        RAISE EXCEPTION 'edge_canary_scan: at most 256 markers' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    RETURN QUERY
    SELECT DISTINCT h.id, h.kind FROM (
        SELECT r.id, 'record'::text AS kind FROM edge_records r, unnest(p_markers) m WHERE m <> '' AND strpos(COALESCE(r.title, ''), m) > 0
        UNION ALL
        SELECT c.record_id, 'content' FROM edge_record_content c, unnest(p_markers) m WHERE m <> '' AND strpos(c.markdown, m) > 0
        UNION ALL
        SELECT k.record_id, 'chunk' FROM edge_chunks k, unnest(p_markers) m WHERE m <> '' AND strpos(k.text, m) > 0) h
    LIMIT 1000;
END $$;

-- The dead man's switch theta from edge_meta.settings, clamped to 60–600, default 120.
CREATE OR REPLACE FUNCTION edge_theta_sec() RETURNS int
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT CASE WHEN jsonb_typeof(m.settings->'deadman_theta_sec') = 'number'
                THEN least(greatest((m.settings->>'deadman_theta_sec')::numeric, 60), 600)::int ELSE 120 END
      FROM edge_meta m WHERE m.id
$$;

-- The effective age of the copy: now() − watermark_received_at + age_ms by the edge clock; NULL — no watermark yet.
CREATE OR REPLACE FUNCTION edge_age_ms() RETURNS bigint
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT CASE WHEN m.watermark_received_at IS NULL THEN NULL
                ELSE floor(extract(epoch FROM (clock_timestamp() - m.watermark_received_at)) * 1000)::bigint + COALESCE(m.watermark_age_ms, 0) END
      FROM edge_meta m WHERE m.id
$$;

-- The edge-mcp call gate: the connection by the SHA-256 of the access token, the copy freshness, the schema version — in one
-- query, no cache. reason ∈ {ok, unknown, expired, revoked}; the sign-in part changes only the body. Always exactly one row.
-- The connection's person is checked here too: no card on the edge, the person no longer works or turned off
-- "Access from outside" — revoked, even if the revocation of the connection has not arrived.
-- theta_sec is the 60–600 clamp from edge_meta; the database does not know the narrower anchor bounds: edge-mcp clamps θ by the
-- anchor bounds itself (clampEdgeMeta) and compares age_ms with it on every call and every original block.
CREATE OR REPLACE FUNCTION edge_call_gate(p_hash bytea)
RETURNS TABLE(reason text, connection_id uuid, person_id uuid, client_id text, client_kind text, resource text, mfa_level text,
              created_at timestamptz, expires_at timestamptz, enabled boolean, age_ms bigint, theta_sec int, schema_ok boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
#variable_conflict use_column
BEGIN
    RETURN QUERY
    SELECT CASE WHEN c.connection_id IS NULL THEN 'unknown'
                WHEN c.state <> 'active' OR c.revoked_at IS NOT NULL THEN 'revoked'
                WHEN pp.person_id IS NULL OR NOT pp.active OR NOT pp.external_access THEN 'revoked'
                WHEN t.expires_at <= now() OR c.expires_at <= now() OR c.idle_expires_at <= now() THEN 'expired'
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

-- The gate of every original download block: the copy is on and fresh (age ≤ θ), the schema version matches, the connection is
-- active, the person works and has not turned access off, the record is published in this generation and allows the file, the original exists,
-- the person sees the record's space (home or a placement) through a projection row in force (until has not passed).
-- why: ok, edge_off, edge_stale, revoked, expired, not_found.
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
        WHEN NOT EXISTS (SELECT 1 FROM edge_people pp WHERE pp.person_id = c.person_id AND pp.active AND pp.external_access) THEN 'revoked'
        WHEN c.expires_at <= now() OR c.idle_expires_at <= now() THEN 'expired'
        WHEN NOT EXISTS (
            SELECT 1 FROM edge_records r JOIN edge_originals o ON o.record_id = r.id
             WHERE r.id = p_record AND r.generation = p_generation AND r.agent_file
               AND EXISTS (SELECT 1 FROM edge_projection pr
                            WHERE pr.person_id = c.person_id AND pr.can_read AND (pr.until IS NULL OR pr.until > clock_timestamp())
                              AND (pr.space_id = r.space_id OR EXISTS (SELECT 1 FROM edge_placements x WHERE x.record_id = r.id AND x.space_id = pr.space_id))))
            THEN 'not_found'
        ELSE 'ok' END;
    RETURN QUERY SELECT v_why = 'ok', v_why, age, theta;
END $$;

-- The edge log for the bridge (edge_logship): take what was not sent; acknowledged rows are deleted at once (the log does not pile up on the edge).
CREATE OR REPLACE FUNCTION log_take(p_max int)
RETURNS TABLE(id bigint, at timestamptz, code text, connection_id uuid, person_id uuid, ip_prefix text, detail jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT e.id, e.at, e.code, e.connection_id, e.person_id, e.ip_prefix::text, e.detail
      FROM edge_audit_events e ORDER BY e.id LIMIT least(greatest(COALESCE(p_max, 500), 1), 1000)
$$;

CREATE OR REPLACE FUNCTION log_ack(p_ids bigint[]) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    n int;
BEGIN
    IF p_ids IS NULL OR cardinality(p_ids) > 1000 THEN
        RAISE EXCEPTION 'log_ack: at most 1000 ids' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    DELETE FROM edge_audit_events e WHERE e.id = ANY (p_ids);
    GET DIAGNOSTICS n = ROW_COUNT;
    RETURN n;
END $$;

-- Edge log retention: unacknowledged rows older than p_keep (clamped 1–7 days, NULL — 7)
-- are deleted even if the receiver did not take them (stopped, start without anchors, failure): person ids and address prefixes
-- do not pile up on a DMZ host. log_ack deletes acknowledged rows at once. At most 10,000 rows per call; the bridge calls every 30 s.
CREATE OR REPLACE FUNCTION log_gc(p_keep interval) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    keep interval := least(greatest(COALESCE(p_keep, interval '7 days'), interval '1 day'), interval '7 days');
    n int;
BEGIN
    DELETE FROM edge_audit_events e
     WHERE e.id IN (SELECT x.id FROM edge_audit_events x WHERE x.at < now() - keep ORDER BY x.at LIMIT 10000);
    GET DIAGNOSTICS n = ROW_COUNT;
    RETURN n;
END $$;

DO $$
DECLARE
    f regprocedure;
BEGIN
    FOR f IN SELECT p.oid::regprocedure FROM pg_proc p
              WHERE p.pronamespace = 'public'::regnamespace
                AND p.proname IN ('edge_batch_seen', 'edge_batch_done', 'edge_lock_ids', 'edge_tomb', 'edge_tomb_raise', 'edge_remove_one',
                                  'edge_remove_batch', 'edge_apply_revocations', 'edge_apply_remove', 'edge_apply_tree', 'edge_apply_refs',
                                  'edge_apply_links', 'edge_apply_links_remove', 'edge_projection_line', 'edge_projection_begin',
                                  'edge_projection_chunk', 'edge_projection_commit', 'edge_put_original', 'edge_drop_original',
                                  'edge_set_meta', 'edge_watermark', 'edge_purge', 'edge_ts', 'edge_inventory', 'edge_canary_scan',
                                  'edge_theta_sec', 'edge_age_ms', 'edge_call_gate', 'edge_original_gate', 'log_take', 'log_ack', 'log_gc',
                                  'edge_fts_vector', 'edge_chunks_fts_fill', 'edge_records_fts_fill', 'edge_fts_apply')
    LOOP
        EXECUTE format('ALTER FUNCTION %s OWNER TO edge_owner', f);
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', f);
    END LOOP;
END $$;

-- ---------------------------------------------------------------- privileges
-- The bridge writes the copy only through functions; edge-mcp reads the copy (without people's login and e-mail), calls the gates and writes its log.
GRANT EXECUTE ON FUNCTION edge_apply_revocations(jsonb), edge_apply_remove(jsonb), edge_apply_tree(jsonb), edge_apply_refs(text, jsonb),
                          edge_apply_links(jsonb), edge_apply_links_remove(jsonb), edge_projection_begin(jsonb), edge_projection_chunk(jsonb),
                          edge_projection_commit(jsonb), edge_put_original(uuid, bigint, text, text, bytea), edge_drop_original(uuid),
                          edge_set_meta(jsonb), edge_watermark(bigint, boolean, text, timestamptz), edge_purge(int), edge_inventory(text, text, int),
                          edge_canary_scan(text[]) TO edge_writer;
GRANT SELECT ON edge_records, edge_record_content, edge_chunks, edge_placements, edge_record_people, edge_record_entities, edge_spaces,
                edge_projection, edge_links, edge_entities, edge_originals TO edge_mcp;
GRANT SELECT (person_id, display_name, active, external_access) ON edge_people TO edge_mcp;
GRANT INSERT (code, connection_id, person_id, ip_prefix, detail) ON edge_audit_events TO edge_mcp;
GRANT USAGE ON SEQUENCE edge_audit_events_id_seq TO edge_mcp;
GRANT EXECUTE ON FUNCTION edge_call_gate(bytea), edge_original_gate(uuid, bigint, uuid) TO edge_mcp;
GRANT SELECT ON edge_people, edge_spaces, edge_projection TO edge_auth;
GRANT EXECUTE ON FUNCTION log_take(int), log_ack(bigint[]), log_gc(interval) TO edge_logship;

-- [1c]

-- [1d]
-- The quota part: the daily quotas of the edge.
-- ---------------------------------------------------------------- daily quotas of the edge
-- A counter per person, day (in the zone edge.quota_daily.tz — edge-mcp computes it) and quota kind (registry edge_quota_day.kind =
-- mcp-tools-edge.json#/quota/kinds). count — calls or units of the kind, bytes — bytes for the *_mib kinds. edge-mcp does not see the
-- table: only edge_quota_take — add and get the total in one statement (two parallel branches do not lose a call).
CREATE TABLE IF NOT EXISTS edge_quota_day (
    person_id uuid NOT NULL,
    day       date NOT NULL,
    kind      text NOT NULL,                               -- registry edge_quota_day.kind
    count     bigint NOT NULL DEFAULT 0 CHECK (count >= 0),
    bytes     bigint NOT NULL DEFAULT 0 CHECK (bytes >= 0),
    PRIMARY KEY (person_id, day, kind)
);
SELECT memory_check_extend('edge_quota_day', 'edge_quota_day_kind_check', 'kind',
                           ARRAY['search', 'read', 'list', 'text_tokens', 'originals', 'originals_mib', 'c2_items', 'c2_mib']);
SELECT memory_check_finish('edge_quota_day', 'edge_quota_day_kind_check');
ALTER TABLE edge_quota_day OWNER TO edge_owner;

-- Add p_n units and p_bytes bytes to the counter and return the day's total. The day is at most one day from the database date: the quota
-- zone and the database zone differ by at most a day, and a foreign day cannot be forged through the counter.
CREATE OR REPLACE FUNCTION edge_quota_take(p_person uuid, p_day date, p_kind text, p_n bigint, p_bytes bigint)
RETURNS TABLE(count bigint, bytes bigint)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
#variable_conflict use_column
BEGIN
    IF p_person IS NULL OR p_day IS NULL OR p_kind IS NULL OR p_n IS NULL OR p_bytes IS NULL
       OR p_n NOT BETWEEN 0 AND 1000000000 OR p_bytes NOT BETWEEN 0 AND 1099511627776 THEN
        RAISE EXCEPTION 'edge_quota_take: person, day, kind; 0 ≤ n ≤ 10^9, 0 ≤ bytes ≤ 1 TiB' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF p_day NOT BETWEEN current_date - 1 AND current_date + 1 THEN
        RAISE EXCEPTION 'edge_quota_take: day — no more than one day from today' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    RETURN QUERY
    INSERT INTO edge_quota_day AS q (person_id, day, kind, count, bytes) VALUES (p_person, p_day, p_kind, p_n, p_bytes)
    ON CONFLICT ON CONSTRAINT edge_quota_day_pkey DO UPDATE SET count = q.count + EXCLUDED.count, bytes = q.bytes + EXCLUDED.bytes
    RETURNING q.count, q.bytes;
END $$;

-- Cleanup: counters older than p_keep_days days (at least 2) are deleted. Returns the row count. edge-mcp calls it
-- (EXECUTE for edge_mcp); the bridge roles have no privileges on the edge database.
CREATE OR REPLACE FUNCTION edge_quota_gc(p_keep_days int) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    n int;
BEGIN
    DELETE FROM edge_quota_day q WHERE q.day < current_date - greatest(COALESCE(p_keep_days, 2), 2);
    GET DIAGNOSTICS n = ROW_COUNT;
    RETURN n;
END $$;
ALTER FUNCTION edge_quota_take(uuid, date, text, bigint, bigint) OWNER TO edge_owner;
ALTER FUNCTION edge_quota_gc(int) OWNER TO edge_owner;
REVOKE ALL ON edge_quota_day FROM PUBLIC;
REVOKE ALL ON FUNCTION edge_quota_take(uuid, date, text, bigint, bigint), edge_quota_gc(int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION edge_quota_take(uuid, date, text, bigint, bigint) TO edge_mcp;
GRANT EXECUTE ON FUNCTION edge_quota_gc(int) TO edge_mcp;

-- Edge schema version: 2 — the quota code of edge-mcp. One version for the edge code of the quota and sign-in parts: the sign-in part
-- does not raise its own version, so a rollback to a build without sign-in goes through the quota rollback (version 2 → 1).
-- The bridge writes the expected one from the same constant (EDGE_SCHEMA_VERSION, @memory/wire/common): the database, the bridge and the edge processes of one
-- deployment agree, a process of an old build on a new database answers edge_off. The originals quota uses the same edge_quota_take:
-- edge-mcp finds the connection's person itself (SELECT person_id, state, revoked_at ON edge_connections — privileges of the base part).
UPDATE edge_meta SET schema_version = greatest(schema_version, 2), updated_at = now() WHERE schema_version < 2;

-- ---------------------------------------------------------------- edge settings reconciliation
-- GET /v1/inventory?kind=meta: a row per edge_meta.settings key — id is the key, generation the edge settings_version, sha256 the
-- SHA-256 of the jsonb value text (twin: pgJsonText in @memory/wire). The answer carries no values: the reconciler compares the hash with
-- what the edge should have received (the sign-in pause login_paused_until, the disabled programs disabled_clients). A separate
-- function, not a branch of edge_inventory: the body from the copy part is not rewritten for a new kind.
CREATE OR REPLACE FUNCTION edge_inventory_meta(p_cursor text, p_lim int) RETURNS TABLE(id text, generation bigint, sha256 text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT k.key, m.settings_version, encode(sha256(convert_to(k.value::text, 'UTF8')), 'hex')
      FROM edge_meta m, jsonb_each(m.settings) k
     WHERE m.id AND k.key COLLATE "C" > COALESCE(p_cursor, '') COLLATE "C"
     ORDER BY k.key COLLATE "C"
     LIMIT least(greatest(COALESCE(p_lim, 1000), 1), 5000)
$$;
ALTER FUNCTION edge_inventory_meta(text, int) OWNER TO edge_owner;
REVOKE ALL ON FUNCTION edge_inventory_meta(text, int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION edge_inventory_meta(text, int) TO edge_writer;

-- ---------------------------------------------------------------- network egress attempts of the edge
-- edge-logpump reads the kernel log of the edge host (the nftables rule "memory-edge-egress:") and writes the edge log row
-- egress_attempt: the destination network roughly (ip_prefix /24 for IPv4, /48 for IPv6) and the number of attempts per minute in detail (service,
-- count). There is no separate edge_os_log table: the event goes through the same
-- log edge_audit_events → bridge /v1/logs/pull → intake → audit_events edge_event → the alert job. Retention and
-- cleanup are those of the edge log (log_gc).
-- The role has no privileges on the log table — only the function edge_egress_record. The process with the widest parsing on the
-- edge (kernel text) cannot write an event in the name of edge-mcp or edge-auth (skill_sig_bad, stale_on…): the function writes
-- only two codes and builds detail itself:
--   - egress_attempt — destination network exactly /24 for IPv4 and /48 for IPv6 (or no network: the minute overflowed), count 1…10^6,
--     detail {service: "edge", count};
--   - egress_pump_alive — a sign of life every few minutes (the "service is silent" alert inside when it is missing), no network,
--     detail {service: "edge-logpump"}.
-- At most 200 rows per call; anything wrong refuses the whole call (the edge process is our code: a malformed row is a bug or a
-- capture, and must not be written silently). Returns the number of written rows.
CREATE OR REPLACE FUNCTION edge_egress_record(p_rows jsonb) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    n int;
BEGIN
    IF p_rows IS NULL OR jsonb_typeof(p_rows) <> 'array' OR jsonb_array_length(p_rows) > 200 THEN
        RAISE EXCEPTION 'edge_egress_record: an array of at most 200 rows' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(p_rows) r
                WHERE jsonb_typeof(r) <> 'object'
                   OR NOT (r->>'code' = 'egress_attempt'
                           AND jsonb_typeof(r->'count') = 'number' AND (r->>'count') ~ '^[0-9]{1,7}$' AND (r->>'count')::int BETWEEN 1 AND 1000000
                           AND (r->'ip_prefix' IS NULL OR jsonb_typeof(r->'ip_prefix') = 'null'
                                OR (jsonb_typeof(r->'ip_prefix') = 'string' AND (r->>'ip_prefix') ~ '^[0-9a-f.:]{2,45}/[0-9]{1,3}$')))
                       AND NOT (r->>'code' = 'egress_pump_alive' AND (r->'ip_prefix' IS NULL OR jsonb_typeof(r->'ip_prefix') = 'null'))) THEN
        RAISE EXCEPTION 'edge_egress_record: only egress_attempt (network, count 1…10^6) and egress_pump_alive' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(p_rows) r
                WHERE jsonb_typeof(r->'ip_prefix') = 'string'
                  AND (masklen((r->>'ip_prefix')::cidr) <> CASE family((r->>'ip_prefix')::cidr) WHEN 4 THEN 24 ELSE 48 END)) THEN
        RAISE EXCEPTION 'edge_egress_record: destination network — exactly /24 (IPv4) or /48 (IPv6), never the full address' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    INSERT INTO edge_audit_events (code, ip_prefix, detail)
    SELECT r->>'code',
           CASE WHEN jsonb_typeof(r->'ip_prefix') = 'string' THEN (r->>'ip_prefix')::cidr END,
           CASE r->>'code' WHEN 'egress_attempt' THEN jsonb_build_object('service', 'edge', 'count', (r->>'count')::int)
                           ELSE jsonb_build_object('service', 'edge-logpump') END
      FROM jsonb_array_elements(p_rows) r;
    GET DIAGNOSTICS n = ROW_COUNT;
    RETURN n;
END $$;
ALTER FUNCTION edge_egress_record(jsonb) OWNER TO edge_owner;
REVOKE ALL ON FUNCTION edge_egress_record(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION edge_egress_record(jsonb) TO edge_logpump;
-- the privileges of the first version of the section (inserting three table columns) are revoked
REVOKE INSERT ON edge_audit_events FROM edge_logpump;
REVOKE USAGE ON SEQUENCE edge_audit_events_id_seq FROM edge_logpump;

-- [1e]
-- The sign-in part.
-- Sign-in from outside on the edge: what both edge-mcp and edge-auth need and what stays in memory_edge with
-- a separate sign-in host. The schema login (sessions, codes, requests) is in e02-login.sql. This part does not raise the schema version
-- (schema_version): the sign-in code raises it, as the quota code does. Besides the body of edge_call_gate the part gives
-- new bodies to three more functions of the copy part with the same signatures — edge_original_gate, edge_apply_refs, edge_remove_batch —
-- adds the column ad_ok_until, the disabled programs and the back channel; it does not change the columns of the base tables.

-- ---------------------------------------------------------------- columns and tables
-- Until when the directory data about a person is valid (ad_checked_at + edge.ad_state_max_age_hours inside):
-- later the gates refuse with the reason ad_stale. How edge_apply_refs writes it for a person who enabled "Access from outside": the field came with
-- a deadline — the deadline; the field came empty (null) or is missing — '-infinity': "no data" means "expired" (closed
-- when missing). The exporter always sends the field for everyone with external_access. The gates and the
-- original treat NULL for such a person as expired too — a row written by the earlier body does not pass until it is updated.
ALTER TABLE edge_people ADD COLUMN IF NOT EXISTS ad_ok_until timestamptz;

-- Disabled programs (the client lane element, edge.disabled_clients): the program's connections are revoked, new ones are not
-- issued. generation is the settings version that disabled the program (ms); a newer version of
-- edge_meta.settings whose disabled_clients list does not hold the program removes the row (trigger edge_meta_client_blocks below).
CREATE TABLE IF NOT EXISTS edge_client_blocks (
    client_id  text PRIMARY KEY CHECK (client_id ~ '^[a-z0-9][a-z0-9-]{1,63}$'),
    blocked_at timestamptz NOT NULL DEFAULT now(),
    generation bigint NOT NULL DEFAULT 0
);
ALTER TABLE edge_client_blocks OWNER TO edge_owner;

-- The back channel: connection events for the internal side. edge-auth (edge_backchannel_put) and
-- edge-mcp (edge_note_use) write it; the bridge takes it (backchannel_take, backchannel_ack) for intake. body — the kind's fields without seq, at and
-- kind (the bridge adds them from the columns). Acknowledged rows are deleted at once; a taken row without acknowledgement is given out again after 60 s.
CREATE TABLE IF NOT EXISTS edge_backchannel (
    seq      bigserial PRIMARY KEY,
    at       timestamptz NOT NULL DEFAULT clock_timestamp(),
    kind     text NOT NULL,                            -- registry edge_backchannel.kind (= BackchannelEvent.kind)
    body     jsonb NOT NULL CHECK (jsonb_typeof(body) = 'object' AND octet_length(body::text) <= 65536),
    taken_at timestamptz
);
SELECT memory_check_extend('edge_backchannel', 'edge_backchannel_kind_check', 'kind',
                           ARRAY['connection_created', 'connection_revoked', 'connection_used', 'refresh_reuse', 'person_revoke_all']);
SELECT memory_check_finish('edge_backchannel', 'edge_backchannel_kind_check');
ALTER TABLE edge_backchannel OWNER TO edge_owner;

-- ---------------------------------------------------------------- call gate: a new body, the same signature
-- reason ∈ {ok, unknown, expired, revoked, idle, external_access_off, ad_stale, client_disabled}; only an access token is
-- looked up (kind = at); enabled, age_ms, theta_sec, schema_ok — as in the copy part. Order of reasons: no token → unknown;
-- the connection revoked, no card or the person no longer works → revoked; the token or the connection expired → expired; idle →
-- idle; "Access from outside" turned off → external_access_off; the program disabled (the disabled_clients setting or a row of
-- edge_client_blocks until the setting catches up) → client_disabled; directory data older than the deadline → ad_stale.
-- Problems of the token itself (revoked, expired, idle — answer 401) come before policy refusals (answer as text): an expired token
-- of a person with access turned off gives 401, not the advice "turn access on".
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

-- The original block gate: a new body — the record is visible through a participant too (edge_record_people), as in the
-- edge-mcp search; the connection is checked with the same conditions as the call gate (idle — expired; a disabled program,
-- access turned off and stale directory data — revoked). why: ok, edge_off, edge_stale, revoked, expired, not_found.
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

-- ---------------------------------------------------------------- directory intake: the deadline of the directory data
-- A new body of the copy-part function (the same signature): for people ad_ok_until is accepted (only for those with "Access from outside"): a field with
-- a deadline — the deadline, a null or missing field — '-infinity' (expired, closed when missing). The rest as in the copy part.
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

-- ---------------------------------------------------------------- revocation of what sign-in issued
-- The edge sign-in sessions and unused codes of a person (schema login, e02-login.sql); p_before NULL — all sessions.
CREATE OR REPLACE FUNCTION edge_login_forget(p_person uuid, p_before timestamptz) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
    IF to_regclass('login.sessions') IS NOT NULL THEN
        DELETE FROM login.sessions s WHERE s.person_id = p_person AND (p_before IS NULL OR s.auth_time < p_before);
    END IF;
    IF to_regclass('login.codes') IS NOT NULL THEN
        DELETE FROM login.codes k WHERE k.person_id = p_person AND k.used_at IS NULL;
    END IF;
END $$;

-- Revocation of one sign-in element (the revocation path, edge_writer through edge_apply_revocations): connection, person without generation,
-- client, session. Writes no back channel events — there is no loop "revocation → connection_revoked → revocation"; a repeat does nothing.
--   connection — the connection revoked, its tokens deleted;
--   person     — the connections issued before before (no before — all), their tokens; sign-in sessions with auth_time before before
--                and unused codes; external_access_off — also the login, e-mail, "Access from outside" and the person's projection.
--                The card and its tombstone are not touched (removing the card is person with generation);
--   client     — a row of edge_client_blocks, the program's connections revoked, their tokens deleted;
--   session    — the edge sign-in session with this SHA-256 of the secret (id — 64 hex digits) deleted.
-- Tombstone of connection, client, session — as in the copy part; the row in edge_revocation_log — likewise. true — the element was applied.
CREATE OR REPLACE FUNCTION edge_apply_identity_revocation(p_item jsonb, p_batch uuid DEFAULT NULL) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    clock_gen bigint := floor(extract(epoch FROM clock_timestamp()) * 1e6)::bigint;
    v_type   text := p_item->>'type';
    v_id     text := p_item->>'id';
    v_reason text := left(COALESCE(p_item->>'reason', v_type), 64);
    v_gen    bigint := (p_item->>'generation')::bigint;
    v_before timestamptz := (p_item->>'before')::timestamptz;
    v_off    boolean := COALESCE((p_item->>'external_access_off')::boolean, false);
    uid      uuid;
    tomb     bigint;
BEGIN
    IF v_id IS NULL OR length(v_id) NOT BETWEEN 1 AND 256 THEN
        RAISE EXCEPTION 'edge: revocation item without id' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    CASE v_type
    WHEN 'connection' THEN
        uid := v_id::uuid;
        tomb := edge_tomb_raise('connection', v_id, COALESCE(v_gen, clock_gen));
        UPDATE edge_connections c SET state = 'revoked', revoked_at = now(), revoked_reason = v_reason
         WHERE c.connection_id = uid AND c.state = 'active';
        DELETE FROM edge_tokens t WHERE t.connection_id = uid;
    WHEN 'person' THEN
        uid := v_id::uuid;
        IF v_gen IS NOT NULL THEN
            RAISE EXCEPTION 'edge: person with generation — card removal (edge_remove_one)' USING ERRCODE = 'invalid_parameter_value';
        END IF;
        PERFORM pg_advisory_xact_lock_shared(hashtextextended('projection', 0));
        UPDATE edge_connections c SET state = 'revoked', revoked_at = now(), revoked_reason = v_reason
         WHERE c.person_id = uid AND c.state = 'active' AND (v_before IS NULL OR c.created_at < v_before);
        DELETE FROM edge_tokens t USING edge_connections c
         WHERE t.connection_id = c.connection_id AND c.person_id = uid AND c.state = 'revoked';
        PERFORM edge_login_forget(uid, v_before);
        IF v_off THEN
            UPDATE edge_people p SET external_access = false, login_lc = NULL, email = NULL, ad_ok_until = NULL WHERE p.person_id = uid;
            DELETE FROM edge_projection pr WHERE pr.person_id = uid;
        END IF;
    WHEN 'client' THEN
        IF v_id !~ '^[a-z0-9][a-z0-9-]{1,63}$' THEN
            RAISE EXCEPTION 'edge: client — a client_id from the anchors' USING ERRCODE = 'invalid_parameter_value';
        END IF;
        tomb := edge_tomb_raise('client', v_id, COALESCE(v_gen, clock_gen));
        -- The edge settings are newer than the disabling (the version is strictly above the element's generation) and the program is not in their list — it was already
        -- brought back: no block row is set, otherwise nobody would remove it until another edge setting changed (the trigger
        -- edge_meta_client_blocks fires only on a new version). The program's connections are revoked anyway — the safe side.
        IF NOT EXISTS (SELECT 1 FROM edge_meta m
                        WHERE m.id AND v_gen IS NOT NULL AND m.settings_version > v_gen
                          AND jsonb_typeof(m.settings->'disabled_clients') = 'array' AND NOT ((m.settings->'disabled_clients') ? v_id)) THEN
            INSERT INTO edge_client_blocks AS b (client_id, blocked_at, generation) VALUES (v_id, now(), COALESCE(v_gen, 0))
            ON CONFLICT (client_id) DO UPDATE SET generation = greatest(b.generation, EXCLUDED.generation);
        END IF;
        UPDATE edge_connections c SET state = 'revoked', revoked_at = now(), revoked_reason = v_reason
         WHERE c.client_id = v_id AND c.state = 'active';
        DELETE FROM edge_tokens t USING edge_connections c WHERE t.connection_id = c.connection_id AND c.client_id = v_id;
    WHEN 'session' THEN
        tomb := edge_tomb_raise('session', v_id, COALESCE(v_gen, clock_gen));
        IF v_id ~ '^[0-9a-f]{64}$' AND to_regclass('login.sessions') IS NOT NULL THEN
            DELETE FROM login.sessions s WHERE s.cookie_hash = decode(v_id, 'hex');
        END IF;
    ELSE
        RAISE EXCEPTION 'edge: revocation kind % — not an external sign-in', v_type USING ERRCODE = 'invalid_parameter_value';
    END CASE;
    INSERT INTO edge_revocation_log (kind, obj_id, generation, reason, batch_id) VALUES (v_type, v_id, tomb, v_reason, p_batch);
    RETURN true;
END $$;

-- A revocation or removal batch: a new body of the copy-part function (the same signature). The sign-in kinds (connection, client, session and
-- person without generation) go to edge_apply_identity_revocation; the others to edge_remove_one. Removing a person card
-- (person with generation) and turning access off (person_projection with external_access_off) also remove the edge sign-in sessions
-- and unused codes of that person.
CREATE OR REPLACE FUNCTION edge_remove_batch(p jsonb, p_call text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    v_batch uuid := (p->>'batch_id')::uuid;
    prev    jsonb;
    it      jsonb;
    ids     text[] := '{}';
    n       int := 0;
    ok      boolean;
BEGIN
    IF jsonb_typeof(p->'items') <> 'array' OR jsonb_array_length(p->'items') > 2000 THEN
        RAISE EXCEPTION 'edge: items — an array of at most 2000' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    prev := edge_batch_seen(v_batch, p_call);
    IF prev IS NOT NULL THEN
        RETURN prev;
    END IF;
    PERFORM edge_lock_ids(ARRAY(SELECT e->>'id' FROM jsonb_array_elements(p->'items') e));
    FOR it IN SELECT e FROM jsonb_array_elements(p->'items') e ORDER BY e->>'id' LOOP
        IF it->>'type' IN ('connection', 'client', 'session') OR (it->>'type' = 'person' AND it->>'generation' IS NULL) THEN
            ok := edge_apply_identity_revocation(it, v_batch);
        ELSE
            ok := edge_remove_one(it->>'type', it->>'id', (it->>'generation')::bigint, it->>'reason',
                                  CASE WHEN jsonb_typeof(it->'keep') = 'array' THEN ARRAY(SELECT x::uuid FROM jsonb_array_elements_text(it->'keep') x) END,
                                  (it->>'external_access_off')::boolean, v_batch);
            IF it->>'type' = 'person' OR (it->>'type' = 'person_projection' AND COALESCE((it->>'external_access_off')::boolean, false)) THEN
                PERFORM edge_login_forget((it->>'id')::uuid, NULL);
            END IF;
        END IF;
        IF ok THEN
            n := n + 1;
            ids := ids || (it->>'id');
        END IF;
    END LOOP;
    RETURN edge_batch_done(v_batch, p_call, jsonb_build_object('applied', n, 'ids_tombstoned', to_jsonb(ids),
                                                              'at', to_char(clock_timestamp() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')));
END $$;

-- Disabled program rows are removed by a newer edge settings version whose disabled_clients list does not hold the program
-- (it was brought back into the setting). No list in the settings (the export of the sign-in keys has not arrived) — nothing is removed. The version must be
-- strictly above the block generation: settings of the same version without the program are a snapshot taken before the disabling
-- was committed. The settings version is the row's edit time (the transaction start), so a snapshot taken before a long edit
-- was committed may carry a version above the block generation; such a snapshot removes the block until the next version with the program in
-- the list arrives. Ordering versions by commit is the exporter's job.
CREATE OR REPLACE FUNCTION edge_meta_client_blocks() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
    IF jsonb_typeof(NEW.settings->'disabled_clients') = 'array' THEN
        DELETE FROM edge_client_blocks b
         WHERE b.generation < NEW.settings_version AND NOT ((NEW.settings->'disabled_clients') ? b.client_id);
    END IF;
    RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS edge_meta_client_blocks ON edge_meta;
CREATE TRIGGER edge_meta_client_blocks AFTER UPDATE OF settings, settings_version ON edge_meta FOR EACH ROW
    WHEN (NEW.settings_version > OLD.settings_version) EXECUTE FUNCTION edge_meta_client_blocks();

-- ---------------------------------------------------------------- the back channel and connection use
-- The event body of kind p_kind by the bridge's closed schema (bridge-api.yaml: BcConnectionCreated, BcConnectionRevoked,
-- BcConnectionUsed, BcRefreshReuse, BcPersonRevokeAll — without seq, at and kind): exactly the kind's fields, the same forms and value
-- lists. NULL — the body is valid, otherwise what is wrong. A kind without a schema here is refused too: a new kind of the registry edge_backchannel.kind
-- comes with its own check (the maintainers' contract check compares the field names and value lists with the bridge). Otherwise
-- a malformed row would stop the back channel: the bridge would not pass a batch with it and would give it out again every 60 s.
CREATE OR REPLACE FUNCTION edge_backchannel_body_problem(p_kind text, p_body jsonb) RETURNS text
LANGUAGE plpgsql STABLE SET search_path = public, pg_temp AS $$
DECLARE
    re_uuid constant text := '^[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}$';
    re_ts   constant text := '^[0-9]{4}-[0-9]{2}-[0-9]{2}[Tt][0-9]{2}:[0-9]{2}:[0-9]{2}(\.[0-9]{1,9})?([Zz]|[+-][0-9]{2}:[0-9]{2})$';
    want    text[];
    f       text;
    it      jsonb;
BEGIN
    IF p_body IS NULL OR jsonb_typeof(p_body) <> 'object' THEN
        RETURN 'body — an object';
    END IF;
    want := CASE p_kind
        WHEN 'connection_created' THEN ARRAY['connection_id', 'grant_id', 'person_id', 'client_id', 'resource', 'challenge_hash', 'mfa_level',
                                             'consent_version', 'created_at', 'expires_at', 'ip_prefix']
        WHEN 'connection_revoked' THEN ARRAY['connection_id', 'reason']
        WHEN 'connection_used'    THEN ARRAY['items']
        WHEN 'refresh_reuse'      THEN ARRAY['connection_id', 'action']
        WHEN 'person_revoke_all'  THEN ARRAY['person_id'] END;
    IF want IS NULL THEN
        RETURN format('kind %s — no body schema', COALESCE(p_kind, 'NULL'));
    END IF;
    IF EXISTS (SELECT 1 FROM jsonb_object_keys(p_body) k WHERE k <> ALL (want)) OR EXISTS (SELECT 1 FROM unnest(want) w WHERE NOT p_body ? w) THEN
        RETURN 'body fields — exactly ' || array_to_string(want, ', ');
    END IF;
    FOREACH f IN ARRAY ARRAY['connection_id', 'person_id'] LOOP
        IF p_body ? f AND (jsonb_typeof(p_body->f) IS DISTINCT FROM 'string' OR p_body->>f !~ re_uuid) THEN
            RETURN f || ' — uuid';
        END IF;
    END LOOP;
    FOREACH f IN ARRAY ARRAY['created_at', 'expires_at'] LOOP
        IF p_body ? f AND (jsonb_typeof(p_body->f) IS DISTINCT FROM 'string' OR p_body->>f !~ re_ts) THEN
            RETURN f || ' — RFC 3339 date and time';
        END IF;
    END LOOP;
    CASE p_kind
    WHEN 'connection_created' THEN
        IF jsonb_typeof(p_body->'grant_id') IS DISTINCT FROM 'string' OR p_body->>'grant_id' !~ '^[A-Za-z0-9_-]{22}$' THEN RETURN 'grant_id — 22 base64url characters'; END IF;
        IF jsonb_typeof(p_body->'client_id') IS DISTINCT FROM 'string' OR p_body->>'client_id' !~ '^[a-z0-9][a-z0-9-]{1,63}$' THEN RETURN 'client_id — a program from the anchors'; END IF;
        IF jsonb_typeof(p_body->'resource') IS DISTINCT FROM 'string' OR length(p_body->>'resource') > 2048 OR p_body->>'resource' !~ '^https://' THEN
            RETURN 'resource — https://, up to 2048 characters';
        END IF;
        IF jsonb_typeof(p_body->'challenge_hash') IS DISTINCT FROM 'string' OR p_body->>'challenge_hash' !~ '^[A-Za-z0-9_-]{43}$' THEN RETURN 'challenge_hash — 43 base64url characters'; END IF;
        IF jsonb_typeof(p_body->'mfa_level') IS DISTINCT FROM 'string'
           OR p_body->>'mfa_level' <> ALL (ARRAY['none', 'totp', 'recovery', 'radius_otp', 'push', 'passkey']) THEN
            RETURN 'mfa_level — from the list';
        END IF;
        IF (CASE WHEN jsonb_typeof(p_body->'consent_version') = 'number'
                 THEN (p_body->>'consent_version')::numeric <> trunc((p_body->>'consent_version')::numeric)
                      OR (p_body->>'consent_version')::numeric NOT BETWEEN 1 AND 32767
                 ELSE true END) THEN
            RETURN 'consent_version — an integer 1–32767';
        END IF;
        IF jsonb_typeof(p_body->'ip_prefix') NOT IN ('null', 'string') OR COALESCE(length(p_body->>'ip_prefix'), 0) > 64 THEN RETURN 'ip_prefix — a string of up to 64 characters or null'; END IF;
    WHEN 'connection_revoked' THEN
        IF jsonb_typeof(p_body->'reason') IS DISTINCT FROM 'string'
           OR p_body->>'reason' <> ALL (ARRAY['oauth_revoke', 'account_page', 'refresh_reuse', 'code_reuse', 'evicted', 'expired_idle']) THEN
            RETURN 'reason — from the list';
        END IF;
    WHEN 'connection_used' THEN
        IF (CASE WHEN jsonb_typeof(p_body->'items') = 'array' THEN jsonb_array_length(p_body->'items') NOT BETWEEN 1 AND 500 ELSE true END) THEN
            RETURN 'items — an array of 1–500';
        END IF;
        FOR it IN SELECT e FROM jsonb_array_elements(p_body->'items') e LOOP
            IF jsonb_typeof(it) IS DISTINCT FROM 'object'
               OR EXISTS (SELECT 1 FROM jsonb_object_keys(it) k WHERE k NOT IN ('connection_id', 'at')) OR NOT it ?& ARRAY['connection_id', 'at']
               OR jsonb_typeof(it->'connection_id') IS DISTINCT FROM 'string' OR it->>'connection_id' !~ re_uuid
               OR jsonb_typeof(it->'at') IS DISTINCT FROM 'string' OR it->>'at' !~ re_ts THEN
                RETURN 'items[] — exactly connection_id (uuid) and at (date and time)';
            END IF;
        END LOOP;
    WHEN 'refresh_reuse' THEN
        IF jsonb_typeof(p_body->'action') IS DISTINCT FROM 'string' OR p_body->>'action' <> ALL (ARRAY['revoked', 'rejected']) THEN
            RETURN 'action — revoked or rejected';
        END IF;
    ELSE
        NULL;
    END CASE;
    -- the date is also valid as a time (the regular expression does not catch a 13th month)
    BEGIN
        PERFORM (p_body->>'created_at')::timestamptz, (p_body->>'expires_at')::timestamptz;
        IF p_kind = 'connection_used' THEN
            PERFORM (e->>'at')::timestamptz FROM jsonb_array_elements(p_body->'items') e;
        END IF;
    EXCEPTION WHEN others THEN
        RETURN 'date and time — not real';
    END;
    RETURN NULL;
END $$;

-- edge-auth: an event of any back channel kind (the kind's fields in body, without seq, at and kind; the body follows the kind's closed schema,
-- edge_backchannel_body_problem). Wakes the bridge (NOTIFY edge_backchannel).
CREATE OR REPLACE FUNCTION edge_backchannel_put(p_kind text, p_body jsonb) RETURNS bigint
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    v_seq  bigint;
    v_why  text;
BEGIN
    IF p_body IS NULL OR jsonb_typeof(p_body) <> 'object' OR p_body ?| ARRAY['seq', 'at', 'kind'] THEN
        RAISE EXCEPTION 'edge_backchannel_put: body — an object of kind fields without seq, at and kind' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    v_why := edge_backchannel_body_problem(p_kind, p_body);
    IF v_why IS NOT NULL THEN
        RAISE EXCEPTION 'edge_backchannel_put: %', v_why USING ERRCODE = 'invalid_parameter_value';
    END IF;
    INSERT INTO edge_backchannel (kind, body) VALUES (p_kind, p_body) RETURNING seq INTO v_seq;
    PERFORM pg_notify('edge_backchannel', '');
    RETURN v_seq;
END $$;

-- edge-mcp: the connection was used. At most once a minute per connection: last_used_at and the idle end
-- (idle_expires_at = least(now + edge_meta.settings.connection_idle_days, expires_at); default 7 days, 1–90), the event
-- connection_used is batched: appended to a not yet taken event while it holds fewer than 500 rows. true — the mark was set.
CREATE OR REPLACE FUNCTION edge_note_use(p_conn uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    v_days int;
    v_at   timestamptz := now();
    v_item jsonb;
    v_seq  bigint;
BEGIN
    SELECT CASE WHEN jsonb_typeof(m.settings->'connection_idle_days') = 'number'
                THEN least(greatest((m.settings->>'connection_idle_days')::numeric, 1), 90)::int ELSE 7 END
      INTO v_days FROM edge_meta m WHERE m.id;
    UPDATE edge_connections c SET last_used_at = v_at, idle_expires_at = least(v_at + make_interval(days => COALESCE(v_days, 7)), c.expires_at)
     WHERE c.connection_id = p_conn AND c.state = 'active' AND c.idle_expires_at > v_at
       AND (c.last_used_at IS NULL OR c.last_used_at <= v_at - interval '1 minute');
    IF NOT FOUND THEN
        RETURN false;
    END IF;
    v_item := jsonb_build_object('connection_id', p_conn, 'at', to_char(v_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'));
    SELECT b.seq INTO v_seq FROM edge_backchannel b
     WHERE b.kind = 'connection_used' AND b.taken_at IS NULL
       AND CASE WHEN jsonb_typeof(b.body->'items') = 'array' THEN jsonb_array_length(b.body->'items') < 500 ELSE false END
     ORDER BY b.seq DESC LIMIT 1 FOR UPDATE SKIP LOCKED;
    IF FOUND THEN
        UPDATE edge_backchannel b SET body = jsonb_set(b.body, '{items}', (b.body->'items') || v_item) WHERE b.seq = v_seq;
    ELSE
        INSERT INTO edge_backchannel (kind, body) VALUES ('connection_used', jsonb_build_object('items', jsonb_build_array(v_item)));
    END IF;
    PERFORM pg_notify('edge_backchannel', '');
    RETURN true;
END $$;

-- Bridge (edge_backchannel): take up to p_max (1–500) events in seq order. There is one consumer (intake), and the order
-- holds even after it fails: while there is a taken, unacknowledged event younger than 60 s no new ones are given (empty); after 60 s
-- the unacknowledged one is given again first, by seq. Otherwise after an intake failure a new event (connection_revoked) would arrive
-- before an old one (connection_created) of the same connection, and a connection revoked on the edge would stay alive inside. Calls
-- are serialised by a transaction lock; a row that edge_note_use is appending is waited for, not skipped.
CREATE OR REPLACE FUNCTION backchannel_take(p_max int) RETURNS TABLE(seq bigint, at timestamptz, kind text, body jsonb)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
#variable_conflict use_column
BEGIN
    IF p_max IS NULL OR p_max NOT BETWEEN 1 AND 500 THEN
        RAISE EXCEPTION 'backchannel_take: max — 1–500' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    PERFORM pg_advisory_xact_lock(hashtextextended('edge_backchannel_take', 0));
    IF EXISTS (SELECT 1 FROM edge_backchannel x WHERE x.taken_at >= clock_timestamp() - interval '60 seconds') THEN
        RETURN;
    END IF;
    RETURN QUERY
    WITH t AS (
        UPDATE edge_backchannel b SET taken_at = clock_timestamp()
         WHERE b.seq IN (SELECT x.seq FROM edge_backchannel x
                          WHERE x.taken_at IS NULL OR x.taken_at < clock_timestamp() - interval '60 seconds'
                          ORDER BY x.seq LIMIT p_max FOR UPDATE)
        RETURNING b.seq, b.at, b.kind, b.body)
    SELECT t.seq, t.at, t.kind, t.body FROM t ORDER BY t.seq;
END $$;

-- Bridge (edge_backchannel): acknowledgement — acknowledged rows are deleted at once; an unknown seq is not an error. Returns the number deleted.
CREATE OR REPLACE FUNCTION backchannel_ack(p_seqs bigint[]) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    n int;
BEGIN
    IF p_seqs IS NULL OR cardinality(p_seqs) > 500 THEN
        RAISE EXCEPTION 'backchannel_ack: at most 500 seq' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    DELETE FROM edge_backchannel b WHERE b.seq = ANY (p_seqs) AND b.taken_at IS NOT NULL;
    GET DIAGNOSTICS n = ROW_COUNT;
    RETURN n;
END $$;

-- edge-auth: token cleanup — tokens expired more than a day ago and tokens of revoked connections (edge_auth cannot delete
-- tokens directly). At most p_max (1–10,000) per call. Returns the number deleted.
CREATE OR REPLACE FUNCTION edge_token_gc(p_max int) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    n int;
BEGIN
    DELETE FROM edge_tokens t
     WHERE t.hash IN (SELECT x.hash FROM edge_tokens x LEFT JOIN edge_connections c ON c.connection_id = x.connection_id
                       WHERE x.expires_at < now() - interval '1 day' OR c.state = 'revoked'
                       LIMIT least(greatest(COALESCE(p_max, 1000), 1), 10000));
    GET DIAGNOSTICS n = ROW_COUNT;
    RETURN n;
END $$;

DO $$
DECLARE
    f regprocedure;
BEGIN
    FOR f IN SELECT p.oid::regprocedure FROM pg_proc p
              WHERE p.pronamespace = 'public'::regnamespace
                AND p.proname IN ('edge_call_gate', 'edge_original_gate', 'edge_apply_refs', 'edge_login_forget', 'edge_apply_identity_revocation',
                                  'edge_remove_batch', 'edge_meta_client_blocks', 'edge_backchannel_body_problem', 'edge_backchannel_put',
                                  'edge_note_use', 'backchannel_take',
                                  'backchannel_ack', 'edge_token_gc')
    LOOP
        EXECUTE format('ALTER FUNCTION %s OWNER TO edge_owner', f);
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', f);
    END LOOP;
END $$;

-- ---------------------------------------------------------------- privileges
-- edge_mcp: the gates and the use mark; it does not see the sign-in or back channel tables. edge_auth: the gates, the disabled
-- programs, the edge log (sign-in writes its events), the back channel through a function, token cleanup through a function. The bridge
-- (edge_backchannel): the back channel only through functions. The repeated GRANTs for the copy-part functions with a new body keep the same privileges.
REVOKE ALL ON edge_client_blocks, edge_backchannel FROM PUBLIC;
GRANT EXECUTE ON FUNCTION edge_call_gate(bytea), edge_original_gate(uuid, bigint, uuid) TO edge_mcp;
GRANT EXECUTE ON FUNCTION edge_apply_refs(text, jsonb) TO edge_writer;
GRANT EXECUTE ON FUNCTION edge_note_use(uuid) TO edge_mcp;
GRANT EXECUTE ON FUNCTION edge_call_gate(bytea), edge_backchannel_put(text, jsonb), edge_token_gc(int) TO edge_auth;
GRANT SELECT ON edge_client_blocks TO edge_auth;
GRANT INSERT (code, connection_id, person_id, ip_prefix, detail) ON edge_audit_events TO edge_auth;
GRANT USAGE ON SEQUENCE edge_audit_events_id_seq TO edge_auth;
GRANT EXECUTE ON FUNCTION backchannel_take(int), backchannel_ack(bigint[]) TO edge_backchannel;

-- [1f]
-- The second-factor part.
-- Edge schema version: 3 — the second-factor steps (edge-auth reads and writes the login.tx columns mfa_stage,
-- mfa_login, mfa_ticket of e02-login.sql). The second-factor part of e02-login.sql sets no version: with a separate sign-in host e02 lives in
-- another database (memory_login) while edge_meta is here. e01 and e02 are deployed together: an edge process of an old build on a new
-- database and of a new build on an old one answer edge_off instead of an SQL error about an unknown column. The bridge writes the expected version from
-- the same constant (EDGE_SCHEMA_VERSION, @memory/wire/common). A rollback of this part (3 → 2) goes together with
-- the second-factor part of e02-login.sql, before the quota rollback.
UPDATE edge_meta SET schema_version = greatest(schema_version, 3), updated_at = now() WHERE schema_version < 3;

-- Edge schema version: 4 — the edge liveness signal (request kind ping = 7; login-check.md, "Liveness signal"): e02-login.sql
-- raises the bound of login.checks.kind to 7 and puts ping first when requests are taken, edge-auth of this build sends ping, the bridge
-- carries it. Without its own version a new build on a database without kind 7 would write no ping at all (the store sign would blink every
-- 3 s: the probe write uses kind 1), and a bridge of the earlier build would drop ping (stalled) — sign-in would open and close
-- for no clear reason. With the version an old build on a new database and a new one on an old database answer edge_off. Rollback:
-- 4 → 2 (together with version 3), this part together with the second-factor part of e02-login.sql.
UPDATE edge_meta SET schema_version = greatest(schema_version, 4), updated_at = now() WHERE schema_version < 4;

-- [S2-3]

-- [4]
-- Edge schema version: 6 — calls from outside (contracts/edge/calls.md): the schema calls of e03-calls.sql (the queue, the
-- body records, the upload tickets, the four bridge functions) and the bridge role edge_calls (e00-roles.sql). Version 5 is
-- the sign-in links of section [5]; this section stands before it in the file and raises the version above it. An edge or
-- bridge build of an earlier version on this database, or of this version on an earlier one, answers edge_off. The bridge
-- writes the expected version from the same constant (EDGE_SCHEMA_VERSION, @memory/wire/common). Rollback: 6 → 5
-- (rollback/edge/e01-replica.4.down.sql) together with rollback/edge/e03-calls.4.down.sql, after the rollback of version 7
-- (the end of [5]) and before the rollback of [5].
UPDATE edge_meta SET schema_version = greatest(schema_version, 6), updated_at = now() WHERE schema_version < 6;

-- The pause of an account after unusual volume from outside (contracts/edge/calls.md 13.2 step 2): the people export
-- carries `paused` (only with "Access from outside" on; a missing field is false). The person's connections are
-- suspended, not revoked: the call gate answers the reason paused (edge-mcp: every tool, reads included, answers
-- account_paused), the original gate and with it the PUT of an upload link answer revoked; lifting the pause inside
-- exports the card again and everything works as before. New bodies of the sign-in part's three functions (the same
-- signatures); the rollback of this section puts the bodies of [1e] back and drops the column.
ALTER TABLE edge_people ADD COLUMN IF NOT EXISTS paused boolean NOT NULL DEFAULT false;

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
                WHEN pp.paused THEN 'paused'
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
                                                         AND NOT pp.paused AND pp.ad_ok_until > now()) THEN 'revoked'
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
            INSERT INTO edge_people AS x (person_id, generation, display_name, active, external_access, login_lc, email, ad_ok_until, paused)
            VALUES (rid, g, r->>'display_name', (r->>'active')::boolean, COALESCE((r->>'external_access')::boolean, false),
                    CASE WHEN (r->>'external_access')::boolean THEN r->>'login_lc' END, CASE WHEN (r->>'external_access')::boolean THEN r->>'email' END,
                    CASE WHEN (r->>'external_access')::boolean
                         THEN COALESCE((r->>'ad_ok_until')::timestamptz, '-infinity'::timestamptz) END,
                    COALESCE((r->>'external_access')::boolean AND (r->>'paused')::boolean, false))
            ON CONFLICT (person_id) DO UPDATE SET generation = EXCLUDED.generation, display_name = EXCLUDED.display_name, active = EXCLUDED.active,
                external_access = EXCLUDED.external_access, login_lc = EXCLUDED.login_lc, email = EXCLUDED.email, ad_ok_until = EXCLUDED.ad_ok_until,
                paused = EXCLUDED.paused;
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
-- The pause enters the people line of the inventory (person_id, display_name, active, external_access, login_lc, email,
-- paused; TS twin personInventorySha): a pause, or its lifting, that never reached the edge is a hash mismatch the full
-- reconciliation repairs by publishing the card again. The rest of the body is that of [1b]; the rollback of this section
-- puts the [1b] body back.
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
                   x.person_id, x.display_name, x.active, x.external_access, x.login_lc, x.email, x.paused)::text, 'UTF8')), 'hex')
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

-- [E2]

-- [5]
-- Sign-in links (contracts/edge/links.md). Every external route lives under a secret link; the edge holds a replica of the
-- links made inside: the SHA-256 of the code only, never the code. Rows come only from inside, through the bridge, in one
-- generation-ordered call (login_links: issue, freeze, unfreeze, revocation, client kind change alike). edge-mcp and
-- edge-auth read a link only through functions, by the hash of the code in the path (one indexed read) or by its id;
-- neither reads a hash back.
CREATE TABLE IF NOT EXISTS edge_login_links (
    link_id         uuid PRIMARY KEY,
    kind            text NOT NULL,                     -- registry edge_login_links.kind: personal | team
    code_hash       bytea NOT NULL UNIQUE CHECK (octet_length(code_hash) = 32),
    state           text NOT NULL,                     -- registry edge_login_links.state: active | paused | frozen | revoked
    person_id       uuid,                              -- personal: the person the link signs in
    client_kind     text CHECK (client_kind ~ '^[a-z][a-z0-9_]{1,31}$'), -- team: the anchors' client kind
    source_networks cidr[] NOT NULL DEFAULT '{}' CHECK (cardinality(source_networks) <= 64),
    generation      bigint NOT NULL CHECK (generation >= 1),
    updated_at      timestamptz NOT NULL DEFAULT clock_timestamp(),
    CONSTRAINT edge_login_links_binding CHECK (
        (kind = 'personal' AND person_id IS NOT NULL AND client_kind IS NULL AND cardinality(source_networks) = 0)
        OR (kind <> 'personal' AND person_id IS NULL AND client_kind IS NOT NULL))
);
SELECT memory_check_extend('edge_login_links', 'edge_login_links_kind_check', 'kind', ARRAY['personal', 'team']);
SELECT memory_check_finish('edge_login_links', 'edge_login_links_kind_check');
SELECT memory_check_extend('edge_login_links', 'edge_login_links_state_check', 'state', ARRAY['active', 'paused', 'frozen', 'revoked']);
SELECT memory_check_finish('edge_login_links', 'edge_login_links_state_check');
ALTER TABLE edge_login_links OWNER TO edge_owner;
REVOKE ALL ON edge_login_links FROM PUBLIC;

-- The link a connection was made through: the edge checks it against the link of the path on every call. A connection
-- without a link (made before links existed) matches no path.
ALTER TABLE edge_connections ADD COLUMN IF NOT EXISTS link_id uuid;
CREATE INDEX IF NOT EXISTS edge_connections_link_idx ON edge_connections (link_id) WHERE state = 'active';
GRANT SELECT (link_id) ON edge_connections TO edge_mcp;

-- ---------------------------------------------------------------- reading a link (edge-mcp, edge-auth)
-- By the SHA-256 of the code in the path: exactly one indexed read, the row or nothing. The caller decides (kind letter,
-- state, source networks); a refusal writes nothing.
CREATE OR REPLACE FUNCTION edge_link_resolve(p_hash bytea)
RETURNS TABLE(link_id uuid, kind text, state text, person_id uuid, client_kind text, source_networks text[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT l.link_id, l.kind, l.state, l.person_id, l.client_kind, l.source_networks::text[]
      FROM edge_login_links l WHERE l.code_hash = p_hash;
$$;

-- By the link id (a sign-in transaction or a token names its link; the root fallback).
CREATE OR REPLACE FUNCTION edge_link_by_id(p_link uuid)
RETURNS TABLE(link_id uuid, kind text, state text, person_id uuid, client_kind text, source_networks text[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT l.link_id, l.kind, l.state, l.person_id, l.client_kind, l.source_networks::text[]
      FROM edge_login_links l WHERE l.link_id = p_link;
$$;

-- Active or paused team links of the given client kinds (the root authorization-server metadata: served while one exists
-- whose source rule the caller passes; a paused link still serves its existing connections, metadata included).
CREATE OR REPLACE FUNCTION edge_links_root(p_kinds text[])
RETURNS TABLE(link_id uuid, kind text, state text, person_id uuid, client_kind text, source_networks text[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT l.link_id, l.kind, l.state, l.person_id, l.client_kind, l.source_networks::text[]
      FROM edge_login_links l WHERE l.kind = 'team' AND l.state IN ('active', 'paused') AND l.client_kind = ANY (p_kinds)
     ORDER BY l.link_id LIMIT 1000;
$$;

-- ---------------------------------------------------------------- what dies with a link (links.md section 11)
-- The connections of a link are revoked and their tokens deleted; with p_sessions the sign-in sessions, transactions and
-- unused codes made through it are deleted too (schema login, e02-login.sql). p_client_kind: only the connections of
-- another client kind (a team link whose client kind changed). Returns the number of connections revoked. Called only by
-- edge_apply_login_links.
CREATE OR REPLACE FUNCTION edge_link_kill(p_link uuid, p_reason text, p_sessions boolean, p_client_kind text DEFAULT NULL) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    n int;
BEGIN
    UPDATE edge_connections c SET state = 'revoked', revoked_at = now(), revoked_reason = left(p_reason, 64)
     WHERE c.link_id = p_link AND c.state = 'active' AND (p_client_kind IS NULL OR c.client_kind <> p_client_kind);
    GET DIAGNOSTICS n = ROW_COUNT;
    DELETE FROM edge_tokens t USING edge_connections c
     WHERE t.connection_id = c.connection_id AND c.link_id = p_link AND c.state = 'revoked';
    IF p_sessions THEN
        IF to_regclass('login.sessions') IS NOT NULL THEN
            EXECUTE 'DELETE FROM login.sessions WHERE link_id = $1' USING p_link;
            EXECUTE 'DELETE FROM login.tx WHERE link_id = $1' USING p_link;
            EXECUTE 'DELETE FROM login.codes WHERE link_id = $1 AND used_at IS NULL' USING p_link;
        END IF;
    END IF;
    RETURN n;
END $$;

-- ---------------------------------------------------------------- rows from inside (call login_links)
-- {batch_id, items: [LoginLink]} (contracts/edge/link.schema.json, $defs.row). A row is applied only when its generation is
-- above the one the edge holds; a revoked link never becomes active again; a code hash held by another link is not taken
-- (the row is skipped as stale). What each change of a held link does (links.md section 11):
--   → paused  — (a team link) no new sign-in: the browser routes and registration answer "not found"; nothing else
--               changes, and paused → active changes nothing else either; a personal row that says paused is kept frozen;
--   → frozen  — every route answers "not found" (the readers refuse a link that is not active); connections and tokens stay;
--   → active  — (unfreeze) the link answers again;
--   → revoked — (reissue, removal) its connections revoked, their tokens deleted, its sign-in sessions, transactions and
--               unused codes deleted;
--   team row with another client kind — the connections of the former kind revoked, their tokens deleted.
-- A malformed row — any field absent, null where the kind needs it, of the wrong form, a network that is not one or is too
-- wide, the binding of its kind broken — or a row that would change the code hash or the person of a held link (a reissue
-- is always a new link) is NOT applied and is returned under "refused"; the rest of the batch is applied, so one bad row
-- never holds back a freeze or a revocation. A refused row of a held link still narrows its state (edge_login_link_narrow),
-- so a refusal never keeps a link alive here. Inside, a refused row is not delivered: the exporter sends it again with a
-- back-off and the reconciler raises login_links_undelivered.
CREATE OR REPLACE FUNCTION edge_login_link_problem(it jsonb) RETURNS text
LANGUAGE plpgsql IMMUTABLE SET search_path = public, pg_temp AS $$
DECLARE
    k text;
BEGIN
    IF it IS NULL OR jsonb_typeof(it) <> 'object' THEN RETURN 'row'; END IF;
    FOREACH k IN ARRAY ARRAY['link_id', 'kind', 'code_hash', 'state', 'person_id', 'client_kind', 'source_networks', 'generation'] LOOP
        IF NOT (it ? k) THEN RETURN 'absent:' || k; END IF;
    END LOOP;
    IF jsonb_typeof(it->'link_id') IS DISTINCT FROM 'string'
       OR (it->>'link_id') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN RETURN 'link_id'; END IF;
    IF (it->>'kind') IS NULL OR (it->>'kind') NOT IN ('personal', 'team') THEN RETURN 'kind'; END IF;
    IF (it->>'state') IS NULL OR (it->>'state') NOT IN ('active', 'paused', 'frozen', 'revoked') THEN RETURN 'state'; END IF;
    IF jsonb_typeof(it->'code_hash') IS DISTINCT FROM 'string' OR (it->>'code_hash') !~ '^[0-9a-f]{64}$' THEN RETURN 'code_hash'; END IF;
    IF jsonb_typeof(it->'generation') IS DISTINCT FROM 'number' OR (it->>'generation') !~ '^[1-9][0-9]{0,17}$' THEN RETURN 'generation'; END IF;
    IF jsonb_typeof(it->'source_networks') IS DISTINCT FROM 'array' OR jsonb_array_length(it->'source_networks') > 64 THEN RETURN 'source_networks'; END IF;
    IF (it->>'kind') = 'personal' THEN
        IF jsonb_typeof(it->'person_id') IS DISTINCT FROM 'string'
           OR (it->>'person_id') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN RETURN 'person_id'; END IF;
        IF jsonb_typeof(it->'client_kind') IS DISTINCT FROM 'null' OR jsonb_array_length(it->'source_networks') <> 0 THEN RETURN 'binding'; END IF;
    ELSE
        IF jsonb_typeof(it->'person_id') IS DISTINCT FROM 'null' THEN RETURN 'binding'; END IF;
        IF jsonb_typeof(it->'client_kind') IS DISTINCT FROM 'string' OR (it->>'client_kind') !~ '^[a-z][a-z0-9_]{1,31}$' THEN RETURN 'client_kind'; END IF;
    END IF;
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(it->'source_networks') x WHERE jsonb_typeof(x) IS DISTINCT FROM 'string') THEN RETURN 'source_networks'; END IF;
    RETURN NULL;
END $$;

-- A refused row whose link id and state can be read, of a link the edge holds: only a narrower state is taken (active →
-- paused → frozen → revoked; a personal link's paused is frozen), with what that state does (revoked kills); nothing else
-- of the row (hash, person, kind, client kind, networks, generation). Called only by edge_apply_login_links.
CREATE OR REPLACE FUNCTION edge_login_link_narrow(it jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    lid     uuid;
    cur     edge_login_links%ROWTYPE;
    v_state text;
    ord     CONSTANT text[] := ARRAY['active', 'paused', 'frozen', 'revoked'];
BEGIN
    IF jsonb_typeof(it) IS DISTINCT FROM 'object' OR jsonb_typeof(it->'link_id') IS DISTINCT FROM 'string'
       OR (it->>'link_id') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       OR jsonb_typeof(it->'state') IS DISTINCT FROM 'string' OR (it->>'state') NOT IN ('paused', 'frozen', 'revoked') THEN
        RETURN;
    END IF;
    lid := (it->>'link_id')::uuid;
    SELECT * INTO cur FROM edge_login_links l WHERE l.link_id = lid FOR UPDATE;
    IF cur.link_id IS NULL THEN
        RETURN;
    END IF;
    v_state := it->>'state';
    IF v_state = 'paused' AND cur.kind = 'personal' THEN
        v_state := 'frozen';
    END IF;
    IF array_position(ord, v_state) <= array_position(ord, cur.state) THEN
        RETURN;
    END IF;
    UPDATE edge_login_links SET state = v_state, updated_at = clock_timestamp() WHERE link_id = lid;
    IF v_state = 'revoked' THEN
        PERFORM edge_link_kill(lid, 'link_revoked', true);
    END IF;
END $$;

CREATE OR REPLACE FUNCTION edge_apply_login_links(p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    v_batch uuid := (p->>'batch_id')::uuid;
    prev    jsonb;
    it      jsonb;
    lid     uuid;
    g       bigint;
    cur     edge_login_links%ROWTYPE;
    v_kind  text;
    v_state text;
    v_hash  bytea;
    v_pers  uuid;
    v_ck    text;
    v_nets  cidr[];
    v_bad   text;
    applied text[] := '{}';
    stale   text[] := '{}';
    refused jsonb := '[]'::jsonb;
BEGIN
    IF jsonb_typeof(p->'items') IS DISTINCT FROM 'array' OR jsonb_array_length(p->'items') > 2000 THEN
        RAISE EXCEPTION 'edge: items — an array of at most 2000' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    prev := edge_batch_seen(v_batch, 'login_links');
    IF prev IS NOT NULL THEN
        RETURN prev;
    END IF;
    PERFORM edge_lock_ids(ARRAY(SELECT e->>'link_id' FROM jsonb_array_elements(p->'items') e
                                 WHERE jsonb_typeof(e) = 'object' AND (e->>'link_id') ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'));
    FOR it IN SELECT e FROM jsonb_array_elements(p->'items') e ORDER BY CASE WHEN jsonb_typeof(e) = 'object' THEN e->>'link_id' END LOOP
        v_bad := edge_login_link_problem(it);
        IF v_bad IS NULL THEN
            BEGIN
                v_nets := ARRAY(SELECT x::cidr FROM jsonb_array_elements_text(it->'source_networks') x);
            EXCEPTION WHEN others THEN
                v_bad := 'source_networks';
            END;
        END IF;
        IF v_bad IS NULL AND EXISTS (SELECT 1 FROM unnest(v_nets) x WHERE (family(x) = 4 AND masklen(x) < 8) OR (family(x) = 6 AND masklen(x) < 16)) THEN
            v_bad := 'source_networks';
        END IF;
        IF v_bad IS NOT NULL THEN
            refused := refused || jsonb_build_object('link_id', CASE WHEN jsonb_typeof(it) = 'object' THEN it->>'link_id' END, 'problem', v_bad);
            PERFORM edge_login_link_narrow(it);
            CONTINUE;
        END IF;
        lid := (it->>'link_id')::uuid;
        g := (it->>'generation')::bigint;
        v_kind := it->>'kind';
        v_state := it->>'state';
        v_hash := decode(it->>'code_hash', 'hex');
        v_pers := (it->>'person_id')::uuid;
        v_ck := it->>'client_kind';
        -- a personal link is never paused: such a row is kept frozen
        IF v_kind = 'personal' AND v_state = 'paused' THEN
            v_state := 'frozen';
        END IF;
        SELECT * INTO cur FROM edge_login_links l WHERE l.link_id = lid;
        IF cur.link_id IS NOT NULL AND (cur.code_hash IS DISTINCT FROM v_hash OR cur.person_id IS DISTINCT FROM v_pers) THEN
            refused := refused || jsonb_build_object('link_id', lid::text, 'problem', 'held_link_changed');
            PERFORM edge_login_link_narrow(it);
            CONTINUE;
        END IF;
        IF (cur.link_id IS NOT NULL AND g <= cur.generation)
           OR (cur.link_id IS NOT NULL AND cur.kind IS DISTINCT FROM v_kind)
           OR EXISTS (SELECT 1 FROM edge_login_links o WHERE o.code_hash = v_hash AND o.link_id <> lid) THEN
            stale := stale || lid::text;
            CONTINUE;
        END IF;
        IF cur.state = 'revoked' THEN
            v_state := 'revoked';
        END IF;
        INSERT INTO edge_login_links AS l (link_id, kind, code_hash, state, person_id, client_kind, source_networks, generation, updated_at)
        VALUES (lid, v_kind, v_hash, v_state, v_pers, v_ck, v_nets, g, clock_timestamp())
        ON CONFLICT (link_id) DO UPDATE SET state = EXCLUDED.state, client_kind = EXCLUDED.client_kind,
            source_networks = EXCLUDED.source_networks, generation = EXCLUDED.generation, updated_at = EXCLUDED.updated_at;
        IF v_state = 'revoked' THEN
            PERFORM edge_link_kill(lid, 'link_revoked', true);
        ELSIF v_kind = 'team' AND cur.link_id IS NOT NULL AND cur.client_kind IS DISTINCT FROM v_ck THEN
            PERFORM edge_link_kill(lid, 'link_client_kind', false, v_ck);
        END IF;
        applied := applied || lid::text;
    END LOOP;
    RETURN edge_batch_done(v_batch, 'login_links', jsonb_build_object('applied', to_jsonb(applied), 'skipped_stale', to_jsonb(stale),
        'refused', refused));
END $$;

-- ---------------------------------------------------------------- call gate: the link of the connection
-- The call gate of the sign-in part (the same reasons, the same row) and one more column, link_id, which edge-mcp compares
-- with the link of the path. A function of its own: edge_call_gate keeps its signature, so every part re-applies cleanly.
CREATE OR REPLACE FUNCTION edge_call_gate_link(p_hash bytea)
RETURNS TABLE(reason text, connection_id uuid, person_id uuid, client_id text, client_kind text, resource text, mfa_level text,
              created_at timestamptz, expires_at timestamptz, enabled boolean, age_ms bigint, theta_sec int, schema_ok boolean, link_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT g.reason, g.connection_id, g.person_id, g.client_id, g.client_kind, g.resource, g.mfa_level, g.created_at, g.expires_at,
           g.enabled, g.age_ms, g.theta_sec, g.schema_ok, c.link_id
      FROM edge_call_gate(p_hash) g
      LEFT JOIN edge_connections c ON c.connection_id = g.connection_id;
$$;

DO $$
DECLARE
    f regprocedure;
BEGIN
    FOR f IN SELECT p.oid::regprocedure FROM pg_proc p
              WHERE p.pronamespace = 'public'::regnamespace
                AND p.proname IN ('edge_link_resolve', 'edge_link_by_id', 'edge_links_root', 'edge_link_kill', 'edge_apply_login_links',
                                  'edge_call_gate_link', 'edge_login_link_problem', 'edge_login_link_narrow')
    LOOP
        EXECUTE format('ALTER FUNCTION %s OWNER TO edge_owner', f);
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', f);
    END LOOP;
END $$;

-- ---------------------------------------------------------------- privileges
-- edge_writer (the bridge): rows only through the apply function. edge_mcp and edge_auth: a link by hash or id,
-- never the table itself (no role reads a hash back); edge_auth also the root lookup.
GRANT EXECUTE ON FUNCTION edge_apply_login_links(jsonb) TO edge_writer;
GRANT EXECUTE ON FUNCTION edge_link_resolve(bytea), edge_link_by_id(uuid) TO edge_mcp, edge_auth;
GRANT EXECUTE ON FUNCTION edge_links_root(text[]) TO edge_auth;
GRANT EXECUTE ON FUNCTION edge_call_gate_link(bytea) TO edge_mcp;

-- Edge schema version: 5 — sign-in links. An edge build of the earlier version on this database (and a build with links on an
-- earlier database) answers edge_off: an old build would serve the former root routes, a new one would find no link table.
UPDATE edge_meta SET schema_version = greatest(schema_version, 5), updated_at = now() WHERE schema_version < 5;

-- Edge schema version: 7 — no table changes: the answers and settings of calls from outside that an edge of version 6
-- does not take (contracts/edge/calls.md 9.8, "Mixed versions of a meeting's answer": a meeting's id and path, the
-- participants' status and the mode checked; the action project_members of edge.c2_actions). An edge or bridge build of
-- version 6 on this database, or of this version on a database of 6, answers edge_off, so the two servers serve calls only
-- at one version. The bridge writes the expected version from the same constant (EDGE_SCHEMA_VERSION, @memory/wire/common).
-- Rollback: 7 → 6 (rollback/edge/e01-replica.7.down.sql), before the rollback of [4].
UPDATE edge_meta SET schema_version = greatest(schema_version, 7), updated_at = now() WHERE schema_version < 7;
