-- ============================================================================
-- Prisma Memory · external server · edge-pg: schema calls — calls from outside (contracts/edge/calls.md)
-- Order of application: e00 → e01 → e02 → e03 (name order). The schema lives in the database of edge-mcp (memory_edge).
-- The sections -- [P0] … -- [5] are headed by the labels of the stages; some are empty. A table is created in one section
-- and extended elsewhere by ADD COLUMN IF NOT EXISTS; GRANTs, foreign keys, views and SQL functions refer only backwards
-- in file order; the helper memory_check_extend sets the values of CHECK … IN (…) (registry contracts/schema/enums.json).
-- ============================================================================

-- [P0]

-- [1a]

-- [1b]

-- [1c]

-- [1d]

-- [1e]

-- [1f]

-- [S2-3]

-- [4]
-- The queue of calls from outside. edge-mcp seals a call in memory and writes only sealed bytes here (envelope, body
-- header, body records); the bridge (role edge_calls) sees the queue only through the four functions below and no table;
-- edge_auth, edge_backchannel, edge_writer, edge_logship and the other roles have nothing. The tool name is in no column.
-- Wiping: a row leaves the live states (awaiting_body, queued, taken) only with its envelope and body gone — the table
-- holds that as a constraint, and a trigger deletes the body records of such a row in the same statement. edge-mcp cleans
-- the rest (withdrawal, expiry, the answer after reading, rows without payload after 24 hours) with its own timer.
CREATE SCHEMA IF NOT EXISTS calls;
ALTER SCHEMA calls OWNER TO edge_owner;
REVOKE ALL ON SCHEMA calls FROM PUBLIC;
GRANT USAGE ON SCHEMA calls TO edge_mcp, edge_calls;

-- calls.queue — one row per call. kind is the number of the registry enums.json calls.queue.kind, also bound in the AAD of
-- the envelope; state is the registry calls.queue.state. blob ≤ 524 288 bytes, the body header 35 bytes, the body at most
-- 200 chunks and the trailer (201 records, 200 × 262 160 + 1 024 bytes), the answer ≤ 262 144 bytes; five takes at most.
CREATE TABLE IF NOT EXISTS calls.queue (
    id            uuid PRIMARY KEY,
    kind          smallint NOT NULL CONSTRAINT queue_kind_check CHECK (kind BETWEEN 1 AND 2),
    connection_id uuid NOT NULL,
    person_id     uuid NOT NULL,
    state         text NOT NULL,                       -- registry calls.queue.state
    blob          bytea CHECK (octet_length(blob) BETWEEN 1 AND 524288),
    body_head     bytea CHECK (octet_length(body_head) = 35),
    body_records  int CHECK (body_records BETWEEN 2 AND 201),
    body_bytes    bigint CHECK (body_bytes BETWEEN 1 AND 52433024),
    answer        bytea CHECK (octet_length(answer) BETWEEN 1 AND 262144),
    created_at    timestamptz NOT NULL DEFAULT now(),
    taken_at      timestamptz,
    acked_at      timestamptz,
    answered_at   timestamptz,
    closed_at     timestamptz,
    takes         smallint NOT NULL DEFAULT 0 CHECK (takes BETWEEN 0 AND 5),
    -- the body columns come together; a status request has no body
    CONSTRAINT queue_body_whole CHECK ((body_head IS NULL) = (body_records IS NULL) AND (body_head IS NULL) = (body_bytes IS NULL)),
    CONSTRAINT queue_status_no_body CHECK (kind = 1 OR body_head IS NULL),
    -- a live row carries its envelope; any other state carries none and no body
    CONSTRAINT queue_payload_state CHECK (
        (blob IS NOT NULL AND state = ANY (ARRAY['awaiting_body', 'queued', 'taken']))
        OR (blob IS NULL AND body_head IS NULL AND state <> ALL (ARRAY['awaiting_body', 'queued', 'taken']))),
    CONSTRAINT queue_answer_taken CHECK (answer IS NULL OR (taken_at IS NOT NULL AND answered_at IS NOT NULL))
);
SELECT memory_check_extend('calls.queue', 'queue_state_check', 'state',
                           ARRAY['awaiting_body', 'queued', 'taken', 'running', 'answered', 'closed', 'withdrawn', 'expired']);
SELECT memory_check_finish('calls.queue', 'queue_state_check');
CREATE INDEX IF NOT EXISTS queue_pending_idx ON calls.queue (kind DESC, created_at, id) WHERE state = 'queued' OR state = 'taken';
CREATE INDEX IF NOT EXISTS queue_connection_idx ON calls.queue (connection_id);
CREATE INDEX IF NOT EXISTS queue_person_idx ON calls.queue (person_id);

