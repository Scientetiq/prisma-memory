// Due dates written in words for languages described by a phrase table (German, Spanish, French): one table per
// language code in DUE_WORD_TABLES; a further language is one more table. English and Russian have their own resolvers
// (due-date.ts, ru-date.ts).
//
// The whole phrase is read (the due words of a task, such as "bis Freitag"), never a search inside a longer text.
// Matching ignores case, reads NFC and accepts the usual ASCII spellings: the table's fold maps both the text and the
// table entries (German: ä→ae, ö→oe, ü→ue, ß→ss, and the plain vowel too, so "naechste" and "nachste" both read as
// "nächste"; Spanish and French: accents dropped, so "manana" reads as "mañana").
// Leading words of the table (prepositions such as "bis", "para el", "d'ici") and one leading article are ignored, as
// are trailing words such as "spätestens" or "au plus tard".
//
// Phrases: an ISO day; the table's relative days (today, tomorrow, the day after tomorrow, yesterday); periods (this or
// next week, month, quarter or year and their ends); "in N days / weeks / months"; weekdays with or without a modifier;
// a day with a month name ("5. Dezember", "5 de diciembre", "1er décembre"), with or without a year; a numeric day and
// month in day-first order ("5.12.", "5/12", "05.12.2026"); the end of a named month ("Ende Dezember", "a finales de
// diciembre", "fin décembre") and a named month as a whole ("im Dezember", "en diciembre", "courant décembre").
//
// The role picks the edge of a period: due — its last day, as_of — its first; a phrase that names an end ("Ende des
// Monats") is the last day in both roles. A bare weekday as a due date is the first one after the anchor day, as an
// as_of date the last one on or before it. Modifiers: "this" counts from the anchor day itself; "coming" and "next"
// ("kommenden", "nächsten", "el próximo", "que viene", "prochain") the first one after the anchor day; "of this week"
// and "of next week" the weekday of the current or the following Monday-to-Sunday week; "last" the latest one before
// the anchor day. A day without a year falls in the anchor's year unless that puts it more than half a year behind
// (due) or ahead (as_of); a named month without a year that is wholly past is no due date. Anything else is null.
import { anchorDay, RU_DATE_MAX_TEXT, type RuDateRole } from "./ru-date.ts";
import { fallbackTz, tzValid } from "./zoned-time.ts";
import { nf } from "./nf.ts";

/** A period a phrase names: `this` and `next` take the edge by role; `…End` is always the last day. */
export type DuePeriod =
  | "week" | "weekEnd" | "nextWeek" | "nextWeekEnd"
  | "month" | "monthEnd" | "nextMonth" | "nextMonthEnd"
  | "quarter" | "quarterEnd" | "nextQuarter" | "nextQuarterEnd"
  | "year" | "yearEnd" | "nextYear" | "nextYearEnd";

/** How a modifier places a weekday (see the header). */
export type WeekdayMod = "this" | "coming" | "thisWeek" | "nextWeek" | "last";

/** The phrases of one language. Every string is written as people write it; the fold is applied when the table loads. */
export interface DueWordTable {
  /** Spelling variants the text and the table are compared under (lower case, NFC already applied). */
  folds: Array<(s: string) => string>;
  /** Words ignored at the start (prepositions); the longest match first, repeatedly. */
  lead: string[];
  /** Words ignored at the end. */
  trail: string[];
  /** One article ignored at the start after the leading words; an entry ending in "'" is a prefix ("l'"). */
  articles: string[];
  /** Relative days: phrase → days from the anchor. */
  days: Record<string, number>;
  /** Periods: phrase → period. */
  periods: Record<string, DuePeriod>;
  /** Weekday names and abbreviations → ISO weekday (1 Monday … 7 Sunday). */
  weekdays: Record<string, number>;
  /** Weekday modifiers before the name ("nächsten Freitag") and after it ("vendredi prochain", "Freitag nächster Woche"). */
  before: Record<string, WeekdayMod>;
  after: Record<string, WeekdayMod>;
  /** Month names and abbreviations → month number. */
  months: Record<string, number>;
  /** Number words for "in N days". */
  numbers: Record<string, number>;
  /** "in N …": the words before the number and the unit words. */
  shiftBefore: string[];
  units: { day: string[]; week: string[]; month: string[] };
  /** Between the day and the month name ("de" in "5 de diciembre"); empty — none. */
  dayMonthJoin: string[];
  /** Between the month and the year ("de", "del"); empty — none. */
  monthYearJoin: string[];
  /** Words before a month name that name its end ("Ende", "a finales de", "fin"). */
  monthEndBefore: string[];
  /** Words before a month name that name the whole month ("im", "en", "courant"). */
  monthWholeBefore: string[];
  /** Calendar-week words followed by a week number ("KW 50"); empty — not used in this language. */
  calendarWeek: string[];
}

