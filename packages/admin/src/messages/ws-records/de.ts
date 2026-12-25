// The record pages of the workspace in German. Same constants and keys as en.ts.
import { EDGE_SHOW } from "../../lib/edge-status";
import { OLD_VERSION } from "../corrections/de";
import type { OpenCheckMark } from "../../lib/types";
import { text as closed } from "../closed-class/de";
import { text as decision } from "../decisions/de";
import { text as due } from "../due-check/de";
import { MEETING_PEOPLE_PLAIN as people, HANDOVER_PLAIN, RETURN_PERSONAL } from "../plain/de";
import { RECORD_TYPE_TITLES, EVENT_KIND_TITLES, SOURCE_KIND_TITLES, SPACE_ROLE_YOU } from "../labels/de";
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const bulkActorFormText: Messages<typeof en.bulkActorFormText> = {
  replaceAnAssigneeInAllDecisions: "Zuständige Person in allen Entscheidungen ersetzen",
  createChangePlan: "Änderungsplan erstellen",
  creating: "Wird erstellt …",
  whoToReplaceAsRecordedIn: "Wer ersetzt werden soll (wie in den Entscheidungen erfasst)",
  replaceWith: "Ersetzen durch",
};

export const copyLinkText: Messages<typeof en.copyLinkText> = {
  copied: "Kopiert",
  copyLink: "Link kopieren",
  recordLinkCopied: "Link zum Eintrag kopiert",
  couldNotCopyTheLinkCopy: "Der Link konnte nicht kopiert werden. Kopieren Sie die Adresse aus der Adressleiste Ihres Browsers.",
};

export const correctBlockText: Messages<typeof en.correctBlockText> = {
  candidateCaption: (type: string, event: string | null, day: string | null): string => {
    const kind = ((event ? EVENT_KIND_TITLES[event] : null) ?? RECORD_TYPE_TITLES[type] ?? type).replace(/^./, c => c.toUpperCase());
    return ` · ${kind}${day ? ` · ${day}` : ""}`;
  },

  title: "Titel",
  statement: "Aussage",
  dueDate: "Frist",
  noDueDate: "<tag0/> Ohne Frist",
  phraseFromTheTranscript: "Formulierung aus dem Transkript",
  optionalAnExactPhrase81: "Optional: eine wörtliche Formulierung mit 8 bis 1.000 Zeichen. Das Gedächtnis gleicht sie mit dem Transkript ab.",
  whatIsCorrectInYourOwn: "Was richtig ist, in Ihren eigenen Worten",
  fillInThisFieldOrSpecify: "Füllen Sie dieses Feld aus oder geben Sie einen neueren Eintrag an – oder beides.",
  newerRecord: "Neuerer Eintrag",
  untitled: "Ohne Titel",
  pasteARecordLink: "Link zu einem Eintrag einfügen",
  linkToTheNewerRecordPage: "Link zur Seite des neueren Eintrags",
  linkToTheRecordPage: "Link zur Seite des Eintrags",
  text: "Text",
  findANewerRecord: "Neueren Eintrag finden",
  partOfTheTitle: "Teil des Titels",
  search: "Suchen",
  noResultsForTryAnotherWord: "Keine Ergebnisse für „{value0}“. Versuchen Sie ein anderes Wort oder fügen Sie einen Link ein.",
  searchDidNotRespondPasteA: "Die Suche antwortet nicht. Fügen Sie einen Link zum Eintrag ein.",
  saveCorrection: "Korrektur speichern",
  saving: "Wird gespeichert …",
  correct: "Korrigieren",
};

export const correctLinkText: Messages<typeof en.correctLinkText> = {
  correct: "<tag0/>Korrigieren",
};