-- calls.chunks — the sealed body records of a call, the trailer last (seq 0…200); deleted with the row.
CREATE TABLE IF NOT EXISTS calls.chunks (
    call_id uuid NOT NULL REFERENCES calls.queue (id) ON DELETE CASCADE,
    seq     int NOT NULL CHECK (seq BETWEEN 0 AND 200),
    data    bytea NOT NULL CHECK (octet_length(data) BETWEEN 16 AND 262160),
    PRIMARY KEY (call_id, seq)
);

-- calls.tickets — one-time upload links: only the SHA-256 of the link's secret, bound to the call and its connection.
CREATE TABLE IF NOT EXISTS calls.tickets (
    hash          bytea PRIMARY KEY CHECK (octet_length(hash) = 32),
    call_id       uuid NOT NULL REFERENCES calls.queue (id) ON DELETE CASCADE,
    connection_id uuid NOT NULL,
    person_id     uuid NOT NULL,
    max_bytes     bigint NOT NULL CHECK (max_bytes BETWEEN 1 AND 52428800),
    expires_at    timestamptz NOT NULL,
    used_at       timestamptz
);
CREATE INDEX IF NOT EXISTS tickets_call_idx ON calls.tickets (call_id);
CREATE INDEX IF NOT EXISTS tickets_expires_idx ON calls.tickets (expires_at);

ALTER TABLE calls.queue OWNER TO edge_owner;
ALTER TABLE calls.chunks OWNER TO edge_owner;
ALTER TABLE calls.tickets OWNER TO edge_owner;

-- A call that becomes queued wakes the bridge's long poll (LISTEN call_queued): no payload — the bridge takes calls through
-- calls_take.
CREATE OR REPLACE FUNCTION calls.queue_notify() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = calls, pg_temp AS $$
BEGIN
    PERFORM pg_notify('call_queued', '');
    RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS queue_notify_insert ON calls.queue;
CREATE TRIGGER queue_notify_insert AFTER INSERT ON calls.queue FOR EACH ROW WHEN (NEW.state = 'queued')
    EXECUTE FUNCTION calls.queue_notify();
DROP TRIGGER IF EXISTS queue_notify_update ON calls.queue;
CREATE TRIGGER queue_notify_update AFTER UPDATE OF state ON calls.queue FOR EACH ROW
    WHEN (NEW.state = 'queued' AND OLD.state IS DISTINCT FROM 'queued') EXECUTE FUNCTION calls.queue_notify();

-- A row that leaves the live states loses its body records in the same statement, whoever moved it.
CREATE OR REPLACE FUNCTION calls.queue_wipe_body() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = calls, pg_temp AS $$
BEGIN
    DELETE FROM calls.chunks c WHERE c.call_id = NEW.id;
    RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS queue_wipe_body ON calls.queue;
CREATE TRIGGER queue_wipe_body AFTER UPDATE OF state ON calls.queue FOR EACH ROW
    WHEN (NEW.state <> ALL (ARRAY['awaiting_body', 'queued', 'taken'])) EXECUTE FUNCTION calls.queue_wipe_body();

-- Bridge (edge_calls): take up to p_max (1–8) calls — queued ones, and taken ones whose lease (30 s) ran out; status requests
-- first, then by arrival; exactly one poll takes a call (SKIP LOCKED). A call taken five times whose last lease ran out is
-- not offered again: it becomes expired and is wiped. A queued row that already has five takes (only edge_mcp can make one)
-- expires the same way instead of being offered: takes never passes 5, so one such row cannot fail the batch of the others.
CREATE OR REPLACE FUNCTION calls.calls_take(p_max int)
RETURNS TABLE(id uuid, kind smallint, blob bytea, body_head bytea, body_records int, body_bytes bigint)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = calls, pg_temp AS $$
#variable_conflict use_column
BEGIN
    IF p_max IS NULL OR p_max NOT BETWEEN 1 AND 8 THEN
        RAISE EXCEPTION 'calls_take: max — 1–8' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    WITH spent AS (
        SELECT x.id FROM calls.queue x
         WHERE (x.state = 'taken' AND x.takes >= 5 AND x.taken_at < clock_timestamp() - interval '30 seconds')
            OR (x.state = 'queued' AND x.takes >= 5)
         FOR UPDATE SKIP LOCKED)
    UPDATE calls.queue q SET state = 'expired', closed_at = clock_timestamp(),
                             blob = NULL, body_head = NULL, body_records = NULL, body_bytes = NULL
      FROM spent WHERE q.id = spent.id;
    RETURN QUERY
    UPDATE calls.queue q SET state = 'taken', taken_at = clock_timestamp(), takes = least(q.takes + 1, 5)
     WHERE q.id IN (SELECT x.id FROM calls.queue x
                     WHERE (x.state = 'queued' AND x.takes < 5)
                        OR (x.state = 'taken' AND x.takes < 5 AND x.taken_at < clock_timestamp() - interval '30 seconds')
                     ORDER BY x.kind DESC, x.created_at, x.id
                     LIMIT p_max FOR UPDATE SKIP LOCKED)
    RETURNING q.id, q.kind, q.blob, q.body_head, q.body_records, q.body_bytes;
