import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const SETTING_PAGE_TITLES = localized({ en: en.SETTING_PAGE_TITLES, ru: ru.SETTING_PAGE_TITLES, de: de.SETTING_PAGE_TITLES, es: es.SETTING_PAGE_TITLES, fr: fr.SETTING_PAGE_TITLES }) as typeof en.SETTING_PAGE_TITLES;
export const SETTING_LABEL_TEXT = localized({ en: en.SETTING_LABEL_TEXT, ru: ru.SETTING_LABEL_TEXT, de: de.SETTING_LABEL_TEXT, es: es.SETTING_LABEL_TEXT, fr: fr.SETTING_LABEL_TEXT }) as typeof en.SETTING_LABEL_TEXT;
