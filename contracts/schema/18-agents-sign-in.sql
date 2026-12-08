-- Sign-in from outside without a directory: the password for agents (contracts/edge/login-check.md).
-- Applied after 17-basic-tails.sql and before the seed, on every run (install and upgrade). Every statement here is
-- re-runnable; nothing here changes a value an installation already stores.

-- The variant of the outside password, as the signed edge anchors state it (password_source): 'directory' or 'agents';
-- NULL — the document does not state it, which is read as 'directory'. Written with the row by whoever applies the edge
-- anchors (the loader, mfa_anchor_floor_applied); a row of the inner anchors never carries it. The database functions of
-- the agents variant read it from the newest applied edge row (agents_variant_applied): no setting can move it.
ALTER TABLE anchors_applied ADD COLUMN IF NOT EXISTS password_source text;
SELECT memory_check_extend('anchors_applied', 'anchors_applied_password_source_check', 'password_source', ARRAY['directory', 'agents']);
SELECT memory_check_finish('anchors_applied', 'anchors_applied_password_source_check');
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'anchors_applied'::regclass AND conname = 'anchors_applied_password_source_kind_check') THEN
        ALTER TABLE anchors_applied ADD CONSTRAINT anchors_applied_password_source_kind_check
            CHECK (password_source IS NULL OR kind = 'edge');
    END IF;
END $$;