export const correctionsBlockText: Messages<typeof en.correctionsBlockText> = {
  confirm: "Bestätigen",
  reject: "Ablehnen",
  thisIsIncorrect: "Das stimmt nicht",
  withdraw: "Zurückziehen",
  correctionsToThisRecord: "Korrekturen an diesem Eintrag",
  whoCorrectedTheRecordAndHow: "Wer den Eintrag wie korrigiert hat. Übernommene Korrekturen gelten sofort; Vorschläge warten auf die Entscheidung der Person, die den Eintrag verfasst hat, der Teilnehmenden der Besprechung oder der verantwortlichen Person des Bereichs.",
};

export const decisionsListText: Messages<typeof en.decisionsListText> = {
  actorNames: (kind: string | null, names: readonly string[]): string => `${kind === "decision" ? decision.whoDecided : kind === "action" ? decision.whoDoesIt : decision.whoSaidIt}: ${names.join(", ")}`,
  handoverLabel: (title: string | null): string => `${HANDOVER_PLAIN.link}: ${title || decisionsListText.decision}`,
  dueLine: (check: boolean): string => `Frist: {date}${check ? ` <check>${due.checkTheDueDate}</check>` : ""}`,
  groupHeading: (kind: string, count: number): string => `${({ decision: decision.decisions, action: decision.tasks, question_risk: decision.risksAndQuestions, fact: decision.facts } as Record<string, string>)[kind] ?? decision.other} <count>${count}</count>`,

  untitled: "(ohne Titel)",
  dueDate: "Frist: {value0}{value1}",
  decision: "Entscheidung",
  showAll: "Alle anzeigen ({value0})",
};

export const edgeActionsText: Messages<typeof en.edgeActionsText> = {
  failure: (message: string): string => `${EDGE_SHOW.failed}: ${message}`,

  recordIdIsMissing: "Die ID des Eintrags fehlt",
};

export const edgeStatusBlockText: Messages<typeof en.edgeStatusBlockText> = {
  externalCopy: "Externe Kopie",
  theExternalCopyContainsOpenRecords: "Die externe Kopie enthält offene Einträge für die KI-Agenten von Kolleginnen und Kollegen, die von außerhalb des Firmennetzes verbunden sind.",
};

export const meetingProjectText: Messages<typeof en.meetingProjectText> = {
  decisionsLegend: (limit: number | null): string => meetingProjectText.meetingDecisions.replace("{value0}", limit ? meetingProjectText.atMostAtATime(limit) : ""),

  handOverTheSelectedDecisionsTo: "Ausgewählte Entscheidungen an das Projekt übergeben?",
  eachSelectedDecisionWillBecomeA: "Jede ausgewählte Entscheidung wird ein eigener Eintrag im Projekt. Die Besprechung bleibt unverändert; Projektmitglieder sehen deren Transkript nicht.",
  allProjectMembersIncludingThoseWho: "Alle Projektmitglieder sehen sie, auch Personen, die nicht an der Besprechung teilgenommen haben; in einem Projekt, in dem neue Einträge für KI-Agenten sichtbar sind, sehen auch deren Agenten sie.",
  youCannotTakeBackWhatHas: "Was bereits gelesen wurde, lässt sich nicht zurücknehmen: Sie können den Eintrag im Projekt löschen, aber jemand hat ihn möglicherweise schon gelesen.",
  handOver: "Übergeben",
  iHaveReviewedTheDecisionsAnd: "Ich habe die Entscheidungen geprüft und bin einverstanden, dass Projektmitglieder sie sehen",
  untitledDecision: "Entscheidung ohne Titel",
  meetingAndProject: "Besprechung und Projekt",
  theMeetingStaysWithItsOrganiser: "Die Besprechung bleibt bei ihrer Besprechungsleitung. Sie können ihre Entscheidungen an ein Projekt übergeben, jeweils als Eintrag im Projekt. Projektmitglieder sehen das Transkript nicht.",
  youMarkedThisMeetingAsBelonging: "Sie haben diese Besprechung dem Projekt <tag0>„{value0}“</tag0> zugeordnet. Sie erscheint unter „Besprechungen zu diesem Projekt“ für Teilnehmende, die dieses Projekt lesen können.",
  markWhichProjectThisMeetingBelongs: "Legen Sie fest, zu welchem Projekt diese Besprechung gehört. Sie erscheint dann unter „Besprechungen zu diesem Projekt“ für Teilnehmende, die das Projekt lesen können. Der Zugriff auf die Besprechung ändert sich nicht.",
  changeProjectMark: "Projektzuordnung ändern",
  mark: "Zuordnen",
  saving: "Wird gespeichert …",
  projectMeeting: "Projektbesprechung",
  notAProjectMeeting: "– keine Projektbesprechung –",
  handOverAllDecisionsToA: "<tag0/>Alle Entscheidungen an ein Projekt übergeben …",
  sendToProject: "An Projekt übergeben",
  handingOver: "Wird übergeben …",
  project: "Projekt",
  chooseAProject: "– Projekt wählen –",
  atMostAtATime: (value0: string | number | null | undefined): string => ` – höchstens ${value0} auf einmal`,
  meetingDecisions: "Entscheidungen der Besprechung{value0}",
  eachDecisionSTextWillBe: "Der Text jeder Entscheidung wird unverändert an das Projekt übergeben. Enthält eine Entscheidung Informationen, die in der Besprechung bleiben sollen, entfernen Sie das Häkchen und übergeben Sie sie separat, nachdem Sie den Text bearbeitet haben.",
};

