# The database image of the external server (deploy/compose-edge): the pinned PostgreSQL 16 + pgvector of
# deploy/node-version.json, the edge schema files and four small scripts. Built from the repository root
# (build context ../..); edge-pg.Dockerfile.dockerignore lets only the edge schema and deploy/compose-edge/db/ in.
#   /opt/memory-edge-schema/   contracts/schema/edge/e*.sql, read-only
#   /opt/memory-edge-schema/rollback/   the rollback files of this version's schema step (contracts/schema/rollback/edge/
#                              e*.7.down.sql: version 7 → 6), read by `edge-schema down` (setup upgrade --rollback)
#   /usr/local/bin/edge-pg-start   the server start (initdb on first start, then postgres with the config below)
#   /usr/local/bin/edge-schema     the schema step (service edge-schema, no network)
#   /usr/local/bin/edge-place      the placing step (service edge-place, no network): copies kit files into volumes
#   /etc/postgresql/memory-edge/   postgresql.conf and pg_ident.conf; pg_hba.conf is written by edge-place
# Operating-system users with the uids of the edge process images exist here so that each process signs in over the
# socket by peer authentication as its own role (pg_ident.conf): edge-mcp 62001, edge-auth 62002, edge-logpump 62003.
# The front (62004) has no database user. No secret is in this image.
FROM pgvector/pgvector:pg16@sha256:ccc6e83d6e35e931dc7c5def2022729d5a6c370318d099181995567ff1fb4d6b AS edge-pg
ARG MEMORY_VERSION=dev
ARG MEMORY_COMMIT=unknown
LABEL org.opencontainers.image.title="prisma-memory-edge-pg" \
      org.opencontainers.image.version="${MEMORY_VERSION}" \
      org.opencontainers.image.revision="${MEMORY_COMMIT}" \
      org.opencontainers.image.licenses="LicenseRef-Prisma-Memory"
RUN for u in edge-mcp:62001 edge-auth:62002 edge-logpump:62003; do \
      n="${u%%:*}"; i="${u#*:}"; groupadd -g "$i" "$n" && useradd -u "$i" -g "$i" -M -d /nonexistent -s /usr/sbin/nologin "$n"; \
    done
COPY --chmod=0444 contracts/schema/edge/e[0-9][0-9]-*.sql /opt/memory-edge-schema/
COPY --chmod=0444 contracts/schema/rollback/edge/e[0-9][0-9]-*.7.down.sql /opt/memory-edge-schema/rollback/
RUN chmod 0555 /opt/memory-edge-schema
RUN chmod 0555 /opt/memory-edge-schema/rollback
COPY --chmod=0555 deploy/compose-edge/db/edge-pg-start deploy/compose-edge/db/edge-schema deploy/compose-edge/db/edge-place /usr/local/bin/
COPY --chmod=0444 deploy/compose-edge/db/postgresql.conf deploy/compose-edge/db/pg_ident.conf deploy/compose-edge/db/pg_hba.conf.in /etc/postgresql/memory-edge/
# COPY --chmod gives the folder it creates the files' mode (0444): postgres could not enter it
RUN chmod 0555 /etc/postgresql/memory-edge
USER postgres
ENTRYPOINT ["/usr/local/bin/edge-pg-start"]
