import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const PAGE_TEXT = localized({ en: en.PAGE_TEXT, ru: ru.PAGE_TEXT, de: de.PAGE_TEXT, es: es.PAGE_TEXT, fr: fr.PAGE_TEXT }) as typeof en.PAGE_TEXT;
export const SEARCH_LANGUAGE = localized({
  en: en.SEARCH_LANGUAGE, ru: ru.SEARCH_LANGUAGE, de: de.SEARCH_LANGUAGE,
  es: es.SEARCH_LANGUAGE, fr: fr.SEARCH_LANGUAGE,
}) as typeof en.SEARCH_LANGUAGE;
