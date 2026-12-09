-- Rollback of the version step at the end of section [5] of edge/e01-replica.sql: the edge schema version 7 → 6, no table
-- changes. Database memory_edge. Run before the rollback of [4] (rollback/edge/e01-replica.4.down.sql, 6 → 5). Safe to repeat.
DO $$ BEGIN
    IF to_regclass('public.edge_meta') IS NULL THEN RETURN; END IF;
    UPDATE edge_meta SET schema_version = 6, updated_at = now() WHERE id AND schema_version = 7;
END $$;
