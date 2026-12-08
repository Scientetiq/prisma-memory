import "server-only";
// The menu item into the panel in the workplace, with the panel on its own port: only for a signed-in person who holds an
// administrator role now (memory_admin or security_auditor), read from the person's own access (GET /me/access, the
// same answer the "My access" page shows). The answer is kept per session for a few minutes, so the menu does not ask on
// every page; a role granted or revoked shows after that. A failed read shows no link.
import { meGw } from "./me-api";
import { cachedFetch, SessionMemo } from "./nav-cache";
import { panelAddress } from "./panel-address";
import type { MyAccess } from "./types";
import { webRole, type WebRole } from "./web-role";

export const ADMIN_ROLE_CODES: readonly string[] = ["memory_admin", "security_auditor"];
const KEEP_MS = 5 * 60_000;
export const panelLinkMemo = new SessionMemo<{ admin: boolean }>(KEEP_MS, KEEP_MS);

/** An answer without a list of grants holds no administrator role. */
export function isAdministrator(access: Pick<MyAccess, "grants">, now: number = Date.now()): boolean {
  return Array.isArray(access?.grants) && access.grants.some((g) => ADMIN_ROLE_CODES.includes(g.role_code)
    && !(Date.parse(g.valid_from) > now) && (!g.valid_to || Date.parse(g.valid_to) > now));
}

/** Whether the signed-in person holds an administrator role now (the menu's cached read); a failed read: no. */
export async function holdsAdministratorRole(key: string): Promise<boolean> {
  const r = await cachedFetch(panelLinkMemo, key, async () => {
    const a = await meGw<MyAccess>(key, "/api/v1/me/access");
    return a.ok ? { ok: true as const, data: { admin: isAdministrator(a.data) } } : { ok: false as const };
  });
  return r.data?.admin === true;
}

/** The panel's address for the workplace menu, or null: not role workplace, no MEMORY_PANEL_URL, not an administrator. */
export async function administratorPanelLink(key: string, role: WebRole = webRole()): Promise<string | null> {
  if (role !== "workplace") return null;
  const href = panelAddress("/admin");
  if (!href) return null;
  return await holdsAdministratorRole(key) ? href : null;
}
