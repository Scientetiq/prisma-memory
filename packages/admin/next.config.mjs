import { contentSecurityPolicy } from "./src/lib/security-headers.mjs";

import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    rules: {
      "*.{ts,tsx}": [
        { condition: "browser", loaders: ["./tools/i18n/client-split.cjs"] },
        { condition: { not: "browser" }, loaders: ["./tools/i18n/route-messages.cjs"] },
      ],
    },
  },
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  allowedDevOrigins: ["*.*.*.*"],
  experimental: {
    serverActions: { bodySizeLimit: "8mb" },
  },
  // The development server prints the arguments of every server function; a one-time secret has no place in a log.
  logging: { serverFunctions: false },
  // The old short addresses of panel sections (/settings, /people, ...) are redirected by proxy.ts, after the role gate:
  // redirects here run before it, and a workplace process with the panel on its own port must not point into /admin.
  async redirects() {
    return [{ source: "/favicon.ico", destination: "/icon.svg", permanent: false }];
  },
  async headers() {
    const noStore = { key: "Cache-Control", value: "no-store" };
    const csp = { key: "Content-Security-Policy", value: contentSecurityPolicy() };
    return [
      { source: "/:path*", headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "same-origin" },
        { key: "X-Frame-Options", value: "DENY" },
        csp,
      ] },
      { source: "/auth/oidc/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }, noStore] },
      { source: "/login", headers: [noStore] },
      { source: "/admin/login", headers: [noStore] },
      // The pages that show a sign-in link once, and "Connect an agent", which shows the company address and the person's
      // own link (/external now only leads there; kept for an old bookmark).
      { source: "/connect", headers: [noStore] },
      { source: "/external", headers: [noStore] },
      { source: "/admin/external", headers: [noStore] },
    ];
  },
};

function configure(phase) {
  // Production startup uses the built data on a read-only filesystem; only build/dev generate artifacts.
  const { PHASE_PRODUCTION_BUILD, PHASE_DEVELOPMENT_SERVER } = require("next/constants");
  if (phase === PHASE_PRODUCTION_BUILD || phase === PHASE_DEVELOPMENT_SERVER) {
    require("./tools/i18n/client-manifest.cjs").generate();
  }
  return nextConfig;
}

// Keep the existing config object API available to source-level consumers as well as Next's phase callback.
export default Object.assign(configure, nextConfig);
