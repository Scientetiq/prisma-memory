import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const REGEXP_PROBLEMS = localized({ en: en.REGEXP_PROBLEMS, ru: ru.REGEXP_PROBLEMS, de: de.REGEXP_PROBLEMS, es: es.REGEXP_PROBLEMS, fr: fr.REGEXP_PROBLEMS }) as typeof en.REGEXP_PROBLEMS;
export const OPEN_CHECK_PACK_TITLES = localized({ en: en.OPEN_CHECK_PACK_TITLES, ru: ru.OPEN_CHECK_PACK_TITLES, de: de.OPEN_CHECK_PACK_TITLES, es: es.OPEN_CHECK_PACK_TITLES, fr: fr.OPEN_CHECK_PACK_TITLES }) as typeof en.OPEN_CHECK_PACK_TITLES;
export const TEXT = localized({ en: en.TEXT, ru: ru.TEXT, de: de.TEXT, es: es.TEXT, fr: fr.TEXT }) as typeof en.TEXT;

export const OPEN_CHECK_MEDIA_NOTE = en.OPEN_CHECK_MEDIA_NOTE;
