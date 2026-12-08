-- Rollback of section [4] of edge/e03-calls.sql (calls from outside). Database memory_edge. Run after edge-mcp and the
-- bridge of this build are stopped and before the earlier build starts. Safe to repeat. Every call still in the queue is
-- dropped with its sealed envelope, body and answer: nothing in it can be read on the edge, and the inner record of
-- calls (edge_calls) stays the truth. The role edge_calls is left (roles belong to the cluster; it has no right left).
-- The edge schema version goes back with rollback/edge/e01-replica.4.down.sql — run both.
DROP SCHEMA IF EXISTS calls CASCADE;
