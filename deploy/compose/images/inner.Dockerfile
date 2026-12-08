# The inner image of the external-server link (layer compose.edge-link.yaml): memory-authcheck (sign-in checks from
# the external server), the edge synchronisation services exporter, intake, reconciler and probe (@memory/edge-sync),
# and the key ceremony tools/release/edge-keys.mjs that `setup edge-link` runs in a one-shot container without a
# network. Built from the repository root (build context ../..) with pnpm-lock.yaml; no settings and no secrets in the
# image: each service gets its own secrets folder at run time.
FROM node:22-bookworm-slim@sha256:83f487e0a63425e5b4d146fb5e5be574bcbe1b7b843d3ebafdd95eaf7767a7e5
ARG MEMORY_VERSION=0.0.0-local
ARG MEMORY_COMMIT=unknown
LABEL org.opencontainers.image.title="prisma-memory-inner" \
      org.opencontainers.image.version="${MEMORY_VERSION}" \
      org.opencontainers.image.revision="${MEMORY_COMMIT}" \
      org.opencontainers.image.licenses="LicenseRef-Prisma-Memory"
WORKDIR /app

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml .npmrc tsconfig.base.json ./
COPY packages/authcheck/package.json ./packages/authcheck/
COPY packages/callexec/package.json ./packages/callexec/
COPY packages/edge-sync/package.json ./packages/edge-sync/
COPY packages/i18n/package.json ./packages/i18n/
COPY packages/mcp-core/package.json ./packages/mcp-core/
COPY packages/shared/package.json ./packages/shared/
COPY packages/wire/package.json ./packages/wire/
RUN corepack enable \
    && pnpm install --frozen-lockfile --prod --filter "@memory/edge-sync..." --filter "@memory/authcheck..." --filter "@memory/callexec..." \
    && pnpm store prune \
    && test -x node_modules/.bin/tsx

COPY contracts ./contracts
COPY packages/authcheck/tsconfig.json ./packages/authcheck/
COPY packages/authcheck/src ./packages/authcheck/src
COPY packages/callexec/tsconfig.json ./packages/callexec/
COPY packages/callexec/src ./packages/callexec/src
COPY packages/edge-sync/tsconfig.json ./packages/edge-sync/
COPY packages/edge-sync/src ./packages/edge-sync/src
COPY packages/i18n/tsconfig.json ./packages/i18n/
COPY packages/i18n/src ./packages/i18n/src
COPY packages/mcp-core/tsconfig.json ./packages/mcp-core/
COPY packages/mcp-core/src ./packages/mcp-core/src
COPY packages/shared/tsconfig.json ./packages/shared/
COPY packages/shared/src ./packages/shared/src
COPY packages/wire/tsconfig.json ./packages/wire/
COPY packages/wire/src ./packages/wire/src
COPY tools/release/edge-keys.mjs ./tools/release/
COPY tools/edge/stand-pki.mjs ./tools/edge/

RUN chown -R root:root /app && chmod -R a+rX,go-w /app
ENV NODE_ENV=production
ENV MEMORY_VERSION=${MEMORY_VERSION} MEMORY_COMMIT=${MEMORY_COMMIT}
USER 1000:1000
CMD ["node", "--import", "tsx", "packages/authcheck/src/index.ts"]
