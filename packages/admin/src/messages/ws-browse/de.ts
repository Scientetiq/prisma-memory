// Spaces and projects browsing page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const texts: Messages<typeof en.texts> = {
  spacesAndProjects: "Bereiche und Projekte",
  youDoNotHaveAnySpacesYet: "Sie haben noch keinen Bereich. Wenden Sie sich an die Administration.",
  spacesAndProjects2: "Bereiche und Projekte",
  sharedMemoryFoldersEachHasItsOwn: "Gemeinsame Ordner im Gedächtnis: Jeder hat einen eigenen Leserkreis.",
  noProjectsYet: "Noch keine Projekte.",
  hideArchive: "Archiv ausblenden",
  completedProjectsAndTeamsReadOnly: "Abgeschlossene Projekte und Teams: nur Lesen.",
  whatYouCanDoWithArchivedRecords: "Was Sie mit archivierten Einträgen tun können",
  archive: "Archiv",
  nothingFurther: "Nichts weiter.",
  theArchiveIsEmpty: "Das Archiv ist leer.",
  archivedBy: (value0: unknown): string => `, von ${value0}`,
  archived: "archiviert",
  back: "Zurück",
  spacesAndProjects3: "Bereiche und Projekte",
  spacesAndProjects4: "Bereiche und Projekte",
  newProjectLine: "<tag1/>Neues Projekt",
  projectArchiveLine: "<tag1/>Projektarchiv",
  archivedSinceLine: "archiviert seit {value1}{value2}",
  projectArchiveLine2: "<tag1/>Projektarchiv<tag2/>",
  projectPageLine: "<tag1/>Projektseite",
  projectPageLine2: "<tag1/>Projektseite",
  openColleaguesLine: "<tag1/><tag2>{value1} <tag3>„Kollegium“ öffnen</tag3></tag2>",
};

export const spaceRecords: Messages<typeof en.spaceRecords> = {
  folders: "Ordner",
  decisionTypes: "Entscheidungstypen",
  allRecordsAreInTheFoldersAbove: "Alle Einträge liegen in den obigen Ordnern.",
  path: "Pfad",
  goToSpacesAndProjects: "Zu Bereichen und Projekten",
  search: "Suche",
  closedRecordTitleHiddenHere: "Geschlossener Eintrag – Titel hier verborgen",
  whatToDoWithIt: "Was Sie damit tun können",
  generatedAutomaticallyPleaseCheck: "Automatisch erstellt – bitte prüfen",
  generatedAutomatically: "automatisch erstellt",
  placedHereFrom: (value0: unknown): string => `hier eingeordnet aus ${value0}`,
  placedHereFromTitle: "Derselbe Eintrag wie in seinem Heimatbereich, auch hier angezeigt; im Papierkorb verschwindet er aus beiden Bereichen",
  recentRecordsLine: "<tag1/>Neueste Einträge",
  listCouldNotBeLoadedLine: "Die Liste konnte nicht geladen werden: {value1}",
  pageNotFoundTheLinkMayLine: "<tag1>Seite nicht gefunden.</tag1> Der Link ist möglicherweise veraltet, oder Sie haben keinen Zugriff. {value1}",
  listCouldNotBeLoadedLine2: "<tag1>Die Liste konnte nicht geladen werden.</tag1> {value1}",
  whatThisMeansLine: "<tag1/><tag2>{value1}: {value2}. <tag3>Was das bedeutet</tag3></tag2>",
  noVisibleRecordsHereYourOwnLine: "Hier sind keine Einträge sichtbar: {value1} – {value2}. Ihre eigenen geschlossenen Einträge und Aktionen finden Sie unter <tag1>„Meine Einträge“</tag1>.",
  moreRecordsLine: "Weitere Einträge<tag1/>",
};

export const spaceParts: Messages<typeof en.spaceParts> = {
  whatThisMeans: "Was das bedeutet",
  whatThisMeans2: "Was das bedeutet",
};
