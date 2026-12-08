// Settings page names in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const SETTING_PAGE_TITLES: Messages<typeof en.SETTING_PAGE_TITLES> = {
  ldap: "Inicio de sesión y LDAP",
  oidc: "Inicio de sesión único",
  smtp: "Correo",
  open_check: "Comprobación previa a la apertura",
};
export const SETTING_LABEL_TEXT: Messages<typeof en.SETTING_LABEL_TEXT> = {
  text: (text: string): string => text,
};
