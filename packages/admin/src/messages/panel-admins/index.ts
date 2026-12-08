import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const ROLE_TITLES = localized({ en: en.ROLE_TITLES, ru: ru.ROLE_TITLES, de: de.ROLE_TITLES, es: es.ROLE_TITLES, fr: fr.ROLE_TITLES }) as typeof en.ROLE_TITLES;
export const METHOD_TITLES = localized({ en: en.METHOD_TITLES, ru: ru.METHOD_TITLES, de: de.METHOD_TITLES, es: es.METHOD_TITLES, fr: fr.METHOD_TITLES }) as typeof en.METHOD_TITLES;
export const TEXT = localized({ en: en.TEXT, ru: ru.TEXT, de: de.TEXT, es: es.TEXT, fr: fr.TEXT }) as typeof en.TEXT;
