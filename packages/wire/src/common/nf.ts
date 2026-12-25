const SHORT = 1024, LONG = 30, STEP = 256; // units that go straight to normalize; non-starters in a run; units a step
const JOIN = "\u034f"; // comparison only: the joiner of the stream-safe form, a starter the collator gives no weight
type Class = { mark: string; id: number };
const classes: Class[] = [], classOf = new Map<string, Class>(); // one entry a combining class met, ascending
const shapes = new Map<string, Uint8Array>(), parts = new Map<number, [string, Class | null][]>();
const cat = (a: string, b: string): string => a + b; // every work string grows here and nowhere else
const nfd = (s: string): string => s.normalize("NFD"); // the one whole-text call of comparison
const split = (cp: number, d: string): string[] => [...String.fromCodePoint(cp).normalize(d)];
const swaps = (a: string, b: string): boolean => (a + b).normalize("NFD") !== a + b; // ccc(a) > ccc(b) > 0
/** ccc > 0 of ONE code point that a decomposition gave. */
const isMark = (c: string): boolean =>
  ("\u0345" + c).normalize("NFD").startsWith(c) || !(c + "\u0334").normalize("NFD").startsWith(c);
/** Marks of a decomposition: 0x80 (known) | 0x40 (nothing but marks) | leading << 3 | trailing. */
function shape(cp: number, d: string): number {
  let t = shapes.get(d);
  if (t === undefined) shapes.set(d, (t = new Uint8Array(0x110000)));
  if (t[cp]! !== 0) return t[cp]!;
  const m = split(cp, d).map(isMark), first = m.indexOf(false), n = m.length;
  return (t[cp] = first < 0 ? 0xc0 | (n << 3) | n : 0x80 | (first << 3) | (n - 1 - m.lastIndexOf(false)));
}
function classFor(c: string): Class {
  let k = classOf.get(c), lo = 0, hi = classes.length;
  while (k === undefined && lo < hi) {
    const mid = (lo + hi) >> 1, r = classes[mid]!;
    if (swaps(c, r.mark)) lo = mid + 1; else if (swaps(r.mark, c)) hi = mid; else k = r;
  }
  if (k === undefined) classes.splice(lo, 0, (k = { mark: c, id: classes.length }));
  classOf.set(c, k);
  return k;
}
/**
 * s decomposed code point by code point; the marks of each run stably sorted by class (gathered, one text a class).
 * safe (comparison only): the joiner before every mark that would be the LONG + 1st since a starter or a joiner.
 */
function ordered(s: string, d: string, safe: boolean): string {
  let out = "", open = false, n = 0; // n: marks written since the last starter or joiner (counted when safe)
  const units: number[][] = [], text: string[] = []; // by class id; local: nothing of s outlives the call
  const flush = (i: number): void => { text[i] = cat(text[i]!, String.fromCharCode(...units[i]!)); units[i] = []; };
  const put = (t: string): void => { // the marks of one class, in pieces that end at the LONG-th mark of a piece
    for (let i = 0, j = 0; i < t.length; i = j) {
      if (n === LONG) { out = cat(out, JOIN); n = 0; }
      for (; j < t.length && n < LONG; n++) j += (t.charCodeAt(j) & 0xfc00) === 0xd800 ? 2 : 1; // by code point
      out = cat(out, t.slice(i, j));
    }
  };
  const close = (): void => {
    for (const { id } of classes) {
      if (units[id] === undefined) continue;
      flush(id);
      if (safe) put(text[id]!); else out = cat(out, text[id]!);
      text[id] = "";
    }
    open = false;
  };
  for (const ch of s) {
    const cp = ch.codePointAt(0)!, key = d === "NFD" ? cp : -1 - cp;
    let cs = parts.get(key);
    if (cs === undefined) {
      cs = split(cp, d).map((c) => [c, isMark(c) ? classFor(c) : null]);
      if ((shape(cp, d) & 0x7f) !== 0) parts.set(key, cs); // code points with marks only: about 2 000 a form
    }
    for (const [c, k] of cs) {
      if (k === null) { if (open) close(); out = cat(out, c); n = 0; continue; }
      open = true;
      if (units[k.id] === undefined) { units[k.id] = []; text[k.id] = ""; }
      for (let j = 0; j < c.length; j++) units[k.id]!.push(c.charCodeAt(j));
      if (units[k.id]!.length >= 4096) flush(k.id);
    }
  }
  if (open) close();
  return out;
}
/** Units of the last code point of s. */
const last = (s: string): number => (s.length > 1 && s.codePointAt(s.length - 2)! > 0xffff ? 2 : 1);
/** NFC or NFKC in steps: each ends before a starter and hands its last code point on to the next. */
function composed(s: string, form: "NFC" | "NFKC", d: string): string {
  let out = "", tail = "", from = 0;
  while (s.length - from > STEP) {
    let i = from + STEP + last(s.slice(from, from + STEP + 1)) - 1; // not inside a surrogate pair
    for (let cp; i < s.length && (cp = s.codePointAt(i)!) >= 0xa0 && (shape(cp, d) & 0x78) !== 0;) {
      i += cp > 0xffff ? 2 : 1;
    }
    const x = cat(tail, s.slice(from, i)).normalize(form), k = x.length - last(x);
    out = cat(out, x.slice(0, k)); tail = x.slice(k); from = i;
  }
  return cat(out, cat(tail, s.slice(from)).normalize(form));
}
/**
 * s with every zone (a run of more than LONG marks of its decomposition, from the starter before it to the end of
 * the starter after it) replaced by ordered(zone, d, safe); s itself, the very string, if it has no such run.
 */
