// The language switch in the locale of the current request; LANGUAGE_NAMES gives every registered language by the name
// its own catalog gives it (the `name` of messages/language/<code>.ts, checked against the language registry). One
// constant per dictionary.
import { LOCALES, type Locale } from "../../i18n/core";
import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const language = localized({ en: en.language, ru: ru.language, de: de.language, es: es.language, fr: fr.language });

/** The own name of each language whose catalog is wired here. */
const SELF_NAMES: Readonly<Partial<Record<Locale, string>>> = { en: en.language.name, ru: ru.language.name, de: de.language.name, es: es.language.name, fr: fr.language.name };

/** Each registered language by its own name ("English", "Deutsch" …), in the order of the registry; no catalog — its code. */
export const LANGUAGE_NAMES: ReadonlyArray<{ readonly locale: Locale; readonly name: string }> = Object.freeze(
  LOCALES.map((code) => Object.freeze({ locale: code, name: SELF_NAMES[code] ?? code })),
);
