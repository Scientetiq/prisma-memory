// Local e-mail sign-in texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const LOCAL_SIGNIN: Messages<typeof en.LOCAL_SIGNIN> = {
  lead: "Melden Sie sich mit Ihrer E-Mail-Adresse und Ihrem Passwort an.",
  email: "E-Mail",
  password: "Passwort",
  signIn: "Anmelden",
  signingIn: "Anmeldung läuft …",
  enterBoth: "Geben Sie E-Mail-Adresse und Passwort ein.",
  invalid: "E-Mail oder Passwort stimmt nicht.",
  limited: (value1: string | number | null | undefined): string => `Zu viele fehlgeschlagene Anmeldeversuche. Versuchen Sie es in ${value1} min erneut.`,
  inFlight: "Eine Anmeldung wird bereits geprüft. Versuchen Sie es in einigen Sekunden erneut.",
  busy: "Der Server ist mit der Prüfung anderer Anmeldungen ausgelastet. Versuchen Sie es in einigen Sekunden erneut.",
  badRequest: "Geben Sie eine E-Mail-Adresse mit höchstens 200 Zeichen und ein Passwort mit höchstens 1024 Zeichen ein.",
  off: "Die Anmeldung mit E-Mail und Passwort ist hier nicht eingeschaltet.",
  helpPassword: "Verwenden Sie die E-Mail-Adresse, die die Administration registriert hat, und das Passwort, das Sie über deren Link festgelegt haben. Wenn Sie das Passwort vergessen haben, bitten Sie die Administration um einen neuen Link.",
};