END $$;

-- Bridge (edge_calls): the body records of a taken call with seq ≥ p_from (0–201), in order, at most p_max (1–16); empty
-- for a call in any other state. A read that returns records renews the lease (taken_at): reading proves the executor is
-- alive, so a body transfer longer than 30 s is neither offered to another poll nor expired under it.
CREATE OR REPLACE FUNCTION calls.call_chunks(p_id uuid, p_from int, p_max int) RETURNS TABLE(seq int, data bytea)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = calls, pg_temp AS $$
#variable_conflict use_column
BEGIN
    IF p_from IS NULL OR p_from NOT BETWEEN 0 AND 201 THEN
        RAISE EXCEPTION 'call_chunks: from — 0–201' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    IF p_max IS NULL OR p_max NOT BETWEEN 1 AND 16 THEN
        RAISE EXCEPTION 'call_chunks: max — 1–16' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    RETURN QUERY
    SELECT c.seq, c.data FROM calls.chunks c JOIN calls.queue q ON q.id = c.call_id
     WHERE c.call_id = p_id AND q.state = 'taken' AND c.seq >= p_from
     ORDER BY c.seq LIMIT p_max;
    IF FOUND THEN
        UPDATE calls.queue q SET taken_at = clock_timestamp() WHERE q.id = p_id AND q.state = 'taken';
    END IF;
END $$;

-- Bridge (edge_calls): the calls are recorded inside — taken → running; the envelope, the body columns and the body
-- records go in the same statement. An unknown, not taken or already confirmed id is not an error. Returns how many moved.
CREATE OR REPLACE FUNCTION calls.calls_ack(p_ids uuid[]) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = calls, pg_temp AS $$
DECLARE
    n int;
BEGIN
    IF p_ids IS NULL OR cardinality(p_ids) NOT BETWEEN 1 AND 64 THEN
        RAISE EXCEPTION 'calls_ack: ids — 1–64' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    WITH acked AS (
        UPDATE calls.queue q SET state = 'running', acked_at = clock_timestamp(),
                                 blob = NULL, body_head = NULL, body_records = NULL, body_bytes = NULL
         WHERE q.id = ANY (p_ids) AND q.state = 'taken'
        RETURNING q.id),
    gone AS (DELETE FROM calls.chunks c USING acked WHERE c.call_id = acked.id)
    SELECT count(*) INTO n FROM acked;
    RETURN n;
END $$;

-- Bridge (edge_calls): the answer to a taken or running call without an answer, once; the envelope and the body go with
-- it; wakes edge-mcp (LISTEN call_answer, the payload is the id). false — no such call, it was never taken or it already
-- has an answer (the bridge replies 404, an answer is not overwritten).
CREATE OR REPLACE FUNCTION calls.call_answer(p_id uuid, p_blob bytea) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = calls, pg_temp AS $$
DECLARE
    n int;
BEGIN
    IF p_blob IS NULL OR octet_length(p_blob) NOT BETWEEN 1 AND 262144 THEN
        RAISE EXCEPTION 'call_answer: answer — 1–262144 bytes' USING ERRCODE = 'invalid_parameter_value';
    END IF;
    WITH answered AS (
        UPDATE calls.queue q SET answer = p_blob, answered_at = clock_timestamp(), state = 'answered',
                                 blob = NULL, body_head = NULL, body_records = NULL, body_bytes = NULL
         WHERE q.id = p_id AND (q.state = 'taken' OR q.state = 'running') AND q.answer IS NULL
        RETURNING q.id),
    gone AS (DELETE FROM calls.chunks c USING answered WHERE c.call_id = answered.id)
    SELECT count(*) INTO n FROM answered;
    IF n = 0 THEN
        RETURN false;
    END IF;
    PERFORM pg_notify('call_answer', p_id::text);
    RETURN true;
END $$;

DO $$
DECLARE
    f regprocedure;
BEGIN
    FOR f IN SELECT p.oid::regprocedure FROM pg_proc p
              WHERE p.pronamespace = 'calls'::regnamespace
                AND p.proname IN ('queue_notify', 'queue_wipe_body', 'calls_take', 'call_chunks', 'calls_ack', 'call_answer')
    LOOP
        EXECUTE format('ALTER FUNCTION %s OWNER TO edge_owner', f);
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', f);
    END LOOP;
END $$;

-- privileges: edge_mcp — the three tables; the bridge — only the four functions; nobody else
REVOKE ALL ON calls.queue, calls.chunks, calls.tickets FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON calls.queue, calls.chunks, calls.tickets TO edge_mcp;
GRANT EXECUTE ON FUNCTION calls.calls_take(int), calls.call_chunks(uuid, int, int), calls.calls_ack(uuid[]),
                          calls.call_answer(uuid, bytea) TO edge_calls;

-- [E2]

-- [5]