export const orgReviewBlockText: Messages<typeof en.orgReviewBlockText> = {
  usefulCount: (count: number, departments: number): string => orgReviewBlockText.markedUsefulBy.replace("{value0}", String(count)).replace("{value1}", departments ? orgReviewBlockText.departments(departments) : ""),
  wrongGroupLines: (groups: readonly { label: string; names: string }[]): string => groups.map(g => `${g.label}: ${g.names}`).join("; ") + ".",

  companyKnowledge: "Unternehmenswissen",
  departments: (value0: string | number | null | undefined): string => ` (Abteilungen: ${value0})`,
  markedUsefulBy: "Als „Hilfreich“ markiert von: {value0}{value1}.",
  previewIsReadOnly: "Die Vorschau ist schreibgeschützt.",
  removeUseful: "„Hilfreich“ entfernen",
  useful: "Hilfreich",
  undoAnnotation: "Markierung zurücknehmen",
  wrongNotForEveryone: "Falsch, nicht für alle",
  mark: "Markieren",
  whatIsCorrectForWrong: "Was richtig ist (bei „Falsch“)",
  forExampleApprovalTakes5Working: "zum Beispiel: Die Genehmigung dauert 5 Werktage, nicht 3",
  confirm: "Bestätigen",
  returnToSource: "Zurück an die Quelle",
  restore: "Zurückgeben",
  returnTheRecordToWhereIt: "Den Eintrag dorthin zurückgeben, woher er stammt? Kolleginnen und Kollegen ohne Zugriff dort sehen ihn dann nicht mehr. Die Person, die ihn verfasst hat, sieht das unter „Meine Aktivitäten“.",
  delete: "Löschen",
  deleteTheRecordItWillReturn: "Den Eintrag löschen? Er kehrt dorthin zurück, woher er stammt, und wandert dort sofort in den Papierkorb. Die Person, die ihn verfasst hat, kann ihn dort wiederherstellen, nicht aber unter „Unternehmenswissen“.",
};

export const ownerActionsText: Messages<typeof en.ownerActionsText> = {
  derivedHint: (hidden: boolean): string => `${hidden ? closed.thisRecordIsPartOfThe : closed.thisRecordIsPartOfThe2} <link>${ownerActionsText.sourceRecord}</link>`,

  sourceRecord: "Quelleintrag",
  iUnderstandTheConsequences: "<tag0/> Ich kenne die Folgen",
  processNow: "Jetzt verarbeiten",
  deleteRecord: "Eintrag löschen",
};

