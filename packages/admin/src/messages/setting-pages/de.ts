// Titles of the setting pages in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const SETTING_PAGE_TITLES: Messages<typeof en.SETTING_PAGE_TITLES> = {
  ldap: "Anmeldung und LDAP",
  oidc: "Single Sign-on",
  smtp: "E-Mail",
  open_check: "Freigabeprüfung",
};
export const SETTING_LABEL_TEXT: Messages<typeof en.SETTING_LABEL_TEXT> = {
  text: (text: string): string => text,
};
