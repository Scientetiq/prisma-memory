// The corrections page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const actionsText: Messages<typeof en.actionsText> = {
  tooLongUseAtMost2: "Zu lang: Erklären Sie in höchstens 2.000 Zeichen kurz, was richtig ist.",
  thisKindOfCorrectionDoesNot: "Diese Art von Korrektur passt nicht zu diesem Eintrag.",
  theTranscriptPhraseMustBeBetween: "Die Passage aus dem Transkript muss zwischen 8 und 1.000 Zeichen lang sein.",
  describeWhatIsCorrect: "Beschreiben Sie, was richtig ist.",
  selectTheNewerRecordFromThe: "Wählen Sie den neueren Eintrag erneut aus der Liste aus.",
  thisDoesNotLookLikeA: "Das sieht nicht nach einer Eintragsadresse aus. Fügen Sie einen Link zur Eintragsseite oder die Eintragsnummer ein.",
  chooseAnotherRecordThisIsThe: "Wählen Sie einen anderen Eintrag: Dies ist derselbe.",
  describeWhatChangedOrPasteThe: "Beschreiben Sie, was sich geändert hat, oder fügen Sie die Adresse eines neueren Eintrags ein.",
  enterTheNewNoteText: "Geben Sie den neuen Notiztext ein.",
  titleMustBeAtMost200: "Der Titel darf höchstens 200 Zeichen lang sein.",
  unknownCorrectionDecision: "Unbekannte Entscheidung zur Korrektur",
  specifyWhoToReplaceAndTheir: "Geben Sie an, wer ersetzt werden soll und durch wen.",
  namesMustBeAtMost120: "Namen dürfen höchstens 120 Zeichen lang sein.",
  specifyDifferentNames: "Geben Sie unterschiedliche Namen an.",
};

export const pageText: Messages<typeof en.pageText> = {
  theListCouldNotBeLoaded: "Die Liste konnte nicht geladen werden. Aktualisieren Sie die Seite.",
  youNoLongerHaveAccessTo: "Sie haben keinen Zugriff mehr auf diesen Eintrag",
  untitled: "Ohne Titel",
  noMoreRecords: "Keine weiteren Einträge.",
  record: "Eintrag",
  proposedChanges: "Vorgeschlagene Änderungen",
  who: "Wer",
  when: "Wann",
  decision: "Entscheidung",
  whatChanged: "Was sich geändert hat",
  state: "Status",
  action: "Aktion",
};
