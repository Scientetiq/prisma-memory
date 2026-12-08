// Settings page titles in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const SETTING_PAGE_TITLES: Messages<typeof en.SETTING_PAGE_TITLES> = {
  ldap: "Connexion et LDAP",
  oidc: "Authentification unique",
  smtp: "E-mail",
  open_check: "Contrôle avant ouverture",
};
export const SETTING_LABEL_TEXT: Messages<typeof en.SETTING_LABEL_TEXT> = {
  text: (text: string): string => text,
};