const DAY_MS = 86_400_000;
const HALF_YEAR = 183;
const isoOf = (dn: number): string => new Date(dn * DAY_MS).toISOString().slice(0, 10);
const isoDow = (dn: number): number => ((new Date(dn * DAY_MS).getUTCDay() + 6) % 7) + 1;
const weekMon = (dn: number): number => dn - (isoDow(dn) - 1);
const ymd = (dn: number): { y: number; m: number } => { const t = new Date(dn * DAY_MS); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1 }; };
const monthStart = (y: number, m: number): number => Date.UTC(y, m - 1, 1) / DAY_MS;
const monthEnd = (y: number, m: number): number => Date.UTC(y, m, 0) / DAY_MS;
const monthAt = (dn: number, k: number): { y: number; m: number } => { const { y, m } = ymd(dn); const t = new Date(Date.UTC(y, m - 1 + k, 1)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1 }; };
const addMonths = (dn: number, n: number): number => {
  const d = new Date(dn * DAY_MS).getUTCDate(), { y, m } = monthAt(dn, n);
  return Math.min(monthStart(y, m) + d - 1, monthEnd(y, m));
};
const dayOf = (y: number, m: number, d: number): number | null => {
  if (![y, m, d].every(Number.isInteger) || y < 1900 || y > 2200 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t.getTime() / DAY_MS : null;
};
const yearOf = (s: string | undefined): number | null => (s ? (s.length === 2 ? 2000 + Number(s) : Number(s)) : null);
const escRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

/** Accents dropped (NFD, combining marks removed, NFC again). */
export const dropAccents = (s: string): string => nf(nf(s, "NFD").replace(/\p{M}+/gu, ""), "NFC");
/** German umlauts as two letters (ä→ae, ö→oe, ü→ue, ß→ss), other accents dropped. */
export const germanFold = (s: string): string => dropAccents(s.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss"));
/** German umlauts as the plain vowel (ä→a), ß→ss. */
export const germanPlainFold = (s: string): string => dropAccents(s.replace(/ß/g, "ss"));

/** Text in the comparable form: NFC, lower case, unified spaces, dashes and apostrophes, punctuation as spaces. */
function prepare(text: string, fold: (s: string) => string): string {
  const s = fold(nf(text, "NFC").toLowerCase())
    .replace(/[\u00a0\u2000-\u200b\u202f\u3000\t\r\n]/g, " ")
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/[\u2018\u2019\u02bc`\u00b4]/g, "'")
    .replace(/(\d)\s*[ºª°]/g, "$1")
    .replace(/[,;:!?"()[\]«»“”„‹›]/g, " ")
    .replace(/(\p{L})\./gu, "$1 ");
  return s.replace(/\s+/g, " ").trim().replace(/(?<!\d)\.$/, "").trim();
}

interface Compiled {
  fold: (s: string) => string;
  lead: string[]; trail: string[]; articles: string[];
  days: Map<string, number>; periods: Map<string, DuePeriod>;
  weekdays: Map<string, number>; before: Map<string, WeekdayMod>; after: Map<string, WeekdayMod>;
  months: Map<string, number>; numbers: Map<string, number>;
  unit: Map<string, "day" | "week" | "month">;
  shiftRe: RegExp; weekdayRe: RegExp; dayMonthRe: RegExp; monthEndRe: RegExp | null; monthWholeRe: RegExp | null; calendarWeekRe: RegExp | null;
}

const compiledCache = new WeakMap<DueWordTable, Compiled>();

function compile(t: DueWordTable): Compiled {
  const hit = compiledCache.get(t);
  if (hit) return hit;
  const fold = t.folds[0]!;
  const forms = (p: string): string[] => [...new Set(t.folds.map((f) => prepare(p, f)))];
  const map = <V>(rec: Record<string, V>): Map<string, V> => { const m = new Map<string, V>(); for (const [k, v] of Object.entries(rec)) for (const f of forms(k)) m.set(f, v); return m; };
  const list = (xs: string[]): string[] => [...new Set(xs.flatMap(forms))].sort((a, b) => b.length - a.length);
  const alt = (xs: Iterable<string>): string => [...xs].sort((a, b) => b.length - a.length).map(escRe).join("|");
  const weekdays = map(t.weekdays), before = map(t.before), after = map(t.after), months = map(t.months), numbers = map(t.numbers);
  const unit = new Map<string, "day" | "week" | "month">();
  for (const k of ["day", "week", "month"] as const) for (const u of list(t.units[k])) unit.set(u, k);
  const M = `(${alt(months.keys())})`, Y = `(\\d{4})`;
  const join = (xs: string[]): string => (xs.length ? `(?: (?:${alt(list(xs))}))?` : "");
  const yearTail = `(?:${join(t.monthYearJoin)} ${Y})?`;
  const c: Compiled = {
    fold, lead: list(t.lead), trail: list(t.trail), articles: list(t.articles),
    days: map(t.days), periods: map(t.periods), weekdays, before, after, months, numbers, unit,
    shiftRe: new RegExp(`^(?:${alt(list(t.shiftBefore))}) (\\d{1,3}|${alt(numbers.keys())}) (${alt(unit.keys())})$`),
    weekdayRe: new RegExp(`^(?:(${alt(before.keys())}) )?(${alt(weekdays.keys())})(?: (${alt(after.keys())}))?$`),
    dayMonthRe: new RegExp(`^(?:(${alt(weekdays.keys())}) )?(\\d{1,2})(?:\\.|er|re)?${join(t.dayMonthJoin)} ${M}${yearTail}$`),
    monthEndRe: t.monthEndBefore.length ? new RegExp(`^(?:${alt(list(t.monthEndBefore))}) ${M}${yearTail}$`) : null,
    monthWholeRe: t.monthWholeBefore.length ? new RegExp(`^(?:${alt(list(t.monthWholeBefore))}) ${M}${yearTail}$`) : null,
    calendarWeekRe: t.calendarWeek.length ? new RegExp(`^(?:${alt(list(t.calendarWeek))}) ?(\\d{1,2})(?: ${Y})?$`) : null,
  };
  compiledCache.set(t, c);
  return c;
}

/** The text with the leading words, one article and the trailing words removed (each step kept as a candidate). */
function candidates(s: string, c: Compiled): string[] {
  const out = [s];
  let cur = s;
  for (let changed = true; changed;) {
    changed = false;
    for (const l of c.lead) if (cur.startsWith(`${l} `)) { cur = cur.slice(l.length + 1); changed = true; break; }
    for (const tr of c.trail) if (cur.endsWith(` ${tr}`)) { cur = cur.slice(0, -tr.length - 1); changed = true; break; }
  }
  out.push(cur);
  for (const a of c.articles) {
    if (a.endsWith("'") ? cur.startsWith(a) : cur.startsWith(`${a} `)) { out.push(cur.slice(a.endsWith("'") ? a.length : a.length + 1)); break; }
  }
  return [...new Set(out)];
}

/** A phrase of the table as a day YYYY-MM-DD in the memory's time zone, or null. */
export function resolveWordsDate(table: DueWordTable, text: string | null | undefined, anchor: string | number | Date, opts: { role: RuDateRole; tz?: string }): string | null {
  if (typeof text !== "string" || !text.trim() || text.length > RU_DATE_MAX_TEXT) return null;
  const a = anchorDay(anchor, tzValid(opts.tz) ? opts.tz : fallbackTz());
  if (a === null) return null;
  const c = compile(table), due = opts.role !== "as_of";
  for (const s of candidates(prepare(text, c.fold), c)) {
    const dn = phrase(s, a, due, c);
    if (dn !== null) return isoOf(dn);
  }
  return null;
}

function period(p: DuePeriod, a: number, due: boolean): number {
  const edge = (from: number, to: number, end: boolean): number => (end || due ? to : from);
  const end = p.endsWith("End");
  const next = p.startsWith("next") ? 1 : 0;
  const kind = p.replace(/^next/, "").replace(/End$/, "").toLowerCase();
  if (kind === "week") { const mon = weekMon(a) + 7 * next; return edge(mon, mon + 6, end); }
  if (kind === "month") { const { y, m } = monthAt(a, next); return edge(monthStart(y, m), monthEnd(y, m), end); }
  if (kind === "quarter") {
    const { y, m } = ymd(a), q0 = 3 * Math.floor((m - 1) / 3), t = new Date(Date.UTC(y, q0 + 3 * next, 1));
    const qy = t.getUTCFullYear(), qm = t.getUTCMonth() + 1;
    return edge(monthStart(qy, qm), monthEnd(qy, qm + 2), end);
  }
  const y = ymd(a).y + next;
  return edge(monthStart(y, 1), monthEnd(y, 12), end);
}

function weekday(dow: number, mod: WeekdayMod | null, a: number, due: boolean): number {
  const ad = isoDow(a), ahead = (dow - ad + 7) % 7, back = (ad - dow + 7) % 7;
  switch (mod) {
    case "this": return a + ahead;
    case "coming": return a + (ahead || 7);
    case "thisWeek": return weekMon(a) + dow - 1;
    case "nextWeek": return weekMon(a) + 7 + dow - 1;
    case "last": return a - (back || 7);
    default: return due ? a + (ahead || 7) : a - back;
  }
}

/** A day of a month without a year: the anchor's year unless more than half a year behind (due) or ahead (as_of). */
function placeDay(m: number, d: number, year: number | null, a: number, due: boolean): number | null {
  if (year !== null) return dayOf(year, m, d);
  const y0 = ymd(a).y, near = Math.min(monthStart(y0, m) + d - 1, monthEnd(y0, m));
  const y = due && near < a - HALF_YEAR ? y0 + 1 : !due && near > a + HALF_YEAR ? y0 - 1 : y0;
  return dayOf(y, m, d);
}

/** A named month: [first, last] day; without a year as placeDay, and a wholly past month is no due date. */
function placeMonth(m: number, year: number | null, a: number, due: boolean): [number, number] | null {
  if (year !== null) return [monthStart(year, m), monthEnd(year, m)];
  const y0 = ymd(a).y;
  const y = due && monthStart(y0, m) < a - HALF_YEAR ? y0 + 1 : !due && monthStart(y0, m) > a + HALF_YEAR ? y0 - 1 : y0;
  const iv: [number, number] = [monthStart(y, m), monthEnd(y, m)];
  return due && iv[1] < a ? null : iv;
}

function phrase(s: string, a: number, due: boolean, c: Compiled): number | null {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (iso) return dayOf(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const rel = c.days.get(s);
  if (rel !== undefined) return a + rel;
  const p = c.periods.get(s);
  if (p !== undefined) return period(p, a, due);

  const sh = c.shiftRe.exec(s);
  if (sh) {
    const n = /^\d+$/.test(sh[1]!) ? Number(sh[1]) : c.numbers.get(sh[1]!);
    const u = c.unit.get(sh[2]!);
    if (n === undefined || u === undefined) return null;
    return u === "day" ? a + n : u === "week" ? a + 7 * n : addMonths(a, n);
  }

  const wd = c.weekdayRe.exec(s);
  if (wd) {
    if (wd[1] && wd[3]) return null;
    const mod = wd[1] ? c.before.get(wd[1])! : wd[3] ? c.after.get(wd[3])! : null;
    return weekday(c.weekdays.get(wd[2]!)!, mod, a, due);
  }

  const dm = c.dayMonthRe.exec(s);
  if (dm) {
    const dn = placeDay(c.months.get(dm[3]!)!, Number(dm[2]), yearOf(dm[4]), a, due);
    if (dn === null) return null;
    return dm[1] && c.weekdays.get(dm[1]) !== isoDow(dn) ? null : dn;
  }

  const num = /^(\d{1,2})[./](\d{1,2})(?:[./](\d{4}|\d{2}))?\.?$/.exec(s);
  if (num) return placeDay(Number(num[2]), Number(num[1]), yearOf(num[3]), a, due);

  const me = c.monthEndRe?.exec(s);
  if (me) { const iv = placeMonth(c.months.get(me[1]!)!, yearOf(me[2]), a, due); return iv ? iv[1] : null; }
  const mw = c.monthWholeRe?.exec(s);
  if (mw) { const iv = placeMonth(c.months.get(mw[1]!)!, yearOf(mw[2]), a, due); return iv ? (due ? iv[1] : iv[0]) : null; }

  const kw = c.calendarWeekRe?.exec(s);
  if (kw) {
    const w = Number(kw[1]);
    // ISO week w of year y: its Monday, or null when year y has no such week (its Thursday falls in another year).
    const mondayOf = (y: number): number | null => {
      const mon = weekMon(Date.UTC(y, 0, 4) / DAY_MS) + 7 * (w - 1);
      return w >= 1 && ymd(mon + 3).y === y ? mon : null;
    };
    let y = kw[2] ? Number(kw[2]) : ymd(a).y;
    const m0 = mondayOf(y);
    if (!kw[2] && m0 !== null) { if (due && m0 + 6 < a - HALF_YEAR) y++; else if (!due && m0 > a + HALF_YEAR) y--; }
    const mon = mondayOf(y);
    return mon === null ? null : due ? mon + 6 : mon;
  }
  return null;
}

const numberTable = (xs: Array<[string[], number]>): Record<string, number> => Object.fromEntries(xs.flatMap(([ws, n]) => ws.map((w) => [w, n])));
const monthTable = (xs: string[][]): Record<string, number> => Object.fromEntries(xs.flatMap((ws, i) => ws.map((w) => [w, i + 1])));
const weekdayTable = (xs: string[][]): Record<string, number> => Object.fromEntries(xs.flatMap((ws, i) => ws.map((w) => [w, i + 1])));
const periodTable = (xs: Array<[DuePeriod, string[]]>): Record<string, DuePeriod> => Object.fromEntries(xs.flatMap(([p, ws]) => ws.map((w) => [w, p])));
const dayTable = (xs: Array<[number, string[]]>): Record<string, number> => Object.fromEntries(xs.flatMap(([n, ws]) => ws.map((w) => [w, n])));

/** German. */
export const DUE_WORDS_DE: DueWordTable = {
  folds: [germanFold, germanPlainFold],
  lead: ["bis spätestens", "spätestens bis", "spätestens am", "spätestens zum", "spätestens", "bis zum", "bis zur", "bis", "fällig am", "fällig zum", "fällig", "vor dem", "vor der", "vor", "am", "zum", "zur", "noch"],
  trail: ["spätestens", "am spätesten"],
  articles: ["den", "dem", "der", "die", "das"],
  days: dayTable([
    [0, ["heute", "heute noch", "heute abend", "ende des tages", "tagesende", "feierabend", "ende des arbeitstages", "dienstschluss"]],
    [1, ["morgen", "morgen früh", "morgen abend", "morgen noch"]],
    [2, ["übermorgen"]],
    [-1, ["gestern"]],
  ]),
  periods: periodTable([
    ["week", ["diese woche", "dieser woche", "im laufe der woche", "im laufe dieser woche"]],
    ["weekEnd", ["ende der woche", "ende dieser woche", "wochenende", "dieses wochenende", "zum wochenende"]],
    ["nextWeek", ["nächste woche", "nächster woche", "nächsten woche", "kommende woche", "kommender woche", "kommenden woche", "im laufe der nächsten woche"]],
    ["nextWeekEnd", ["ende nächster woche", "ende der nächsten woche", "ende kommender woche", "ende der kommenden woche", "nächstes wochenende"]],
    ["month", ["diesen monat", "dieser monat", "dieses monats", "im laufe des monats"]],
    ["monthEnd", ["ende des monats", "ende dieses monats", "monatsende", "ende monat"]],
    ["nextMonth", ["nächsten monat", "nächster monat", "kommenden monat", "kommender monat", "im nächsten monat", "im kommenden monat"]],
    ["nextMonthEnd", ["ende nächsten monats", "ende des nächsten monats", "ende kommenden monats", "ende des kommenden monats"]],
    ["quarter", ["dieses quartal", "dieses quartals", "im laufe des quartals"]],
    ["quarterEnd", ["ende des quartals", "ende dieses quartals", "quartalsende"]],
    ["nextQuarter", ["nächstes quartal", "nächsten quartal", "kommendes quartal", "im nächsten quartal"]],
    ["nextQuarterEnd", ["ende des nächsten quartals", "ende nächsten quartals"]],
    ["year", ["dieses jahr", "dieses jahres", "im laufe des jahres"]],
    ["yearEnd", ["ende des jahres", "ende dieses jahres", "jahresende", "ende des jahres noch"]],
    ["nextYear", ["nächstes jahr", "nächsten jahr", "kommendes jahr", "im nächsten jahr", "im kommenden jahr"]],
    ["nextYearEnd", ["ende des nächsten jahres", "ende nächsten jahres"]],
  ]),
  weekdays: weekdayTable([
    ["montag", "mo"], ["dienstag", "di"], ["mittwoch", "mi"], ["donnerstag", "do"], ["freitag", "fr"], ["samstag", "sonnabend", "sa"], ["sonntag", "so"],
  ]),
  before: { diesen: "this", dieser: "this", diese: "this", kommenden: "coming", kommender: "coming", kommende: "coming",
    nächsten: "coming", nächster: "coming", nächste: "coming", letzten: "last", letzter: "last", letzte: "last",
    vergangenen: "last", vorigen: "last" },
  after: { "dieser woche": "thisWeek", "diese woche": "thisWeek", "nächster woche": "nextWeek", "nächste woche": "nextWeek",
    "der nächsten woche": "nextWeek", "kommender woche": "nextWeek", "kommende woche": "nextWeek", "der kommenden woche": "nextWeek" },
  months: monthTable([
    ["januar", "jänner", "jan", "jän"], ["februar", "feber", "feb"], ["märz", "mär", "mrz"], ["april", "apr"], ["mai"],
    ["juni", "jun"], ["juli", "jul"], ["august", "aug"], ["september", "sept", "sep"], ["oktober", "okt"],
    ["november", "nov"], ["dezember", "dez"],
  ]),
  numbers: numberTable([
    [["ein", "eine", "einen", "einem", "einer"], 1], [["zwei"], 2], [["drei"], 3], [["vier"], 4], [["fünf"], 5], [["sechs"], 6],
    [["sieben"], 7], [["acht"], 8], [["neun"], 9], [["zehn"], 10], [["vierzehn"], 14],
  ]),
  shiftBefore: ["in", "innerhalb von", "innerhalb", "binnen"],
  units: { day: ["tag", "tage", "tagen"], week: ["woche", "wochen"], month: ["monat", "monate", "monaten"] },
  dayMonthJoin: [],
  monthYearJoin: [],
  monthEndBefore: ["ende"],
  monthWholeBefore: ["im", "in", "im laufe des", "im monat"],
  calendarWeek: ["kw", "kalenderwoche"],
};

/** Spanish. */
export const DUE_WORDS_ES: DueWordTable = {
  folds: [dropAccents],
  lead: ["a más tardar el", "a más tardar", "como muy tarde el", "como muy tarde", "como máximo el", "como máximo", "para el", "para", "antes del", "antes de", "hasta el", "hasta", "el", "a"],
  trail: ["a más tardar", "como muy tarde", "como máximo", "sin falta"],
  articles: ["el", "la", "los", "las"],
  days: dayTable([
    [0, ["hoy", "hoy mismo", "esta tarde", "esta noche", "final del día", "fin del día", "finales del día", "final del día de hoy", "cierre del día"]],
    [1, ["mañana", "mañana mismo", "mañana por la mañana", "mañana por la tarde"]],
    [2, ["pasado mañana"]],
    [-1, ["ayer"]],
  ]),
  periods: periodTable([
    ["week", ["esta semana", "lo largo de la semana", "lo largo de esta semana", "en el transcurso de la semana"]],
    ["weekEnd", ["finales de semana", "finales de la semana", "finales de esta semana", "final de la semana", "final de semana", "fin de semana", "este fin de semana"]],
    ["nextWeek", ["semana que viene", "próxima semana", "semana próxima", "siguiente semana", "lo largo de la semana que viene"]],
    ["nextWeekEnd", ["finales de la semana que viene", "finales de la próxima semana", "finales de la semana próxima", "final de la semana que viene", "final de la próxima semana"]],
    ["month", ["este mes", "lo largo del mes", "lo largo de este mes"]],
    ["monthEnd", ["finales de mes", "finales del mes", "finales de este mes", "fin de mes", "fin del mes", "final de mes", "final del mes", "cierre de mes", "cierre del mes"]],
    ["nextMonth", ["mes que viene", "próximo mes", "mes próximo", "siguiente mes"]],
    ["nextMonthEnd", ["finales del mes que viene", "finales del próximo mes", "final del mes que viene", "final del próximo mes", "fin del mes que viene", "fin del próximo mes"]],
    ["quarter", ["este trimestre", "lo largo del trimestre"]],
    ["quarterEnd", ["finales del trimestre", "finales de trimestre", "finales de este trimestre", "fin de trimestre", "fin del trimestre", "final del trimestre", "cierre del trimestre"]],
    ["nextQuarter", ["próximo trimestre", "trimestre que viene", "siguiente trimestre"]],
    ["nextQuarterEnd", ["finales del próximo trimestre", "finales del trimestre que viene", "final del próximo trimestre"]],
    ["year", ["este año", "lo largo del año", "lo largo de este año"]],
    ["yearEnd", ["finales de año", "finales del año", "finales de este año", "fin de año", "fin del año", "final de año", "final del año", "cierre del año", "cierre de año"]],
    ["nextYear", ["año que viene", "próximo año", "año próximo", "siguiente año"]],
    ["nextYearEnd", ["finales del año que viene", "finales del próximo año", "final del año que viene", "fin del año que viene"]],
  ]),
  weekdays: weekdayTable([
    ["lunes", "lun"], ["martes", "mar"], ["miércoles", "mié", "mier"], ["jueves", "jue"], ["viernes", "vie"], ["sábado", "sáb"], ["domingo", "dom"],
  ]),
  before: { este: "this", próximo: "coming", pasado: "last" },
  after: { "que viene": "coming", próximo: "coming", pasado: "last", anterior: "last",
    "de esta semana": "thisWeek", "de la semana que viene": "nextWeek", "de la próxima semana": "nextWeek", "de la semana próxima": "nextWeek" },
  months: monthTable([
    ["enero", "ene"], ["febrero", "feb"], ["marzo", "mar"], ["abril", "abr"], ["mayo", "may"], ["junio", "jun"],
    ["julio", "jul"], ["agosto", "ago"], ["septiembre", "setiembre", "sept", "sep", "set"], ["octubre", "oct"],
    ["noviembre", "nov"], ["diciembre", "dic"],
  ]),
  numbers: numberTable([
    [["un", "una", "uno"], 1], [["dos"], 2], [["tres"], 3], [["cuatro"], 4], [["cinco"], 5], [["seis"], 6], [["siete"], 7],
    [["ocho"], 8], [["nueve"], 9], [["diez"], 10], [["quince"], 15],
  ]),
  shiftBefore: ["en", "dentro de", "en un plazo de", "en el plazo de"],
  units: { day: ["día", "días"], week: ["semana", "semanas"], month: ["mes", "meses"] },
  dayMonthJoin: ["de"],
  monthYearJoin: ["de", "del"],
  monthEndBefore: ["finales de", "final de", "fin de", "fines de"],
  monthWholeBefore: ["en", "durante", "en el mes de", "durante el mes de", "a lo largo de"],
  calendarWeek: [],
};

/** French. */
export const DUE_WORDS_FR: DueWordTable = {
  folds: [dropAccents],
  lead: ["au plus tard le", "au plus tard", "d'ici le", "d'ici au", "d'ici à", "d'ici", "avant le", "avant la", "avant", "pour le", "pour", "jusqu'au", "jusqu'à", "à"],
  trail: ["au plus tard", "dernier délai", "sans faute"],
  articles: ["le", "la", "les", "l'"],
  days: dayTable([
    [0, ["aujourd'hui", "aujourd'hui même", "ce soir", "fin de journée", "fin de la journée", "la fin de la journée", "dans la journée", "en fin de journée"]],
    [1, ["demain", "demain matin", "demain soir", "demain sans faute"]],
    [2, ["après-demain", "après demain"]],
    [-1, ["hier"]],
  ]),
  periods: periodTable([
    ["week", ["cette semaine", "courant de la semaine", "dans la semaine", "dans le courant de la semaine", "courant de semaine"]],
    ["weekEnd", ["fin de semaine", "fin de la semaine", "en fin de semaine", "fin de cette semaine", "ce week-end", "ce weekend"]],
    ["nextWeek", ["semaine prochaine", "courant de la semaine prochaine", "dans le courant de la semaine prochaine", "courant semaine prochaine"]],
    ["nextWeekEnd", ["fin de la semaine prochaine", "fin de semaine prochaine", "week-end prochain"]],
    ["month", ["ce mois-ci", "ce mois", "courant du mois", "dans le mois", "dans le courant du mois"]],
    ["monthEnd", ["fin du mois", "fin de mois", "en fin de mois", "fin de ce mois", "fin du mois en cours"]],
    ["nextMonth", ["mois prochain", "courant du mois prochain", "dans le courant du mois prochain"]],
    ["nextMonthEnd", ["fin du mois prochain", "fin de mois prochain"]],
    ["quarter", ["ce trimestre", "courant du trimestre"]],
    ["quarterEnd", ["fin du trimestre", "fin de trimestre", "fin de ce trimestre", "en fin de trimestre"]],
    ["nextQuarter", ["trimestre prochain", "prochain trimestre"]],
    ["nextQuarterEnd", ["fin du trimestre prochain", "fin du prochain trimestre"]],
    ["year", ["cette année", "courant de l'année", "dans l'année"]],
    ["yearEnd", ["fin d'année", "fin de l'année", "fin de cette année", "en fin d'année"]],
    ["nextYear", ["année prochaine", "l'année prochaine", "l'an prochain", "an prochain"]],
    ["nextYearEnd", ["fin de l'année prochaine", "fin d'année prochaine"]],
  ]),
  weekdays: weekdayTable([
    ["lundi", "lun"], ["mardi", "mar"], ["mercredi", "mer"], ["jeudi", "jeu"], ["vendredi", "ven"], ["samedi", "sam"], ["dimanche", "dim"],
  ]),
  before: { ce: "this" },
  after: { prochain: "coming", dernier: "last", "de cette semaine": "thisWeek", "de la semaine prochaine": "nextWeek", "en huit": "nextWeek" },
  months: monthTable([
    ["janvier", "janv"], ["février", "févr", "fév"], ["mars"], ["avril", "avr"], ["mai"], ["juin"], ["juillet", "juil"],
    ["août"], ["septembre", "sept"], ["octobre", "oct"], ["novembre", "nov"], ["décembre", "déc"],
  ]),
  numbers: numberTable([
    [["un", "une"], 1], [["deux"], 2], [["trois"], 3], [["quatre"], 4], [["cinq"], 5], [["six"], 6], [["sept"], 7],
    [["huit"], 8], [["neuf"], 9], [["dix"], 10], [["quinze"], 15],
  ]),
  shiftBefore: ["dans", "d'ici", "sous", "en"],
  units: { day: ["jour", "jours"], week: ["semaine", "semaines"], month: ["mois"] },
  dayMonthJoin: [],
  monthYearJoin: [],
  monthEndBefore: ["fin", "fin de", "fin du mois de", "la fin de", "la fin du mois de"],
  monthWholeBefore: ["en", "courant", "dans le courant de", "durant", "au mois de", "en cours de"],
  calendarWeek: [],
};

/** The phrase tables by ISO 639-1 language code. */
export const DUE_WORD_TABLES: Readonly<Record<string, DueWordTable>> = { de: DUE_WORDS_DE, es: DUE_WORDS_ES, fr: DUE_WORDS_FR };
