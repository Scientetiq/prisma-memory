import type { WebRole } from "./web-role";

export function workplaceHome(role: WebRole, workplaceUrl: unknown): string {
  if (role !== "panel" || typeof workplaceUrl !== "string" || !workplaceUrl.trim()) return "/";
  try {
    const u = new URL(workplaceUrl.trim());
    return u.protocol === "https:" || u.protocol === "http:" ? `${u.origin}/` : "/";
  } catch {
    return "/";
  }
}

/**
 * The workspace's sign-in page as a link from this process: "/login" where this process serves the workspace; from the
 * panel on its own port, /login on the origin of access.workplace_url, or null when that address is not known.
 */
export function workplaceSignIn(role: WebRole, workplaceUrl: unknown): string | null {
  if (role !== "panel") return "/login";
  const home = workplaceHome(role, workplaceUrl);
  return home === "/" ? null : `${home}login`;
}
