// Settings rows as the panel lists them: the description of each key in the reader's language — the catalogue of
// @memory/shared (settingDescription, overlays included); the description stored in the database for a key the catalogue
// does not describe. A retired key (retired-settings.ts: the settings of the removed inside agent sign-ins) carries
// `retired: true`; the field is absent on every other key.
import { isRetiredSetting, settingDescription, type Locale } from "@memory/shared";

export function describedSettings<T extends { category: string; key: string; description: string | null }>(rows: readonly T[], locale: Locale): Array<T & { retired?: true }> {
  return rows.map((r) => ({ ...r, description: settingDescription(locale, `${r.category}.${r.key}`, r.description),
                            ...(isRetiredSetting(`${r.category}.${r.key}`) ? { retired: true as const } : {}) }));
}
