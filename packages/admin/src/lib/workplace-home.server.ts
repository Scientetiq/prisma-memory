import "server-only";
import { tryGw } from "./api";
import { call } from "./gateway";
import { readSession } from "./session";
import { webRole, type WebRole } from "./web-role";
import { workplaceHome, workplaceSignIn } from "./workplace-home";

type SettingsItems = { items: Array<{ category: string; key: string; value: unknown }> };

const workplaceUrlOf = (data: unknown): unknown => {
  const items = (data as Partial<SettingsItems> | null)?.items;
  return Array.isArray(items) ? items.find((i) => i?.category === "access" && i?.key === "workplace_url")?.value : null;
};

/**
 * The workspace's start page as a link from this process: "/" where this process serves the workspace; from the panel
 * on its own port (role panel), the address in access.workplace_url, or "/" when it is not set.
 */
export async function workplaceHomeHere(role: WebRole = webRole()): Promise<string> {
  if (role !== "panel") return "/";
  const settings = await tryGw<SettingsItems>("/api/v1/admin/settings");
  return workplaceHome(role, settings.ok ? workplaceUrlOf(settings.data) : null);
}

/**
 * The workspace's sign-in page as a link from the panel's sign-in page: "/login" where this process serves the
 * workspace. From the panel on its own port, /login on the address in access.workplace_url; the settings are read only
 * with a panel session the browser already holds, so without one, or without the setting, there is no link (null).
 * Never redirects: the page that asks is the sign-in page itself.
 */
export async function workplaceSignInHere(role: WebRole = webRole()): Promise<string | null> {
  if (role !== "panel") return "/login";
  try {
    const session = await readSession();
    if (!session) return null;
    const r = await call("/api/v1/admin/settings", { token: session.token, timeoutMs: 10_000 });
    return r.status === 200 ? workplaceSignIn(role, workplaceUrlOf(r.data)) : null;
  } catch {
    return null;
  }
}
