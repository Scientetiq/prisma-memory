// The review page of the workspace in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const texts: Messages<typeof en.texts> = {
  confirm: "Bestätigen",
  delete: "Löschen",
  moreDetails: "Mehr Details",
  awaitingADecision: (value0: unknown): string => `Warten auf Entscheidung: ${value0}`,
  hiddenFromAgentsUntilYouDecideThese: (value0: unknown): string => `Vor Agenten verborgen, bis Sie entscheiden: ${value0} – diese erscheinen zuerst.`,
  nothingFurther: "Nichts weiter.",
  record: "Eintrag",
  author: "Verfasst von",
  whereFromAndWhen: "Woher und wann",
  marks: "Markierungen",
  decision: "Entscheidung",
  record2: "Eintrag",
  untitled: "Ohne Titel",
  author2: "Verfasst von",
  leftTheCompany: "ausgeschieden",
  whereFromAndWhen2: "Woher und wann",
  marks2: "Markierungen",
  decision2: "Entscheidung",
  oldestRecordArrivedOnLine: "Ältester Eintrag eingegangen am <tag1/>.",
  arrivedOnLine: "eingegangen am <tag1/> · {value1}",
};

export const actions: Messages<typeof en.actions> = {
  chooseWrongOrNotForEveryone: "Wählen Sie „Falsch“ oder „Nicht für alle“.",
  explainWhatIsCorrectThisWillBecome: "Erklären Sie, was richtig ist: Das wird zu einer Korrektur des Eintrags.",
  tooLongMaximum2000Characters: "Zu lang: höchstens 2.000 Zeichen.",
  recordNotFoundOrNotVisibleTo: "Eintrag nicht gefunden oder für Sie nicht sichtbar.",
  unknownAction: "Unbekannte Aktion.",
};
