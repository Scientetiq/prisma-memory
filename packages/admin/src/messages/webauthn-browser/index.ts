import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const BROWSER_TEXT = localized({ en: en.BROWSER_TEXT, ru: ru.BROWSER_TEXT, de: de.BROWSER_TEXT, es: es.BROWSER_TEXT, fr: fr.BROWSER_TEXT }) as typeof en.BROWSER_TEXT;
