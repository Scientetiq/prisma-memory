import "server-only";
import { tryGw } from "./api";
import { attentionExtras, type AttentionInput } from "./attention";
import type { AdminDeletionRequests } from "./deletion-requests";
import type { AdminUserRow, Page, Space } from "./types";

type Extras = Pick<AttentionInput, "notReady" | "orgNoOwner" | "deletionMeetings">;

/** `loadState`: also say whether the administrators list loaded (an empty `notReady` alone cannot tell "none" from "did not load"). */
export async function loadAttentionExtras(): Promise<Extras>;
export async function loadAttentionExtras(opts: { loadState: true }): Promise<Extras & { adminsLoaded: boolean }>;
export async function loadAttentionExtras(opts: { loadState?: boolean } = {}): Promise<Extras & { adminsLoaded?: boolean }> {
  const [orgSpaces, admins, deletion] = await Promise.all([
    tryGw<Page<Space>>("/api/v1/admin/spaces", { query: { kind: "org", status: "active", limit: 5 } }),
    tryGw<{ items: AdminUserRow[] }>("/api/v1/admin/admin-users"),
    tryGw<AdminDeletionRequests>("/api/v1/admin/deletion-requests", { query: { limit: 1 } }),
  ]);
  const extras = attentionExtras({ orgSpaces: orgSpaces.ok ? orgSpaces.data : null, admins: admins.ok ? admins.data : null, deletion: deletion.ok ? deletion.data : null });
  return opts.loadState ? { ...extras, adminsLoaded: admins.ok } : extras;
}
