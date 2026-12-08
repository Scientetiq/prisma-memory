// The local account password setup page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const LOCAL_SETUP: Messages<typeof en.LOCAL_SETUP> = {
  title: "Passwort festlegen",
  lead: "Wählen Sie das Passwort, mit dem Sie sich über Ihre E-Mail-Adresse anmelden.",
  needsLink: "Diese Seite öffnet sich über den Link, den Sie von der Administration erhalten haben. Öffnen Sie diesen Link erneut oder bitten Sie die Administration um einen neuen.",
  newPassword: "Neues Passwort",
  repeatPassword: "Passwort wiederholen",
  rules: "Mindestens 12 Zeichen. Nicht Ihre E-Mail-Adresse, nicht ein einzelnes wiederholtes Zeichen, kein häufig verwendetes Passwort.",
  save: "Passwort festlegen",
  saving: "Wird gespeichert …",
  done: "Ihr Passwort ist festgelegt. Melden Sie sich mit Ihrer E-Mail-Adresse und dem neuen Passwort an.",
  toSignIn: "Zur Anmeldung",
  mismatch: "Die beiden Passwörter stimmen nicht überein.",
  enterBoth: "Geben Sie das neue Passwort zweimal ein.",
  linkInvalid: "Dieser Link ist nicht mehr gültig. Bitten Sie die Administration um einen neuen.",
  tooShort: "Das Passwort muss mindestens 12 Zeichen lang sein.",
  tooLong: "Das Passwort darf höchstens 1024 Zeichen lang sein.",
  sameAsLogin: "Das Passwort darf nicht Ihre E-Mail-Adresse oder deren erster Teil sein.",
  oneCharacter: "Das Passwort darf nicht aus einem wiederholten Zeichen bestehen.",
  common: "Dieses Passwort ist zu häufig. Wählen Sie ein anderes.",
  rejected: "Dieses Passwort lässt sich nicht verwenden. Wählen Sie ein anderes.",
  limited: (value1: string | number | null | undefined): string => `Zu viele fehlgeschlagene Versuche. Versuchen Sie es in ${value1} Min. erneut.`,
  busy: "Der Server ist ausgelastet. Versuchen Sie es in einigen Sekunden erneut.",
  off: "Lokale Konten sind hier nicht eingeschaltet.",
  unavailable: "Das Passwort konnte gerade nicht festgelegt werden. Versuchen Sie es später erneut.",
  details: "Details für die Administration",
};
