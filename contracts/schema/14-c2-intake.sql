
-- [P0]

-- [1a]

-- [1b]

-- [1c]

-- [1d]

-- [1e]

-- [1f]

-- [S2-3]

-- [4]

-- Calls from outside (contracts/edge/calls.md): the role of the executor, the record of calls, the inner counters and the
-- pause of an account. Control database; re-runnable.

-- ---------------------------------------------------------------- the executor's role
DO $$
BEGIN
    IF (SELECT rolsuper FROM pg_roles WHERE rolname = current_user) THEN
        LOCK TABLE pg_catalog.pg_authid IN SHARE ROW EXCLUSIVE MODE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'memory_callexec') THEN
        CREATE ROLE memory_callexec NOLOGIN;
    END IF;
    COMMENT ON ROLE memory_callexec IS 'Executor of calls from outside: its heartbeat and the view of its settings, nothing else';
END $$;

-- The settings the executor reads: the switches of the lane (writing from outside, search by meaning from outside), its
-- operational values, the daily quotas and the address of the relay it pulls calls from.
CREATE OR REPLACE VIEW v_callexec_settings WITH (security_barrier = true) AS
SELECT s.instance_id, s.key, s.value, s.updated_at
  FROM settings s
 WHERE s.category = 'edge' AND NOT s.secret
   AND s.key IN ('c2_enabled', 'c2_actions', 'c2_pause', 'calls_wait_sec', 'calls_body_max_mib', 'calls_upload_link_sec', 'quota_daily', 'bridge_url', 'search_semantic');
REVOKE ALL ON v_callexec_settings FROM PUBLIC;
GRANT SELECT ON v_callexec_settings TO memory_callexec;
GRANT EXECUTE ON FUNCTION service_heartbeat(text, text, text, jsonb, text) TO memory_callexec;

