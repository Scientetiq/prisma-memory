import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const LEVEL_FILTERS = localized({ en: en.LEVEL_FILTERS, ru: ru.LEVEL_FILTERS, de: de.LEVEL_FILTERS, es: es.LEVEL_FILTERS, fr: fr.LEVEL_FILTERS }) as typeof en.LEVEL_FILTERS;
export const STATUS_FILTERS = localized({ en: en.STATUS_FILTERS, ru: ru.STATUS_FILTERS, de: de.STATUS_FILTERS, es: es.STATUS_FILTERS, fr: fr.STATUS_FILTERS }) as typeof en.STATUS_FILTERS;
export const LEVEL_BADGES = localized({ en: en.LEVEL_BADGES, ru: ru.LEVEL_BADGES, de: de.LEVEL_BADGES, es: es.LEVEL_BADGES, fr: fr.LEVEL_BADGES }) as typeof en.LEVEL_BADGES;
export const STATUS_BADGES = localized({ en: en.STATUS_BADGES, ru: ru.STATUS_BADGES, de: de.STATUS_BADGES, es: es.STATUS_BADGES, fr: fr.STATUS_BADGES }) as typeof en.STATUS_BADGES;
export const SUBJECT_TITLES = localized({ en: en.SUBJECT_TITLES, ru: ru.SUBJECT_TITLES, de: de.SUBJECT_TITLES, es: es.SUBJECT_TITLES, fr: fr.SUBJECT_TITLES }) as typeof en.SUBJECT_TITLES;
export const HOST_FACT_TITLES = localized({ en: en.HOST_FACT_TITLES, ru: ru.HOST_FACT_TITLES, de: de.HOST_FACT_TITLES, es: es.HOST_FACT_TITLES, fr: fr.HOST_FACT_TITLES }) as typeof en.HOST_FACT_TITLES;
export const QUOTA_KIND_TITLES = localized({ en: en.QUOTA_KIND_TITLES, ru: ru.QUOTA_KIND_TITLES, de: de.QUOTA_KIND_TITLES, es: es.QUOTA_KIND_TITLES, fr: fr.QUOTA_KIND_TITLES }) as typeof en.QUOTA_KIND_TITLES;
export const ACTIONS_TEXT = localized({ en: en.ACTIONS_TEXT, ru: ru.ACTIONS_TEXT, de: de.ACTIONS_TEXT, es: es.ACTIONS_TEXT, fr: fr.ACTIONS_TEXT }) as typeof en.ACTIONS_TEXT;
export const PAGE_TEXT = localized({ en: en.PAGE_TEXT, ru: ru.PAGE_TEXT, de: de.PAGE_TEXT, es: es.PAGE_TEXT, fr: fr.PAGE_TEXT }) as typeof en.PAGE_TEXT;
export const VIEW_TEXT = localized({ en: en.VIEW_TEXT, ru: ru.VIEW_TEXT, de: de.VIEW_TEXT, es: es.VIEW_TEXT, fr: fr.VIEW_TEXT }) as typeof en.VIEW_TEXT;
