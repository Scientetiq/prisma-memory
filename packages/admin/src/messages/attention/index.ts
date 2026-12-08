// Messages in the language of the current request. One export per dictionary.
import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const ATTENTION_TEXT = localized({ en: en.ATTENTION_TEXT, ru: ru.ATTENTION_TEXT, de: de.ATTENTION_TEXT, es: es.ATTENTION_TEXT, fr: fr.ATTENTION_TEXT });
