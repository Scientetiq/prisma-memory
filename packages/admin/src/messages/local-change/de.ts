// Change of the local password in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const LOCAL_CHANGE: Messages<typeof en.LOCAL_CHANGE> = {
  title: "Passwort ändern",
  lead: "Für ein Konto, das sich mit E-Mail-Adresse und Passwort am Arbeitsplatz anmeldet.",
  current: "Aktuelles Passwort",
  newPassword: "Neues Passwort",
  repeatPassword: "Neues Passwort wiederholen",
  rules: "Mindestens 12 Zeichen. Nicht Ihre E-Mail-Adresse, nicht ein einzelnes wiederholtes Zeichen, kein gängiges Passwort.",
  save: "Passwort ändern",
  saving: "Wird gespeichert …",
  done: (value1) => `Ihr Passwort wurde geändert. Beendete andere Anmeldungen am Arbeitsplatz: ${value1}.`,
  enterAll: "Geben Sie das aktuelle Passwort und zweimal das neue Passwort ein.",
  mismatch: "Die beiden neuen Passwörter stimmen nicht überein.",
  wrongCurrent: "Das aktuelle Passwort stimmt nicht.",
  sameAsCurrent: "Das neue Passwort muss sich vom aktuellen unterscheiden.",
  tooShort: "Das Passwort muss mindestens 12 Zeichen lang sein.",
  tooLong: "Das Passwort darf höchstens 1.024 Zeichen lang sein.",
  sameAsLogin: "Das Passwort darf nicht Ihre E-Mail-Adresse oder deren erster Teil sein.",
  oneCharacter: "Das Passwort darf nicht aus einem wiederholten Zeichen bestehen.",
  common: "Dieses Passwort ist zu gängig. Wählen Sie ein anderes.",
  rejected: "Dieses Passwort kann nicht verwendet werden. Wählen Sie ein anderes.",
  noAccount: "Dieses Konto hat hier kein eigenes Passwort: Es meldet sich auf anderem Weg an.",
  changed: "Das Konto wurde während der Passwortprüfung geändert. Es wurde nichts geändert. Versuchen Sie es erneut.",
  limited: (value1) => `Zu viele falsche Versuche. Versuchen Sie es in ${value1} Min. erneut.`,
  inFlight: "Eine Passwortänderung wird bereits geprüft. Versuchen Sie es in einigen Sekunden erneut.",
  busy: "Der Server ist ausgelastet. Versuchen Sie es in einigen Sekunden erneut.",
  unavailable: "Das Passwort konnte gerade nicht geändert werden. Versuchen Sie es später erneut.",
  details: "Details für die Administration",
  agentsNote: "Dieses Passwort gilt nur für den Arbeitsplatz. Agenten melden sich mit dem Passwort für Agenten an (<connect>Agent verbinden</connect>).",
};
