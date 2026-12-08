// The colleagues page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const colleagues: Messages<typeof en.colleagues> = {
  colleagues: "Kollegium",
  findAColleagueByNameOrDepartment: "Personen nach Name oder Abteilung suchen und Einträge öffnen, an denen sie beteiligt sind.",
  nameOrDepartment: "Name oder Abteilung",
  forExampleSmith: "Zum Beispiel: Schmidt",
  theColleagueDirectoryIsUnavailableToYou: "Das Personenverzeichnis steht Ihnen nicht zur Verfügung: Nur Mitarbeitende des Unternehmens können es sehen.",
  noColleagueCardsYetTheyAppearWhen: "Noch keine Personenkarten: Sie erscheinen, sobald die Administration die Organisationstabelle hochlädt.",
  noCardsOnThisPageTheyAre: "Auf dieser Seite gibt es keine Karten – sie stehen weiter unten in der Liste.",
  noOneFoundForCheckTheSpelling: (value0: unknown): string => `Niemand gefunden für „${value0}“. Prüfen Sie die Schreibweise oder suchen Sie nach Nachname oder Abteilung.`,
  showingTheFirstRefineYourSearchTo: (value0: unknown): string => `Die ersten ${value0} werden angezeigt – verfeinern Sie die Suche, um die richtige Person zu finden.`,
  colleagueCardsAreInColleaguesSearchBy: "Personenkarten finden Sie unter „Kollegium“: Dort können Sie nach Name und Abteilung suchen.",
  recordsInvolving: "Einträge mit Beteiligung von",
  colleague: "Person",
  unnamed: "Ohne Namen",
};
