import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const ACTIONS_TEXT = localized({ en: en.ACTIONS_TEXT, ru: ru.ACTIONS_TEXT, de: de.ACTIONS_TEXT, es: es.ACTIONS_TEXT, fr: fr.ACTIONS_TEXT }) as typeof en.ACTIONS_TEXT;
export const PAGE_TEXT = localized({ en: en.PAGE_TEXT, ru: ru.PAGE_TEXT, de: de.PAGE_TEXT, es: es.PAGE_TEXT, fr: fr.PAGE_TEXT }) as typeof en.PAGE_TEXT;
