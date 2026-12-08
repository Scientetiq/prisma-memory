// Setting labels in the locale of the current request: the overlay of that language, keyed by setting path.
import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const SETTING_LABELS_OVERLAY = localized({ en: en.SETTING_LABELS_OVERLAY, ru: ru.SETTING_LABELS_OVERLAY, de: de.SETTING_LABELS_OVERLAY, es: es.SETTING_LABELS_OVERLAY, fr: fr.SETTING_LABELS_OVERLAY });
