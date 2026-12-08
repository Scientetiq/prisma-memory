import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const OIDC_GROUPS = localized({ en: en.OIDC_GROUPS, ru: ru.OIDC_GROUPS, de: de.OIDC_GROUPS, es: es.OIDC_GROUPS, fr: fr.OIDC_GROUPS }) as typeof en.OIDC_GROUPS;
export const OIDC_ENABLED = localized({ en: en.OIDC_ENABLED, ru: ru.OIDC_ENABLED, de: de.OIDC_ENABLED, es: es.OIDC_ENABLED, fr: fr.OIDC_ENABLED }) as typeof en.OIDC_ENABLED;
export const OIDC_STEP_TITLES = localized({ en: en.OIDC_STEP_TITLES, ru: ru.OIDC_STEP_TITLES, de: de.OIDC_STEP_TITLES, es: es.OIDC_STEP_TITLES, fr: fr.OIDC_STEP_TITLES }) as typeof en.OIDC_STEP_TITLES;
export const TEXT = localized({ en: en.TEXT, ru: ru.TEXT, de: de.TEXT, es: es.TEXT, fr: fr.TEXT }) as typeof en.TEXT;
