// Messages in the language of the current request. One export per dictionary.
import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const STATUS_TEXT = localized({ en: en.STATUS_TEXT, ru: ru.STATUS_TEXT, de: de.STATUS_TEXT, es: es.STATUS_TEXT, fr: fr.STATUS_TEXT });
