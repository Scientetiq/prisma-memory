// The second factor page of the admin console, in German. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { formatCount } from "../../i18n/format";

export const MODE_TITLE: Messages<typeof en.MODE_TITLE> = { off: "ausgeschaltet", optional: "optional", required: "verpflichtend" };

export const RESET_MODE_TEXT: Messages<typeof en.RESET_MODE_TEXT> = {
    basic: "Der Sicherheitsmodus ist basic: Ein Zurücksetzen wird sofort ausgeführt, und nur eine Person mit der Rolle Administration, die sich persönlich über die Unternehmensanmeldung angemeldet hat, kann es durchführen.",
    advanced: "Der Sicherheitsmodus ist advanced: Ein Zurücksetzen braucht eine Gegenzeichnung durch eine andere Person mit der Rolle Administration oder Sicherheitsaudit auf der Seite „Gegenzeichnungen“.",
};

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  noColleagueSelected: "Keine Person ausgewählt",
  enterAReason: "Grund angeben",
  value1ToValue2Characters: (value1, value2) => `${value1} bis ${value2} Zeichen`,
  confirmBothChecks: "Bestätigen Sie beide Prüfungen",
  resettingTheFactorRequiresAnIdentityCheckNotBy: "Zum Zurücksetzen des Faktors sind eine Identitätsprüfung (nicht per E-Mail) und die Bestätigung einer Führungskraft nötig.",
  secondFactorReset: "Zweiter Faktor zurückgesetzt",
  theSignInServiceRespondedLateTheResetSucceeded: "Der Anmeldedienst hat verspätet geantwortet: Das Zurücksetzen war erfolgreich, aber die Zahl der beendeten Sitzungen ist unbekannt",
  externalSignInSessionsClosedValue1: (value1) => `Beendete externe Anmeldesitzungen: ${value1}`,
  thereWereNoActiveExternalSignInSessions: "Es gab keine aktiven externen Anmeldesitzungen",
  anEmailWasSentToTheColleague: "Die Person wurde per E-Mail benachrichtigt.",
  theEmailWasNotSentTellTheColleagueAbout: "Die E-Mail wurde nicht gesendet – informieren Sie die Person selbst über das Zurücksetzen (nicht per E-Mail).",
  emailDeliveryIsUnknownTellTheColleagueAboutThe: "Ob die E-Mail zugestellt wurde, ist unbekannt – informieren Sie die Person selbst über das Zurücksetzen.",
  theyCanSetUpANewFactorInThe: "Die Person kann am Arbeitsplatz einen neuen Faktor einrichten, aus dem Büronetz oder mit Bestätigung durch den Support (eine Anfrage wird automatisch gesendet und unter „Externer Zugriff“ → „Bestätigungen für den zweiten Faktor“ genehmigt).",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  secondFactorStatus: "Status des zweiten Faktors",
  resetAColleagueSFactor: "Faktor einer Person zurücksetzen",
  colleagueLoginOrName: "Benutzername oder Name der Person",
  findAColleague: "Person finden",
  find: "Finden",
  mode: "Modus",
  changeInSettings: "In den Einstellungen ändern",
  theSecondFactorIsNotInstalledInTheDatabase: "Der zweite Faktor ist in der Datenbank noch nicht installiert: Es gilt der Modus „{value1}“, ohne Abdeckungsdaten.",
  requiredSinceValue1: "verpflichtend seit {value1}",
  settingChangedValue1: "Einstellung geändert {value1}",
  settingHasNotChanged: "Einstellung unverändert",
  itIsStricterThanTheSettingValue1SoIt: " – er ist strenger als die Einstellung („{value1}“) und hat daher Vorrang",
  minimumModeFromEdgeAnchorsValue1Value2: "Mindestmodus aus den Edge-Ankern: „{value1}“{value2}.",
  noMinimumModeFromEdgeAnchors: "Kein Mindestmodus aus den Edge-Ankern.",
  currentlyValue1: " (derzeit {value1})",
  existingApplicationConnectionsIssuedWithoutAFactorHaveA: "Bestehende Agentenverbindungen, die ohne Faktor ausgestellt wurden, haben eine Übergangsfrist bis {value1}{value2}. Für die externe Anmeldung ist bereits ein Code nötig.",
  colleagues: "Personen",
  noColleaguesFound: "Keine Personen gefunden.",
  colleague: "Person",
  login: "Benutzername",
  actions: "Aktionen",
  colleague2: "Person",
  login2: "Benutzername",
  actions2: "Aktionen",
  selected: "ausgewählt",
  select: "Auswählen",
  showingTheFirstValue1ResultsRefineYourSearch: "Es werden die ersten {value1} Ergebnisse angezeigt – grenzen Sie die Suche ein.",
};

export const RESET_FORM_TEXT: Messages<typeof en.RESET_FORM_TEXT> = {
  resetSecondFactor: "Zweiten Faktor zurücksetzen",
  resetting: "Wird zurückgesetzt …",
  value1WillLoseExternalCodeSignInTheirExternal: (value1) => `„${value1}“ kann sich nicht mehr mit Code von außen anmelden; die externen Anmeldesitzungen werden beendet.`,
  theColleagueWillReceiveAnEmailAdministratorsAndSecurity: "Die Person erhält eine E-Mail; Administration und Sicherheitsaudit sehen das Ereignis.",
  thisCannotBeUndoneTheColleagueWillSetUp: "Das lässt sich nicht rückgängig machen: Die Person muss einen neuen Faktor einrichten.",
  reset: "Zurücksetzen",
  reason: "Grund",
  whyAreYouResettingItUseValue1Value2Characters: (value1, value2) => `Warum wird zurückgesetzt? Verwenden Sie ${value1}–${value2} Zeichen; der Grund wird im Audit-Protokoll gespeichert.`,
  forExamplePhoneLostNoRecoveryCodes: "Zum Beispiel: Telefon verloren, keine Wiederherstellungscodes",
};