export const pageText: Messages<typeof en.pageText> = {
  returnExplanation: (space: string | null, derived: boolean, participants: boolean, open: boolean): string => (derived ? RETURN_PERSONAL.explainDerived(space) : RETURN_PERSONAL.explain(space)) + (participants ? ` ${RETURN_PERSONAL.participants}` : "") + (open ? ` ${RETURN_PERSONAL.agents}` : ""),
  returnParent: `<link>${RETURN_PERSONAL.parentLink}</link> ${RETURN_PERSONAL.parentHint}`,
  oldVersion: (title: boolean): string => `${OLD_VERSION.visible} <link>${title ? "{title}" : pageText.untitled2}</link>.`,
  sourceDetails: (source: string, ref: string | null): string => `${SOURCE_KIND_TITLES[source] ?? source}${ref ? ` · ${ref}` : ""}`,
  roleSuffix: (role: string): string => ` · ${SPACE_ROLE_YOU[role] ?? pageText.you(role)}`,
  eventKindSuffix: (kind: string): string => ` · ${EVENT_KIND_TITLES[kind] ?? kind}`,
  requesterStatus: "{name} – {status}.",

  closedNotice: (owner: boolean, participant: boolean): string => pageText.closedRecordEveryViewIsRecorded.replace("{value0}", owner ? pageText.youAreItsOwner : participant ? pageText.youAreAParticipantInThis : pageText.youCanSeeItThroughYour).replace("{value1}", owner ? pageText.untilYouShowItToAi : ""),
  meetingSource: (title: boolean, day: boolean): string => pageText.fromTheMeeting.replace("{value0}", title ? "{title}" : pageText.untitled2).replace("{value1}", day ? " · {day}" : ""),
  transcriptPart: (from: boolean, to: boolean): string => pageText.showingPartOfTheTranscript.replace("{value0}", from ? pageText.from.replace("{value0}", "{from}") : "").replace("{value1}", to ? pageText.to.replace("{value0}", "{to}") : ""),
  originalSize: (pages: number, duration: boolean): string => pageText.kb.replace("{value0}", "{kb}").replace("{value1}", pages ? pageText.pages(pages) : "").replace("{value2}", duration ? " · {duration}" : ""),
  checkHeader: (dated: boolean): string => `<tag0>Durch die automatische Prüfung geschlossen${dated ? " {at}" : ""}.</tag0>`,
  checkBody: (mark: Pick<OpenCheckMark, "findings" | "kinds" | "unchecked" | "by_word">, source: string | null, origin: string | null, personal: boolean, space: string | null, offered: boolean, allowed: boolean, noText = false, panel = false): string => `${closed.checkLead(source, origin, personal, space)}: ${closed.reasonSummary(mark, false)}. Der Eintrag ist deshalb geschlossen, Agenten können ihn nicht sehen. ${mark.by_word ? closed.wordAdvice(offered) : allowed ? offered ? panel ? "" : mark.findings?.length ? closed.consentAdvice() : closed.noFindingConsentAdvice : mark.findings?.length ? closed.disabledAdvice() : closed.disabledNoFindingsAdvice : noText ? closed.noReadableTextAdvice : closed.thisCannotBeShownEvenWith}`.trimEnd(),
  keptHeader: "Datei gespeichert. Agenten können sie noch nicht sehen.",

  recordNumberLine: "Nummer des Eintrags: <code>{id}</code>.",
  errorCode: " Code: <code>{code}</code>.",
  deleteOrKeepMeeting: "Um die Besprechung zu löschen, wählen Sie unter „Aktionen der verantwortlichen Person“ die Option „Besprechung löschen“; sie wandert dann in den Papierkorb. Um sie zu behalten, antworten Sie der teilnehmenden Person; die Administration entscheidet dann.",

  peopleCount: (count: number, named: boolean): string => named ? `und ${count} weitere` : pluralOf("de", count, { one: `${count} Person`, other: `${count} Personen` }),

  record: "Eintrag",
  detailsForIt: "Details für die IT",
  path: "Pfad",
  recordNumber: "Nummer des Eintrags",
  source: "Quelle",
  sizeInTokens: "Größe in Token",
  version: "Version",
  fileFormat: "Dateiformat",
  fileConversion: "Dateikonvertierung",
  thisRecordSSpaceIsArchived: "Der Bereich dieses Eintrags ist archiviert.",
  closedByTheAutomaticCheckThe: "<tag0>Durch die automatische Prüfung geschlossen{value0}.</tag0> {value1}: {value2}. Der Eintrag ist deshalb geschlossen, Agenten können ihn nicht sehen. {value3}",
  recordUnavailable: "Eintrag nicht verfügbar",
  theRecordLinkIsInvalidIt: "Der Link zum Eintrag ist ungültig. Möglicherweise wurde er nicht vollständig kopiert.",
  thisIsAClosedRecordOnly: "<tag0>Dies ist ein geschlossener Eintrag.</tag0> In dieser Ansicht sind nur offene Einträge sichtbar. Eine Person mit Zugriff kann ihn am Arbeitsplatz mit dem eigenen Konto lesen; ist es Ihr Eintrag, können Sie ihn Agenten zeigen.",
  theRecordWasDeletedOrMoved: "Der Eintrag wurde gelöscht oder verschoben, oder Sie haben keinen Zugriff. Bei einer Besprechung hat die Besprechungsleitung Sie möglicherweise aus den Teilnehmenden entfernt; fragen Sie dort nach. Ihre gelöschten Einträge finden Sie im <tag0>Papierkorb</tag0>.",
  theRecordWasDeletedOrMoved2: "Der Eintrag wurde gelöscht oder verschoben, oder er ist geschlossen und hier sind nur offene Einträge sichtbar.",
  theRecordHasNotOpenedYet: "Der Eintrag ist noch nicht geöffnet.",
  theRecordCouldNotBeOpened: "Der Eintrag konnte nicht geöffnet werden.",
  details: "Details",
  memoryDeliberatelyGivesTheSameResponse: " Das Gedächtnis antwortet bei gelöschten und bei vor Ihnen verborgenen Einträgen absichtlich gleich, damit ein Link nicht den Eintrag einer anderen Person verrät.",
  ownerActions: "Aktionen der verantwortlichen Person",
  ifThisIsNotYourRecord: "Ist dies nicht Ihr Eintrag, lehnt das Gedächtnis ab und nichts ändert sich. Der Inhalt erscheint hier, sobald die Verarbeitung abgeschlossen ist.",
  closedRecord: "Geschlossener Eintrag",
  theContentsOfThisRecordAre: "Der Inhalt dieses Eintrags ist vor Ihnen verborgen.",
  knownRecordDetails: "Bekannte Angaben zum Eintrag",
  recordDetailsOnlyWithoutTextThis: "Nur Angaben zum Eintrag, ohne Text. Diese Ansicht hat denselben Zugriff wie ein KI-Agent mit persönlichem Schlüssel und kann geschlossene Inhalte nicht zeigen. Personen mit Zugriff können geschlossene Einträge am Arbeitsplatz mit dem eigenen Konto lesen.",
  type: "Typ",
  space: "Bereich",
  owner: "Verantwortlich",
  when: "Wann",
  whenItHappened: "Wann es geschah",
  processing: "Verarbeitung",
  location: "Ablageort",
  thisIsNotYourRecordOnly: "Dies ist nicht Ihr Eintrag. Nur die Person, die ihn verfasst hat, kann ihn Agenten zeigen; sie oder die verantwortliche Person des Bereichs kann ihn löschen.",
  untitled: "(ohne Titel)",
  actions: "Aktionen",
  untitled2: "Ohne Titel",
  fromTheMeeting: "<tag0/> Aus der Besprechung „{value0}“{value1}",
  youAreItsOwner: "Sie sind dafür verantwortlich",
  youAreAParticipantInThis: "Sie nehmen an dieser Besprechung teil",
  youCanSeeItThroughYour: "Sie sehen ihn über Ihre Rolle im Bereich",
  untilYouShowItToAi: ", bis Sie ihn KI-Agenten zeigen",
  closedRecordEveryViewIsRecorded: "<tag0>Geschlossener Eintrag.</tag0> {value0}. Jeder Aufruf wird im Audit-Protokoll festgehalten und ist unter <tag1>„Meine Aktivitäten“</tag1> sichtbar. Der Eintrag wird nicht an KI-Agenten gesendet{value1}.",
  participantsHaveAskedToDeleteThis: "Teilnehmende haben beantragt, diese Besprechung zu löschen:",
  keepMeeting: (value0: string | number | null | undefined): string => `Besprechung behalten – ${value0}`,
  removeFromParticipants: (value0: string | number | null | undefined): string => `${value0} aus den Teilnehmenden entfernen`,
  from: " ab [{value0}]",
  to: " bis [{value0}]",
  showingPartOfTheTranscript: "Ein Teil des Transkripts wird angezeigt{value0}{value1}.",
  showingPartOfTheRecord: "Ein Teil des Eintrags wird angezeigt.",
  readMore: "Weiterlesen →",
  fromTheStart: "← Vom Anfang",
  summary: "Zusammenfassung",
  theSummaryCouldNotBeOpened: "Die Zusammenfassung konnte nicht geöffnet werden.",
  decisionsAndAgreements: "Entscheidungen und Vereinbarungen",
  whatMemoryExtractedFromTheMeeting: "Was das Gedächtnis aus der Besprechung entnommen hat: Entscheidungen, Aufgaben, Risiken und Fakten. Jedes davon ist ein eigener Eintrag, den Sie über die Suche finden.",
  noDecisionsOrAgreementsWereFound: "In der Besprechung wurden keine Entscheidungen oder Vereinbarungen gefunden.",
  decisionsCouldNotBeExtracted: "Entscheidungen konnten nicht entnommen werden",
  theseWillAppearWithTheSummary: "Sie erscheinen zusammen mit der Zusammenfassung.",
  transcript: "<tag0/>Transkript",
  aboutThisRecord: "Zu diesem Eintrag",
  addedToMemory: "Dem Gedächtnis hinzugefügt",
  visibleToMeetingParticipants: " · für Teilnehmende der Besprechung sichtbar",
  you: (value0: string | number | null | undefined): string => `Sie ${value0}`,
  origin: "Herkunft",
  sourceRecord: "Quelleintrag",
  retryingWillReceiveTheSameRefusal: " · automatische Wiederholungen wurden eingestellt",
  access: "Zugriff",
  limitedByTheSystemTheRecord: "begrenzt durch das System, aus dem der Eintrag stammt",
  recorded: "Erfasst",
  people: "Personen",
  recordsInvolvingThisPerson: "Einträge zu dieser Person",
  mentions: "Erwähnungen",
  topics: "Themen",
  recordsInvolving: "<tag0/>Einträge zu: {value0}",
  findWithSearch: "<tag0/>Mit der Suche finden",
  contents: "Inhalt",
  p: " S. {value0}",
  extractedFromThisRecord: "Aus diesem Eintrag entnommen",
  summariesDecisionsAndTasksThatMemory: "Zusammenfassungen, Entscheidungen und Aufgaben, die das Gedächtnis aus diesem Eintrag entnommen hat. Jedes davon ist ein eigener Eintrag.",
  original: "Original",
  format: "Format",
  size: "Größe",
  pages: (value0: string | number | null | undefined): string => ` · ${pluralOf("de", Number(value0), { one: `${value0} Seite`, other: `${value0} Seiten` })}`,
  kb: "{value0} KB{value1}{value2}",
  downloadFile: "<tag0/> Datei herunterladen",
  thisLinkExpiresSoon: "dieser Link läuft bald ab",
  fileLinkUnavailable: "Link zur Datei nicht verfügbar.",
  deleteMeeting: "Besprechung löschen",
  deleteRecord: "Eintrag löschen",
  findInMemory: "<tag0/>Im Gedächtnis suchen",
  meetingsWithMe: "Besprechungen mit mir",
  overview: "<tag0/>Übersicht",
};

