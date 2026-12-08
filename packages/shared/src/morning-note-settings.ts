// Setting access.morning_note — the personal morning note by e-mail.
// The value carries numbers only: there is no option that adds titles or text, so an unknown field (such as "titles") is
// refused at save time, as access.org_review_digest refuses one.
import { tzValid } from "./zoned-time.ts";
import { tr } from "@memory/i18n/context";
import { SP_MORNING_NOTE } from "./messages/setting-problems-morning-note.ts";

export const MORNING_NOTE_SETTING = "access.morning_note";
const FIELDS = ["enabled", "time", "tz", "weekdays"] as const;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** Problems of a value of access.morning_note at save time (settings.ts); an empty list — the value is fine. Other paths — none. */
export function morningNoteSettingProblems(path: string, value: unknown): string[] {
  if (path !== MORNING_NOTE_SETTING || value === null) return [];
  if (!value || typeof value !== "object" || Array.isArray(value)) return [tr(SP_MORNING_NOTE.anObject)];
  const o = value as Record<string, unknown>, out: string[] = [];
  const extra = Object.keys(o).filter((k) => !(FIELDS as readonly string[]).includes(k));
  if (extra.length) out.push(tr(SP_MORNING_NOTE.unknownFields, { extra: extra.join(", ") }));
  if ("enabled" in o && typeof o.enabled !== "boolean") out.push(tr(SP_MORNING_NOTE.enabledTrueOrFalse));
  if ("time" in o && !(typeof o.time === "string" && TIME_RE.test(o.time))) out.push(tr(SP_MORNING_NOTE.timeHhMmFrom0000));
  if ("tz" in o && o.tz !== null && !tzValid(o.tz)) out.push(tr(SP_MORNING_NOTE.tzNullTheTimeZoneOf));
  if ("weekdays" in o) {
    const w = o.weekdays;
    const ok = Array.isArray(w) && w.every((d) => typeof d === "number" && Number.isInteger(d) && d >= 1 && d <= 7) && new Set(w).size === w.length;
    if (!ok) out.push(tr(SP_MORNING_NOTE.weekdaysAListOfDistinctWhole));
  }
  return out;
}
