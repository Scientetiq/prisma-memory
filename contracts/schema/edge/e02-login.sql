-- ============================================================================
-- Prisma Memory · external server · edge-pg: schema login — sign-in
-- Order of application: e00 → e01 → e02 → e03 (name order). With a separate sign-in host this file is applied to its database
-- memory_login (the roles come from e00 of the same cluster). The sign-in tables (tx, checks, sessions, codes) are
-- in the sign-in part; edge_mcp has no USAGE on the schema.
-- The sections -- [P0] … -- [5] are headed by the labels of the stages; some are empty. A table is created in one section
-- and extended elsewhere by ADD COLUMN IF NOT EXISTS; GRANTs, foreign keys, views and SQL functions refer only backwards
-- in file order; the helper memory_check_extend sets the values of CHECK … IN (…) (registry contracts/schema/enums.json).
-- ============================================================================

-- [P0]
-- The base part: the schema login and who may use it.
CREATE SCHEMA IF NOT EXISTS login;
ALTER SCHEMA login OWNER TO edge_owner;
REVOKE ALL ON SCHEMA login FROM PUBLIC, edge_mcp;
GRANT USAGE ON SCHEMA login TO edge_auth, edge_backchannel;

-- [1a]

-- [1b]

-- [1c]

-- [1d]

-- [1e]
-- The sign-in part.
-- Sign-in from outside: sign-in transactions, check requests, sessions and sign-in codes. Everything belongs to edge_auth (sign-in);
-- edge_backchannel (the bridge) sees requests only through the functions login_checks_take and login_check_answer; edge_mcp has no schema access.
-- There are no passwords or secrets here: cookies, codes and sessions are stored only as SHA-256 (loginSecretHash, login-check.md), requests and
-- answers are sealed blobs. edge-auth cleans up (checks, tx, codes, sessions) with its own timer.