export const participantPickerText: Messages<typeof en.participantPickerText> = {
  retryAfter: (seconds: number | null): string => participantPickerText.tooManySearchesInARow(seconds ? participantPickerText.seconds(seconds) : participantPickerText.aMinute),
  optionCaption: (department: string, login: string, inMemory: boolean): string => [department, login].filter(Boolean).join(" · ") + (inMemory ? "" : participantPickerText.willSeeTheMeetingAfterFirst(people.labelWaiting)),
  insideCaption: (department: string): string => [department, people.inMeeting].filter(Boolean).join(" · "),

  willSeeTheMeetingAfterFirst: (value0: string | number | null | undefined): string => ` – ${value0}: sieht die Besprechung nach der ersten Anmeldung`,
  yourSessionEndedRefreshThePage: "Ihre Sitzung ist beendet – laden Sie die Seite neu und melden Sie sich erneut an",
  searchDidNotRespondTryAgain: "Die Suche antwortet nicht – versuchen Sie es erneut",
  seconds: (value0: string | number | null | undefined): string => pluralOf("de", Number(value0), { one: `${value0} Sekunde`, other: `${value0} Sekunden` }),
  aMinute: "eine Minute",
  tooManySearchesInARow: (value0: string | number | null | undefined): string => `Zu viele Suchanfragen hintereinander. Warten Sie ${value0} und tippen Sie dann weiter`,
  searchDidNotRespondCheckYour: "Die Suche antwortet nicht – prüfen Sie Ihre Verbindung und versuchen Sie es erneut",
  searchingPeopleWhoHaveAccessTo: "Personen mit Zugriff auf das Gedächtnis werden gesucht …",
  noMatchesAmongPeopleWithAccess: "Keine Treffer unter den Personen mit Zugriff auf das Gedächtnis. Prüfen Sie die Schreibweise oder fügen Sie die Person unten manuell hinzu.",
  matchingColleagues: "Passende Personen",
  showingTheFirst10NarrowYour: "Die ersten 10 werden angezeigt – grenzen Sie die Suche über den Nachnamen ein.",
  adding: "Wird hinzugefügt …",
};

