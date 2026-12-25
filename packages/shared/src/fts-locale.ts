// The language of keyword search that goes with each language of the installation (locale.language): names of PostgreSQL
// text search configurations, in the order they are applied. English stands beside German, Spanish and French, whose
// texts often hold English terms. This table is the only place that names them per language; which list the worker wants
// is decided in fts-config.ts.
import { DEFAULT_LOCALE, type Locale } from "@memory/i18n";

const FTS_CONFIGS_OF_LOCALE: Readonly<Record<Locale, readonly string[]>> = {
  en: ["english"],
  ru: ["russian"],
  de: ["german", "english"],
  es: ["spanish", "english"],
  fr: ["french", "english"],
};

/** The text search configurations of an installation language; an unknown value gives the English list. */
export function ftsConfigsOfLocale(locale: Locale): string[] {
  return [...FTS_CONFIGS_OF_LOCALE[Object.hasOwn(FTS_CONFIGS_OF_LOCALE, locale) ? locale : DEFAULT_LOCALE]];
}
