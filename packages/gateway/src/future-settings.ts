// The settings as a batch of PUT /api/v1/admin/settings would leave them, read the way Settings.get reads the stored ones:
// the cross checks of the save judge the future state (today: whether the batch closes the password form of the
// workplace, admin.ts closesPasswordForm).
import { SETTINGS_READ_WHOLE, type Settings } from "@memory/shared";

type Getter = Pick<Settings, "get">;

const jsonType = (v: unknown): string => (v === null ? "null" : Array.isArray(v) ? "array" : typeof v);
const isPlainObject = (v: unknown): v is Record<string, unknown> => jsonType(v) === "object";

/**
 * The settings after the batch, read like Settings.get: a batch value null or "" — the fallback (the seed default is the
 * caller's fallback), a value of another JSON type than the seed default — the default, an object merged over the default
 * (a key of SETTINGS_READ_WHOLE as given, never merged), an array replaced. Keys outside the batch — as they are now.
 */
export function futureSettings(settings: Pick<Settings, "get" | "meta">, items: ReadonlyArray<{ category: string; key: string; value?: unknown }>): Getter {
  const next = new Map(items.map((i) => [`${i.category}.${i.key}`, i.value ?? null] as const));
  return {
    get: <T,>(path: `${string}.${string}`, fallback: T): T => {
      if (!next.has(path)) return settings.get<T>(path, fallback);
      const v = next.get(path);
      if (v === null || v === undefined || v === "") return fallback;
      const def = settings.meta(path).defaultValue;
      const ref = def ?? fallback;
      if (ref !== null && ref !== undefined && jsonType(ref) !== jsonType(v)) return (def ?? fallback) as T;
      if (SETTINGS_READ_WHOLE.has(path)) return v as T;
      if (isPlainObject(v) && isPlainObject(ref)) return { ...(fallback as object), ...(isPlainObject(def) ? def : {}), ...v } as T;
      return v as T;
    },
  };
}
