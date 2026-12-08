import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const TEXT = localized({ en: en.TEXT, ru: ru.TEXT, de: de.TEXT, es: es.TEXT, fr: fr.TEXT }) as typeof en.TEXT;
export const TRANSPORT_TITLES = localized({ en: en.TRANSPORT_TITLES, ru: ru.TRANSPORT_TITLES, de: de.TRANSPORT_TITLES, es: es.TRANSPORT_TITLES, fr: fr.TRANSPORT_TITLES }) as typeof en.TRANSPORT_TITLES;
export const ROLE_TITLES = localized({ en: en.ROLE_TITLES, ru: ru.ROLE_TITLES, de: de.ROLE_TITLES, es: es.ROLE_TITLES, fr: fr.ROLE_TITLES }) as typeof en.ROLE_TITLES;
export const ACTIONS_TEXT = localized({ en: en.ACTIONS_TEXT, ru: ru.ACTIONS_TEXT, de: de.ACTIONS_TEXT, es: es.ACTIONS_TEXT, fr: fr.ACTIONS_TEXT }) as typeof en.ACTIONS_TEXT;
export const PAGE_TEXT = localized({ en: en.PAGE_TEXT, ru: ru.PAGE_TEXT, de: de.PAGE_TEXT, es: es.PAGE_TEXT, fr: fr.PAGE_TEXT }) as typeof en.PAGE_TEXT;
export const REGISTER_CLIENT_TEXT = localized({ en: en.REGISTER_CLIENT_TEXT, ru: ru.REGISTER_CLIENT_TEXT, de: de.REGISTER_CLIENT_TEXT, es: es.REGISTER_CLIENT_TEXT, fr: fr.REGISTER_CLIENT_TEXT }) as typeof en.REGISTER_CLIENT_TEXT;
