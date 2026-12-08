import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const FULL = localized({ en: en.FULL, ru: ru.FULL, de: de.FULL, es: es.FULL, fr: fr.FULL }) as typeof en.FULL;
export const AUDITOR = localized({ en: en.AUDITOR, ru: ru.AUDITOR, de: de.AUDITOR, es: es.AUDITOR, fr: fr.AUDITOR }) as typeof en.AUDITOR;
export const LAUNCH = localized({ en: en.LAUNCH, ru: ru.LAUNCH, de: de.LAUNCH, es: es.LAUNCH, fr: fr.LAUNCH }) as typeof en.LAUNCH;
export const TEXT = localized({ en: en.TEXT, ru: ru.TEXT, de: de.TEXT, es: es.TEXT, fr: fr.TEXT }) as typeof en.TEXT;
