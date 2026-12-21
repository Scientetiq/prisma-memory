-- Meeting connectors that a person connects with their own provider account (built-in kinds with an OAuth provider):
-- the grant record and the token store of one connection, and the two functions through which the workers reach the
-- store. Applied after 19-local-factor.sql and before the seed, on every run (install and upgrade). Every statement here
-- is re-runnable; nothing here changes a value an installation already stores. In a sandbox without connectors (no 17)
-- the two tables and their privileges are skipped with a NOTICE; the two functions and their privileges are created all
-- the same (their bodies reach the tables only when called, and a call fails there).
--
-- connector_oauth_grants: the current grant of a connection; no secret. generation rises by one with every change of the
--   grant (an authorisation completed, the tokens dropped, the owner found inactive at a pull's start), and each such
--   change also clears the connection's run lease: every write of a pull to the connector row needs that lease.
--   scopes_asked and scopes_granted — what the authorisation asked and what the provider granted; granted_at — the
--   database clock of the transaction that completed the grant. All three are NULL after the tokens were dropped.
-- connector_oauth_secrets: the refresh token of the grant (name refresh) and the one pending authorisation (name attempt:
--   its state, PKCE verifier and the scopes it asks, valid until expires_at), each encrypted with the settings keyring as
--   a connector secret is ({"ct","iv"}, enc_kid beside it). No access token is stored, and connector_secrets holds none
--   of these rows, so the ordinary loader of a connection's secrets and a connector's test read no token; the
--   preparation of a pull of such a connection reads the refresh row only through connector_oauth_begin below.
-- Rights: the gateway alone reads and writes both tables (memory_admin_plane has its rights as a member of it; the
--   deletion of a connection needs them); the workers read the grant record and reach the token store only through the
--   two functions below. The workers can write the lease columns of connectors: the functions fix when the workers' code
--   reads and stores a token, they are no barrier against that role. The privileges of both tables are set whole on
--   every apply; the base file's grant on all tables runs once per database, before these tables exist.
DO $oc_tables$
BEGIN
    IF to_regclass('connectors') IS NULL THEN
        RAISE NOTICE '20: no connectors table, the meeting connectors are skipped';
        RETURN;
    END IF;
    CREATE TABLE IF NOT EXISTS connector_oauth_grants (
        connector_id   uuid        PRIMARY KEY REFERENCES connectors(id) ON DELETE CASCADE,
        generation     bigint      NOT NULL CONSTRAINT connector_oauth_grants_generation_check CHECK (generation > 0),
        scopes_asked   text[],
        scopes_granted text[],
        granted_at     timestamptz,
        updated_at     timestamptz NOT NULL DEFAULT now()
    );
    COMMENT ON TABLE connector_oauth_grants IS 'The grant of a connection to a provider account: generation, the scopes asked and granted, when it was completed; no secret';
    CREATE TABLE IF NOT EXISTS connector_oauth_secrets (
        connector_id uuid        NOT NULL REFERENCES connectors(id) ON DELETE CASCADE,
        name         text        NOT NULL CONSTRAINT connector_oauth_secrets_name_check CHECK (name IN ('refresh', 'attempt')),
        enc_kid      text        NOT NULL,
        value        jsonb       NOT NULL CONSTRAINT connector_oauth_secrets_value_check CHECK (jsonb_typeof(value) = 'object'),
        expires_at   timestamptz,
        updated_at   timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (connector_id, name),
        CONSTRAINT connector_oauth_secrets_expiry_check CHECK ((name = 'attempt') = (expires_at IS NOT NULL))
    );
    COMMENT ON TABLE connector_oauth_secrets IS 'Encrypted tokens of a connection to a provider account (settings keyring): the refresh token and the pending authorisation; never the access token';
    -- the privileges are set whole on every apply: first everything is revoked, then the reviewed grants
    REVOKE ALL ON connector_oauth_grants, connector_oauth_secrets FROM PUBLIC, memory_gateway, memory_worker;
    GRANT SELECT, INSERT, UPDATE, DELETE ON connector_oauth_grants, connector_oauth_secrets TO memory_gateway;
    GRANT SELECT ON connector_oauth_grants TO memory_worker;
END $oc_tables$;

-- connector_oauth_begin: the start of a pull of such a connection, called by the workers with the run's lease and the
-- fallback of the consent version, as a statement of its own outside a transaction block. It locks the connector row and
-- reads it, takes the clock once, then reads in one statement, from one snapshot, the owner's row, the row of the
-- setting meetings.consent_version of the connector's instance and the pending authorisation. It answers one row; the
-- first case that applies decides:
--   revoked          the status is revoked, whoever holds the lease; nothing changes;
--   lease_lost       no such row, or the lease is not p_lease, or it is not later than the clock; nothing changes;
--   not_active       another status than active; the lease is cleared, nothing else;
--   owner_inactive   the owner's row is absent, not active, or a demo person: the tokens are dropped (both rows of the
--                    store; the generation raised and the scopes and granted_at cleared where a record exists), the lease
--                    is cleared, the status becomes revoked with last_error oauth_owner_inactive;
--   consent_outdated the connection's consent version is not the effective one: the lease is cleared, the status becomes
--                    needs_reconfirm with last_error consent_outdated;
--   attempt_pending  an authorisation is pending and has not expired by the clock: the lease is cleared and the next run
--                    is moved to that authorisation's expiry;
--   ok               nothing changes; the record's generation, granted scopes and granted_at and the refresh row as
--                    stored (NULL where absent) are returned. Every other outcome returns NULL in those columns.
-- The effective consent version follows the gateway's reading of that setting's row: its value when that is a JSON
-- string that is not empty; its default_value when a value of another type is stored; p_consent_default when there is
-- no row, no value, an empty one, or no default_value where one is needed. Every writer of the pending authorisation
-- locks the connector row first, so it cannot change while this function holds the lock.
CREATE OR REPLACE FUNCTION connector_oauth_begin(p_connector uuid, p_lease text, p_consent_default text)
RETURNS TABLE (outcome text, generation bigint, scopes_granted text[], granted_at timestamptz, enc_kid text, value jsonb)
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $oc_begin$
#variable_conflict use_column
DECLARE
    v_found          boolean;
    v_status         text;
    v_lease_by       text;
    v_lease_until    timestamptz;
    v_owner          uuid;
    v_instance       text;
    v_consent        text;
    v_now            timestamptz;
    v_owner_active   boolean;
    v_setting_value  jsonb;
    v_setting_default jsonb;
    v_attempt_until  timestamptz;
    v_effective      text;
