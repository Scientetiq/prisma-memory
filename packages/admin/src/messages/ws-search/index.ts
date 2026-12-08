import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const texts = localized({ en: en.texts, ru: ru.texts, de: de.texts, es: es.texts, fr: fr.texts });
export const EXAMPLES = localized({ en: en.EXAMPLES, ru: ru.EXAMPLES, de: de.EXAMPLES, es: es.EXAMPLES, fr: fr.EXAMPLES });
