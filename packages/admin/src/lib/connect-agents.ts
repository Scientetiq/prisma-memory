import type { OAuthClientKind, OAuthConnection } from "./connections";
import type { MyKey } from "./types";

export const isLiveKey = (k: Pick<MyKey, "revoked_at" | "expires_at" | "preview">, now = Date.now()): boolean =>
  !k.revoked_at && !k.preview && !(k.expires_at && Date.parse(k.expires_at) <= now);

export const isAgentKey = (k: Pick<MyKey, "client_kind">): boolean => k.client_kind !== "script";

export interface Connected { kind: OAuthClientKind; at: string; byKey: boolean }

export function connectedKinds(keys: readonly MyKey[], conns: readonly OAuthConnection[], now = Date.now()): Connected[] {
  const by = new Map<OAuthClientKind, Connected>();
  const put = (kind: OAuthClientKind, at: string, byKey: boolean) => { const p = by.get(kind); if (!p || Date.parse(at) > Date.parse(p.at)) by.set(kind, { kind, at, byKey }); };
  for (const c of conns) if (c.status === "active") put(c.client_kind, c.last_used_at ?? c.created_at, false);
  for (const k of keys) {
    const kind = k.client_kind ?? "cloud_other";
    if (kind !== "script" && k.last_used_at && isLiveKey(k, now)) put(kind, k.last_used_at, true);
  }
  return [...by.values()].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}