BEGIN
    IF p_connector IS NULL OR p_lease IS NULL OR p_consent_default IS NULL THEN
        RAISE EXCEPTION USING ERRCODE = 'null_value_not_allowed', MESSAGE = 'connector_oauth_begin: an argument is NULL';
    END IF;
    SELECT c.status, c.lease_by, c.lease_until, c.owner_id, c.instance_id, c.consent_version
      INTO v_status, v_lease_by, v_lease_until, v_owner, v_instance, v_consent
      FROM connectors c WHERE c.id = p_connector FOR UPDATE;
    v_found := FOUND;
    v_now := clock_timestamp();
    SELECT (p.id IS NOT NULL AND p.active AND (p.attrs->>'demo') IS DISTINCT FROM 'true'), s.value, s.default_value, a.expires_at
      INTO v_owner_active, v_setting_value, v_setting_default, v_attempt_until
      FROM (SELECT 1) AS one
      LEFT JOIN people p ON p.id = v_owner AND p.instance_id = v_instance
      LEFT JOIN settings s ON s.instance_id = v_instance AND s.category = 'meetings' AND s.key = 'consent_version'
      LEFT JOIN connector_oauth_secrets a ON a.connector_id = p_connector AND a.name = 'attempt';

    IF v_found AND v_status = 'revoked' THEN
        RETURN QUERY SELECT 'revoked'::text, NULL::bigint, NULL::text[], NULL::timestamptz, NULL::text, NULL::jsonb;
        RETURN;
    END IF;
    IF NOT v_found OR v_lease_by IS DISTINCT FROM p_lease OR v_lease_until IS NULL OR v_lease_until <= v_now THEN
        RETURN QUERY SELECT 'lease_lost'::text, NULL::bigint, NULL::text[], NULL::timestamptz, NULL::text, NULL::jsonb;
        RETURN;
    END IF;
    IF v_status <> 'active' THEN
        UPDATE connectors SET lease_by = NULL, lease_until = NULL WHERE id = p_connector;
        RETURN QUERY SELECT 'not_active'::text, NULL::bigint, NULL::text[], NULL::timestamptz, NULL::text, NULL::jsonb;
        RETURN;
    END IF;
    IF NOT v_owner_active THEN
        DELETE FROM connector_oauth_secrets WHERE connector_id = p_connector;
        UPDATE connector_oauth_grants
           SET generation = generation + 1, scopes_asked = NULL, scopes_granted = NULL, granted_at = NULL, updated_at = now()
         WHERE connector_id = p_connector;
        UPDATE connectors
           SET status = 'revoked', last_error = 'oauth_owner_inactive', lease_by = NULL, lease_until = NULL, updated_at = now()
         WHERE id = p_connector;
        RETURN QUERY SELECT 'owner_inactive'::text, NULL::bigint, NULL::text[], NULL::timestamptz, NULL::text, NULL::jsonb;
        RETURN;
    END IF;
    v_effective := CASE
        WHEN v_setting_value IS NULL OR jsonb_typeof(v_setting_value) = 'null' THEN p_consent_default
        WHEN jsonb_typeof(v_setting_value) = 'string' THEN NULLIF(v_setting_value #>> '{}', '')
        WHEN v_setting_default IS NULL OR jsonb_typeof(v_setting_default) = 'null' THEN p_consent_default
        ELSE v_setting_default #>> '{}'
    END;
    v_effective := COALESCE(v_effective, p_consent_default);
    IF v_consent IS DISTINCT FROM v_effective THEN
        UPDATE connectors
           SET status = 'needs_reconfirm', last_error = 'consent_outdated', lease_by = NULL, lease_until = NULL, updated_at = now()
         WHERE id = p_connector;
        RETURN QUERY SELECT 'consent_outdated'::text, NULL::bigint, NULL::text[], NULL::timestamptz, NULL::text, NULL::jsonb;
        RETURN;
    END IF;
    IF v_attempt_until IS NOT NULL AND v_attempt_until > v_now THEN
        UPDATE connectors SET lease_by = NULL, lease_until = NULL, next_run_at = v_attempt_until WHERE id = p_connector;
        RETURN QUERY SELECT 'attempt_pending'::text, NULL::bigint, NULL::text[], NULL::timestamptz, NULL::text, NULL::jsonb;
        RETURN;
    END IF;
    RETURN QUERY
        SELECT 'ok'::text, g.generation, g.scopes_granted, g.granted_at, r.enc_kid, r.value
          FROM (SELECT 1) AS one
          LEFT JOIN connector_oauth_grants g ON g.connector_id = p_connector
          LEFT JOIN connector_oauth_secrets r ON r.connector_id = p_connector AND r.name = 'refresh';
END $oc_begin$;
REVOKE ALL ON FUNCTION connector_oauth_begin(uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION connector_oauth_begin(uuid, text, text) TO memory_worker;

-- connector_oauth_refresh_replace: a rotation inside the grant. After a renewal that brought a new refresh token the
-- workers store it here (ciphertext made by the caller). It answers true and replaces the row (p_connector, refresh) when
-- the caller holds the live lease (lease_by = p_lease, lease_until later than the clock), the grant record has the
-- generation p_generation, and the row holds exactly p_if_enc_kid and p_if_value; otherwise false and nothing changes.
-- The status is not among its conditions. It inserts and deletes nothing, writes no other row and changes neither the
-- generation nor the lease.
CREATE OR REPLACE FUNCTION connector_oauth_refresh_replace(p_connector uuid, p_generation bigint, p_lease text,
                                                           p_if_enc_kid text, p_if_value jsonb, p_enc_kid text, p_value jsonb)
RETURNS boolean
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $oc_replace$
DECLARE
    v_lease_by    text;
    v_lease_until timestamptz;
    v_now         timestamptz;
BEGIN
    IF p_connector IS NULL OR p_generation IS NULL OR p_lease IS NULL OR p_if_enc_kid IS NULL OR p_if_value IS NULL
       OR p_enc_kid IS NULL OR p_value IS NULL THEN
        RAISE EXCEPTION USING ERRCODE = 'null_value_not_allowed', MESSAGE = 'connector_oauth_refresh_replace: an argument is NULL';
    END IF;
    SELECT c.lease_by, c.lease_until INTO v_lease_by, v_lease_until FROM connectors c WHERE c.id = p_connector FOR UPDATE;
    IF NOT FOUND THEN
        RETURN false;
    END IF;
    v_now := clock_timestamp();
    IF v_lease_by IS DISTINCT FROM p_lease OR v_lease_until IS NULL OR v_lease_until <= v_now THEN
        RETURN false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM connector_oauth_grants g WHERE g.connector_id = p_connector AND g.generation = p_generation) THEN
        RETURN false;
    END IF;
    UPDATE connector_oauth_secrets s SET enc_kid = p_enc_kid, value = p_value, updated_at = v_now
     WHERE s.connector_id = p_connector AND s.name = 'refresh' AND s.enc_kid = p_if_enc_kid AND s.value = p_if_value;
    RETURN FOUND;
END $oc_replace$;
REVOKE ALL ON FUNCTION connector_oauth_refresh_replace(uuid, bigint, text, text, jsonb, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION connector_oauth_refresh_replace(uuid, bigint, text, text, jsonb, text, jsonb) TO memory_worker;
