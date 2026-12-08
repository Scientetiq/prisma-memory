# The process images of the external server (deploy/compose-edge): edge-mcp, edge-auth and edge-logpump. Built from the
# repository root (build context ../..; edge.Dockerfile.dockerignore keeps tests, local settings and credentials out):
#   docker build -f deploy/compose-edge/images/edge.Dockerfile --target edge-mcp --build-arg MEMORY_VERSION=… \
#     --build-arg MEMORY_COMMIT=… -t prisma-memory-edge-mcp:<version> .
# Stage bundle installs the locked packages of the edge and runs the edge build (tools/edge/build.mjs: one file per
# process, no node_modules) and the isolation check of the built files (tools/edge/check_isolation.mjs --dir): a bundle
# that reaches a forbidden module, a network client or the inner packages stops the image build. The process images
# hold only their bundle and the start settings edge.json — no sources, no packages, no secret, no shell tools of ours.
# Each process has its own uid (edge-mcp 62001, edge-auth 62002, edge-logpump 62003); the folder of the accepted
# anchors serial (/var/lib/memory-edge) belongs to it alone, so another process can neither raise nor reset it.
FROM node:22-bookworm-slim@sha256:83f487e0a63425e5b4d146fb5e5be574bcbe1b7b843d3ebafdd95eaf7767a7e5 AS bundle
ARG MEMORY_COMMIT=local
WORKDIR /src
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml .npmrc tsconfig.base.json ./
COPY packages ./packages
COPY contracts ./contracts
COPY tools/edge ./tools/edge
RUN corepack enable \
    && pnpm install --frozen-lockfile --filter "." --filter "@memory/shared" --filter "@memory/edge-mcp..." \
       --filter "@memory/edge-auth..." --filter "@memory/edge-logpump..." --filter "@memory/bridge..." \
    && node tools/edge/build.mjs --out /out --sha "$MEMORY_COMMIT" \
    && node tools/edge/check_isolation.mjs --dir /out/* \
    && mv /out/*/edge /release-edge

FROM node:22-bookworm-slim@sha256:83f487e0a63425e5b4d146fb5e5be574bcbe1b7b843d3ebafdd95eaf7767a7e5 AS edge-mcp
ARG MEMORY_VERSION=dev
ARG MEMORY_COMMIT=local
LABEL org.opencontainers.image.title="prisma-memory-edge-mcp" \
      org.opencontainers.image.version="${MEMORY_VERSION}" \
      org.opencontainers.image.revision="${MEMORY_COMMIT}" \
      org.opencontainers.image.licenses="LicenseRef-Prisma-Memory"
RUN mkdir -p /opt/memory-edge /var/lib/memory-edge /run/postgresql /etc/memory-edge /run/credentials/edge-mcp \
 && chown 62001:62001 /var/lib/memory-edge && chmod 0700 /var/lib/memory-edge
COPY --from=bundle --chmod=0444 /release-edge/edge-mcp.mjs /opt/memory-edge/edge-mcp.mjs
COPY --chmod=0444 deploy/compose-edge/edge.json /opt/memory-edge/edge.json
RUN chmod -R a-w,a+rX /opt/memory-edge
USER 62001:62001
WORKDIR /opt/memory-edge
ENV NODE_ENV=production CREDENTIALS_DIRECTORY=/run/credentials/edge-mcp
CMD ["node", "--disallow-code-generation-from-strings", "--disable-proto=throw", "--no-addons", "edge-mcp.mjs", "--config", "/opt/memory-edge/edge.json"]

FROM node:22-bookworm-slim@sha256:83f487e0a63425e5b4d146fb5e5be574bcbe1b7b843d3ebafdd95eaf7767a7e5 AS edge-auth
ARG MEMORY_VERSION=dev
ARG MEMORY_COMMIT=local
LABEL org.opencontainers.image.title="prisma-memory-edge-auth" \
      org.opencontainers.image.version="${MEMORY_VERSION}" \
      org.opencontainers.image.revision="${MEMORY_COMMIT}" \
      org.opencontainers.image.licenses="LicenseRef-Prisma-Memory"
RUN mkdir -p /opt/memory-edge /var/lib/memory-edge /run/postgresql /etc/memory-edge /run/credentials/edge-auth \
 && chown 62002:62002 /var/lib/memory-edge && chmod 0700 /var/lib/memory-edge
COPY --from=bundle --chmod=0444 /release-edge/edge-auth.mjs /opt/memory-edge/edge-auth.mjs
COPY --chmod=0444 deploy/compose-edge/edge.json /opt/memory-edge/edge.json
RUN chmod -R a-w,a+rX /opt/memory-edge
USER 62002:62002
WORKDIR /opt/memory-edge
ENV NODE_ENV=production CREDENTIALS_DIRECTORY=/run/credentials/edge-auth
CMD ["node", "--disallow-code-generation-from-strings", "--disable-proto=throw", "--no-addons", "edge-auth.mjs", "--config", "/opt/memory-edge/edge.json"]

FROM node:22-bookworm-slim@sha256:83f487e0a63425e5b4d146fb5e5be574bcbe1b7b843d3ebafdd95eaf7767a7e5 AS edge-logpump
ARG MEMORY_VERSION=dev
ARG MEMORY_COMMIT=local
LABEL org.opencontainers.image.title="prisma-memory-edge-logpump" \
      org.opencontainers.image.version="${MEMORY_VERSION}" \
      org.opencontainers.image.revision="${MEMORY_COMMIT}" \
      org.opencontainers.image.licenses="LicenseRef-Prisma-Memory"
RUN mkdir -p /opt/memory-edge /var/lib/memory-edge /run/postgresql /etc/memory-edge /run/memory-edge-egress \
 && chown 62003:62003 /var/lib/memory-edge && chmod 0700 /var/lib/memory-edge
COPY --from=bundle --chmod=0444 /release-edge/edge-logpump.mjs /opt/memory-edge/edge-logpump.mjs
COPY --chmod=0444 deploy/compose-edge/edge.json /opt/memory-edge/edge.json
RUN chmod -R a-w,a+rX /opt/memory-edge
USER 62003:62003
WORKDIR /opt/memory-edge
ENV NODE_ENV=production
CMD ["node", "--disallow-code-generation-from-strings", "--disable-proto=throw", "--no-addons", "edge-logpump.mjs", "--config", "/opt/memory-edge/edge.json", "--source", "/run/memory-edge-egress/kernel.fifo"]