function zoned(s: string, d: string, safe: boolean): string {
  let out = "", done = 0, a = 0, b = -1, run = 0, from = 0; // [a, b): text to order; from: the last starter
  const zone = (): string => cat(cat(out, s.slice(done, a)), ordered(s.slice(a, b), d, safe));
  const mark = (to: number): void => {
    if (b < from) { if (b >= 0) { out = zone(); done = b; } a = from; }
    b = to;
  };
  const t = shapes.get(d) ?? (shape(0xa0, d), shapes.get(d)!); // the table, fetched once a text
  for (let i = 0; i < s.length;) {
    const at = i, cp = s.codePointAt(i)!, v = cp < 0xa0 ? 0 : t[cp]! || shape(cp, d);
    i += cp > 0xffff ? 2 : 1;
    if ((v & 0x40) !== 0) { run += v & 7; continue; }
    if (run + ((v >> 3) & 7) > LONG) mark(i);
    run = v & 7; from = at;
  }
  if (run > LONG) mark(s.length);
  return b < 0 ? s : cat(zone(), s.slice(b));
}
/** s.normalize(form), in linear time. */
export function nf(s: string, form: "NFC" | "NFD" | "NFKC" | "NFKD"): string {
  if (s.length <= SHORT) return s.normalize(form);
  const d = form === "NFC" || form === "NFD" ? "NFD" : "NFKD", t = zoned(s, d, false);
  return form === "NFC" || form === "NFKC" ? composed(t, form, d) : t.normalize(form);
}
/** Code units of s from U+0300 up: 0 none; 1 some, none a surrogate unit; 2 a surrogate unit. Reads units only. */
function wide(s: string): number {
  let w = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 0x300) { if ((c & 0xf800) === 0xd800) return 2; w = 1; }
  }
  return w;
}
/**
 * The comparison form of s, made from s alone. No unit from U+0300 up: s itself. Else every zone in canonical order
 * with the joiner in its runs of more than LONG marks; with a surrogate unit in s, the whole of that in NFD.
 */
function tame(s: string): string {
  const w = wide(s);
  if (w === 0) return s;
  const t = zoned(s, "NFD", true);
  return w === 2 ? nfd(t) : t;
}
/** The runtime's comparison of tame(a) with tame(b): by a collator, else by localeCompare with the locale or none. */
export function cmp(a: string, b: string, by?: string | { compare(x: string, y: string): number }): number {
  const x = tame(a), y = tame(b);
  return typeof by === "object" ? by.compare(x, y) : x.localeCompare(y, by);
}
