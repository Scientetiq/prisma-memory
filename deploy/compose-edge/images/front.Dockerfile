# The built-in TLS front of the external server (deploy/compose-edge, profile front): Caddy with
# deploy/compose-edge/front/Caddyfile. Built from the repository root (build context ../..). The base image is pinned by
# its index digest, the same as the front of the internal install. The file capability that lets the binary bind ports
# below 1024 is removed: the front runs as its own uid 62004 with every capability dropped and listens on 8443 inside;
# compose publishes the host's port to it. No certificate or key is in this image: setup places the operator's files.
FROM caddy:2.11.9-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0 AS edge-front
ARG MEMORY_VERSION=dev
ARG MEMORY_COMMIT=local
LABEL org.opencontainers.image.title="prisma-memory-edge-front" \
      org.opencontainers.image.version="${MEMORY_VERSION}" \
      org.opencontainers.image.revision="${MEMORY_COMMIT}" \
      org.opencontainers.image.licenses="LicenseRef-Prisma-Memory"
RUN setcap -r /usr/bin/caddy && mkdir -p /run/credentials/front
COPY --chmod=0444 deploy/compose-edge/front/Caddyfile /etc/caddy/Caddyfile
# the configuration must adapt (syntax, directives, matchers) or the image is not built; the full check with the
# operator's certificate in place is `caddy validate` in the running container (test/scenario-one-server.sh, step front)
RUN EDGE_PUBLIC_HOST=edge.example.test caddy adapt --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null \
 && EDGE_PUBLIC_HOST=edge.example.test EDGE_TRUSTED_PROXIES="192.0.2.0/24 198.51.100.4/32" EDGE_PROXY_PROTOCOL_FROM="203.0.113.0/28 198.51.100.5/32" \
    caddy adapt --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null
USER 62004:62004
