// Formats by locale: numbers, dates and times in a time zone, sorting. Kept out of core.ts so that
// the byte-copied core stays free of Intl and of regional literals; the panel has formats of its own.
import { DEFAULT_LOCALE, localeOf, type Locale } from "./core.ts";
import { LANGUAGES } from "./languages.ts";

const MAX_CACHED = 64;
const TAGS: ReadonlyMap<string, string> = new Map(LANGUAGES.map((l) => [l.code, l.intl]));
const numbers = new Map<Locale, Intl.NumberFormat>();
const collators = new Map<Locale, Intl.Collator>();
const clocks = new Map<string, Intl.DateTimeFormat>();
const days = new Map<string, Intl.DateTimeFormat>();

/** The Intl tag of a locale from the language registry (en-GB, ru-RU, de-DE, es-ES, fr-FR); unknown — English. */
export function intlTagOf(locale: Locale): string {
  return TAGS.get(localeOf(locale)) ?? TAGS.get(DEFAULT_LOCALE)!;
}

/** A number with the locale's digit grouping: ru 2 895 → «2 895» (no-break space U+00A0), en → "2,895". */
export function fmtNumber(locale: Locale, n: number): string {
  const loc = localeOf(locale);
  let f = numbers.get(loc);
  if (!f) {
    f = new Intl.NumberFormat(intlTagOf(loc));
    numbers.set(loc, f);
  }
  return f.format(n);
}

export type DateTimeStyle = "date" | "time" | "dateTime" | "dateTimeZone";

/** Wall clock parts of an instant in a zone; RangeError for an unknown zone. */
function clockOf(tz: string): Intl.DateTimeFormat {
  let f = clocks.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
    if (clocks.size >= MAX_CACHED) clocks.clear();
    clocks.set(tz, f);
  }
  return f;
}

/** The numeric day of an instant in zone tz as the locale writes it (ru 05.10.2030, de 05.10.2030, fr 05/10/2030). */
function dayOf(tag: string, tz: string, d: Date): string {
  const key = `${tag} ${tz}`;
  let f = days.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(tag, { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" });
    if (days.size >= MAX_CACHED) days.clear();
    days.set(key, f);
  }
  return f.format(d);
}

/**
 * An instant as text in the zone tz. English: YYYY-MM-DD · HH:MM · YYYY-MM-DD HH:MM · YYYY-MM-DD HH:MM (<tz>). Every
 * other language writes the day in its own numeric form (Russian DD.MM.YYYY, French DD/MM/YYYY): <day> · HH:MM ·
 * <day> HH:MM · <day>, HH:MM (<tz>) — for Russian exactly the shapes of the existing Russian texts. An invalid date or
 * zone throws RangeError (callers keep their own fallback text).
 */
export function fmtDateTime(locale: Locale, tz: string, at: Date | string | number, style: DateTimeStyle): string {
  const d = at instanceof Date ? at : new Date(at);
  if (Number.isNaN(d.getTime())) throw new RangeError("fmtDateTime: invalid date");
  if (typeof tz !== "string" || !tz) throw new RangeError("fmtDateTime: invalid time zone");
  const parts = clockOf(tz).formatToParts(d);
  const get = (type: Intl.DateTimeFormatPartTypes): string => parts.find((p) => p.type === type)?.value ?? "";
  const loc = localeOf(locale);
  const iso = loc === DEFAULT_LOCALE;
  const date = iso ? `${get("year")}-${get("month")}-${get("day")}` : dayOf(intlTagOf(loc), tz, d);
  const time = `${get("hour")}:${get("minute")}`;
  switch (style) {
    case "date": return date;
    case "time": return time;
    case "dateTime": return `${date} ${time}`;
    case "dateTimeZone": return iso ? `${date} ${time} (${tz})` : `${date}, ${time} (${tz})`;
    default: throw new RangeError("fmtDateTime: unknown style");
  }
}

/** A collator for sorting names and titles in the locale's order. */
export function collator(locale: Locale): Intl.Collator {
  const loc = localeOf(locale);
  let c = collators.get(loc);
  if (!c) {
    c = new Intl.Collator(loc);
    collators.set(loc, c);
  }
  return c;
}
