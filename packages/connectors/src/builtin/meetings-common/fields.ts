// The conversions of the meeting kinds (zoom, google_meet): a provider's value to a value of a meeting item. Everything
// here is a pure function of its arguments; the kinds read the provider's answers, this file says what of them can be
// used and in which form.
import { createHash } from "node:crypto";
import { nf } from "../../sdk/nf.ts";

/** Characters of an id (a meeting's, a transcript file's) that can be used. */
export const ID_MAX = 200;
/** Characters of a start (or of another time) of the provider that are read. */
export const TIME_MAX = 40;
/** A title of a meeting item. */
export const TITLE_MAX = 300;
/** A meeting item's duration: one week. */
export const DURATION_MAX_SEC = 604_800;
/** A participant's name in a meeting item. */
export const NAME_MAX = 200;
/** The language of a meeting item: `xx` or `xx-YY`. */
export const LANGUAGE = /^[a-z]{2}(-[A-Z]{2})?$/;

const DAY_MS = 86_400_000;
const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
/** A date with a time and its offset: `YYYY-MM-DDTHH:MM[:SS[.fraction]]` and `Z` or `±HH:MM`. */
const INSTANT = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?(Z|[+-]\d{2}:?\d{2})$/;
/** Control characters, line breaks and the line and paragraph separators. */
const BREAKS = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g;
/** The direction characters the SDK removes from a one-line field (sdk/items.ts). */
const DIRECTION = /[\u202a-\u202e\u2066-\u2069]/g;
/** A half of a surrogate pair without its other half (the SDK makes it U+FFFD). */
const LONE_SURROGATE = /[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g;
/**
 * The characters of General Category M (nonspacing, spacing and enclosing marks alike) in one run, as the run reaches
 * the cut, that the cleaning keeps: this product's own limit, chosen for the cost of NFC, whose reordering of one run
 * of marks grows, in the worst case, with the square of the run. A one-line field reaches the cut without its
 * direction characters (oneLine), so two runs the provider gave apart can arrive as one. A longer run keeps its first
 * MARKS_MAX and loses the rest, whatever their combining class, so an unusually long run (a vowel sign repeated for
 * emphasis, say) is changed. NFC can make a kept run longer than MARKS_MAX by decomposing its marks; that is not cut
 * again.
 */
export const MARKS_MAX = 30;
/** A run of more than MARKS_MAX combining marks. */
const LONG_MARKS = new RegExp(`\\p{M}{${MARKS_MAX + 1},}`, "gu");

/** The first MARKS_MAX marks of a longer run (a mark outside the Basic Multilingual Plane is two units). */
function firstMarks(run: string): string {
  let i = 0;
  for (let n = 0; n < MARKS_MAX; n++) i += run.codePointAt(i)! > 0xffff ? 2 : 1;
  return run.slice(0, i);
}

/**
 * "Cleaned": a lone half of a surrogate pair U+FFFD; every run of more than MARKS_MAX combining marks cut to its first
 * MARKS_MAX; Unicode NFC; every control character, line break and line or paragraph separator a space; runs of spaces
 * one; trimmed. The form the SDK leaves as it is (its body cleaning), so the kinds count, compare and join texts in
 * the form an item keeps. The cut comes before NFC: NFC reorders the marks of one run among themselves, a work that in
 * the worst case grows with the square of the run, so with the cut the work of the normalization is bounded by a
 * constant for each character. Every text of an item passes here once (titles, names, speakers, the transcript's
 * text), in the form its kind hands over: a Meet entry's text as the provider gave it; a Zoom cue's text after the
 * WebVTT parser has taken it apart (tags removed, character references decoded, the cue's lines joined), so two runs
 * of marks the file parted by a tag can reach the cut as one; a one-line field after oneLine has taken out its
 * direction characters. The cut of marks is made here alone, once: NFC can lengthen a run of marks past MARKS_MAX,
 * and no later step of the connector or the delivery cuts the runs of marks again. The length limits of the fields
 * are another cut, made apart from this one: a one-line field is cut to its length after it is cleaned (`line`,
 * `cutLine`; a title also before, to four times its length, `titleOf`), so a run of marks at the end of a long title
 * or name can lose marks there, and the marks this keeps reach the record only within the field's length. White
 * space is another matter: what is kept here (a no-break space inside a text among it) is the item's, and its
 * stored segments hold it so, but the gateway folds the white space of a title, and the transcript rendered from the
 * segments folds it in each line.
 */
export function clean(s: string): string {
  return nf(s.replace(LONE_SURROGATE, "\ufffd").replace(LONG_MARKS, firstMarks), "NFC").replace(BREAKS, " ").replace(/ {2,}/g, " ").trim();
}

/**
 * A one-line field (a title, a speaker, a participant's name) from a provider's value: without direction characters,
 * cleaned and cut to `max`: the form the SDK's one-line cleaning leaves as it is. A string of its own: it holds no
 * part of the value it was made from (a cut or a trim of a long provider value would keep the whole value alive).
 */
export function line(s: string, max: number): string {
  return cutLine(oneLine(s), max);
}

/**
 * A one-line field before its cut: without direction characters, then cleaned (the form its length is measured in).
 * The direction characters go first, so the cut of long runs of marks sees the runs they separated as one: b, 15 ×
 * U+0301, U+202A and 16 × U+0301 reach it as one run of 31, of which 30 are kept. Applied once, to the provider's
 * value: what it gives is never cleaned again (a second cleaning is not the same text: NFC can make a run of marks
 * longer than MARKS_MAX, which the cut of a second cleaning would shorten).
 */
export function oneLine(s: string): string {
  return clean(s.replace(DIRECTION, ""));
}

/**
 * A one-line field from a value already in the form oneLine gives (or already cut from one): cut to `max` and
 * trimmed, not cleaned again; a string of its own.
 */
export function cutLine(s: string, max: number): string {
  return own(cut(s, max).trim());
}

/** A copy of a short string that holds no reference to the string it was cut from. */
export function own(s: string): string {
  const codes = new Array<number>(s.length);
  for (let i = 0; i < s.length; i++) codes[i] = s.charCodeAt(i);
  let out = "";
  for (let i = 0; i < codes.length; i += 4096) out += String.fromCharCode(...codes.slice(i, i + 4096));
  return out;
}

/** "Cut": at most `max` UTF-16 units, never between the halves of a pair. */
export function cut(s: string, max: number): string {
  if (s.length <= max) return s;
  const t = s.slice(0, max);
  const last = t.charCodeAt(t.length - 1);
  return last >= 0xd800 && last <= 0xdbff ? t.slice(0, -1) : t;
}

/** A string of at most `max` characters, else null (a value over its cap counts as absent). */
export function capped(v: unknown, max: number): string | null {
  return typeof v === "string" && v.length <= max ? v : null;
}

/** A usable id: 1 to 200 characters of printable ASCII without a space, not `.` or `..`. */
export function usableId(v: unknown): v is string {
  return typeof v === "string" && v.length >= 1 && v.length <= ID_MAX && /^[\x21-\x7e]+$/.test(v) && v !== "." && v !== "..";
}

/**
 * The instant of a provider's time in milliseconds, or null: at most 40 characters, a date with a time and an offset (a
 * time without one names no instant), every part in its range.
 */
export function instantOf(v: unknown): number | null {
  if (typeof v !== "string" || v.length > TIME_MAX) return null;
  const m = INSTANT.exec(v);
  if (!m) return null;
  const [y, mo, d, h, mi] = [m[1], m[2], m[3], m[4], m[5]].map(Number) as [number, number, number, number, number];
  const s = m[6] === undefined ? 0 : Number(m[6]);
  const ms = m[7] === undefined ? 0 : Number(m[7].padEnd(3, "0").slice(0, 3));
  if (mo < 1 || mo > 12 || d < 1 || h > 23 || mi > 59 || s > 59) return null;
  const date = dateOf(y, mo, d);
  if (date === null) return null;
  const base = date + ((h * 60 + mi) * 60 + s) * 1000 + ms;
  let offset = 0;
  if (m[8] !== "Z") {
    const z = m[8]!.replace(":", "");
    const oh = Number(z.slice(1, 3)), om = Number(z.slice(3, 5));
    if (oh > 23 || om > 59) return null;
    offset = (z[0] === "-" ? -1 : 1) * (oh * 60 + om) * 60_000;
  }
  const t = base - offset;
  return Number.isFinite(t) ? t : null;
}

/** An instant in UTC with milliseconds, as `started_at` carries it. */
export const utc = (ms: number): string => new Date(ms).toISOString();

/** The UTC day of an instant, `YYYY-MM-DD`. */
export const dayOf = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

/**
 * Midnight of a date of UTC in milliseconds, the four-digit year as it is written (Date.UTC would read the years 0 to
 * 99 as 1900 to 1999); null when there is no such date.
 */
function dateOf(y: number, mo: number, d: number): number | null {
  const t = new Date(0).setUTCFullYear(y, mo - 1, d);
  const back = new Date(t);
  return back.getUTCFullYear() === y && back.getUTCMonth() === mo - 1 && back.getUTCDate() === d ? t : null;
}

/** The first instant of a day; null when the text is not a date. */
export function dayStart(day: string): number | null {
  const m = DAY.exec(day);
  if (!m) return null;
  return dateOf(Number(m[1]), Number(m[2]), Number(m[3]));
}

/** The day `n` days after `day` (before it for a negative `n`). */
export const addDays = (day: string, n: number): string => dayOf(dayStart(day)! + n * DAY_MS);

/** The start of a day plus one day. */
export const dayEnd = (day: string): number => dayStart(day)! + DAY_MS;

/** The mark of a meeting in the cursor: the first 12 hexadecimal characters of the SHA-256 of its id. */
export const markOf = (id: string): string => createHash("sha256").update(id, "utf8").digest("hex").slice(0, 12);

/** `external_version`: the first 32 hexadecimal characters of the SHA-256 over the parts, in their order. */
export const versionOf = (parts: readonly string[]): string => createHash("sha256").update(JSON.stringify(parts), "utf8").digest("hex").slice(0, 32);

/**
 * A title: cleaned first, then cut to 300, so the cut counts what is kept; undefined when nothing is left. The cleaning
 * reads no more than the first 4 × 300 units of the provider's value, so a topic of any length costs the same, and the
 * title is a string of its own.
 */
export function titleOf(v: unknown): string | undefined {
  if (typeof v !== "string") return undefined;
  const t = line(cut(v, 4 * TITLE_MAX), TITLE_MAX);
  return t === "" ? undefined : t;
}

/** A duration in whole seconds held to 0 … one week; undefined when the value is not a number. */
export function durationOf(sec: unknown): number | undefined {
  if (typeof sec !== "number" || !Number.isFinite(sec)) return undefined;
  return Math.min(DURATION_MAX_SEC, Math.max(0, Math.floor(sec)));
}

/** The connection's language when it is of the form a meeting item takes. */
export function languageOf(config: unknown): string | undefined {
  const v = typeof config === "object" && config !== null ? (config as { language?: unknown }).language : undefined;
  return typeof v === "string" && LANGUAGE.test(v) ? v : undefined;
}
