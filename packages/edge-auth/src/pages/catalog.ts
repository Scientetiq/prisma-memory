// Text catalogues of the sign-in pages: one catalogue per page (src/messages/pages/<page>.ts, the place of the
// package's message catalogues; the list of them is src/messages/pages/index.ts). English is the base language and
// must hold every key; another interface language is added as one more entry of the same catalogue, keyed by its
// language tag, and may leave keys out (they fall back to English). Placeholders are written {name} and filled by
// fill(); the result is plain text — whoever puts it into HTML escapes it (layout.ts escapeHtml).
// The texts that come from contracts/edge/error-codes.json (texts.gen.ts, screenText) are not part of these catalogues.
// The language of a page is chosen per request (pageLangOf, called in http.ts) among the fixed list PAGE_LANGS and held
// for that request only (withPageLang), in this order: the person's own choice made with the switch at the bottom of the
// pages (the cookie of routes/language.ts); the installation's language when Accept-Language names it with a weight
// above zero; the best language of Accept-Language; the installation's language; English. The external part does not
// receive the installation's language (contracts/edge/links.md 5.4), so http.ts passes none and those two steps are
// skipped. Nothing of the header, the cookie or a setting goes into a page: the chosen value is always one of the
// constants of PAGE_LANGS.
import { AsyncLocalStorage } from "node:async_hooks";

/** Language of the pages when nothing else is chosen. */
export const DEFAULT_LANG = "en";

/** The languages a page can be shown in: the languages of the page catalogues and of the screen texts. */
export const PAGE_LANGS = ["en", "ru", "de", "es", "fr"] as const;
export type PageLang = (typeof PAGE_LANGS)[number];

/** A language code: exactly one of PAGE_LANGS (lower case, nothing around it); anything else — null. */
export function langCode(v: unknown): PageLang | null {
  return typeof v === "string" ? PAGE_LANGS.find((l) => l === v) ?? null : null;
}

/** Only this much of Accept-Language is read, and at most this many of its ranges. */
const MAX_HEADER = 512;
const MAX_RANGES = 16;
const QUALITY = /^\s*q\s*=\s*(0(?:\.[0-9]{0,3})?|1(?:\.0{0,3})?)\s*$/i;

/** The ranges of Accept-Language whose primary tag is one of PAGE_LANGS, with their weights; a malformed weight drops its range. */
function ranges(header: string | null | undefined): Array<{ lang: PageLang; q: number }> {
  if (typeof header !== "string" || header === "") return [];
  const out: Array<{ lang: PageLang; q: number }> = [];
  for (const part of header.slice(0, MAX_HEADER).split(",").slice(0, MAX_RANGES)) {
    const [range = "", ...params] = part.split(";");
    const primary = range.trim().toLowerCase().split("-")[0];
    const lang = PAGE_LANGS.find((l) => l === primary);
    if (lang === undefined) continue;
    let q = 1;
    let valid = true;
    for (const param of params) {
      if (!/^\s*q\s*=/i.test(param)) continue;
      const m = QUALITY.exec(param);
      if (m) q = Number(m[1]);
      else valid = false;
    }
    if (valid) out.push({ lang, q });
  }
  return out;
}

/**
 * The page language (a pure function; every argument may be anything a request carries):
 *   1. choice — the person's own choice, when it is exactly one of PAGE_LANGS;
 *   2. install — the installation's language, when it is one of PAGE_LANGS and the header names it with a weight above zero;
 *   3. the range of the header with the highest weight whose primary tag is one of PAGE_LANGS (the first one on a tie);
 *   4. install, when it is one of PAGE_LANGS;
 *   5. English.
 */
export function pageLangOf(header: string | null | undefined, install: unknown = null, choice: unknown = null): PageLang {
  const own = langCode(choice);
  if (own) return own;
  const inst = langCode(install);
  const named = ranges(header).filter((r) => r.q > 0);
  if (inst && named.some((r) => r.lang === inst)) return inst;
  let best: { lang: PageLang; q: number } | null = null;
  for (const r of named) if (!best || r.q > best.q) best = r;
  return best?.lang ?? inst ?? DEFAULT_LANG;
}

const scope = new AsyncLocalStorage<PageLang>();

/** Language of the page being built: the one of the current request, English outside a request. */
export const pageLang = (): PageLang => scope.getStore() ?? DEFAULT_LANG;

/** Run fn (one request) with the pages in lang. */
export function withPageLang<R>(lang: PageLang, fn: () => R): R {
  return scope.run(lang, fn);
}

/** A page catalogue: the base language "en" with every key, other languages with any subset. */
export type Catalog<K extends string> = Readonly<Record<string, Readonly<Partial<Record<K, string>>>>> & { readonly en: Readonly<Record<K, string>> };

/** Text of key in language lang (by default the language of the request); a language or key the catalogue does not have — the base language. */
export function pageText<K extends string>(c: Catalog<K>, key: K, lang: string = pageLang()): string {
  return c[lang]?.[key] ?? c.en[key];
}

/** Fill {name} placeholders; an unknown name is left as it is. */
export function fill(text: string, vars: Readonly<Record<string, string>>): string {
  return text.replace(/\{([a-z_]+)\}/g, (m, name: string) => (Object.prototype.hasOwnProperty.call(vars, name) ? vars[name]! : m));
}
