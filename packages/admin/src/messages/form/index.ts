// Messages in the language of the current request. One export per dictionary.
import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const FORM_TEXT = localized({ en: en.FORM_TEXT, ru: ru.FORM_TEXT, de: de.FORM_TEXT, es: es.FORM_TEXT, fr: fr.FORM_TEXT });
