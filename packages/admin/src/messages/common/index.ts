// Common texts of the panel in the locale of the current request. One constant per dictionary.
import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const brand = localized({ en: en.brand, ru: ru.brand, de: de.brand, es: es.brand, fr: fr.brand });
export const dates = localized({ en: en.dates, ru: ru.dates, de: de.dates, es: es.dates, fr: fr.dates });
