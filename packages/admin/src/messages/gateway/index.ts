// Messages in the language of the current request. One export per dictionary.
import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const GATEWAY_TEXT = localized({ en: en.GATEWAY_TEXT, ru: ru.GATEWAY_TEXT, de: de.GATEWAY_TEXT, es: es.GATEWAY_TEXT, fr: fr.GATEWAY_TEXT });
