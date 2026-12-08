
-- [P0]

DO $$
DECLARE
    r text;
BEGIN
    FOREACH r IN ARRAY ARRAY['edge_owner', 'edge_writer', 'edge_backchannel', 'edge_logship', 'edge_jobs', 'edge_mcp', 'edge_auth', 'edge_logpump'] LOOP
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
            EXECUTE format('CREATE ROLE %I NOLOGIN', r);
        END IF;
    END LOOP;
END $$;
COMMENT ON ROLE edge_owner IS 'Edge: owner of the tables, the login schema and the SECURITY DEFINER functions; no sign-in';
COMMENT ON ROLE edge_writer IS 'Bridge: write of the replica of published data (publish and revocation lanes)';
COMMENT ON ROLE edge_backchannel IS 'Bridge: sign-in check requests and the back channel — only through functions';
COMMENT ON ROLE edge_logship IS 'Bridge: intake of edge logs — only through a function';
COMMENT ON ROLE edge_jobs IS 'Bridge: replica jobs';
COMMENT ON ROLE edge_mcp IS 'edge-mcp: reads the replica without sign-in and tokens; tokens — only edge_call_gate';
COMMENT ON ROLE edge_auth IS 'edge-auth: sign-in, connections, tokens, the login schema';
COMMENT ON ROLE edge_logpump IS 'edge-logpump: edge OS log (edge_os_log)';

DO $$
DECLARE
    r text;
BEGIN
    EXECUTE format('REVOKE CONNECT ON DATABASE %I FROM PUBLIC', current_database());
    FOREACH r IN ARRAY ARRAY['edge_writer', 'edge_backchannel', 'edge_logship', 'edge_jobs', 'edge_mcp', 'edge_auth', 'edge_logpump'] LOOP
        EXECUTE format('GRANT CONNECT ON DATABASE %I TO %I', current_database(), r);
    END LOOP;
END $$;

-- >>> memory_check_helpers
CREATE OR REPLACE FUNCTION memory_check_literals(p_def text, p_column text) RETURNS text[]
LANGUAGE plpgsql IMMUTABLE SET search_path = pg_catalog, pg_temp AS $$
DECLARE
    shape text;
BEGIN
    shape := regexp_replace(p_def, '''(?:[^'']|'''')*''', 'L', 'g');
    shape := regexp_replace(shape, '\s+', '', 'g');
    shape := regexp_replace(shape, '::[a-z]+(\[\])?', '', 'g');
    shape := regexp_replace(shape, '[()"]', '', 'g');
    shape := regexp_replace(shape, 'NOTVALID$', '');
    IF shape !~ ('^CHECK' || p_column || '=(ANYARRAY\[L(,L)*\]|L)$') THEN
        RAISE EXCEPTION 'memory_check_extend: the constraint is not of the form “% IN (…)”: %', p_column, p_def;
    END IF;
    RETURN ARRAY(SELECT replace(m[1], '''''', '''') FROM regexp_matches(p_def, '''((?:[^'']|'''')*)''', 'g') AS m);
END $$;

CREATE OR REPLACE FUNCTION memory_check_extend(p_table text, p_name text, p_column text, p_values text[]) RETURNS boolean
LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
DECLARE
    rel  regclass := p_table::regclass;
    cur  text;
    pend text;
    have text[] := '{}';
    pv   text[] := '{}';
    want text[];
BEGIN
    SELECT pg_get_constraintdef(oid) INTO cur FROM pg_constraint WHERE conrelid = rel AND conname = p_name;
    SELECT pg_get_constraintdef(oid) INTO pend FROM pg_constraint WHERE conrelid = rel AND conname = p_name || '_new';
    IF cur IS NOT NULL THEN have := memory_check_literals(cur, p_column); END IF;
    IF pend IS NOT NULL THEN pv := memory_check_literals(pend, p_column); END IF;
    want := have || ARRAY(SELECT v FROM unnest(pv || p_values) WITH ORDINALITY AS u(v, n)
                          WHERE v <> ALL (have) GROUP BY v ORDER BY min(n));
    IF cur IS NOT NULL AND pend IS NULL AND want <@ have THEN RETURN false; END IF;
    IF pend IS NOT NULL AND want <@ pv THEN RETURN true; END IF;
    IF pend IS NOT NULL THEN EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', rel, p_name || '_new'); END IF;
    EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I CHECK (%I IN (%s)) NOT VALID', rel, p_name || '_new', p_column,
                   (SELECT string_agg(quote_literal(v), ',') FROM unnest(want) v));
    RETURN true;
END $$;

CREATE OR REPLACE FUNCTION memory_check_finish(p_table text, p_name text) RETURNS boolean
LANGUAGE plpgsql SET search_path = public, pg_temp AS $$
DECLARE
    rel regclass := p_table::regclass;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = rel AND conname = p_name || '_new') THEN RETURN false; END IF;
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = rel AND conname = p_name || '_new' AND NOT convalidated) THEN
        EXECUTE format('ALTER TABLE %s VALIDATE CONSTRAINT %I', rel, p_name || '_new');
    END IF;
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = rel AND conname = p_name) THEN
        EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', rel, p_name);
    END IF;
    EXECUTE format('ALTER TABLE %s RENAME CONSTRAINT %I TO %I', rel, p_name || '_new', p_name);
    RETURN true;
END $$;
REVOKE ALL ON FUNCTION memory_check_literals(text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION memory_check_extend(text, text, text, text[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION memory_check_finish(text, text) FROM PUBLIC;
-- <<< memory_check_helpers

-- [1a]

-- [1b]

-- [1c]

-- [1d]

-- [1e]

-- [1f]

-- [S2-3]

-- [4]
-- The bridge role of the lane of calls from outside: only USAGE on the schema calls and EXECUTE on its four functions
-- (e03-calls.sql); no table of any schema.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'edge_calls') THEN
        CREATE ROLE edge_calls NOLOGIN;
    END IF;
    EXECUTE format('GRANT CONNECT ON DATABASE %I TO edge_calls', current_database());
END $$;
COMMENT ON ROLE edge_calls IS 'Bridge: calls from outside — only through the four functions of the schema calls';

-- [E2]

-- [5]
