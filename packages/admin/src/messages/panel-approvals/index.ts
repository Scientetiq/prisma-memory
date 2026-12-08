import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const DONE = localized({ en: en.DONE, ru: ru.DONE, de: de.DONE, es: es.DONE, fr: fr.DONE }) as typeof en.DONE;
export const STATE_FILTERS = localized({ en: en.STATE_FILTERS, ru: ru.STATE_FILTERS, de: de.STATE_FILTERS, es: es.STATE_FILTERS, fr: fr.STATE_FILTERS }) as typeof en.STATE_FILTERS;
export const STATE_BADGES = localized({ en: en.STATE_BADGES, ru: ru.STATE_BADGES, de: de.STATE_BADGES, es: es.STATE_BADGES, fr: fr.STATE_BADGES }) as typeof en.STATE_BADGES;
export const APPROVAL_ERRORS = localized({ en: en.APPROVAL_ERRORS, ru: ru.APPROVAL_ERRORS, de: de.APPROVAL_ERRORS, es: es.APPROVAL_ERRORS, fr: fr.APPROVAL_ERRORS }) as typeof en.APPROVAL_ERRORS;
export const ACTIONS_TEXT = localized({ en: en.ACTIONS_TEXT, ru: ru.ACTIONS_TEXT, de: de.ACTIONS_TEXT, es: es.ACTIONS_TEXT, fr: fr.ACTIONS_TEXT }) as typeof en.ACTIONS_TEXT;
export const PAGE_TEXT = localized({ en: en.PAGE_TEXT, ru: ru.PAGE_TEXT, de: de.PAGE_TEXT, es: es.PAGE_TEXT, fr: fr.PAGE_TEXT }) as typeof en.PAGE_TEXT;
