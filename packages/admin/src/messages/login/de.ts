// Words of the sign-in form of the local account in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const loginForm: Messages<typeof en.loginForm> = {
  login: "Benutzername",
  password: "Passwort",
  submit: "Anmelden",
  pending: "Anmeldung läuft …",
};