-- The newest applied edge anchors of the instance say 'agents'. False with no edge row, a row without the field or
-- a row that says 'directory'.
CREATE OR REPLACE FUNCTION agents_variant_applied(p_instance text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT COALESCE((SELECT a.password_source = 'agents' FROM anchors_applied a
                      WHERE a.instance_id = p_instance AND a.kind = 'edge' ORDER BY a.serial DESC LIMIT 1), false) $$;
REVOKE ALL ON FUNCTION agents_variant_applied(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION agents_variant_applied(text) TO memory_gateway, memory_authcheck;

-- The edge anchors applied with the variant they state: the twin of the six-argument function of 12-admin-plane.sql for a
-- document that states password_source. The same serial is accepted again only with the same document, the same factor
-- floor and the same variant.
CREATE OR REPLACE FUNCTION mfa_anchor_floor_applied(p_instance text, p_serial bigint, p_sha256 bytea, p_signers text[], p_floor text, p_via text,
                                                    p_password_source text)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    last_serial bigint;
    last_sha    bytea;
    last_floor  text;
    last_source text;
    n           int;
BEGIN
    IF p_instance IS NULL OR NOT EXISTS (SELECT 1 FROM instances WHERE id = p_instance) THEN
        RAISE EXCEPTION 'mfa_anchor_floor_applied: no such instance' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF p_serial IS NULL OR p_serial < 1 THEN
        RAISE EXCEPTION 'mfa_anchor_floor_applied: the anchors serial is an integer of at least 1' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF p_sha256 IS NULL OR octet_length(p_sha256) <> 32 THEN
        RAISE EXCEPTION 'mfa_anchor_floor_applied: the document sha256 is 32 bytes' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF p_signers IS NULL OR cardinality(p_signers) NOT BETWEEN 1 AND 16
       OR EXISTS (SELECT 1 FROM unnest(p_signers) s WHERE s IS NULL OR s !~ '^SHA256:[A-Za-z0-9+/=_-]{1,100}$') THEN
        RAISE EXCEPTION 'mfa_anchor_floor_applied: signers — from 1 to 16 fingerprints SHA256:…' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF p_floor IS NULL THEN
        RAISE EXCEPTION 'mfa_anchor_floor_applied: the mode floor is required (off, optional, required)' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF p_password_source IS NULL OR p_password_source NOT IN ('directory', 'agents') THEN
        RAISE EXCEPTION 'mfa_anchor_floor_applied: the password source is directory or agents' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    PERFORM pg_advisory_xact_lock(hashtext('mfa_anchor_floor_applied'), hashtext(p_instance));
    SELECT a.serial, a.sha256, a.mfa_mode_min, a.password_source INTO last_serial, last_sha, last_floor, last_source FROM anchors_applied a
     WHERE a.instance_id = p_instance AND a.kind = 'edge' ORDER BY a.serial DESC LIMIT 1;
    IF last_serial IS NOT NULL AND p_serial < last_serial THEN
        RAISE EXCEPTION 'anchors_rollback: edge anchors serial % is older than the applied one (%)', p_serial, last_serial USING ERRCODE = 'check_violation';
    END IF;
    IF last_serial IS DISTINCT FROM p_serial THEN
        INSERT INTO anchors_applied (instance_id, kind, serial, sha256, signers, applied_via, mfa_mode_min, password_source)
        VALUES (p_instance, 'edge', p_serial, p_sha256, p_signers, p_via, p_floor, p_password_source)
        ON CONFLICT (instance_id, kind, serial) DO NOTHING;
        GET DIAGNOSTICS n = ROW_COUNT;
        IF n > 0 THEN
            RETURN true;
        END IF;
        SELECT a.sha256, a.mfa_mode_min, a.password_source INTO last_sha, last_floor, last_source FROM anchors_applied a
         WHERE a.instance_id = p_instance AND a.kind = 'edge' AND a.serial = p_serial;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'anchors_state: the edge anchors row with serial % was neither written nor found', p_serial USING ERRCODE = 'check_violation';
        END IF;
    END IF;
    IF last_sha IS DISTINCT FROM p_sha256 THEN
        RAISE EXCEPTION 'anchors_serial_reused: serial % has already been applied with a different document', p_serial USING ERRCODE = 'check_violation';
    END IF;
    IF last_floor IS DISTINCT FROM p_floor THEN
        RAISE EXCEPTION 'anchors_floor_mismatch: document serial % has mode floor %, not %', p_serial, COALESCE(last_floor, 'not set'), p_floor
              USING ERRCODE = 'check_violation';
    END IF;
    IF last_source IS DISTINCT FROM p_password_source THEN
        RAISE EXCEPTION 'anchors_floor_mismatch: document serial % has password source %, not %', p_serial, COALESCE(last_source, 'not set'), p_password_source
              USING ERRCODE = 'check_violation';
    END IF;
    RETURN false;
END $$;
REVOKE ALL ON FUNCTION mfa_anchor_floor_applied(text, bigint, bytea, text[], text, text, text) FROM PUBLIC, memory_authcheck;
GRANT EXECUTE ON FUNCTION mfa_anchor_floor_applied(text, bigint, bytea, text[], text, text, text) TO memory_gateway;

-- The password for agents: one row per person, made at the person's first "show" in the workplace. The password is 20
-- symbols of a 32-symbol alphabet (100 random bits) that the product generates; the person never chooses it.
--   verifier   — hex sha256("memory-agent-password-v1|" || person_id || "|" || the normalised password): a fast hash is
--                enough for 100 random bits, and the person id inside makes a row copied to another person useless;
--   sealed     — the copy the workplace shows again, sealed by the gateway with the settings keyring ({ct, iv} of
--                AES-256-GCM, the person id bound into the sealed text), the key id beside it;
--   version    — 1 for the first password, one more for each replacement.
-- Who reads what: the check service reads one person's verifier through authcheck_agent_verifier and nothing else; the
-- gateway reads every column except the verifier and writes only through agent_password_set, which ends the person's
-- outside sessions, grants and connections in the same transaction as a replacement. No other role has any right.
-- No foreign key to people (as local_credentials): a row of a person who is gone or inactive admits nobody, because
-- every reader joins people.
CREATE TABLE IF NOT EXISTS agent_passwords (
    person_id   uuid        PRIMARY KEY,
    instance_id text        NOT NULL,
    verifier    text        NOT NULL CONSTRAINT agent_passwords_verifier_check CHECK (verifier ~ '^[0-9a-f]{64}$'),
    sealed      jsonb       NOT NULL,
    sealed_kid  text        NOT NULL CONSTRAINT agent_passwords_sealed_kid_check CHECK (sealed_kid ~ '^(app-v1|cred-[0-9]{1,6})$'),
    version     int         NOT NULL CONSTRAINT agent_passwords_version_check CHECK (version >= 1),
    created_at  timestamptz NOT NULL DEFAULT now(),
    rotated_at  timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT agent_passwords_sealed_check CHECK (
        CASE WHEN jsonb_typeof(sealed) = 'object'
             THEN COALESCE(jsonb_typeof(sealed -> 'ct') = 'string' AND jsonb_typeof(sealed -> 'iv') = 'string'
                           AND sealed - 'ct' - 'iv' = '{}'::jsonb AND octet_length(sealed::text) <= 512, false)
             ELSE false END)
);
COMMENT ON TABLE agent_passwords IS 'The password for agents of a person: its verifier for the check service and a sealed copy the workplace shows; never the password itself';

-- How many times the check service read a verifier, per day: a bulk read leaves a number the gateway can see.
CREATE TABLE IF NOT EXISTS agent_verifier_reads (
    instance_id text NOT NULL,
    day         date NOT NULL,
    reads       bigint NOT NULL DEFAULT 0 CONSTRAINT agent_verifier_reads_reads_check CHECK (reads >= 0),
    PRIMARY KEY (instance_id, day)
);
COMMENT ON TABLE agent_verifier_reads IS 'Calls of authcheck_agent_verifier per day (each call counts, answered or refused)';

-- The time of each person's newest workplace sign-in, for the idle rule of the local sweep: no session token, no
-- address, no browser, only the person and a time.
CREATE OR REPLACE VIEW v_authcheck_workplace_signin WITH (security_barrier = true) AS
SELECT s.person_id, s.instance_id, max(COALESCE(s.auth_time, s.created_at)) AS signed_in_at
  FROM user_sessions s
 GROUP BY s.person_id, s.instance_id;

-- A person the agents variant may let in from outside, as the database itself sees it (no caller's word): the newest
-- applied edge anchors say agents, the directory is not enabled, the card is active and neither a demo persona nor a
-- showcase login, the person has no verified active directory identity, and their own account, if they have one, is not
-- switched off. External access (the row) is checked by each caller in its own way.
CREATE OR REPLACE FUNCTION agents_person_eligible(p_person uuid, p_instance text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT p_person IS NOT NULL AND p_instance IS NOT NULL
       AND agents_variant_applied(p_instance)
       AND NOT EXISTS (SELECT 1 FROM settings s WHERE s.instance_id = p_instance AND s.category = 'ldap' AND s.key = 'enabled'
                          AND COALESCE(s.value, s.default_value) = 'true'::jsonb)
       AND EXISTS (SELECT 1 FROM people p WHERE p.id = p_person AND p.instance_id = p_instance AND p.active
                      AND COALESCE(p.attrs->>'demo', '') <> 'true' AND lower(p.login) <> ALL (tp_showcase_logins()))
       AND NOT EXISTS (SELECT 1 FROM person_identities i WHERE i.person_id = p_person AND i.system = 'ad' AND i.verified AND i.active)
       AND NOT EXISTS (SELECT 1 FROM local_credentials c WHERE c.person_id = p_person AND c.disabled_at IS NOT NULL) $$;
REVOKE ALL ON FUNCTION agents_person_eligible(uuid, text) FROM PUBLIC;
-- the gateway lists whom the panel may admit without a directory by the same rule (edge-admin.ts, GET /external/people)
GRANT EXECUTE ON FUNCTION agents_person_eligible(uuid, text) TO memory_gateway;

-- The verifier of ONE person for the check service, only while that person may sign in from outside with a password for
-- agents: eligible as above, and the external_access row is on. Never the sealed copy. Every call — answered or not —
-- adds one to today's agent_verifier_reads.
CREATE OR REPLACE FUNCTION authcheck_agent_verifier(p_person uuid, p_instance text)
RETURNS TABLE(verifier text, version int, rotated_at timestamptz)
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
    IF p_instance IS NOT NULL AND EXISTS (SELECT 1 FROM instances WHERE id = p_instance) THEN
        INSERT INTO agent_verifier_reads (instance_id, day, reads) VALUES (p_instance, (now() AT TIME ZONE 'UTC')::date, 1)
        ON CONFLICT (instance_id, day) DO UPDATE SET reads = agent_verifier_reads.reads + 1;
    END IF;
    IF NOT agents_person_eligible(p_person, p_instance)
       OR NOT EXISTS (SELECT 1 FROM external_access e WHERE e.person_id = p_person AND e.instance_id = p_instance
                         AND e.enabled_at IS NOT NULL AND e.disabled_at IS NULL) THEN
        RETURN;
    END IF;
    RETURN QUERY SELECT a.verifier, a.version, a.rotated_at FROM agent_passwords a
                  WHERE a.person_id = p_person AND a.instance_id = p_instance;
END $$;
REVOKE ALL ON FUNCTION authcheck_agent_verifier(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION authcheck_agent_verifier(uuid, text) TO memory_authcheck;

-- What the local sweep of the check service needs about one person, as the database sees it: whether the person is
-- eligible (agents_person_eligible), whether their own account is switched off, and when the password for agents in
-- force was made (NULL — none). Never the verifier or the sealed copy, and no verifier read is counted: the sweep looks at
-- every row on each pass, a sign-in reads one verifier.
CREATE OR REPLACE FUNCTION authcheck_agents_state(p_person uuid, p_instance text)
RETURNS TABLE(eligible boolean, own_account_off boolean, rotated_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT agents_person_eligible(p_person, p_instance),
           EXISTS (SELECT 1 FROM local_credentials c WHERE c.person_id = p_person AND c.disabled_at IS NOT NULL),
           (SELECT a.rotated_at FROM agent_passwords a WHERE a.person_id = p_person AND a.instance_id = p_instance) $$;
REVOKE ALL ON FUNCTION authcheck_agents_state(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION authcheck_agents_state(uuid, text) TO memory_authcheck;

-- The one writer of agent_passwords. p_expect_version NULL: the first password, written only while the person has none
-- (two first "shows" at once make one row; the loser reads the winner's). A number: a replacement, written only over that
-- version, with version + 1 — and in the same transaction every outside session, grant, ticket and connection of the
-- person ends (edge_revoke_person_do), so a renewal that leaves the agents connected cannot be written. Refused unless the
-- person is eligible (agents_person_eligible). Answers whether it wrote, the version in force and how many outside
-- connections it ended.
-- A sign-in racing a renewal: the function holds the person's password lock (an advisory lock on
-- 'agent-password:' || person) for its whole transaction; the check service takes the same lock shared in the
-- transaction that writes a session and reads the password in force again under it. So either the renewal commits first
-- and the sign-in sees the new password and writes nothing, or the session commits first and the renewal, which waited,
-- ends it: the revocation has no time bound (p_before NULL) — everything of the person outside existing when it runs,
-- whatever clock wrote it.
CREATE OR REPLACE FUNCTION agent_password_set(p_person uuid, p_instance text, p_verifier text, p_sealed jsonb, p_kid text, p_expect_version int)
RETURNS TABLE(written boolean, version int, disconnected int)
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    n int;
    v int;
    cut int := 0;
BEGIN
    IF p_verifier IS NULL OR p_verifier !~ '^[0-9a-f]{64}$' OR p_sealed IS NULL OR p_kid IS NULL THEN
        RAISE EXCEPTION 'agent_password_set: a verifier, a sealed copy and its key id are required' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF NOT agents_person_eligible(p_person, p_instance) THEN
        RAISE EXCEPTION 'agent_password_set: this person cannot have a password for agents here' USING ERRCODE = 'insufficient_privilege';
    END IF;
    PERFORM pg_advisory_xact_lock(hashtextextended('agent-password:' || p_person::text, 0));
    PERFORM 1 FROM people p WHERE p.id = p_person FOR UPDATE;
    IF p_expect_version IS NULL THEN
        INSERT INTO agent_passwords (person_id, instance_id, verifier, sealed, sealed_kid, version, created_at, rotated_at)
        VALUES (p_person, p_instance, p_verifier, p_sealed, p_kid, 1, now(), now())
        ON CONFLICT (person_id) DO NOTHING;
        GET DIAGNOSTICS n = ROW_COUNT;
        SELECT a.version INTO v FROM agent_passwords a WHERE a.person_id = p_person;
        RETURN QUERY SELECT n > 0, v, 0;
        RETURN;
    END IF;
    UPDATE agent_passwords a SET verifier = p_verifier, sealed = p_sealed, sealed_kid = p_kid, version = a.version + 1, rotated_at = now()
     WHERE a.person_id = p_person AND a.instance_id = p_instance AND a.version = p_expect_version
    RETURNING a.version INTO v;
    GET DIAGNOSTICS n = ROW_COUNT;
    IF n = 0 THEN
        SELECT a.version INTO v FROM agent_passwords a WHERE a.person_id = p_person;
        RETURN QUERY SELECT false, v, 0;
        RETURN;
    END IF;
    cut := edge_revoke_person_do(p_person, 'agent_password_changed', NULL, false);
    RETURN QUERY SELECT true, v, cut;
END $$;
REVOKE ALL ON FUNCTION agent_password_set(uuid, text, text, jsonb, text, int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION agent_password_set(uuid, text, text, jsonb, text, int) TO memory_gateway;

-- Admission without a directory. external_access.first_confirm gains 'default' (every active account, while
-- edge.agents_admit_default is on) and 'admin' (an administrator in the panel while it is off).
SELECT memory_check_extend('external_access', 'external_access_first_confirm_check', 'first_confirm', ARRAY['default', 'admin']);
SELECT memory_check_finish('external_access', 'external_access_first_confirm_check');

-- The admission both functions share. Sign-in from outside is on for the instance and the person is eligible
-- (agents_person_eligible); p_default also needs edge.agents_admit_default on. It makes a row, or switches back on only a
-- row the sweep switched off itself (disabled_by 'auto' with a sweep code) — never one the person, an administrator or
-- support switched off, and never a compromise. Returns whether a row was made or switched on.
CREATE OR REPLACE FUNCTION external_access_agents_admit(p_person uuid, p_instance text, p_how text, p_session uuid) RETURNS boolean
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    n int;
    v_first boolean;
BEGIN
    IF p_person IS NULL OR p_instance IS NULL OR p_how NOT IN ('default', 'admin') THEN
        RAISE EXCEPTION 'external_access_agents_admit: a person, an instance and default or admin are required' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM settings s WHERE s.instance_id = p_instance AND s.category = 'edge' AND s.key = 'login_enabled'
                      AND COALESCE(s.value, s.default_value) = 'true'::jsonb) THEN
        RETURN false;
    END IF;
    IF p_how = 'default' AND NOT EXISTS (SELECT 1 FROM settings s WHERE s.instance_id = p_instance AND s.category = 'edge' AND s.key = 'agents_admit_default'
                                            AND COALESCE(s.value, s.default_value) = 'true'::jsonb) THEN
        RETURN false;
    END IF;
    PERFORM 1 FROM people p WHERE p.id = p_person AND p.instance_id = p_instance FOR UPDATE;
    IF NOT agents_person_eligible(p_person, p_instance) THEN
        RETURN false;
    END IF;
    v_first := NOT EXISTS (SELECT 1 FROM external_access e WHERE e.person_id = p_person);
    INSERT INTO external_access (person_id, instance_id, enabled_at, enabled_session_id, first_enabled_at, first_confirm, ad_ok, updated_at)
    VALUES (p_person, p_instance, now(), p_session, now(), p_how, false, now())
    ON CONFLICT (person_id) DO UPDATE
       SET enabled_at = now(), enabled_session_id = p_session, disabled_at = NULL, disabled_by = NULL, disabled_code = NULL,
           ad_ok = false, ad_checked_at = NULL, updated_at = now(),
           first_enabled_at = COALESCE(external_access.first_enabled_at, now()),
           first_confirm = COALESCE(external_access.first_confirm, p_how)
     WHERE external_access.instance_id = p_instance AND external_access.disabled_at IS NOT NULL AND external_access.disabled_by = 'auto'
       AND external_access.disabled_code = ANY (external_access_sweep_codes());
    GET DIAGNOSTICS n = ROW_COUNT;
    -- the default admission leaves its audit event here, written by the database and not by the caller; the panel's
    -- admission is recorded by the gateway route with the administrator who made it
    IF n > 0 AND p_how = 'default' AND EXISTS (SELECT 1 FROM audit_spool_types t WHERE t.source = session_user AND t.event_type = 'external') THEN
        INSERT INTO audit_spool (instance_id, event_type, details)
        VALUES (p_instance, 'external', jsonb_build_object('op', 'default_admit', 'person_id', p_person, 'why', 'default', 'first', v_first));
    END IF;
    RETURN n > 0;
END $$;
REVOKE ALL ON FUNCTION external_access_agents_admit(uuid, text, text, uuid) FROM PUBLIC;

-- Every active account is admitted while edge.agents_admit_default is on: the local sweep of the check service offers each
-- candidate, the database decides.
CREATE OR REPLACE FUNCTION external_access_default_admit(p_person uuid, p_instance text) RETURNS boolean
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
    RETURN external_access_agents_admit(p_person, p_instance, 'default', NULL);
END $$;
REVOKE ALL ON FUNCTION external_access_default_admit(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION external_access_default_admit(uuid, text) TO memory_authcheck;

-- The administrators' rule of the check service (packages/authcheck/src/v9.ts adminWithoutWebauthn), as the database
-- sees it: a memory administrator in the advanced mode is barred from outside unless admin.webauthn_required is on and
-- they hold at least admin.webauthn_min_keys active keys bound to a device (no row — 1; a value outside 1–10 — 10). In
-- basic it bars nobody. The sweep switches such a person off (admin_no_webauthn); the panel's admission refuses them.
CREATE OR REPLACE FUNCTION agents_admin_without_webauthn(p_person uuid, p_instance text) RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    v_required boolean;
    v_min jsonb;
    v_found boolean;
    v_need int;
    v_keys int;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM v_memory_admins m WHERE m.person_id = p_person) THEN RETURN false; END IF;
    IF security_mode(p_instance) = 'basic' THEN RETURN false; END IF;
    SELECT COALESCE(s.value, s.default_value) = 'true'::jsonb INTO v_required
      FROM settings s WHERE s.instance_id = p_instance AND s.category = 'admin' AND s.key = 'webauthn_required';
    IF v_required IS NOT TRUE THEN RETURN true; END IF;
    SELECT COALESCE(s.value, s.default_value) INTO v_min
      FROM settings s WHERE s.instance_id = p_instance AND s.category = 'admin' AND s.key = 'webauthn_min_keys';
    v_found := FOUND;
    v_need := CASE WHEN NOT v_found THEN 1
                   WHEN jsonb_typeof(v_min) = 'number' AND (v_min #>> '{}')::numeric BETWEEN 1 AND 10
                        AND (v_min #>> '{}')::numeric = trunc((v_min #>> '{}')::numeric) THEN (v_min #>> '{}')::int
                   ELSE 10 END;
    SELECT count(*)::int INTO v_keys FROM admin_webauthn_credentials w
     WHERE w.person_id = p_person AND w.disabled_at IS NULL AND w.backup_eligible IS FALSE;
    RETURN v_keys < v_need;
END $$;
REVOKE ALL ON FUNCTION agents_admin_without_webauthn(uuid, text) FROM PUBLIC;

-- The panel admits one person while the default is off (the route demands a personal session and refuses the
-- administrator's own row): the shared admission, never an administrator the administrators' rule bars, and the account
-- state confirmed at once (ad_ok, ad_checked_at) — the database has just made the sweep's eligibility check, so the
-- person can sign in from outside without waiting for the next sweep.
CREATE OR REPLACE FUNCTION external_access_admin_admit(p_person uuid, p_instance text, p_session uuid) RETURNS boolean
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
    IF p_person IS NULL OR p_instance IS NULL OR agents_admin_without_webauthn(p_person, p_instance) THEN RETURN false; END IF;
    IF NOT external_access_agents_admit(p_person, p_instance, 'admin', p_session) THEN RETURN false; END IF;
    UPDATE external_access SET ad_ok = true, ad_checked_at = now(), updated_at = now()
     WHERE person_id = p_person AND instance_id = p_instance AND enabled_at IS NOT NULL AND disabled_at IS NULL;
    RETURN true;
END $$;
REVOKE ALL ON FUNCTION external_access_admin_admit(uuid, text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION external_access_admin_admit(uuid, text, uuid) TO memory_gateway;

-- "Allow access from outside" of the panel without a directory (POST /external/people/:id/enable while the applied edge
-- anchors say agents): a person with no row, or a row the sweep switched off, is admitted (external_access_admin_admit);
-- a row an administrator or support switched off is switched on as with a directory (external_access_switch_on), only
-- while the person is eligible and not barred by the administrators' rule, with the account state confirmed at once.
-- Answers 'admitted', 'switched_on', or NULL when nothing changed.
CREATE OR REPLACE FUNCTION external_access_admin_enable(p_person uuid, p_instance text, p_session uuid) RETURNS text
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
    IF p_person IS NULL OR p_instance IS NULL OR NOT agents_variant_applied(p_instance) THEN RETURN NULL; END IF;
    IF external_access_admin_admit(p_person, p_instance, p_session) THEN RETURN 'admitted'; END IF;
    IF NOT agents_person_eligible(p_person, p_instance) OR agents_admin_without_webauthn(p_person, p_instance) THEN RETURN NULL; END IF;
    IF NOT external_access_switch_on(p_person, p_instance, ARRAY['admin', 'support'], NULL, p_session) THEN RETURN NULL; END IF;
    UPDATE external_access SET ad_ok = true, ad_checked_at = now(), updated_at = now()
     WHERE person_id = p_person AND instance_id = p_instance AND enabled_at IS NOT NULL AND disabled_at IS NULL;
    RETURN 'switched_on';
END $$;
REVOKE ALL ON FUNCTION external_access_admin_enable(uuid, text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION external_access_admin_enable(uuid, text, uuid) TO memory_gateway;

-- "Turn off access from outside" of the panel for a person WITHOUT a row while the applied edge anchors say agents: an
-- off row (disabled_by the administrator, code 'admin'), so that neither the sweep's default admission nor
-- external_access_admin_admit lets the person in (both switch on only a row the sweep switched off); only the panel's
-- "allow" (external_access_admin_enable) lifts it. A person who has a row is turned off by external_access_disable.
CREATE OR REPLACE FUNCTION external_access_admin_off(p_person uuid, p_instance text, p_by text) RETURNS boolean
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    n int;
BEGIN
    IF p_by IS NULL OR char_length(p_by) NOT BETWEEN 1 AND 300 THEN
        RAISE EXCEPTION 'external_access_admin_off: who turned it off — 1–300 characters' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF p_person IS NULL OR p_instance IS NULL OR NOT agents_variant_applied(p_instance) THEN RETURN false; END IF;
    INSERT INTO external_access (person_id, instance_id, disabled_at, disabled_by, disabled_code, updated_at)
    SELECT p.id, p.instance_id, now(), p_by, 'admin', now() FROM people p WHERE p.id = p_person AND p.instance_id = p_instance
    ON CONFLICT (person_id) DO NOTHING;
    GET DIAGNOSTICS n = ROW_COUNT;
    RETURN n > 0;
END $$;
REVOKE ALL ON FUNCTION external_access_admin_off(uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION external_access_admin_off(uuid, text, text) TO memory_gateway;

-- Which of the listed people have an active second factor for the sign-in from outside. Only the person ids, never
-- a secret, a kind or a time (the gateway reads nothing of mfa_factors).
CREATE OR REPLACE FUNCTION mfa_factor_set(p_instance text, p_people uuid[]) RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT DISTINCT f.person_id FROM mfa_factors f JOIN people p ON p.id = f.person_id
     WHERE p.instance_id = p_instance AND f.person_id = ANY (p_people) AND f.activated_at IS NOT NULL AND f.disabled_at IS NULL $$;
REVOKE ALL ON FUNCTION mfa_factor_set(text, uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION mfa_factor_set(text, uuid[]) TO memory_gateway;

-- The notice to the person after "make a new password" (contracts/edge/notices.json): banner and e-mail.
SELECT memory_check_extend('external_notices', 'external_notices_kind_check', 'kind', ARRAY['agent_password_renewed']);
SELECT memory_check_finish('external_notices', 'external_notices_kind_check');

-- Privileges, set whole on every apply in one transaction: first everything is revoked (also what a repeated GRANT … ON
-- ALL TABLES of 01 gave), then the reviewed grants. The gateway reads every column of agent_passwords except the
-- verifier and writes nothing directly; the check service and every other role read nothing.
DO $agp_grants$
DECLARE
    r text;
BEGIN
    FOREACH r IN ARRAY ARRAY['PUBLIC', 'memory_gateway', 'memory_worker', 'memory_authcheck', 'memory_exporter', 'memory_intake',
                             'memory_reconciler', 'memory_edge_views', 'memory_probe', 'memory_admin_plane', 'memory_test_purge'] LOOP
        IF r = 'PUBLIC' OR EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
            EXECUTE format('REVOKE ALL ON agent_passwords, agent_verifier_reads, v_authcheck_workplace_signin FROM %s',
                           CASE WHEN r = 'PUBLIC' THEN 'PUBLIC' ELSE quote_ident(r) END);
        END IF;
    END LOOP;
    GRANT SELECT (person_id, instance_id, sealed, sealed_kid, version, created_at, rotated_at) ON agent_passwords TO memory_gateway;
    GRANT SELECT ON agent_verifier_reads TO memory_gateway;
    GRANT SELECT ON v_authcheck_workplace_signin TO memory_authcheck;
END $agp_grants$;

-- ---------------------------------------------------------------- the personal administrator without a directory
-- While the directory is not enabled (ldap.enabled not true) and the security mode is basic, a panel session is personal
-- when it is a local sign-in with the panel's own code (second_factor 'totp', never a recovery code), outside an emergency
-- window, of a login linked to an active card, and a live row of personal_admins names this login and this person. A row
-- is written and ended only by the functions below; it ends by itself when what it confirmed changes: the login's password
-- hash, its link to a person, its switch-off, its code secret (admin_totp), the login itself, or the directory is enabled.
-- Confirming one's own login from the panel is refused by the gateway route; the first confirmation is the server's
-- command line (via 'cli').
CREATE TABLE IF NOT EXISTS personal_admins (
    id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    instance_id   text        NOT NULL REFERENCES instances (id),
    login         text        NOT NULL,
    person_id     uuid        NOT NULL,
    confirmed_at  timestamptz NOT NULL DEFAULT now(),
    confirmed_by  text        NOT NULL CONSTRAINT personal_admins_confirmed_by_check CHECK (length(confirmed_by) BETWEEN 1 AND 200),
    via           text        NOT NULL CONSTRAINT personal_admins_via_check CHECK (via IN ('cli', 'panel')),
    ended_at      timestamptz,
    ended_why     text        CONSTRAINT personal_admins_ended_why_check
                              CHECK (ended_why IS NULL OR ended_why IN ('ended', 'password_changed', 'link_changed', 'disabled', 'code_changed',
                                                                        'login_removed', 'directory_enabled')),
    CONSTRAINT personal_admins_ended_check CHECK ((ended_at IS NULL) = (ended_why IS NULL))
);
COMMENT ON TABLE personal_admins IS 'Panel logins confirmed as personal administrators while there is no directory: who, which card, when, by whom and how; ended rows stay as history';
CREATE UNIQUE INDEX IF NOT EXISTS personal_admins_live_login ON personal_admins (login) WHERE ended_at IS NULL;

-- the directory is enabled: the rule does not hold, every live row of the instance ends
CREATE OR REPLACE FUNCTION personal_admins_directory_present(p_instance text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT EXISTS (SELECT 1 FROM settings s WHERE s.instance_id = p_instance AND s.category = 'ldap' AND s.key = 'enabled'
                      AND COALESCE(s.value, s.default_value) = 'true'::jsonb) $$;
REVOKE ALL ON FUNCTION personal_admins_directory_present(text) FROM PUBLIC;

-- Confirm a panel login as a personal administrator. Outcome: 'confirmed' (a row written), 'already' (a live row names
-- this login and its card), 'directory_present', 'advanced' (the rule holds only in basic) or 'not_ready' with what is
-- missing out of enabled (the login exists and is not switched off), linked_person (linked to an active ordinary card),
-- own_code (the login's own code is set up).
CREATE OR REPLACE FUNCTION personal_admin_confirm(p_login text, p_instance text, p_by text, p_via text)
RETURNS TABLE(outcome text, missing text[], person_id uuid)
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    u record;
    miss text[] := '{}';
BEGIN
    IF p_login IS NULL OR p_instance IS NULL OR p_by IS NULL OR p_via NOT IN ('cli', 'panel') THEN
        RAISE EXCEPTION 'personal_admin_confirm: a login, an instance, who confirms and cli or panel are required' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF personal_admins_directory_present(p_instance) THEN RETURN QUERY SELECT 'directory_present'::text, '{}'::text[], NULL::uuid; RETURN; END IF;
    IF security_mode(p_instance) <> 'basic' THEN RETURN QUERY SELECT 'advanced'::text, '{}'::text[], NULL::uuid; RETURN; END IF;
    SELECT au.login, au.person_id, au.disabled_at INTO u FROM admin_users au WHERE au.login = p_login AND au.instance_id = p_instance FOR UPDATE;
    IF NOT FOUND OR u.disabled_at IS NOT NULL THEN miss := miss || 'enabled'::text; END IF;
    IF NOT FOUND OR u.person_id IS NULL OR NOT EXISTS (SELECT 1 FROM people p WHERE p.id = u.person_id AND p.instance_id = p_instance AND p.active
                                                          AND COALESCE(p.attrs->>'demo', '') <> 'true') THEN
        miss := miss || 'linked_person'::text;
    END IF;
    -- the code row it checks is locked after the login's row (and after the reads of FOUND, which PERFORM sets): a code
    -- replaced meanwhile waits for this confirmation, and its change then ends the row written here (personal_admins_end_on_code)
    PERFORM 1 FROM admin_totp t WHERE t.login = p_login AND t.instance_id = p_instance FOR UPDATE;
    IF NOT EXISTS (SELECT 1 FROM admin_totp t WHERE t.login = p_login AND t.instance_id = p_instance AND t.status = 'active') THEN
        miss := miss || 'own_code'::text;
    END IF;
    IF cardinality(miss) > 0 THEN RETURN QUERY SELECT 'not_ready'::text, miss, NULL::uuid; RETURN; END IF;
    IF EXISTS (SELECT 1 FROM personal_admins a WHERE a.login = p_login AND a.person_id = u.person_id AND a.ended_at IS NULL) THEN
        RETURN QUERY SELECT 'already'::text, '{}'::text[], u.person_id; RETURN;
    END IF;
    UPDATE personal_admins a SET ended_at = now(), ended_why = 'link_changed' WHERE a.login = p_login AND a.ended_at IS NULL;
    INSERT INTO personal_admins (instance_id, login, person_id, confirmed_by, via) VALUES (p_instance, p_login, u.person_id, left(p_by, 200), p_via);
    RETURN QUERY SELECT 'confirmed'::text, '{}'::text[], u.person_id;
END $$;
-- only the administrator plane confirms or ends (the gateway calls both through its administrator-plane connection)
REVOKE ALL ON FUNCTION personal_admin_confirm(text, text, text, text) FROM PUBLIC, memory_gateway;
GRANT EXECUTE ON FUNCTION personal_admin_confirm(text, text, text, text) TO memory_admin_plane;

-- End the live row of a login (true when one was ended).
CREATE OR REPLACE FUNCTION personal_admin_end(p_login text, p_instance text, p_why text) RETURNS boolean
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    n int;
BEGIN
    IF p_login IS NULL OR p_instance IS NULL THEN
        RAISE EXCEPTION 'personal_admin_end: a login and an instance are required' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    UPDATE personal_admins a SET ended_at = now(), ended_why = COALESCE(p_why, 'ended')
     WHERE a.login = p_login AND a.instance_id = p_instance AND a.ended_at IS NULL;
    GET DIAGNOSTICS n = ROW_COUNT;
    RETURN n > 0;
END $$;
REVOKE ALL ON FUNCTION personal_admin_end(text, text, text) FROM PUBLIC, memory_gateway;
GRANT EXECUTE ON FUNCTION personal_admin_end(text, text, text) TO memory_admin_plane;

-- Whether one live panel session is personal now (the gateway asks on every request of a local session). A session that
-- began before the newest ending of one of this login's rows is never personal again; before the first confirmation of a
-- login there is no ended row, and a session made then becomes personal at its next request.
CREATE OR REPLACE FUNCTION personal_admin_session(p_session uuid, p_instance text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
    SELECT p_session IS NOT NULL AND p_instance IS NOT NULL
       AND NOT personal_admins_directory_present(p_instance)
       AND security_mode(p_instance) = 'basic'
       AND EXISTS (
           SELECT 1 FROM admin_sessions s
             JOIN admin_users u ON u.login = s.local_login AND u.instance_id = s.instance_id
             JOIN people p ON p.id = u.person_id
             JOIN personal_admins a ON a.login = u.login AND a.person_id = u.person_id AND a.instance_id = s.instance_id AND a.ended_at IS NULL
            WHERE s.id = p_session AND s.instance_id = p_instance AND s.revoked_at IS NULL
              AND s.auth_method = 'local' AND s.breakglass_window_id IS NULL AND s.second_factor = 'totp'
              AND s.person_id IS NOT DISTINCT FROM u.person_id AND u.disabled_at IS NULL
              AND p.active AND COALESCE(p.attrs->>'demo', '') <> 'true'
              AND NOT EXISTS (SELECT 1 FROM personal_admins e WHERE e.login = u.login AND e.instance_id = s.instance_id
                                 AND e.ended_at IS NOT NULL AND e.ended_at >= s.created_at)) $$;
REVOKE ALL ON FUNCTION personal_admin_session(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION personal_admin_session(uuid, text) TO memory_gateway, memory_admin_plane;

-- The confirmation covers the credentials it saw: a change of the login's password hash, link, switch-off or the login
-- itself ends its row; so does a change of its code secret, and enabling the directory ends every row of the instance.
CREATE OR REPLACE FUNCTION personal_admins_end_on_login() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    why text;
BEGIN
    IF TG_OP = 'DELETE' THEN
        UPDATE personal_admins SET ended_at = now(), ended_why = 'login_removed' WHERE login = OLD.login AND ended_at IS NULL;
        RETURN OLD;
    END IF;
    why := CASE WHEN NEW.login IS DISTINCT FROM OLD.login THEN 'login_removed'
                WHEN NEW.person_id IS DISTINCT FROM OLD.person_id THEN 'link_changed'
                WHEN NEW.disabled_at IS DISTINCT FROM OLD.disabled_at AND NEW.disabled_at IS NOT NULL THEN 'disabled'
                WHEN NEW.password_hash IS DISTINCT FROM OLD.password_hash THEN 'password_changed' END;
    IF why IS NOT NULL THEN
        UPDATE personal_admins SET ended_at = now(), ended_why = why WHERE login = OLD.login AND ended_at IS NULL;
    END IF;
    RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION personal_admins_end_on_login() FROM PUBLIC;
DROP TRIGGER IF EXISTS personal_admins_end_on_login ON admin_users;
CREATE TRIGGER personal_admins_end_on_login AFTER UPDATE OR DELETE ON admin_users FOR EACH ROW EXECUTE FUNCTION personal_admins_end_on_login();

CREATE OR REPLACE FUNCTION personal_admins_end_on_code() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        UPDATE personal_admins SET ended_at = now(), ended_why = 'code_changed' WHERE login = OLD.login AND ended_at IS NULL;
        RETURN OLD;
    END IF;
    IF TG_OP = 'INSERT' OR NEW.secret_enc IS DISTINCT FROM OLD.secret_enc OR NEW.status IS DISTINCT FROM OLD.status OR NEW.login IS DISTINCT FROM OLD.login THEN
        UPDATE personal_admins SET ended_at = now(), ended_why = 'code_changed' WHERE login = NEW.login AND ended_at IS NULL;
        IF TG_OP = 'UPDATE' AND NEW.login IS DISTINCT FROM OLD.login THEN
            UPDATE personal_admins SET ended_at = now(), ended_why = 'code_changed' WHERE login = OLD.login AND ended_at IS NULL;
        END IF;
    END IF;
    RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION personal_admins_end_on_code() FROM PUBLIC;
DROP TRIGGER IF EXISTS personal_admins_end_on_code ON admin_totp;
CREATE TRIGGER personal_admins_end_on_code AFTER INSERT OR UPDATE OR DELETE ON admin_totp FOR EACH ROW EXECUTE FUNCTION personal_admins_end_on_code();

CREATE OR REPLACE FUNCTION personal_admins_end_on_directory() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
    IF NEW.category = 'ldap' AND NEW.key = 'enabled' AND COALESCE(NEW.value, NEW.default_value) = 'true'::jsonb THEN
        UPDATE personal_admins SET ended_at = now(), ended_why = 'directory_enabled' WHERE instance_id = NEW.instance_id AND ended_at IS NULL;
    END IF;
    RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION personal_admins_end_on_directory() FROM PUBLIC;
DROP TRIGGER IF EXISTS personal_admins_end_on_directory ON settings;
CREATE TRIGGER personal_admins_end_on_directory AFTER INSERT OR UPDATE ON settings FOR EACH ROW EXECUTE FUNCTION personal_admins_end_on_directory();

DO $pa_grants$
DECLARE
    r text;
BEGIN
    FOREACH r IN ARRAY ARRAY['PUBLIC', 'memory_gateway', 'memory_worker', 'memory_authcheck', 'memory_exporter', 'memory_intake',
                             'memory_reconciler', 'memory_edge_views', 'memory_probe', 'memory_admin_plane', 'memory_test_purge'] LOOP
        IF r = 'PUBLIC' OR EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
            EXECUTE format('REVOKE ALL ON personal_admins FROM %s', CASE WHEN r = 'PUBLIC' THEN 'PUBLIC' ELSE quote_ident(r) END);
        END IF;
    END LOOP;
    GRANT SELECT ON personal_admins TO memory_gateway, memory_admin_plane;
END $pa_grants$;

-- The server's way out of a lost phone (memory-admin outside-factor reset): a reset request of the action mfa.factor_reset,
-- decided basic_auto and executed now, for the sign-in check to consume in the same reset the panel uses. Only without a
-- directory and in basic (the gateway also checks that the signed variant is agents); no session is made: the request
-- names the person as requester, a fresh session id that matches no session, and requested_local 'cli'. Outcome:
-- 'approved' with the request and the person, 'not_found', 'directory_present' or 'advanced'.
CREATE OR REPLACE FUNCTION outside_factor_reset_cli(p_instance text, p_login text)
RETURNS TABLE(outcome text, person_id uuid, approval_id uuid)
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
    v_person uuid;
    v_matches int;
    v_id uuid := gen_random_uuid();
    v_subject bytea;
BEGIN
    IF p_instance IS NULL OR p_login IS NULL OR length(p_login) NOT BETWEEN 1 AND 320 THEN
        RAISE EXCEPTION 'outside_factor_reset_cli: an instance and a login are required' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF personal_admins_directory_present(p_instance) THEN RETURN QUERY SELECT 'directory_present'::text, NULL::uuid, NULL::uuid; RETURN; END IF;
    IF security_mode(p_instance) <> 'basic' THEN RETURN QUERY SELECT 'advanced'::text, NULL::uuid, NULL::uuid; RETURN; END IF;
    -- the login is matched without case: two people whose logins differ only in case are not guessed between
    SELECT count(*), min(p.id::text)::uuid INTO v_matches, v_person FROM people p WHERE lower(p.login) = lower(p_login) AND p.instance_id = p_instance;
    IF v_matches > 1 THEN RETURN QUERY SELECT 'ambiguous'::text, NULL::uuid, NULL::uuid; RETURN; END IF;
    IF v_person IS NULL THEN RETURN QUERY SELECT 'not_found'::text, NULL::uuid, NULL::uuid; RETURN; END IF;
    v_subject := sha256(convert_to('mfa.factor_reset' || E'\n' || v_person::text, 'UTF8'));
    INSERT INTO admin_approvals (id, instance_id, action, summary, method, path, payload_hash, requested_by, requested_local,
                                 requested_session, requested_at, expires_at, decision, decided_at, executed_at, subject_hash)
    VALUES (v_id, p_instance, 'mfa.factor_reset', 'Reset the second factor for the sign-in from outside (server command line)',
            'POST', '/cli/outside-factor/reset', v_subject, v_person, 'cli', gen_random_uuid(), now(), now() + interval '5 minutes',
            'basic_auto', now(), now(), v_subject);
    RETURN QUERY SELECT 'approved'::text, v_person, v_id;
END $$;
REVOKE ALL ON FUNCTION outside_factor_reset_cli(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION outside_factor_reset_cli(text, text) TO memory_admin_plane;
