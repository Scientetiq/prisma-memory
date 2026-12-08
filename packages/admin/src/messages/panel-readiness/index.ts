import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const STATUS = localized({ en: en.STATUS, ru: ru.STATUS, de: de.STATUS, es: es.STATUS, fr: fr.STATUS }) as typeof en.STATUS;
export const FLAG_TITLES = localized({ en: en.FLAG_TITLES, ru: ru.FLAG_TITLES, de: de.FLAG_TITLES, es: es.FLAG_TITLES, fr: fr.FLAG_TITLES }) as typeof en.FLAG_TITLES;
export const ACTIONS_TEXT = localized({ en: en.ACTIONS_TEXT, ru: ru.ACTIONS_TEXT, de: de.ACTIONS_TEXT, es: es.ACTIONS_TEXT, fr: fr.ACTIONS_TEXT }) as typeof en.ACTIONS_TEXT;
export const PAGE_TEXT = localized({ en: en.PAGE_TEXT, ru: ru.PAGE_TEXT, de: de.PAGE_TEXT, es: es.PAGE_TEXT, fr: fr.PAGE_TEXT }) as typeof en.PAGE_TEXT;
export const PROFILE_CONFIRM_TEXT = localized({ en: en.PROFILE_CONFIRM_TEXT, ru: ru.PROFILE_CONFIRM_TEXT, de: de.PROFILE_CONFIRM_TEXT, es: es.PROFILE_CONFIRM_TEXT, fr: fr.PROFILE_CONFIRM_TEXT }) as typeof en.PROFILE_CONFIRM_TEXT;
export const VIEW_TEXT = localized({ en: en.VIEW_TEXT, ru: ru.VIEW_TEXT, de: de.VIEW_TEXT, es: es.VIEW_TEXT, fr: fr.VIEW_TEXT }) as typeof en.VIEW_TEXT;