-- login.tx — the sign-in transaction of one browser (cookie __Host-mlx, 10 min): steps login → consent, account → account_ok.
CREATE TABLE IF NOT EXISTS login.tx (
    id             uuid PRIMARY KEY,
    cookie_hash    bytea NOT NULL UNIQUE CHECK (octet_length(cookie_hash) = 32),
    host           text NOT NULL CHECK (char_length(host) BETWEEN 1 AND 253),
    client_id      text NOT NULL CHECK (char_length(client_id) BETWEEN 1 AND 64),
    redirect_uri   text NOT NULL CHECK (char_length(redirect_uri) BETWEEN 1 AND 2048),
    state          text CHECK (char_length(state) <= 1024),
    code_challenge text NOT NULL CHECK (code_challenge ~ '^[A-Za-z0-9_-]{43}$'),
    resource       text NOT NULL CHECK (char_length(resource) BETWEEN 1 AND 2048),
    login_hint     text CHECK (char_length(login_hint) <= 254),
    prompt_login   boolean NOT NULL DEFAULT false,
    csrf           bytea NOT NULL CHECK (octet_length(csrf) = 32),
    step           text NOT NULL,                      -- registry login.tx.step
    person_id      uuid,                               -- only after ok (steps consent, account_ok)
    created_at     timestamptz NOT NULL DEFAULT now(),
    expires_at     timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS tx_expires_idx ON login.tx (expires_at);
SELECT memory_check_extend('login.tx', 'tx_step_check', 'step', ARRAY['login', 'consent', 'account', 'account_ok']);
SELECT memory_check_finish('login.tx', 'tx_step_check');

-- login.checks — sealed sign-in check requests for memory-authcheck (login-check.md). kind is the kind number from the registry
-- enums.json login.checks.kind, also bound in the request AAD. Only one bridge poll can take a request (taken_at), the answer
-- is written once. Deleted 60 s after the answer, or after 30 s if nobody took it (edge-auth).
CREATE TABLE IF NOT EXISTS login.checks (
    id          uuid PRIMARY KEY,
    kind        smallint NOT NULL CONSTRAINT checks_kind_check CHECK (kind BETWEEN 1 AND 6),
    blob        bytea NOT NULL CHECK (octet_length(blob) BETWEEN 1 AND 4096),
    created_at  timestamptz NOT NULL DEFAULT now(),
    taken_at    timestamptz,
    answer      bytea CHECK (octet_length(answer) BETWEEN 1 AND 2048),
    answered_at timestamptz,
    CONSTRAINT checks_answer_taken CHECK (answer IS NULL OR (taken_at IS NOT NULL AND answered_at IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS checks_pending_idx ON login.checks (created_at) WHERE taken_at IS NULL;

-- login.sessions — a copy of the sign-in session for choosing the screen (cookie __Host-mls); the truth is inside (login_sessions). cookie_hash is
-- the SHA-256 of the cookie secret, the same as login_sessions.secret_hash inside: the session strip element (id in hex) removes it by that.
CREATE TABLE IF NOT EXISTS login.sessions (
    cookie_hash bytea PRIMARY KEY CHECK (octet_length(cookie_hash) = 32),
    person_id   uuid NOT NULL,
    mfa_level   text NOT NULL,                         -- registry mfa_level
    auth_time   timestamptz NOT NULL,
    expires_at  timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_person_idx ON login.sessions (person_id);
SELECT memory_check_extend('login.sessions', 'sessions_mfa_level_check', 'mfa_level',
                           ARRAY['none', 'totp', 'recovery', 'radius_otp', 'push', 'passkey']);
SELECT memory_check_finish('login.sessions', 'sessions_mfa_level_check');

-- login.codes — authorization codes (60 s, single use): hash is the SHA-256 of the code; used_at and connection_id — the connection
-- issued for the code (a repeated code → that connection is revoked, RFC 6749 §4.1.2).
CREATE TABLE IF NOT EXISTS login.codes (
    hash           bytea PRIMARY KEY CHECK (octet_length(hash) = 32),
    client_id      text NOT NULL CHECK (char_length(client_id) BETWEEN 1 AND 64),
    redirect_uri   text NOT NULL CHECK (char_length(redirect_uri) BETWEEN 1 AND 2048),
    code_challenge text NOT NULL CHECK (code_challenge ~ '^[A-Za-z0-9_-]{43}$'),
    resource       text NOT NULL CHECK (char_length(resource) BETWEEN 1 AND 2048),
    grant_id       text NOT NULL CHECK (grant_id ~ '^[A-Za-z0-9_-]{22}$'),
    person_id      uuid NOT NULL,
    mfa_level      text NOT NULL,                      -- registry mfa_level
    expires_at     timestamptz NOT NULL,
    used_at        timestamptz,
    connection_id  uuid
);
CREATE INDEX IF NOT EXISTS codes_person_idx ON login.codes (person_id) WHERE used_at IS NULL;
SELECT memory_check_extend('login.codes', 'codes_mfa_level_check', 'mfa_level',
                           ARRAY['none', 'totp', 'recovery', 'radius_otp', 'push', 'passkey']);
SELECT memory_check_finish('login.codes', 'codes_mfa_level_check');

ALTER TABLE login.tx OWNER TO edge_owner;
ALTER TABLE login.checks OWNER TO edge_owner;
ALTER TABLE login.sessions OWNER TO edge_owner;
ALTER TABLE login.codes OWNER TO edge_owner;

-- A new request wakes the bridge's long poll (LISTEN login_check): no payload — the bridge takes requests through the function.
CREATE OR REPLACE FUNCTION login.checks_notify() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = login, pg_temp AS $$
BEGIN
    PERFORM pg_notify('login_check', '');
    RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS checks_notify ON login.checks;
CREATE TRIGGER checks_notify AFTER INSERT ON login.checks FOR EACH STATEMENT EXECUTE FUNCTION login.checks_notify();

-- Bridge (edge_backchannel): take up to p_max (1–32) untaken requests in order; exactly one poll takes a request.
CREATE OR REPLACE FUNCTION login.login_checks_take(p_max int) RETURNS TABLE(id uuid, kind smallint, blob bytea)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = login, pg_temp AS $$
#variable_conflict use_column
BEGIN
    IF p_max IS NULL OR p_max NOT BETWEEN 1 AND 32 THEN
        RAISE EXCEPTION 'login_checks_take: max — 1–32' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    RETURN QUERY
    UPDATE login.checks c SET taken_at = clock_timestamp()
     WHERE c.id IN (SELECT x.id FROM login.checks x WHERE x.taken_at IS NULL ORDER BY x.created_at, x.id LIMIT p_max FOR UPDATE SKIP LOCKED)
    RETURNING c.id, c.kind, c.blob;
END $$;

-- Bridge (edge_backchannel): the answer to a taken request, once; wakes edge-auth (LISTEN login_answer, the payload is the id).
-- false — no such request, it was not taken or already has an answer (the bridge replies 404, the answer is not overwritten).
CREATE OR REPLACE FUNCTION login.login_check_answer(p_id uuid, p_blob bytea) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = login, pg_temp AS $$
BEGIN
    IF p_blob IS NULL OR octet_length(p_blob) NOT BETWEEN 1 AND 2048 THEN
        RAISE EXCEPTION 'login_check_answer: answer — 1–2048 bytes' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    UPDATE login.checks c SET answer = p_blob, answered_at = clock_timestamp()
     WHERE c.id = p_id AND c.taken_at IS NOT NULL AND c.answer IS NULL;
    IF NOT FOUND THEN
        RETURN false;
    END IF;
    PERFORM pg_notify('login_answer', p_id::text);
    RETURN true;
END $$;

DO $$
DECLARE
    f regprocedure;
BEGIN
    FOR f IN SELECT p.oid::regprocedure FROM pg_proc p
              WHERE p.pronamespace = 'login'::regnamespace AND p.proname IN ('checks_notify', 'login_checks_take', 'login_check_answer')
    LOOP
        EXECUTE format('ALTER FUNCTION %s OWNER TO edge_owner', f);
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', f);
    END LOOP;
END $$;

-- privileges: edge_auth — everything in the sign-in schema; the bridge — only the two request functions; edge_mcp does not see the schema (base part)
REVOKE ALL ON login.tx, login.checks, login.sessions, login.codes FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON login.tx, login.checks, login.sessions, login.codes TO edge_auth;
GRANT EXECUTE ON FUNCTION login.login_checks_take(int), login.login_check_answer(uuid, bytea) TO edge_backchannel;

-- [1f]
-- The second-factor part.
-- The CHECK on mfa_level of login.sessions and login.codes is set by the part that creates these tables (the sign-in part), at once with all values
-- of the mfa_level registry: the registry is closed in the base part and the second-factor part does not change it.
--
-- Second-factor steps in the sign-in transaction (login-check.md, the second factor): e-mail → code → password run in one
-- transaction (cookie __Host-mlx), so the step and what the next screen needs are kept in it:
--   mfa_stage  — registry login.tx.mfa_stage; NULL — the first screen (with off — e-mail and password, as without a second factor);
--   mfa_login  — the e-mail of the first screen, normalised (malformed — NULL: the code step refuses, the screens look the same);
--   mfa_ticket — the code-step ticket from the memory-authcheck answer (only at step password_ticket): it never goes to the browser.
-- No secrets here: the ticket gives nothing without the password of the same account and the same request (tx_id), lives 5 minutes inside
-- and expires at its first use. The transaction lives 10 minutes and is removed by the edge-auth cleanup.
ALTER TABLE login.tx ADD COLUMN IF NOT EXISTS mfa_stage text;
ALTER TABLE login.tx ADD COLUMN IF NOT EXISTS mfa_login text;
ALTER TABLE login.tx ADD COLUMN IF NOT EXISTS mfa_ticket text;
SELECT memory_check_extend('login.tx', 'tx_mfa_stage_check', 'mfa_stage', ARRAY['code', 'password_ticket', 'password_unenrolled']);
SELECT memory_check_finish('login.tx', 'tx_mfa_stage_check');
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'login.tx'::regclass AND conname = 'tx_mfa_fields') THEN
        ALTER TABLE login.tx ADD CONSTRAINT tx_mfa_fields CHECK (
            (mfa_login IS NULL OR char_length(mfa_login) BETWEEN 3 AND 254)
            AND (mfa_ticket IS NULL OR (mfa_stage IS NOT DISTINCT FROM 'password_ticket' AND char_length(mfa_ticket) BETWEEN 1 AND 512
                                        AND mfa_ticket ~ '^[\x21-\x7e]+$')));
    END IF;
END $$;

-- The seventh request kind is ping, the edge liveness signal (login-check.md, "Liveness signal"). The sign-in part
-- creates login.checks with kinds 1–6; here the bound rises to 7 — both on a new database and where the table already exists
-- (CREATE TABLE IF NOT EXISTS would not change the constraint). The bound is read from pg_get_constraintdef and only rises:
-- reapplying e02 does not narrow a bound raised by a later section. The edge schema version (4) is set by
-- e01-replica.sql: with a separate sign-in host e02 lives in another database (memory_login) while edge_meta is in memory_edge. Safe to
-- repeat. A rollback takes this part together with the second-factor part of e01-replica.sql.
DO $$
DECLARE
    hi int;
BEGIN
    SELECT (regexp_match(pg_get_constraintdef(c.oid), 'kind <= (\d+)'))[1]::int INTO hi FROM pg_constraint c
     WHERE c.conrelid = 'login.checks'::regclass AND c.conname = 'checks_kind_check';
    IF hi IS NULL OR hi < 7 THEN
        ALTER TABLE login.checks DROP CONSTRAINT IF EXISTS checks_kind_check;
        ALTER TABLE login.checks ADD CONSTRAINT checks_kind_check CHECK (kind BETWEEN 1 AND 7);
    END IF;
END $$;

-- The bridge takes requests with ping first and the rest in arrival order. Ping joins the same
-- queue as people's requests and behind slow password steps would wait longer than the step's floor: the edge would set stalled and
-- close sign-in for everyone although the bridge and the service are alive. The body is the same as in the sign-in part except the order; CREATE OR REPLACE keeps
-- the owner and the privileges of the sign-in part. A rollback restores the earlier order.
CREATE OR REPLACE FUNCTION login.login_checks_take(p_max int) RETURNS TABLE(id uuid, kind smallint, blob bytea)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = login, pg_temp AS $$
#variable_conflict use_column
BEGIN
    IF p_max IS NULL OR p_max NOT BETWEEN 1 AND 32 THEN
        RAISE EXCEPTION 'login_checks_take: max — 1–32' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    RETURN QUERY
    UPDATE login.checks c SET taken_at = clock_timestamp()
     WHERE c.id IN (SELECT x.id FROM login.checks x WHERE x.taken_at IS NULL ORDER BY (x.kind = 7) DESC, x.created_at, x.id
                     LIMIT p_max FOR UPDATE SKIP LOCKED)
    RETURNING c.id, c.kind, c.blob;
END $$;

-- [S2-3]

-- [4]
-- The consent version the person was shown on the consent page (calls.md, "Consent version 2"): 1 reading, 2 reading and
-- writing. The code row carries it from the consent screen to the token exchange, so that the connection and its
-- connection_created event carry it; inside, the version of the one-time grant decides. edge_auth has its rights on the
-- whole table (the sign-in part). Existing rows and an earlier edge-auth get 1.
ALTER TABLE login.codes ADD COLUMN IF NOT EXISTS consent_version smallint NOT NULL DEFAULT 1;
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'login.codes'::regclass AND conname = 'codes_consent_version_check') THEN
        ALTER TABLE login.codes ADD CONSTRAINT codes_consent_version_check CHECK (consent_version BETWEEN 1 AND 2);
    END IF;
END $$;

-- [E2]

-- [5]
-- Sign-in links (contracts/edge/links.md): a transaction, a sign-in session and a code carry the link they were made
-- through (no code, only the link id); a session or code of one link gives nothing through another. via_root marks a
-- transaction that the root fallback started (links.md 5.2): only the root sign-in and consent pages continue it.
-- edge_link_kill (e01) deletes them by the link when the link is revoked.
ALTER TABLE login.tx ADD COLUMN IF NOT EXISTS link_id uuid;
ALTER TABLE login.tx ADD COLUMN IF NOT EXISTS via_root boolean NOT NULL DEFAULT false;
ALTER TABLE login.sessions ADD COLUMN IF NOT EXISTS link_id uuid;
ALTER TABLE login.codes ADD COLUMN IF NOT EXISTS link_id uuid;
CREATE INDEX IF NOT EXISTS tx_link_idx ON login.tx (link_id);
CREATE INDEX IF NOT EXISTS sessions_link_idx ON login.sessions (link_id);
CREATE INDEX IF NOT EXISTS codes_link_idx ON login.codes (link_id) WHERE used_at IS NULL;
