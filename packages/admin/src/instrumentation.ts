// Start of the panel process: Next awaits register() before the first request. The Node runtime reads the instance
// values (interface language, time zone, product name) from the gateway once, at most 3 s; afterwards they refresh on
// demand (src/i18n/instance.server.ts). Other runtimes do nothing here.
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { webRole } = await import("./lib/web-role");
  const { adminPlaneSeparate } = await import("./lib/gateway-transport");
  if (webRole() === "panel" && !adminPlaneSeparate()) {
    // the proxy answers 404 to every page of this process: say why once, at the start
    process.stdout.write(`${JSON.stringify({ t: new Date().toISOString(), level: "error", process: "memory-admin", code: "web_panel_without_admin_address",
      reason: "role panel without GATEWAY_ADMIN_URL: every page answers 404 (the panel on its own port needs ADMIN_PORT)" })}\n`);
  }
  const { startInstanceReader } = await import("./i18n/instance.server");
  await startInstanceReader();
}