export const participantsBlockText: Messages<typeof en.participantsBlockText> = {
  leftCaption: (dated: boolean): string => participantsBlockText.leftVoluntarily.replace("{value0}", dated ? " · {at}" : ""),
  deletionKept: (dated: boolean): string => participantsBlockText.youAskedToDeleteTheMeeting.replace("{value0}", dated ? " {at}" : ""),
  deletionDeclined: (dated: boolean): string => participantsBlockText.youAskedToDeleteTheMeeting2.replace("{value0}", dated ? " {at}" : ""),

  personCaption: (name: string, you: boolean, gone: boolean): string => name + (you ? participantsBlockText.you : "") + (gone ? ` – ${people.gone}` : ""),
  participantNames: (names: readonly (string | { name: string; you: boolean; gone: boolean })[], more: number): string => (names.length ? names.map(p => typeof p === "string" ? p : participantsBlockText.personCaption(p.name, p.you, p.gone)).join(", ") : people.noParticipants) + (more > 0 ? participantsBlockText.andMore(more) : ""),
  organizerCaption: (name: string, you: boolean): string => `<tag0>${people.organizer}:</tag0> ${participantsBlockText.personCaption(name, you, false)}`,
  participantHeading: "Teilnehmende:",
  unresolvedNames: (names: readonly string[]): string => `${people.unresolved}: ${names.join(", ")}.`,
  suggestedPerson: (department: string | null, why: string): string => [department, people.why[why as keyof typeof people.why] ?? null].filter(Boolean).join(" · "),

  colleagueExample: "colleague@example.com",
  you: " (Sie)",
  recordsInvolvingThisPerson: "Einträge zu dieser Person",
  andMore: (value0: string | number | null | undefined): string => ` und ${value0} weitere`,
  participants: "Teilnehmende",
  remove: "Entfernen",
  add: "Hinzufügen",
  leftVoluntarily: "freiwillig ausgetreten{value0}",
  youAskedToDeleteTheMeeting: "Sie haben beantragt, die Besprechung <tag0/> zu löschen. Die Administration hat die Besprechung behalten{value0}; Sie können das Löschen nicht erneut beantragen.",
  youAskedToDeleteTheMeeting2: "Sie haben beantragt, die Besprechung <tag0/> zu löschen. Die Besprechungsleitung hat sie behalten{value0}; die Administration trifft die endgültige Entscheidung.",
  deletionRequestedTheOrganiserAndMemory: "Löschung beantragt <tag0/>. Die Besprechungsleitung und die Administration können den Antrag sehen.",
  reasonOptional: "Grund (optional)",
  doNotSpecify: "nicht angeben",
};

