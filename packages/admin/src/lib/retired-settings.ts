// Retired settings: keys nothing reads (the agent sign-in inside the network, which this version does not offer). Their
// stored values stay in the core, which marks each such item `retired: true`; the panel shows none of them anywhere and
// never sends one. An older core does not send the field: then the two categories of that sign-in are hidden by name.
import type { SettingItem, SettingsResponse } from "./types";

/** The categories of the agent sign-in inside the network, hidden by name when the answer marks no item retired. */
export const RETIRED_CATEGORIES: readonly string[] = ["agent_auth", "oauth"];

type Item = Pick<SettingItem, "category" | "key"> & { retired?: unknown };

/** A predicate over `category.key` paths: true for a path the panel must not show or send, for this answer. */
export function retiredPathsOf(items: readonly Item[]): (path: string) => boolean {
  const marked = items.some((i) => i.retired === true);
  if (!marked) return (path) => RETIRED_CATEGORIES.includes(path.slice(0, Math.max(0, path.indexOf("."))));
  const hidden = new Set(items.filter((i) => i.retired === true).map((i) => `${i.category}.${i.key}`));
  return (path) => hidden.has(path);
}

/** The items the panel may show and send: every retired item left out (by the field, or by category on an older core). */
export function visibleSettings<T extends Item>(items: readonly T[]): T[] {
  const retired = retiredPathsOf(items);
  return items.filter((i) => !retired(`${i.category}.${i.key}`));
}

/** The settings answer as the panel uses it: retired items gone, and gone from the list of missing required ones too. */
export function withoutRetired<T extends Pick<SettingsResponse, "items"> & { missing_required?: string[] }>(res: T): T {
  const items = Array.isArray(res.items) ? res.items : [];
  const retired = retiredPathsOf(items);
  return {
    ...res,
    items: items.filter((i) => !retired(`${i.category}.${i.key}`)),
    ...(Array.isArray(res.missing_required) ? { missing_required: res.missing_required.filter((m) => !retired(m)) } : {}),
  };
}
