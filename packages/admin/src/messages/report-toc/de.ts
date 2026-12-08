// Report table-of-contents texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const tocText: Messages<typeof en.tocText> = {
  processing: "Verarbeitung",
  byRecordType: "Nach Eintragstyp",
  nightProcessing: "Nachtverarbeitung",
  quoteVerifier: "Zitatprüfung",
  projectLinks: "Projektverknüpfungen",
  occurredAtTimesSavedBeforeTheFix: "Zeiten für „Zeitpunkt“, die vor der Korrektur gespeichert wurden",
  searchAndAdoption: "Suche und Nutzung",
  weeklySearchQuality: "Suchqualität pro Woche",
  adoption: "Nutzung",
  accessAndRoles: "Zugriff und Rollen",
  broadRoleAssignments: "Weit gefasste Rollenzuweisungen",
  accessOnBehalfOfPeople: "Zugriff im Auftrag von Personen",
  extendedAccessAndOpenRecords: "Erweiterter Zugriff und offene Einträge",
  keyProgramAndReportedClient: "Programm des Schlüssels und gemeldeter Client",
  aDGroupBindings: "Zuordnungen von AD-Gruppen",
  aDGroupSync: "Abgleich der AD-Gruppen",
  openCheck: "Freigabeprüfung",
  openCheck2: "Freigabeprüfung",
  companyKnowledgeCuratorReview: "Unternehmenswissen: Durchsicht durch die Kuration",
  spaceNamesWithFindings: "Bereichsnamen mit Funden",
  spaces: "Bereiche",
  newSpaces: "Neue Bereiche",
  spacesWithoutAnActiveOwner: "Bereiche ohne aktive verantwortliche Person",
  departmentsWithoutAnActiveHead: "Abteilungen ohne aktive Leitung",
  departedEmployees: "Ausgeschiedene Personen",
  departedEmployeesWithoutACustodian: "Ausgeschiedene Personen ohne verwahrende Person",
  custodiansAssignedOutsideTheOrgTable: "Außerhalb der Organisationstabelle zugewiesene verwahrende Personen",
  meetingsNotTransferringToTheCustodian: "Besprechungen, die nicht an die verwahrende Person übergehen",
  custodianIsTheMemoryAdministrator: "Verwahrende Person ist die Administration",
  backups: "Sicherungen",
  serverBackups: "Serversicherungen",
  testData: "Testdaten",
  testLeftovers: "Testreste",
  permanentTestCleanup: "Endgültige Bereinigung der Testdaten",
  needsAction: (value1: string | number): string => `Handlungsbedarf (${value1})`,
  allClear: "alles in Ordnung",
  countsAllAccountsIncludingTestAccounts: "Gezählt werden alle Konten, auch Testkonten.",
  countsAllAccountsIncludingTestAccountsAs: "Gezählt werden alle Konten, auch Testkonten, wie in der Seitenadresse angegeben.",
  countsEmployeesExcludingTestAccountsAndRole: "Gezählt werden Mitarbeitende ohne Testkonten und Rollenvorschauen.",
};

export const REPORT_TOC_TEXT: Messages<typeof en.REPORT_TOC_TEXT> = {
  funnelEmptyCatalog: "Das Personenverzeichnis wurde nicht geladen. Die Schritte der Nutzung werden nach dem Hochladen der Organisationstabelle oder nach den ersten Anmeldungen berechnet.",
};
