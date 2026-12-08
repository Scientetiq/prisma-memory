// The corrections texts in German. Same constants and keys as en.ts.
import { text as closed } from "../closed-class/de";
import type { OpenCheckMark } from "../../lib/types";
import type { CorrectionView } from "../../lib/types";
import type { Messages } from "../../i18n/core";
import * as en from "./en";
export const text: Messages<typeof en.text> = {
  closedCheckResult: (mark: OpenCheckMark): string => text.closedResult(closed.reasonSummary(mark, false)),

  ownTextTitle: (type: string, event: string | null): string => text.changeText((event ? OWN_TEXT_NOUN[event] : null) ?? OWN_TYPE_NOUN[type] ?? text.record),
  actorsField: (event: string | null): string => text.separatedByCommas(event === "action" ? text.whoDoesIt : event === "decision" ? text.whoDecided : text.whoSaidIt),
  decidedLine: (status: string, role: keyof typeof DECIDED_BY_TITLES, day: string): string => status === "rejected" ? text.rejectedBy(DECIDED_BY_TITLES[role], day) : text.confirmedBy(DECIDED_BY_TITLES[role], day),
  correctionLine: (v: Pick<CorrectionView, "status" | "kind" | "by_role" | "quote_checked" | "effect" | "newer" | "via" | "link_status">, day: string): string => {
    const who = CORRECTION_BY_TITLES[v.by_role] ?? CORRECTION_BY_TITLES.reader;
    if (v.status === "proposed") return text.proposedByAwaitingADecision(who, day);
    let line: string;
    switch (v.kind) {
      case "extraction_error": line = text.correctedBy(who, day, v.quote_checked ? text.confirmedByAPhrase : text.notConfirmedByAQuote); break;
      case "outdated": line = v.effect === "link" ? v.newer?.title ? text.markedAsReplacedBy(v.newer.title, day) : text.markedAsReplacedByANewer(day) : text.markedByAsNoLongerValid(who, day); break;
      case "own_note": line = text.noteReplacedBy(who, day); break;
      default: line = text.correctedBy2(who, day);
    }
    if (v.via === "mcp" && v.link_status === "active") line += text.byAnAgentUnconfirmed;
    if (v.via === "plan") line += text.byChangePlan;
    return line;
  },
  proposedAssignees: (names: readonly string[]): string => text.assignees(names.length ? names.join(", ") : text.noAssignees),
  proposedNewer: (title: string | null): string => text.newerRecord2(title || text.untitled),
  knownResult: (applied: boolean): string => text.thisCorrectionAlreadyExists(applied ? text.applied : text.awaitingADecision),
  closedResult: (why: string | null): string => text.savedButOnlyPeopleCanSee(why ? `: ${why}` : text.informationThatCannotBeShownTo),

  otherCases: "Weitere Fälle",
  record: "Eintrag",
  changeText: (value0) => `Text ändern: ${value0}`,
  whoDoesIt: "Zuständig",
  whoDecided: "Entschieden von",
  whoSaidIt: "Gesagt von",
  separatedByCommas: (value0) => `${value0} (durch Kommas getrennt)`,
  currentlyChooseADateToReplace: (value0) => `Aktuell: „${value0}“. Wählen Sie zum Ersetzen ein Datum; lassen Sie das Feld leer, um die aktuelle Frist zu behalten.`,
  applied: "angewendet",
  awaitingADecision: "wartet auf Entscheidung",
  theCorrectionIsSavedInMemory: "Die Korrektur wird im Gedächtnis gespeichert, damit der nächste Agent den Fehler nicht wiederholt. Die vorherige Version bleibt im Verlauf des Eintrags.",
  theRecordAuthorMeetingParticipantsAnd: "Die Person, die den Eintrag verfasst hat, die Teilnehmenden der Besprechung und die für den Bereich verantwortliche Person können ihn direkt korrigieren. Ihre Korrektur wird diesen Personen zur Bestätigung gesendet.",
  afterSavingYourAiAgentsWill: "Nach dem Speichern sehen Ihre KI-Agenten diesen Eintrag nicht mehr, und die vorherige Version kommt in den Papierkorb.",
  yourAiAgentsWillContinueTo: "Ihre KI-Agenten sehen den Eintrag weiterhin, wenn die automatische Prüfung in Titel und Text nichts findet. Andernfalls sehen nur Menschen die neue Version, und Sie erfahren den Grund.",
  thisIsALongNotePaste: "Dies ist eine lange Notiz. Fügen Sie den vollständigen Ersatztext ein.",
  transcriptExcerptAroundTheEventCopy: "Transkriptauszug rund um das Ereignis – kopieren Sie eine Formulierung von hier:",
  aNewMeetingVersionResetsCorrections: "Eine neue Version der Besprechung setzt Korrekturen zurück. Wird die Besprechung erneut hochgeladen, werden die Entscheidungen erneut ermittelt; Korrekturen an dieser Version werden nicht übernommen und müssen erneut vorgenommen werden.",
  ifTheSameAssigneeWasRecorded: "Wurde dieselbe zuständige Person in mehreren Entscheidungen falsch erfasst, ersetzen Sie sie überall in einem Änderungsplan. Sie prüfen die Liste und wenden sie auf der Seite des Plans an.",
  proposalSentUntilItIsApproved: "Vorschlag gesendet. Bis er bestätigt wird, sehen ihn nur Sie und die Personen, die ihn bestätigen können.",
  confirmThisCorrectionEveryoneWhoCan: "Diese Korrektur bestätigen? Alle Personen, die den Eintrag sehen können, sehen dann die Korrektur.",
  confirmThatTheCorrectionIsAccurate: "Bestätigen, dass die Korrektur zutrifft? Der Hinweis „unbestätigt“ verschwindet.",
  removeThisCorrectionItWillNo: "Diese Korrektur entfernen? Sie gilt dann nicht mehr.",
  memoryCorrectionsAwaitingYourDecisionAnd: "Korrekturen an Einträgen, die auf Ihre Entscheidung warten, und von Ihnen vorgeschlagene Korrekturen.",
  colleaguesProposedCorrectionsToRecordsYou: "Kolleginnen und Kollegen haben Korrekturen zu Einträgen vorgeschlagen, die Sie direkt korrigieren können. Bis zur Entscheidung sehen nur die vorschlagende Person und alle, die den Vorschlag bestätigen können, ihn. Nach der Bestätigung sehen ihn alle, die den Eintrag sehen können.",
  correctionsYouMadeOrProposedWhile: "Korrekturen, die Sie vorgenommen oder vorgeschlagen haben. Solange ein Vorschlag auf Entscheidung wartet, sehen ihn Sie und die Personen, die ihn bestätigen können, und Sie können ihn zurückziehen.",
  applied2: "Angewendet",
  awaitingADecision2: "Wartet auf Entscheidung",
  rejected2: "Abgelehnt",
  withdrawn2: "Zurückgezogen",
  outOfDateRecordChanged2: "Veraltet: Eintrag geändert",
  planCancelledNotApplied: "Plan abgebrochen – nicht angewendet",
  notSavedTryAgain: "Nicht gespeichert – versuchen Sie es erneut",
  notApplied2: "Nicht angewendet",
  rejectedBy: (value0, value1) => `Abgelehnt von ${value0} · ${value1}`,
  confirmedBy: (value0, value1) => `Bestätigt von ${value0} · ${value1}`,
  theRecordOrCorrectionIsUnavailable: "Eintrag oder Korrektur nicht verfügbar: nicht vorhanden oder kein Zugriff.",
  noDecisionInThisMeetingHas: "Keine Entscheidung in dieser Besprechung hat diese zuständige Person.",
  theMeetingIsBeingMovedBetween: "Die Besprechung wird gerade zwischen offenem und geschlossenem Speicher verschoben. Versuchen Sie es in einer Minute erneut.",
  theMeetingSSpaceIsArchived: "Der Bereich der Besprechung ist archiviert, daher können seine Einträge nicht geändert werden.",
  meetingParticipantsTheAuthorAndThe: "Die Teilnehmenden der Besprechung, die verfassende Person und die für den Bereich verantwortliche Person können diese Entscheidungen direkt oder per Vorschlag korrigieren. Sie haben diese Berechtigung nicht.",
  changeAtLeastOneFieldTitle: "Ändern Sie mindestens ein Feld: Titel, Aussage, Frist oder zuständige Personen.",
  changeTheNoteTextOrTitle: "Ändern Sie den Text oder den Titel der Notiz.",
  confirmedByAPhrase: "durch eine Formulierung bestätigt",
  notConfirmedByAQuote: "nicht durch ein Zitat bestätigt",
  correctedBy: (value0, value1, value2) => `Korrigiert von ${value0} · ${value1} · ${value2}`,
  markedAsReplacedBy: (value0, value1) => `Als ersetzt durch „${value0}“ markiert · ${value1}`,
  markedAsReplacedByANewer: (value0) => `Als durch einen neueren Eintrag ersetzt markiert · ${value0}`,
  markedByAsNoLongerValid: (value0, value1) => `Als nicht mehr gültig markiert von ${value0} · ${value1}`,
  noteReplacedBy: (value0, value1) => `Notiz ersetzt von ${value0} · ${value1}`,
  correctedBy2: (value0, value1) => `Korrigiert von ${value0} · ${value1}`,
  byAnAgentUnconfirmed: " (durch einen Agenten, unbestätigt)",
  byChangePlan: " · per Änderungsplan",
  proposedByAwaitingADecision: (value0, value1) => `Vorgeschlagen von ${value0} · ${value1} – wartet auf Entscheidung`,
  correctionRecord: "Korrektureintrag",
  newerRecord: "neuerer Eintrag",
  correction: "Korrektur",
  title: (value0) => `Titel: ${value0}`,
  statement: (value0) => `Aussage: ${value0}`,
  dueDateRemoved: "Frist: entfernt",
  dueDate: (value0) => `Frist: ${value0}`,
  noAssignees: "keine zuständigen Personen",
  assignees: (value0) => `Zuständig: ${value0}`,
  phrase: (value0) => `Formulierung: „${value0}“`,
  untitled: "Ohne Titel",
  newerRecord2: (value0) => `Neuerer Eintrag: „${value0}“`,
  newerRecordYouDoNotHave: "Neuerer Eintrag: Sie haben keinen Zugriff",
  thisCorrectionAlreadyExists: (value0) => `Diese Korrektur gibt es bereits (${value0}).`,
  openCorrectedRecord: "Korrigierten Eintrag öffnen",
  savedOnlyPeopleCanSeeThe: "Gespeichert. Nur Menschen sehen die neue Version; die vorherige Version liegt im Papierkorb.",
  savedYourAiAgentsCanSee: "Gespeichert. Ihre KI-Agenten sehen den korrigierten Eintrag.",
  informationThatCannotBeShownTo: ": Informationen, die KI-Agenten nicht gezeigt werden dürfen",
  savedButOnlyPeopleCanSee: (value0) => `Gespeichert, aber nur Menschen sehen die neue Version. Die automatische Prüfung hat Folgendes gefunden${value0}. Die vorherige Version liegt im Papierkorb.`,
  correctedWithoutAConfirmingPhraseThe: "Korrigiert ohne bestätigende Formulierung. Der Eintrag ist als „nicht durch ein Zitat bestätigt“ markiert.",
  correctedAgentsWillFindTheCorrected: "Korrigiert. Agenten finden die korrigierte Version.",
  correctionSavedAlongsideTheRecordSearch: "Korrektur neben dem Eintrag gespeichert. Die Suche findet beides.",
  markedAsReplacedByANewer2: "Als durch einen neueren Eintrag ersetzt markiert. Verwenden Sie für Antworten an Agenten den neueren Eintrag; die Suchergebnisse zeigen diesen Hinweis noch nicht.",
  titleCannotBeEmpty: "Der Titel darf nicht leer sein.",
  titleMustBeAtMost200: "Der Titel darf höchstens 200 Zeichen lang sein.",
  statementCannotBeEmpty: "Die Aussage darf nicht leer sein.",
  statementMustBeAtMost2: "Die Aussage darf höchstens 2.000 Zeichen lang sein.",
  enterADueDateOrSelect: "Geben Sie eine Frist ein oder wählen Sie „Ohne Frist“, aber nicht beides.",
  chooseADueDateFromThe: "Wählen Sie eine Frist im Kalender.",
  useNoMoreThan20Assignees: "Verwenden Sie höchstens 20 zuständige Personen.",
  anAssigneeSNameMustBe: "Der Name einer zuständigen Person darf höchstens 120 Zeichen lang sein.",
  thisExactPhraseWasNotFound: "Diese genaue Formulierung wurde im Transkript nicht gefunden. Kopieren Sie sie aus dem Auszug oben oder speichern Sie ohne Formulierung.",
  thePhraseCouldNotBeChecked: "Die Formulierung konnte nicht rechtzeitig mit dem Transkript abgeglichen werden. Es wurde nichts geändert. Versuchen Sie es in einer Minute erneut oder speichern Sie ohne Formulierung.",
  youCannotSeeThisMeetingS: "Sie können das Transkript dieser Besprechung nicht sehen. Speichern Sie die Korrektur ohne Formulierung.",
  thisKindOfCorrectionDoesNot: "Diese Art von Korrektur gilt für diesen Eintrag nicht.",
  thisRecordHasAlreadyBeenCorrected: "Dieser Eintrag wurde bereits korrigiert. Korrigieren Sie die aktuelle Version.",
  aPersonMustPerformThisAction: "Diese Aktion muss ein Mensch ausführen. Öffnen Sie sie am Arbeitsplatz.",
  tooLongUseAtMost2: "Zu lang: Erklären Sie in höchstens 2.000 Zeichen kurz, was richtig ist.",
  theSpecifiedRecordIsOlderThan: "Der angegebene Eintrag ist älter als der zu korrigierende Eintrag. Wählen Sie den Eintrag, der ihn ersetzt hat.",
  theAuthorOfTheRecordBeing: "Die Person, die den zu korrigierenden Eintrag verfasst hat, kann diesen Eintrag nicht sehen. Wählen Sie einen Eintrag im selben Bereich.",
  thisSpaceIsArchivedItsRecords: "Dieser Bereich ist archiviert. Seine Einträge können nicht korrigiert werden.",
  theNoteAuthorAndSpaceOwner: "Die Person, die die Notiz verfasst hat, und die für den Bereich verantwortliche Person können die Notiz ersetzen.",
  theRecordAuthorMeetingParticipantsAnd2: "Die verfassende Person, die Teilnehmenden der Besprechung und die für den Bereich verantwortliche Person können diesen Eintrag korrigieren.",
  aDecisionHasAlreadyBeenMade: "Es wurde bereits entschieden, oder der Vorschlag wurde zurückgezogen.",
  theRecordChangedAfterThisProposal: "Der Eintrag hat sich nach diesem Vorschlag geändert, daher ist der Vorschlag veraltet. Falls die Korrektur noch nötig ist, schlagen Sie sie erneut vor.",
  aNewVersionCannotBeRejected: "Eine neue Version kann nicht abgelehnt werden. Korrigieren Sie sie stattdessen erneut.",
  thisMeetingHasTooManyEvents: "Diese Besprechung hat zu viele Ereignisse für einen einzelnen Änderungsplan. Wenden Sie sich an die Administration.",
  theSpecifiedNewerRecordHasItself: "Der angegebene neuere Eintrag wurde selbst ersetzt. Fügen Sie die Adresse seiner aktuellen Version ein.",
  theNoteTextIsTooLong: "Der Notiztext ist zu lang. Kürzen Sie ihn oder laden Sie ihn unter „Meine Einträge“ als Dokument hoch.",
  theRecordIsBeingChangedTry: "Der Eintrag wird gerade geändert. Versuchen Sie es in einer Minute erneut.",
  checkTheFormFieldsSomethingIs: "Prüfen Sie die Formularfelder: Etwas ist nicht richtig ausgefüllt.",
  openCurrentVersion: "Aktuelle Version öffnen",
  rejectedLine: "Abgelehnt",
  withdrawnLine: "Zurückgezogen",
  outOfDateRecordChangedLine: "Veraltet: Eintrag geändert",
  notAppliedLine: "Nicht angewendet",
};
export const CORRECTION_KIND_TITLES: Messages<typeof en.CORRECTION_KIND_TITLES> = {
  "extraction_error": "Angaben zur Besprechung sind falsch (Frist, zuständige Person oder Aussage)",
  "wrong": "Inhaltlich falsch",
  "outdated": "Nicht mehr gültig",
  "own_note": "Notiztext ersetzen"
};
export const OWN_TEXT_NOUN: Messages<typeof en.OWN_TEXT_NOUN> = {
  "decision": "Entscheidung",
  "action": "Aufgabe",
  "question_risk": "Risiko oder Frage",
  "fact": "Fakt"
};
export const OWN_TYPE_NOUN: Messages<typeof en.OWN_TYPE_NOUN> = {
  "note": "Notiz",
  "document": "Dokument",
  "profile": "Profil",
  "summary": "Zusammenfassung",
  "event": "Eintrag"
};
export const CORRECTION_KIND_HINTS: Messages<typeof en.CORRECTION_KIND_HINTS> = {
  "extraction_error": "Frist, zuständige Person, Aussage oder Titel sind falsch erfasst. Bearbeiten Sie die Felder und fügen Sie, wenn möglich, eine Formulierung aus dem Transkript ein, die die Korrektur bestätigt.",
  "wrong": "Das wurde in der Besprechung oder im Dokument so gesagt, stimmt aber nicht. Der Eintrag bleibt unverändert, Ihre Korrektur steht daneben.",
  "outdated": "Die Entscheidung wurde aufgehoben oder ersetzt. Gibt es einen neueren Eintrag, fügen Sie dessen Adresse ein, damit Agenten ihn stattdessen verwenden.",
  "own_note": "Die Suche findet den neuen Text; die vorherige Version bleibt im Verlauf."
};
export const CORRECTION_STATE_TITLES: Messages<typeof en.CORRECTION_STATE_TITLES> = {
  "applied": "angewendet",
  "proposed": "wartet auf Entscheidung",
  "rejected": "abgelehnt",
  "withdrawn": "zurückgezogen",
  "superseded": "veraltet: Eintrag geändert",
  "cancelled": "nicht angewendet",
  "planned": "nicht angewendet"
};
export const CORRECTION_BY_TITLES: Messages<typeof en.CORRECTION_BY_TITLES> = {
  "author": "der verfassenden Person",
  "space_owner": "der für den Bereich verantwortlichen Person",
  "participant": "einer teilnehmenden Person",
  "space_member": "einem Mitglied des Bereichs",
  "reader": "einer Kollegin oder einem Kollegen"
};
export const OLD_VERSION: Messages<typeof en.OLD_VERSION> = {
  "visible": "Dies ist eine frühere Version des Eintrags. Die aktuelle, korrigierte Version ist:",
  "hidden": "Dies ist eine frühere Version des Eintrags. Auf die aktuelle Version haben Sie keinen Zugriff.",
  "none": "Dieser Eintrag ist nicht mehr gültig."
};
export const CORRECTIONS_SECTIONS: Messages<typeof en.CORRECTIONS_SECTIONS> = {
  "toConfirm": "Wartet auf Ihre Entscheidung",
  "mine": "Ihre Korrekturen",
  "whoSees": "Wer kann das sehen?"
};
export const CORRECTIONS_EMPTY: Messages<typeof en.CORRECTIONS_EMPTY> = {
  "toConfirm": "Im Moment braucht nichts Ihre Entscheidung. Wenn jemand eine Korrektur zu Ihrem Eintrag vorschlägt, erscheint sie hier.",
  "mine": "Fehler entdeckt? Öffnen Sie den Eintrag und wählen Sie „Korrigieren“. Die vorherige Version bleibt im Verlauf des Eintrags."
};
export const DECIDED_BY_TITLES: Messages<typeof en.DECIDED_BY_TITLES> = {
  "author": "der verfassenden Person",
  "space_owner": "der für den Bereich verantwortlichen Person",
  "participant": "einer teilnehmenden Person",
  "space_member": "einem Mitglied des Bereichs",
  "reader": "einer Kollegin oder einem Kollegen"
};
export const DECISION_DONE: Messages<typeof en.DECISION_DONE> = {
  "confirm": "Korrektur bestätigt",
  "reject": "Korrektur abgelehnt",
  "withdraw": "Korrektur zurückgezogen"
};