export const recheckActionsText: Messages<typeof en.recheckActionsText> = {
  failure: (message: string): string => `${recheckViewText.couldNotPrepare}: ${message}`,

  recordIdIsMissing: "Die ID des Eintrags fehlt",
};

export const recheckViewText: Messages<typeof en.recheckViewText> = {
  hiddenByRecheck: "Durch erneute Prüfung verborgen",
  anOpenCheckRecheckHidesRecords: "Die erneute Prüfung offener Einträge verbirgt sie vor Agenten, wenn sie Informationen findet, die Agenten nicht sehen dürfen. Menschen können den Eintrag weiterhin sehen.",
  hiddenFromAgents: "Vor Agenten verborgen",
  keptHidden: "Weiterhin verborgen",
  willReturnFromTrashHidden: "Kommt verborgen aus dem Papierkorb zurück",
  keepHidden: "Verborgen lassen",
  theRecordWillStayHiddenFrom: "Der Eintrag bleibt vor Agenten verborgen, und die Administration sieht ihn nicht mehr in der Durchsichtsliste. Sie können ihn später mit der üblichen Schaltfläche und einer vollständigen Prüfung Agenten zeigen. Verborgen lassen?",
  youChoseToKeepItHidden: "Sie haben entschieden, ihn verborgen zu lassen. Sie können ihn mit der üblichen Schaltfläche und einer vollständigen Prüfung Agenten zeigen.",
  recordKeptHidden: "Eintrag bleibt verborgen",
  couldNotPrepare: "Nicht abgeschlossen",
};

export const recordTrailText: Messages<typeof en.recordTrailText> = {
  backToSearchResults: "Zurück zu den Suchergebnissen",
  recordLocation: "Ablageort des Eintrags",
};

export const showAnywayPanelText: Messages<typeof en.showAnywayPanelText> = {
  iUnderstandTheConsequences: "Ich kenne die Folgen",
};

export const transcriptJumpText: Messages<typeof en.transcriptJumpText> = {
  thisPointIsBeyondThePart: "Diese Stelle liegt außerhalb des hier gezeigten Teils des Transkripts. Die Seite zeigt von einer langen Besprechung nur den Anfang.",
};

export const whoSeesText: Messages<typeof en.whoSeesText> = {
  peopleWhoCanAccessTheRecord: "Personen mit Zugriff auf den Eintrag und deren KI-Agenten",
  onlyPeopleWhoCanAccessThe: "nur Personen mit Zugriff auf den Eintrag, hier am Arbeitsplatz",
  whoCanSeeTheRecord: "Wer den Eintrag sehen kann",
  whoCanSeeIt: "Wer ihn sehen kann:",
  why: "Warum",
};
