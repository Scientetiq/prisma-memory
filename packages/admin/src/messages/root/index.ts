// Texts of the root layout in the locale of the current request. One constant per dictionary.
import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const root = localized({ en: en.root, ru: ru.root, de: de.root, es: es.root, fr: fr.root });

export const missing = localized({ en: en.missing, ru: ru.missing, de: de.missing, es: es.missing, fr: fr.missing });
