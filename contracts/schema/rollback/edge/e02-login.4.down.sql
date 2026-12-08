-- Rollback of section [4] of edge/e02-login.sql: the consent version of the code rows. Database memory_edge (or the
-- database of a separate sign-in host). Run after edge-auth of this build is stopped. Safe to repeat. Codes live 60 s:
-- a code issued with version 2 and not yet exchanged is exchanged as version 1 by the earlier build.
ALTER TABLE IF EXISTS login.codes DROP COLUMN IF EXISTS consent_version;
