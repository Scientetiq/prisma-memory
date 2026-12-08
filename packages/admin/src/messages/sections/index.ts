// Read each dictionary in the locale of the current request.
import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const SECTION_TITLES = localized({ en: en.SECTION_TITLES, ru: ru.SECTION_TITLES, de: de.SECTION_TITLES, es: es.SECTION_TITLES, fr: fr.SECTION_TITLES });
