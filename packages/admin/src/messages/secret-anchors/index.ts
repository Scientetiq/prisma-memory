// Messages in the language of the current request. One export per dictionary.
import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const ANCHOR_MESSAGES = localized({ en: en.ANCHOR_MESSAGES, ru: ru.ANCHOR_MESSAGES, de: de.ANCHOR_MESSAGES, es: es.ANCHOR_MESSAGES, fr: fr.ANCHOR_MESSAGES });
