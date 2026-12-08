import { localized } from "../../i18n/runtime";
import * as en from "./en";
import * as ru from "./ru";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";

export const rolesActions = localized({ en: en.rolesActions, ru: ru.rolesActions, de: de.rolesActions, es: es.rolesActions, fr: fr.rolesActions });
export const rolesGrantForm = localized({ en: en.rolesGrantForm, ru: ru.rolesGrantForm, de: de.rolesGrantForm, es: es.rolesGrantForm, fr: fr.rolesGrantForm });
export const rolesPage = localized({ en: en.rolesPage, ru: ru.rolesPage, de: de.rolesPage, es: es.rolesPage, fr: fr.rolesPage });
export const rolesSpecialRoles = localized({ en: en.rolesSpecialRoles, ru: ru.rolesSpecialRoles, de: de.rolesSpecialRoles, es: es.rolesSpecialRoles, fr: fr.rolesSpecialRoles });

export const coreRoles = localized({ en: en.coreRoles, ru: ru.coreRoles, de: de.coreRoles, es: es.coreRoles, fr: fr.coreRoles });

export function coreRoleName(code: string, fallback: string): string {
  return Object.hasOwn(coreRoles, code) ? coreRoles[code as keyof typeof coreRoles].name : fallback;
}

export function coreRoleDescription(code: string, fallback: string | null): string | null {
  return Object.hasOwn(coreRoles, code) ? coreRoles[code as keyof typeof coreRoles].description : fallback;
}
