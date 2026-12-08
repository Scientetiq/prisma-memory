// Language of the server's texts: one list of languages (@memory/i18n) and one resolution rule per surface.
//   mcp      — the agent language: everything a caller with an agent-side key reads (personal, service, extended keys,
//              agent connections), on /mcp and on REST alike: locale.mcp_language; Accept-Language is ignored (one
//              language for the tool descriptions and the answers).
//   rest     — a person signed in through the web app, on REST and the admin listener: Accept-Language among the offered
//              languages (locale.languages), else locale.language.
//   instance — mail, alerts, notices, jobs, stored text, workers, authcheck, and the system key, provisioning and a
//              request before authentication: locale.language.
// Which caller reads which surface is decided in one place, gateway/src/request-locale.ts.
// A missing, empty or unknown value is English. No I/O: the caller passes its settings.
import { DEFAULT_LOCALE, LOCALES, localeOf, negotiate, PRODUCT_NAME_MAX, productNameFrom, productNameRefusal, type Locale } from "@memory/i18n";
import { setDefaultLocaleProvider, setProductNameProvider, tr } from "@memory/i18n/context";
import { MCP_LANGUAGE_SETTING, mcpLanguage } from "./mcp-language.ts";
import { instanceTz } from "./zoned-time.ts";
import { SP_LOCALE } from "./messages/setting-problems-locale.ts";

export { DEFAULT_LOCALE, LOCALES, localeOf, type Locale };

interface SettingsLike { get<T>(path: string, fallback: T): T }

export type LocaleSurface = "mcp" | "rest" | "instance";

/** The instance language: locale.language; no row, empty or unknown — English. */
export function instanceLocaleOf(settings: SettingsLike): Locale {
  return localeOf(settings.get<unknown>("locale.language", DEFAULT_LOCALE));
}

/** The setting of the interface languages an installation offers: a list of registered codes; empty — all of them. */
export const LANGUAGES_SETTING = "locale.languages";

/**
 * The interface languages the installation offers, in registry order: the codes of locale.languages plus English and
 * the installation language, which are always offered; no row, an empty list or a list without a known code other than
 * English — every registered language.
 */
export function offeredLocalesOf(settings: SettingsLike): readonly Locale[] {
  const raw = settings.get<unknown>(LANGUAGES_SETTING, []);
  if (!Array.isArray(raw)) return LOCALES;
  const wanted = new Set<unknown>(raw);
  if (!LOCALES.some((l) => l !== DEFAULT_LOCALE && wanted.has(l))) return LOCALES;
  const instance = instanceLocaleOf(settings);
  return LOCALES.filter((l) => l === DEFAULT_LOCALE || l === instance || wanted.has(l));
}

/** Why a value of locale.languages is refused, or null: a list of registered codes, each once, with English. */
export function languagesSettingProblem(value: unknown): string | null {
  if (!Array.isArray(value)) return tr(SP_LOCALE.aListOfLanguageCodesIs);
  if (value.length === 0) return null;
  const unknown = value.filter((v) => !(LOCALES as readonly unknown[]).includes(v));
  if (unknown.length) return tr(SP_LOCALE.allowedLanguages, { values: LOCALES.map((x) => `"${x}"`).join(", ") });
  if (new Set(value).size !== value.length) return tr(SP_LOCALE.eachLanguageOnce);
  if (!value.includes(DEFAULT_LOCALE)) return tr(SP_LOCALE.englishCannotBeRemoved, { defaultLocale: DEFAULT_LOCALE });
  return null;
}

/**
 * The setting of the name under which people see the system: one line of plain text (productNameRefusal of
 * @memory/i18n); empty — the software's name.
 */
export const PRODUCT_NAME_SETTING = "locale.product_name";

/** Why a value of locale.product_name is refused, or null: one text per class of refusal. */
export function productNameSettingProblem(value: unknown): string | null {
  switch (productNameRefusal(value)) {
    case null: return null;
    case "not_text": return tr(SP_LOCALE.productNameNotText);
    case "padded": return tr(SP_LOCALE.productNamePadded);
    case "line_break": return tr(SP_LOCALE.productNameLineBreak);
    case "control": return tr(SP_LOCALE.productNameControl);
    case "format": return tr(SP_LOCALE.productNameFormat);
    case "reserved": return tr(SP_LOCALE.productNameReserved);
    case "too_long": return tr(SP_LOCALE.productNameTooLong, { max: PRODUCT_NAME_MAX });
  }
}

/** The installation's own name of the system: the accepted non-empty value of locale.product_name, else null. */
export function ownProductNameOf(settings: SettingsLike): string | null {
  const raw = settings.get<unknown>(PRODUCT_NAME_SETTING, "");
  return typeof raw === "string" && raw !== "" && productNameRefusal(raw) === null ? raw : null;
}

/** The name under which people see the system: the installation's own name, else the software's name. */
export function instanceProductNameOf(settings: SettingsLike): string {
  return productNameFrom(ownProductNameOf(settings));
}

/**
 * What the web application needs to know before anyone signs in, the `locale` object of the public sign-in "methods"
 * answers (UiLocale of the REST contract): the installation language, its time zone, the languages it offers and, only
 * when the installation gives one, its own name of the system.
 */
export function publicLocaleBlock(settings: SettingsLike): { language: Locale; timezone: string; supported: Locale[]; product_name?: string } {
  const block: { language: Locale; timezone: string; supported: Locale[]; product_name?: string } =
    { language: instanceLocaleOf(settings), timezone: instanceTz(settings), supported: [...offeredLocalesOf(settings)] };
  const own = ownProductNameOf(settings);
  if (own !== null) block.product_name = own;
  return block;
}

/** The locale of a surface (see the header); acceptLanguage counts only for rest. */
export function resolveLocale(settings: SettingsLike, surface: LocaleSurface, acceptLanguage?: string | null): Locale {
  if (surface === "mcp") return mcpLanguage(settings.get<unknown>(MCP_LANGUAGE_SETTING, DEFAULT_LOCALE));
  if (surface === "rest") {
    // English is always offered: a browser that prefers it is answered without reading the offered languages
    const best = negotiate(acceptLanguage);
    if (best === null) return instanceLocaleOf(settings);
    if (best === DEFAULT_LOCALE) return best;
    return negotiate(acceptLanguage, offeredLocalesOf(settings)) ?? instanceLocaleOf(settings);
  }
  return instanceLocaleOf(settings);
}

/** Make the instance language the process default of tr/trInstance outside a request (called once at start). */
export function registerInstanceLocale(settings: SettingsLike): void {
  setDefaultLocaleProvider(() => instanceLocaleOf(settings));
}

/**
 * Make the installation's name of the system the {product} of every text the process renders (called once at start,
 * beside registerInstanceLocale, by the processes whose settings carry locale.product_name). Read at each render, so a
 * settings reload carries a changed name without a restart.
 */
export function registerInstanceProduct(settings: SettingsLike): void {
  setProductNameProvider(() => ownProductNameOf(settings) ?? "");
}
