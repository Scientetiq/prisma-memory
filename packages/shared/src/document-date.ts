// A document's own date. `occurred_at` of a document is the day it was written: the caller's `occurred_at`; without it —
// a full date in the front matter of a Markdown or text file (`date:` or `created:`); without that — the day of upload,
// marked so that the describe stage may later set the date it found in the content (attrs.date_source). A caller's date
// carries no mark and is never changed afterwards.
import { localDay } from "./morning-note.ts";
import { splitFrontMatter } from "./pipeline-text/front-matter.ts";
import { dayExists, zonedWallToInstant } from "./zoned-time.ts";

/** attrs.date_source of a document: `upload` — the day of upload stands in for a date nobody gave; `content` — the date found in the document. */
export type DateSource = "upload" | "content";

/** The front-matter keys that carry a document's own date, in this order. */
export const FRONT_MATTER_DATE_KEYS = Object.freeze(["date", "created"] as const);

/** A calendar day `YYYY-MM-DD` that exists, or null (the describe answer, a front-matter value cut to its day). */
export function documentDay(value: unknown): string | null {
  return typeof value === "string" && dayExists(value) ? value : null;
}

/**
 * The day of a front-matter date: `YYYY-MM-DD`, alone or followed by a time (`2026-03-04T10:00`, `2026-03-04 10:00:00+02:00`)
 * — the day as written; a year, a month or any other form — null.
 */
export function frontMatterDay(text: string): string | null {
  const [meta] = splitFrontMatter(text);
  for (const k of FRONT_MATTER_DATE_KEYS) {
    const m = /^(\d{4}-\d{2}-\d{2})(?:[T ]\d{2}:\d{2}[\d:.]* ?(?:Z|[+-]\d{2}:?\d{2})?)?$/.exec((meta[k] ?? "").trim());
    const day = documentDay(m?.[1]);
    if (day) return day;
  }
  return null;
}

/**
 * The instant a day-only document date is stored as: noon of that day in the installation's time zone — the same day in
 * every view that prints the UTC day of the instant for zones up to ±11 hours, and inside the day of a period filter, which
 * the search reads in the installation's zone too.
 */
export function documentDayInstant(day: string, tz: string): Date {
  return new Date(zonedWallToInstant(`${day}T12:00`, tz) ?? Date.parse(`${day}T12:00:00Z`));
}

/** A day is usable as a document's date when it is not after the day of `at` (the upload) in the installation's zone. */
export function dayNotAfter(day: string, at: Date | number, tz: string): boolean {
  return day <= localDay(typeof at === "number" ? at : at.getTime(), tz);
}
