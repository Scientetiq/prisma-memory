// The first run page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const TEXT: Messages<typeof en.TEXT> = {
  thisKeyIsShownOnceAndIs: "Dieser Schlüssel wird nur einmal angezeigt und nirgends gespeichert. Kopieren Sie ihn jetzt in Ihre Geheimnisverwaltung. Nach dem Verlassen dieser Seite können Sie ihn nur widerrufen und einen neuen ausstellen.",
  instanceSystemKey: "Systemschlüssel der Instanz",
  administratorCreated: (value1: string | number | null | undefined): string => `Admin-Konto ${value1} erstellt`,
  theAdministratorWasCreatedButTheGateway: "Das Admin-Konto wurde erstellt, aber das Gateway hat keinen Systemschlüssel geliefert. Stellen Sie unter „Dienste und Schlüssel“ einen neuen aus.",
  theGatewayIsNotResponding: "Das Gateway antwortet nicht",
  thePasswordsDoNotMatch: "Die Passwörter stimmen nicht überein",
  thePasswordMustBeAtLeastCharacters: (value1: string | number | null | undefined): string => `Das Passwort muss mindestens ${value1} Zeichen lang sein`,
  enterTheAdministratorSLogin: "Benutzernamen der Administration eingeben",
  javascriptMustBeEnabledForInitialSetup: "Für die Ersteinrichtung muss JavaScript eingeschaltet sein.",
  createAdministrator: "Admin-Konto erstellen",
  creating: "Wird erstellt …",
  thePasswordsDoNotMatch2: "Die Passwörter stimmen nicht überein",
  repeatPassword: "Passwort wiederholen",
  atLeastCharacters: (value1: string | number | null | undefined): string => `Mindestens ${value1} Zeichen.`,
  password: "Passwort",
  forExampleYourWorkEmailNotCase: "Zum Beispiel Ihre geschäftliche E-Mail-Adresse. Groß- und Kleinschreibung spielt keine Rolle.",
  administratorLogin: "Benutzername der Administration",
  setupCode: "Einrichtungscode",
  keySavedGoToSignIn: "Schlüssel gespeichert – zur Anmeldung",
  theSystemKeyAutomatesTheAdminAPI: "Der Systemschlüssel automatisiert die Admin-API, einschließlich Upload der Organisationstabelle und Ausstellung von Dienstschlüsseln. An der Konsole melden Sie sich mit Benutzername und Passwort an.",
  saveTheSystemKeyToFinish: "<strong1>{value1}.</strong1> Speichern Sie den Systemschlüssel, um abzuschließen.",
  firstRun: "Erster Start",
  thisInstanceHasNoAdministratorYetCreate: "Diese Instanz hat noch kein Admin-Konto. Legen Sie hier das erste lokale Admin-Konto an; Zugangsdaten werden nicht in Projektdateien oder Umgebungsvariablen gespeichert. Nach dem Anlegen zeigt das Gateway den Systemschlüssel der Instanz einmalig an.",
  firstRun2: "Erster Start",
  adminPanel: "Admin-Konsole",
};