export const VIEW_TEXT: Messages<typeof en.VIEW_TEXT> = {
  factorPanelTitle: "Zweiter Faktor",
  factorPanelLead: "Ein Code aus einer Telefon-App ist eine zweite Prüfung bei der externen Anmeldung am Gedächtnis. Die Personen richten ihn am Arbeitsplatz im Firmennetz ein. Hier sehen Sie den aktuellen Modus und die Abdeckung und können den Faktor für Personen zurücksetzen, die ihr Telefon verloren haben.",
  identityLabel: "Identität persönlich oder per Videoanruf geprüft, nicht per E-Mail",
  managerLabel: "Von einer Führungskraft bestätigt",
  resetHint: "Für Personen, die Telefon und Wiederherstellungscodes verloren haben. Prüfen Sie zuerst deren Identität persönlich oder per Videoanruf (nicht per E-Mail) und holen Sie die Bestätigung einer Führungskraft ein. Nach dem Zurücksetzen funktioniert die externe Anmeldung mit Code nicht mehr, externe Anmeldesitzungen werden beendet und eine E-Mail wird gesendet. Die Person richtet im Firmennetz einen neuen Faktor ein.",
  resetConfirm: "Zweiten Faktor dieser Person zurücksetzen?",
  nobodyHasEnabledExternalAccessYet: "Noch niemand hat den externen Zugriff eingeschaltet.",
  coverage: (people: number, enrolled: number, percent: number): string => `Externer Zugriff eingeschaltet für ${pluralOf("de", people, { one: `${formatCount(people)} Person`, other: `${formatCount(people)} Personen` })}; zweiter Faktor eingerichtet für ${formatCount(enrolled)} (${formatCount(percent)} %).`,
  requiredWarning: (without: number, connections: number, days: number): string => {
    const people = without
      ? pluralOf("de", without, {
          one: `${formatCount(without)} Person mit externem Zugriff hat keinen Faktor: Die externe Anmeldesitzung dieser Person wird sofort beendet, und sie kann sich erst wieder anmelden, nachdem sie intern einen Faktor eingerichtet hat.`,
          other: `${formatCount(without)} Personen mit externem Zugriff haben keinen Faktor: Deren externe Anmeldesitzungen werden sofort beendet, und sie können sich erst wieder anmelden, nachdem sie intern einen Faktor eingerichtet haben.`,
        })
      : "Alle Personen mit externem Zugriff haben einen Faktor.";
    const programs = !connections ? "" : days > 0
      ? ` Agentenverbindungen, die ohne Faktor ausgestellt wurden (${formatCount(connections)}), funktionieren noch ${pluralOf("de", days, { one: `${formatCount(days)} Tag`, other: `${formatCount(days)} Tage` })} (Übergangsfrist) und werden dann getrennt.`
      : ` Agentenverbindungen, die ohne Faktor ausgestellt wurden (${formatCount(connections)}), werden sofort getrennt: Es gibt keine Übergangsfrist.`;
    return `Wenn Sie den zweiten Faktor verpflichtend machen: ${people}${programs}`;
  },
  notResetOnlyAnAdministratorPersonallySignedInThrough: "Nicht zurückgesetzt: Nur eine Person mit der Rolle Administration, die sich persönlich über die Unternehmensanmeldung angemeldet hat, kann einen zweiten Faktor zurücksetzen – Systemschlüssel, lokale Konten und Notfallzugriff können das nicht",
  notResetTheRequestIsStaleOrAlreadyUsed: "Nicht zurückgesetzt: Die Anfrage ist veraltet oder wurde schon verwendet – beginnen Sie von vorn",
  notResetTheSignInServiceDidNotRespond: "Nicht zurückgesetzt: Der Anmeldedienst hat nicht geantwortet. Versuchen Sie es später erneut",
  notResetAnotherAdministratorMustResetYourSecondFactor: "Nicht zurückgesetzt: Ihren zweiten Faktor muss eine andere Person mit der Rolle Administration zurücksetzen. Ein neues Telefon können Sie selbst am Arbeitsplatz mit einem Wiederherstellungscode einrichten",
  notResetThisRequiresTheAdminPlaneWhichIs: "Nicht zurückgesetzt: Dafür wird die Administrationsebene benötigt, die nicht eingerichtet ist",
  notResetColleagueNotFoundRefreshThePage: "Nicht zurückgesetzt: Person nicht gefunden – aktualisieren Sie die Seite",
  notResetValue1: (value1) => `Nicht zurückgesetzt: ${value1}`,
  notResetValue12: (value1) => `Nicht zurückgesetzt: ${value1}`,
  gatewayError: "Gateway-Fehler",
  notResetValue13: (value1) => `Nicht zurückgesetzt: ${value1}`,
};