-- ---------------------------------------------------------------- the record of calls (at most once)
-- One row per call id, written by the gateway before the call runs. A refusal is recorded too: an id is spent at its
-- first sight. result holds the filtered answer and is cleared 24 hours after finished_at; the row goes after 7 days.
CREATE TABLE IF NOT EXISTS edge_calls (
    id             uuid PRIMARY KEY,
    instance_id    text NOT NULL REFERENCES instances(id),
    connection_id  uuid NOT NULL,
    person_id      uuid,
    tool           text CHECK (tool ~ '^memory_[a-z_]{1,40}$'),
    request_sha256 bytea NOT NULL CHECK (octet_length(request_sha256) = 32),
    state          text NOT NULL,
    runner         uuid NOT NULL,
    verdict        text,
    code           text CHECK (code ~ '^[a-z0-9_]{1,64}$'),
    result         jsonb CHECK (result IS NULL OR octet_length(result::text) <= 262144),
    units          int NOT NULL DEFAULT 0 CHECK (units >= 0),
    bytes          bigint NOT NULL DEFAULT 0 CHECK (bytes >= 0),
    received_at    timestamptz NOT NULL DEFAULT now(),
    finished_at    timestamptz,
    CONSTRAINT edge_calls_finished CHECK ((state = 'running') = (finished_at IS NULL)),
    CONSTRAINT edge_calls_verdict_state CHECK ((state = 'done' OR state = 'not_run') = (verdict IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS edge_calls_connection_idx ON edge_calls (connection_id, received_at);
CREATE INDEX IF NOT EXISTS edge_calls_running_idx ON edge_calls (received_at) WHERE state = 'running';
CREATE INDEX IF NOT EXISTS edge_calls_finished_idx ON edge_calls (finished_at) WHERE finished_at IS NOT NULL;
SELECT memory_check_extend('edge_calls', 'edge_calls_state_check', 'state', ARRAY['running', 'done', 'not_run', 'unknown']);
SELECT memory_check_finish('edge_calls', 'edge_calls_state_check');
SELECT memory_check_extend('edge_calls', 'edge_calls_verdict_check', 'verdict', ARRAY['done', 'refused', 'retry']);
SELECT memory_check_finish('edge_calls', 'edge_calls_verdict_check');
GRANT SELECT, INSERT, UPDATE, DELETE ON edge_calls TO memory_gateway;
GRANT SELECT (person_id) ON edge_calls TO memory_test_purge;

-- ---------------------------------------------------------------- inner counters of calls from outside
-- Per person and clock hour: the daily quota kinds (items, bytes) and the pause counters (deletions, changes). day is
-- the date of the hour in the zone of edge.quota_daily.tz, so the daily sums follow the same day as the edge.
CREATE TABLE IF NOT EXISTS edge_call_counters (
    instance_id text NOT NULL REFERENCES instances(id),
    person_id   uuid NOT NULL,
    hour        timestamptz NOT NULL,
    day         date NOT NULL,
    items       int NOT NULL DEFAULT 0 CHECK (items >= 0),
    bytes       bigint NOT NULL DEFAULT 0 CHECK (bytes >= 0),
    deletes     int NOT NULL DEFAULT 0 CHECK (deletes >= 0),
    changes     int NOT NULL DEFAULT 0 CHECK (changes >= 0),
    PRIMARY KEY (person_id, hour),
    CONSTRAINT edge_call_counters_hour CHECK (hour = date_trunc('hour', hour))
);
CREATE INDEX IF NOT EXISTS edge_call_counters_day_idx ON edge_call_counters (person_id, day);
GRANT SELECT, INSERT, UPDATE, DELETE ON edge_call_counters TO memory_gateway;
GRANT SELECT (person_id) ON edge_call_counters TO memory_test_purge;
-- participants looked up for an answer with their statuses (edge.meeting_statuses), against the daily budget of a person
ALTER TABLE edge_call_counters ADD COLUMN IF NOT EXISTS lookups int NOT NULL DEFAULT 0 CHECK (lookups >= 0);

-- ---------------------------------------------------------------- consent recorded on the one-time grant
ALTER TABLE edge_grants ADD COLUMN IF NOT EXISTS consent_version smallint CHECK (consent_version BETWEEN 1 AND 2);

-- ---------------------------------------------------------------- the pause of an account (13.2)
-- Not a switch-off: the directory sweep neither sets nor clears it; only external_access_resume clears it.
ALTER TABLE external_access ADD COLUMN IF NOT EXISTS paused_at timestamptz;
ALTER TABLE external_access ADD COLUMN IF NOT EXISTS pause_reason text;
SELECT memory_check_extend('external_access', 'external_access_pause_reason_check', 'pause_reason', ARRAY['c2_volume']);
SELECT memory_check_finish('external_access', 'external_access_pause_reason_check');
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'external_access'::regclass AND conname = 'external_access_paused') THEN
        ALTER TABLE external_access ADD CONSTRAINT external_access_paused CHECK ((paused_at IS NULL) = (pause_reason IS NULL));
    END IF;
END $$;

-- Pauses the account; true when this call paused it (false: no row, or already paused).
CREATE OR REPLACE FUNCTION external_access_pause(p_person uuid, p_reason text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    n int;
BEGIN
    UPDATE external_access SET paused_at = now(), pause_reason = p_reason, updated_at = now()
     WHERE person_id = p_person AND paused_at IS NULL;
    GET DIAGNOSTICS n = ROW_COUNT;
    -- step 2: the person's card goes to the edge again, now with paused (v_people_paused)
    IF n > 0 AND to_regprocedure('edge_enqueue(text, text, uuid[], text, jsonb)') IS NOT NULL AND to_regprocedure('edge_ref_live(text, uuid[])') IS NOT NULL THEN
        PERFORM edge_enqueue('publish', 'person', edge_ref_live('person', ARRAY[p_person]), 'meta_change');
    END IF;
    RETURN n > 0;
END $$;

-- Lifts the pause; the counters of calls from outside start from zero. True when a pause was lifted.
CREATE OR REPLACE FUNCTION external_access_resume(p_person uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    n int;
BEGIN
    UPDATE external_access SET paused_at = NULL, pause_reason = NULL, updated_at = now()
     WHERE person_id = p_person AND paused_at IS NOT NULL;
    GET DIAGNOSTICS n = ROW_COUNT;
    IF n > 0 THEN
        DELETE FROM edge_call_counters WHERE person_id = p_person;
        -- the card goes to the edge again without paused: the connections work again
        IF to_regprocedure('edge_enqueue(text, text, uuid[], text, jsonb)') IS NOT NULL AND to_regprocedure('edge_ref_live(text, uuid[])') IS NOT NULL THEN
            PERFORM edge_enqueue('publish', 'person', edge_ref_live('person', ARRAY[p_person]), 'meta_change');
        END IF;
    END IF;
    RETURN n > 0;
END $$;
REVOKE ALL ON FUNCTION external_access_pause(uuid, text), external_access_resume(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION external_access_pause(uuid, text), external_access_resume(uuid) TO memory_gateway;

-- Closing the perimeter closes writing (calls.md 12.2): turning sign-in or the export off, or emptying the actions,
-- while writing from outside is on turns edge.c2_enabled off in the same transaction. Such a change is not refused
-- (security-mode.ts gateWouldBreak leaves these two conditions to this trigger); every other weakening still is.
CREATE OR REPLACE FUNCTION settings_c2_close() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    v jsonb := COALESCE(NEW.value, NEW.default_value);
BEGIN
    IF (NEW.key IN ('login_enabled', 'export_enabled') AND v IS DISTINCT FROM 'true'::jsonb)
       OR (NEW.key = 'c2_actions' AND (jsonb_typeof(v) IS DISTINCT FROM 'array' OR jsonb_array_length(v) = 0)) THEN
        UPDATE settings SET value = 'false'::jsonb, updated_at = now(), updated_by = NEW.updated_by
         WHERE instance_id = NEW.instance_id AND category = 'edge' AND key = 'c2_enabled' AND COALESCE(value, default_value) = 'true'::jsonb;
    END IF;
    RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION settings_c2_close() FROM PUBLIC;
CREATE OR REPLACE TRIGGER settings_c2_close AFTER INSERT OR UPDATE OF value ON settings FOR EACH ROW
    WHEN (NEW.category = 'edge' AND NEW.key IN ('login_enabled', 'export_enabled', 'c2_actions'))
    EXECUTE FUNCTION settings_c2_close();

-- The mails of the pause (calls.md 13.2): to the person when calls from outside paused the account, and when it is lifted.
SELECT memory_check_extend('external_notices', 'external_notices_kind_check', 'kind', ARRAY['external_paused', 'external_resumed']);
SELECT memory_check_finish('external_notices', 'external_notices_kind_check');

-- The pause for the people export (calls.md 13.2 step 2): one row per person with "External access" on, as
-- v_people_ad_until. The exporter joins it by person_id into the edge_people row as `paused` (export-store readRefs;
-- external_access_pause and external_access_resume queue the card); the edge suspends the person's connections while it is
-- true (edge_call_gate reason `paused`, e01 [4]). Not a switch-off: external_access stays true.
CREATE OR REPLACE VIEW v_people_paused WITH (security_barrier) AS
SELECT ea.person_id, (ea.paused_at IS NOT NULL) AS paused
  FROM external_access ea
  JOIN people p ON p.id = ea.person_id AND p.active
 WHERE ea.enabled_at IS NOT NULL AND ea.disabled_at IS NULL;
ALTER VIEW v_people_paused OWNER TO memory_edge_views;
REVOKE ALL ON v_people_paused FROM PUBLIC;
GRANT SELECT ON v_people_paused TO memory_exporter;

-- The reconciler recomputes can_write_open of the rights projection by its own SQL, by the rule v_edge_projection (10)
-- computes it with (edge-sync reconcile-sql.ts; calls.md 15): the two columns of that rule it did not read before.
GRANT SELECT (notebook) ON people TO memory_reconciler;
GRANT SELECT (default_class) ON spaces TO memory_reconciler;

-- [E2]

-- [5]
