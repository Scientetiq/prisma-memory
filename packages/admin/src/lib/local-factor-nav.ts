import "server-only";
// The person's own code at sign-in (GET /api/v1/me/local-factor): for the page "Sign-in and password" read fresh, for the
// menu item of that page cached per session like the menu summary. The menu item is there only when the gateway says
// `available` (a live local account with a password); any error, timeout or answer of another shape — no item, the layout
// stays whole, and the page says the state did not load.
import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import { LOCAL_FACTOR_PATH, parseFactorStatus, type LocalFactorStatus } from "./local-factor";
import { meGw } from "./me-api";
import { cachedFetch, NAV_STALE_MS, NAV_TTL_MS, SessionMemo } from "./nav-cache";

export type LocalFactorLoad = { kind: "ok"; status: LocalFactorStatus } | { kind: "none" } | { kind: "error"; status: number; code: string; message: string };

/** The state, fresh. A key or a preview (403) and an older gateway without the route (404) — none. */
export async function loadLocalFactor(key: string): Promise<LocalFactorLoad> {
  let r;
  try {
    r = await meGw<unknown>(key, LOCAL_FACTOR_PATH, { timeoutMs: 10_000 });
  } catch (e) {
    // a redirect of an ended session goes on; anything else is a load that failed, never a broken page
    unstable_rethrow(e);
    return { kind: "error", status: 0, code: "internal", message: "" };
  }
  if (!r.ok) return r.status === 403 || r.status === 404 ? { kind: "none" } : { kind: "error", status: r.status, code: r.code, message: r.message };
  const status = parseFactorStatus(r.data);
  // an answer of another shape is a load that failed (the page says so), not a person without the section
  return status ? { kind: "ok", status } : { kind: "error", status: r.status, code: "unexpected_answer", message: "" };
}

export const localFactorMemo = new SessionMemo<LocalFactorStatus>(NAV_TTL_MS, NAV_STALE_MS);

/** The menu item "Sign-in and password" is shown: the gateway said `available`. Never throws. */
export const localFactorMenu = cache(async (key: string): Promise<boolean> => {
  try {
    const r = await cachedFetch(localFactorMemo, key, async () => {
      const l = await loadLocalFactor(key);
      return l.kind === "ok" ? { ok: true as const, data: l.status } : { ok: false as const };
    });
    return r.data?.available === true;
  } catch {
    return false;
  }
});
