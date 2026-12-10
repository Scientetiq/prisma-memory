-- Second factor of the workplace sign-in by e-mail and password (local accounts: user_sessions.source = 'local').
-- Applied after 18-agents-sign-in.sql and before the seed, on every run (install and upgrade). Every statement here is
-- re-runnable; nothing here changes a value an installation already stores. A sandbox without local_credentials
-- (no 17) or without user_sessions skips the parts that need them with a NOTICE.
--
-- local_totp: one row per person with a local credential. The columns and checks of admin_totp (17-basic-tails.sql [SEC]):
--   secret_enc      — the secret encrypted with the settings keyring ({kid, ct, iv}); the plaintext names the purpose
--                     (the workplace factor) and the person id, so a row copied to another person, or a row of the
--                     administrators' factor, does not open;
--   status          — pending (a setup waits for its first code until pending_expires_at), active, or setup_required:
--                     an administrator reset the factor, the row keeps no secret, and the next sign-in asks for a setup
--                     whatever access.local_totp_required says;
--   required_at     — when an administrator's reset made a setup obligatory for this person; cleared when a factor is
--                     active again (a pending setup started from that state keeps it, and returns to setup_required
--                     when it dies);
--   next_*          — the replacement of an active factor: a new pending secret beside the active one, which keeps
--                     working until the new one is confirmed;
--   setup_*         — whose pending setup (or replacement) it is: the flow that began it (sign_in — the ticket and the
--                     handle of the sign-in; own — the person's own page), the workplace session that began it on the own
--                     page, and the SHA-256 of the password record verified when it began; a confirmation takes only the
--                     pending state of its own flow, session and password record;--   recovery_hashes — lowercase hex SHA-256 of the unused recovery codes (purpose and person id inside), each removed
--                     when used; bad_codes and locked_until — five wrong codes lock the factor for 15 minutes.
-- local_factor_grants: the setup ticket that a correct-password sign-in hands out while a factor must be set up, and
-- the confirmation handle that the start of that setup hands out. Only the SHA-256 of either is stored; a person has at
-- most one (the primary key); each is bound to the password record current when it was made (password_print — SHA-256
-- of local_credentials.password_hash), so a changed password, a disabled account or a reset factor leaves it unusable.
-- Only the gateway reads or writes both tables: the workers get nothing, even after 01 with its GRANT … ON ALL TABLES is
-- applied again (it runs before this file). Between such a repeated 01 and this file that grant reaches both tables, as it
-- reaches admin_totp until 17 runs; every executor applies this file after 17 on every run, which closes it.
-- No foreign key to local_credentials (as [ACC] and [LIM]: nothing references that table, and its rollback drops it):
-- every reader of both tables joins local_credentials and people, so a row of a person whose credential is gone or
-- disabled opens nothing. What a removed account leaves is removed with it, in the same transaction, by the triggers
-- below (lf_account_gone): a person removed takes their local credential, factor and grants and revokes their live
-- links; a local credential removed takes the factor and the grants and revokes the live links; a local credential
-- created takes whatever factor or grant a person id still had, so an identity created again starts without them.
-- user_sessions.second_factor: which factor opened a workplace session (NULL — none); set by the INSERT and never
-- changed, and only on a session of a local account (source = 'local').
DO $lf_tables$
BEGIN
    IF to_regclass('local_credentials') IS NULL THEN
        RAISE NOTICE '19: no local_credentials, the workplace factor is skipped';
        RETURN;
    END IF;
    CREATE TABLE IF NOT EXISTS local_totp (
        person_id          uuid        PRIMARY KEY,
        instance_id        text        NOT NULL,
        secret_enc        jsonb       CONSTRAINT local_totp_secret_enc_check CHECK (jsonb_typeof(secret_enc) = 'object'),
        status             text        NOT NULL CONSTRAINT local_totp_status_check CHECK (status IN ('pending', 'active', 'setup_required')),
        last_step          bigint,
        pending_expires_at timestamptz,
        activated_at       timestamptz,
        recovery_hashes    text[]      NOT NULL DEFAULT '{}',
        bad_codes          integer     NOT NULL DEFAULT 0 CONSTRAINT local_totp_bad_codes_check CHECK (bad_codes >= 0),
        locked_until       timestamptz,
        created_at         timestamptz NOT NULL DEFAULT now(),
        required_at        timestamptz,
        next_secret_enc    jsonb       CONSTRAINT local_totp_next_secret_enc_check CHECK (jsonb_typeof(next_secret_enc) = 'object'),
        next_expires_at    timestamptz,
        next_bad_codes     integer     NOT NULL DEFAULT 0 CONSTRAINT local_totp_next_bad_codes_check CHECK (next_bad_codes >= 0),
        setup_flow         text        CONSTRAINT local_totp_setup_flow_check CHECK (setup_flow IN ('sign_in', 'own')),
        setup_session      uuid,
        setup_print        bytea       CONSTRAINT local_totp_setup_print_check CHECK (octet_length(setup_print) = 32),
        CONSTRAINT local_totp_secret_check CHECK ((status = 'setup_required') = (secret_enc IS NULL)),
        CONSTRAINT local_totp_next_check CHECK (next_secret_enc IS NULL OR status = 'active'),
        CONSTRAINT local_totp_next_expiry_check CHECK ((next_secret_enc IS NULL) = (next_expires_at IS NULL)),
        CONSTRAINT local_totp_setup_check CHECK ((setup_flow IS NULL) = (setup_print IS NULL)
                                                 AND (setup_flow IS NOT DISTINCT FROM 'own') = (setup_session IS NOT NULL)
                                                 AND (setup_flow IS NULL OR status = 'pending' OR next_secret_enc IS NOT NULL))
    );
    COMMENT ON TABLE local_totp IS 'Second factor (TOTP) of the workplace sign-in of local accounts: encrypted secret, replay step, recovery code hashes, lock-out counter, the state an administrator''s reset leaves';
    CREATE TABLE IF NOT EXISTS local_factor_grants (
        person_id      uuid        PRIMARY KEY,
        instance_id    text        NOT NULL,
        kind           text        NOT NULL CONSTRAINT local_factor_grants_kind_check CHECK (kind IN ('setup_ticket', 'confirm_handle')),
        token_hash     bytea       NOT NULL CONSTRAINT local_factor_grants_token_hash_key UNIQUE
                                   CONSTRAINT local_factor_grants_token_hash_check CHECK (octet_length(token_hash) = 32),
        password_print bytea       NOT NULL CONSTRAINT local_factor_grants_password_print_check CHECK (octet_length(password_print) = 32),
        expires_at     timestamptz NOT NULL,
        created_at     timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT local_factor_grants_expiry_check CHECK (expires_at > created_at)
    );
    COMMENT ON TABLE local_factor_grants IS 'The setup ticket and the confirmation handle of the workplace factor: the SHA-256 of each, the password record it is bound to, the expiry';
    -- the privileges are set whole on every apply: first everything is revoked, also what a repeated GRANT … ON ALL
    -- TABLES of 01 gave, then the reviewed grants
    REVOKE ALL ON local_totp, local_factor_grants FROM PUBLIC, memory_gateway, memory_worker;
    GRANT SELECT, INSERT, UPDATE, DELETE ON local_totp, local_factor_grants TO memory_gateway;
END $lf_tables$;

CREATE OR REPLACE FUNCTION lf_session_factor_set_once() RETURNS trigger LANGUAGE plpgsql SET search_path = public, pg_temp AS $lf_fn$
BEGIN
    IF NEW.second_factor IS DISTINCT FROM OLD.second_factor THEN
        RAISE EXCEPTION USING ERRCODE = 'check_violation', CONSTRAINT = 'user_sessions_second_factor_set_once',
            MESSAGE = 'user_sessions.second_factor is set when the session is issued and never changed';
    END IF;
    RETURN NEW;
END $lf_fn$;
REVOKE ALL ON FUNCTION lf_session_factor_set_once() FROM PUBLIC;

-- The removal of a person or of a local account (and a local account created for a person id again): SECURITY DEFINER,
-- because whoever removes a person (the purge of test data among them) has no right on these tables; it touches only the
-- rows of that one person id. Nobody may call it directly.
CREATE OR REPLACE FUNCTION lf_account_gone() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $lf_gone$
DECLARE
    v_person uuid;
BEGIN
    IF TG_TABLE_NAME = 'people' THEN
        v_person := OLD.id;
    ELSIF TG_OP = 'INSERT' THEN
        v_person := NEW.person_id;
    ELSE
        v_person := OLD.person_id;
    END IF;
    DELETE FROM local_factor_grants WHERE person_id = v_person;
    DELETE FROM local_totp WHERE person_id = v_person;
    IF TG_TABLE_NAME = 'people' THEN
        DELETE FROM local_credentials WHERE person_id = v_person;
    END IF;
    IF TG_OP = 'DELETE' THEN
        UPDATE auth_links SET revoked_at = now() WHERE person_id = v_person AND used_at IS NULL AND revoked_at IS NULL;
    END IF;
    RETURN NULL;
END $lf_gone$;
REVOKE ALL ON FUNCTION lf_account_gone() FROM PUBLIC;

DO $lf_gone$
BEGIN
    IF to_regclass('local_totp') IS NULL OR to_regclass('local_credentials') IS NULL OR to_regclass('auth_links') IS NULL OR to_regclass('people') IS NULL THEN
        RAISE NOTICE '19: no local accounts, the removal triggers of the workplace factor are skipped';
        RETURN;
    END IF;
    DROP TRIGGER IF EXISTS people_local_account_gone ON people;
    CREATE TRIGGER people_local_account_gone AFTER DELETE ON people FOR EACH ROW EXECUTE FUNCTION lf_account_gone();
    DROP TRIGGER IF EXISTS local_credentials_factor_gone ON local_credentials;
    CREATE TRIGGER local_credentials_factor_gone AFTER INSERT OR DELETE ON local_credentials FOR EACH ROW EXECUTE FUNCTION lf_account_gone();
END $lf_gone$;

DO $lf_sessions$
BEGIN
    IF to_regclass('user_sessions') IS NULL THEN
        RAISE NOTICE '19: no user_sessions table, user_sessions.second_factor is skipped';
        RETURN;
    END IF;
    ALTER TABLE user_sessions ADD COLUMN IF NOT EXISTS second_factor text;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'user_sessions_second_factor_check' AND conrelid = 'user_sessions'::regclass) THEN
        ALTER TABLE user_sessions ADD CONSTRAINT user_sessions_second_factor_check CHECK (second_factor IN ('totp', 'recovery'));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'user_sessions_second_factor_source_check' AND conrelid = 'user_sessions'::regclass) THEN
        ALTER TABLE user_sessions ADD CONSTRAINT user_sessions_second_factor_source_check CHECK (second_factor IS NULL OR source = 'local');
    END IF;
    DROP TRIGGER IF EXISTS user_sessions_factor_set_once ON user_sessions;
    CREATE TRIGGER user_sessions_factor_set_once BEFORE UPDATE OF second_factor ON user_sessions FOR EACH ROW
        EXECUTE FUNCTION lf_session_factor_set_once();
END $lf_sessions$;
