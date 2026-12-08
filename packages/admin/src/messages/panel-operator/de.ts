// The administrator-identity panel in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  noAdministratorLogin: "Kein Admin-Benutzername",
  noChangesThisLinkIsAlreadyInPlace: "Keine Änderungen – diese Verknüpfung besteht bereits",
  linkRemovedNobodyIsIdentifiedBehindValue1ExtendedAccess: (value1: string | number): string => `Verknüpfung entfernt: Hinter ${value1} ist niemand identifiziert – erweiterter Zugriff auf das gesamte Gedächtnis kann nicht erteilt werden`,
  value2OperatesValue1: (value1: string | number, value2: string | number): string => `${value2} bedient ${value1}`,
  profileLinkedToTheCompanyDirectory: "Profil mit dem Unternehmensverzeichnis verknüpft",
  profileNotLinkedToTheDirectoryYetThisPerson: "Profil noch nicht mit dem Verzeichnis verknüpft: Diese Person hat sich noch nicht über AD oder den Identitätsanbieter angemeldet",
  changeRecordedInTheAuditLog: "Änderung im Audit-Protokoll erfasst",
  notSavedValue1: (value1: string | number): string => `Nicht gespeichert: ${value1}`,
  selectAPerson: "Person auswählen",
  startTypingASurnameOrEmailAndSelectA: "Nachnamen oder E-Mail-Adresse eingeben und eine Person aus den Vorschlägen auswählen",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  extendedHelp: "Stufe 5 gewährt Zugriff auf das gesamte Unternehmensgedächtnis für Untersuchungen. Eine Führungskraft muss sie bestätigen, und die bestätigende Person darf nicht diejenige sein, die das Admin-Konto bedient.",
  administratorIdentity: "Admin-Zugriff",
  administratorIdentity2: "Admin-Zugriff",
  operatorLead: "Ein lokales Admin-Konto ist ein Konto der Admin-Konsole, keine Person. Geben Sie hier an, wer es bedient. Das ist erforderlich, um erweiterten Zugriff auf das gesamte Gedächtnis (Stufe 5) zu erteilen: Ohne identifizierte Person kann er nicht erteilt werden.",
  whatIsLevel5: "Was ist Stufe 5?",
  administrators: "Admin-Konten",
  noActiveLocalAdministrators: "Keine aktiven lokalen Admin-Konten.",
  lastPanelSignInValue1: "Letzte Anmeldung in der Admin-Konsole – {value1}",
  noPanelSignInsYet: "Noch keine Anmeldung in der Admin-Konsole",
  unlinkedNotice: "Für <tag1>{value2}</tag1> ist niemand als bedienende Person identifiziert: Erweiterter Zugriff auf das gesamte Gedächtnis (Stufe 5) kann nicht erteilt werden. Wählen Sie sich unten selbst aus. Fehlen Sie in den Vorschlägen, wurde Ihr Profil noch nicht angelegt. Es erscheint nach Ihrer ersten Anmeldung am Arbeitsplatz (<tag4>Anmeldung über das Verzeichnis einrichten</tag4> oder <tag5>Single Sign-on</tag5>) oder nach einem <tag6>Import der Organisationstabelle</tag6>.",
  person: "Person",
  department: "Abteilung",
  status: "Status",
  active: "aktiv",
  inactive: "inaktiv",
  fromTheCompanyDirectory: "aus dem Unternehmensverzeichnis",
  notLinkedToTheDirectory: "nicht mit dem Verzeichnis verknüpft",
  level5CanBeGranted: "Stufe 5 kann erteilt werden",
  level5Unavailable: "Stufe 5 nicht verfügbar",
  thePersonOperatingThisAdministratorAccountIsInactiveDismissed: "Die Person, die dieses Admin-Konto bedient, ist inaktiv (ausgeschieden oder durch einen Import der Organisationstabelle deaktiviert): Wählen Sie eine aktive Person aus.",
  changePerson: "Person ändern",
  link: "Verknüpfen",
  saving: "Wird gespeichert …",
  person2: "Person",
  surnameFirstNameOrEmail: "Nachname, Vorname oder E-Mail",
  tag1PersonTag1Value2Tag3StartTypingASurname: "<tag1>Person</tag1>{value2}<tag3>Geben Sie einen Nachnamen oder eine E-Mail-Adresse ein, zum Beispiel person@example.com, und wählen Sie eine Person aus den Vorschlägen aus. Demo-Personen und inaktive Personen können nicht ausgewählt werden; jede Person kann nur ein Admin-Konto bedienen.</tag3>",
  unlink: "Verknüpfung aufheben",
  unlinkConfirm: (administrator: string, person: string): string => `Verknüpfung von ${administrator} mit ${person} lösen? Erweiterter Zugriff auf das gesamte Gedächtnis (Stufe 5) ist dann nicht mehr verfügbar.`,
};
