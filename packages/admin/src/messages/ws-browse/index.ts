import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const texts = localized({ en: en.texts, ru: ru.texts, de: de.texts, es: es.texts, fr: fr.texts });
export const spaceRecords = localized({ en: en.spaceRecords, ru: ru.spaceRecords, de: de.spaceRecords, es: es.spaceRecords, fr: fr.spaceRecords });
export const spaceParts = localized({ en: en.spaceParts, ru: ru.spaceParts, de: de.spaceParts, es: es.spaceParts, fr: fr.spaceParts });
