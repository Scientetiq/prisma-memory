// Where a link into the admin panel goes. With the panel on its own port the workplace process (role workplace) does not
// serve /admin, and it names the panel's own address, MEMORY_PANEL_URL, in two places only: the menu item for a signed-in
// person who holds an administrator role (lib/panel-link.server.ts), and the way back from a preview the gateway confirmed
// (a preview is opened by an administrator from the panel). Never on the sign-in page, never on an error page, never to
// a visitor who is not signed in. A process that serves the panel itself (roles all and panel) keeps the plain path.
import { webRole, type WebRole } from "./web-role";

/** Values of MEMORY_PANEL_URL already reported as malformed: one warning line per value and process. */
const reported = new Set<string>();

/** The origin of MEMORY_PANEL_URL (http or https, no user name or password); unset or malformed — null. */
export function panelOrigin(raw: string | undefined = process.env.MEMORY_PANEL_URL): string | null {
  const v = (raw ?? "").trim();
  if (!v) return null;
  try {
    const u = new URL(v);
    if ((u.protocol === "http:" || u.protocol === "https:") && u.hostname && !u.username && !u.password) return u.origin;
  } catch { /* reported below */ }
  if (!reported.has(v)) {
    reported.add(v);
    console.warn(`memory_panel_url_invalid: MEMORY_PANEL_URL is set but is not an http(s) origin (${v.length} characters); the workplace shows no link into the panel`);
  }
  return null;
}

/** A panel path (starting with /admin) on the panel's own address, or null when that address is not set. */
export function panelAddress(path: string, raw: string | undefined = process.env.MEMORY_PANEL_URL): string | null {
  const origin = panelOrigin(raw);
  return origin ? `${origin}${path}` : null;
}

/** A link to a panel path from this process: the path itself where this process serves the panel; from the workplace, none. */
export function panelHref(path: string, role: WebRole = webRole()): string | null {
  return role === "workplace" ? null : path;
}

/**
 * Where the way back from a preview leads: the panel path where this process serves the panel; from the workplace, the
 * panel's address only for a preview the gateway confirmed (otherwise null, and the caller sends to the sign-in page).
 */
export function previewPanelHref(path: string, verified: boolean, role: WebRole = webRole(), raw: string | undefined = process.env.MEMORY_PANEL_URL): string | null {
  if (role !== "workplace") return path;
  return verified ? panelAddress(path, raw) : null;
}
