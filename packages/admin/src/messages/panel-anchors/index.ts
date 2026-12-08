import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const KIND_TITLES = localized({ en: en.KIND_TITLES, ru: ru.KIND_TITLES, de: de.KIND_TITLES, es: es.KIND_TITLES, fr: fr.KIND_TITLES }) as typeof en.KIND_TITLES;
export const DRAFT_ERRORS = localized({ en: en.DRAFT_ERRORS, ru: ru.DRAFT_ERRORS, de: de.DRAFT_ERRORS, es: es.DRAFT_ERRORS, fr: fr.DRAFT_ERRORS }) as typeof en.DRAFT_ERRORS;
export const PAGE_TEXT = localized({ en: en.PAGE_TEXT, ru: ru.PAGE_TEXT, de: de.PAGE_TEXT, es: es.PAGE_TEXT, fr: fr.PAGE_TEXT }) as typeof en.PAGE_TEXT;
