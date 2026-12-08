# The relay of the external-server link (service memory-relay of compose.edge-link.yaml): the final image holds only
# the bundled memory-relay.mjs and link-egress.mjs (no dependency; service link-egress of the two-host link) on the pinned Node runtime — no packages/, no node_modules, no sources, no package
# manager. The bundle is made by tools/edge/build.mjs in the build stage, the same bundle the isolation check judges,
# and every file of it is compared with the build manifest before it is copied. Built from the repository root.

# ---- build: esbuild from the pnpm store, targets of tools/edge/allowed-deps.json
FROM node:22-bookworm-slim@sha256:83f487e0a63425e5b4d146fb5e5be574bcbe1b7b843d3ebafdd95eaf7767a7e5 AS build
WORKDIR /src
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml .npmrc tsconfig.base.json ./
COPY packages/bridge/package.json ./packages/bridge/
COPY packages/edge-auth/package.json ./packages/edge-auth/
COPY packages/edge-core/package.json ./packages/edge-core/
COPY packages/edge-logpump/package.json ./packages/edge-logpump/
COPY packages/edge-mcp/package.json ./packages/edge-mcp/
COPY packages/mcp-core/package.json ./packages/mcp-core/
COPY packages/wire/package.json ./packages/wire/
RUN corepack enable \
    && pnpm install --frozen-lockfile --filter prisma-memory --filter "@memory/bridge..." --filter "@memory/edge-mcp..." \
       --filter "@memory/edge-auth..." --filter "@memory/edge-logpump..."
COPY tools/edge ./tools/edge
COPY contracts ./contracts
COPY packages/bridge ./packages/bridge
COPY packages/edge-auth ./packages/edge-auth
COPY packages/edge-core ./packages/edge-core
COPY packages/edge-logpump ./packages/edge-logpump
COPY packages/edge-mcp ./packages/edge-mcp
COPY packages/mcp-core ./packages/mcp-core
COPY packages/wire ./packages/wire
RUN node tools/edge/build.mjs --out /src/out --sha local && test -s /src/out/local/bridge/memory-relay.mjs
RUN node -e 'const fs=require("fs"),c=require("crypto"),d="/src/out/local/bridge/";const m=JSON.parse(fs.readFileSync(d+"manifest.json","utf8"));if(!m.files||!m.files["memory-relay.mjs"])throw new Error("memory-relay.mjs is not in the build manifest");for(const[n,e]of Object.entries(m.files)){const h=c.createHash("sha256").update(fs.readFileSync(d+n)).digest("hex");if(h!==e.sha256)throw new Error("the sum of "+n+" differs from the build manifest")}'

# ---- final: one file
FROM node:22-bookworm-slim@sha256:83f487e0a63425e5b4d146fb5e5be574bcbe1b7b843d3ebafdd95eaf7767a7e5
ARG MEMORY_VERSION=0.0.0-local
ARG MEMORY_COMMIT=unknown
LABEL org.opencontainers.image.title="prisma-memory-relay" \
      org.opencontainers.image.version="${MEMORY_VERSION}" \
      org.opencontainers.image.revision="${MEMORY_COMMIT}" \
      org.opencontainers.image.licenses="LicenseRef-Prisma-Memory"
COPY --from=build --chmod=0444 /src/out/local/bridge/memory-relay.mjs /opt/memory-bridge/memory-relay.mjs
# link-egress: the relay's only way out when the external server is another host (compose.edge-link-address.yaml)
COPY --chmod=0444 deploy/compose/images/link-egress.mjs /opt/memory-bridge/link-egress.mjs
# COPY --chmod gives the folder it creates the files' mode (0444): the process user could not enter it
RUN chmod 0555 /opt/memory-bridge
WORKDIR /opt/memory-bridge
ENV NODE_ENV=production
USER 1000:1000
CMD ["node", "--disallow-code-generation-from-strings", "--disable-proto=throw", "--no-addons", "memory-relay.mjs"]
