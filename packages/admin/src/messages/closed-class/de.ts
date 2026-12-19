// The closed-class and open-check texts in German. Same constants and keys as en.ts.
import type { OpenCheckMark } from "../../lib/types";
import { OPEN_CHECK_FIELD_TITLES, OPEN_CHECK_KIND_TITLES } from "../labels/de";
import type { Messages } from "../../i18n/core";
import * as en from "./en";
export const text: Messages<typeof en.text> = {
  findingLine: (f: { kind: string; reason: string; field: string; at?: number }, position: boolean): string =>
    f.kind === "never_open" ? text.neverOpenRule(f.reason) : text.looksLikeField(f.reason, OPEN_CHECK_FIELD_TITLES[f.field] ?? f.field, position && typeof f.at === "number" ? text.position(f.at) : ""),
  reasonSummary: (mark: Pick<OpenCheckMark, "findings" | "kinds" | "unchecked">, position: boolean): string => {
    const parts = (mark.findings ?? []).slice(0, 3).map(f => text.findingLine(f, position));
    const more = (mark.findings?.length ?? 0) - parts.length;
    // Keep the remainder with the last finding, before any scan warning.
    if (more > 0) parts[parts.length - 1] += text.andMore(more);
    if (mark.unchecked === "empty_text") parts.push(text.noTextCouldBeExtractedFrom);
    else if (mark.unchecked === "partial_text") parts.push(text.somePagesAreScansAndCould);
    if (!parts.length) parts.push(!mark.unchecked && (mark.kinds ?? []).includes("unchecked") ? text.theCheckCouldNotBeCompleted : (mark.kinds ?? []).map(k => OPEN_CHECK_KIND_TITLES[k] ?? k).join(", ") || text.aCheckFinding);
    return parts.join("; ");
  },
  checkLead: (source: string | null, origin: string | null, personal: boolean, space: string | null): string => {
    const where = personal ? text.toYourPersonalSpace : space ? text.toTheSpace(space) : text.toThisSpace;
    return source === "upload" ? text.youUploadedThisFileButThe(where) : source === "agent"
      ? origin === "human" ? text.youSavedThisRecordButThe(where) : text.yourAiAgentSavedThisRecord(where)
      : text.thisRecordWasSavedButThe(where);
  },
  wordAdvice: (offered: boolean): string => offered ? text.ifAgentsNeedThisTellYour(text.makeAvailableToAgents, text.allFindingsOfTheseKindsIn) : text.ifAgentsNeedThisTellYour2(text.allFindingsOfTheseKindsIn),
  consentAdvice: (): string => text.ifAgentsNeedThisSelectMemory(text.makeAvailableToAgents),
  openConfirmation: (): string => text.showTheRecordToAgents(CLOSED_CLASS_TEXT.openClassWarning),
  hideUndo: (): string => text.youCanShowItAgainHere(ACCESS_ACTION.show),
  disabledAdvice: (): string => text.theAdministratorHasDisabledMakeAvailable(text.asANewNoteOrUpload),
  reopenAdvice: (): string => text.thisRecordWasPreviouslyShownTo(text.makeAvailableToAgents),
  neverAdvice: (reasons: string): string => text.thisRecordCannotBeShownTo(reasons, text.asANewNoteOrUpload),
  sensitiveAdvice: (): string => text.passportDetailsSnilsAndBankCard(text.asANewNoteOrUpload),
  noWriteAdvice: (space: string | null): string => text.youCanNoLongerChangeRecords(space ? text.inTheSpace(space) : text.inThisSpace),
  orgAdvice: (): string => text.recordsWithThisFindingCannotBe,
  disabledGateAdvice: (projects: boolean): string => projects ? text.theAdministratorHasDisabledMakeAvailable3 : text.theAdministratorHasDisabledMakeAvailable2,
  ownerChange: (previous: string | null, department: boolean): string => [text.theNewOwnerManagesMembershipAnd, previous ? text.thePreviousOwnerWillRemainA(previous) : "", department ? text.theOrgTableAlsoSetsThe : ""].filter(Boolean).join(" "),
  keptReasons: (reasons: readonly string[]): string => !reasons.length ? text.informationThatIsUsuallyHiddenFrom : reasons.length === 1 ? reasons[0]! : text.and(reasons.slice(0, -1).join(", "), reasons[reasons.length - 1]),
  keptWhy: (mark: Pick<OpenCheckMark, "findings" | "kinds" | "via" | "unchecked">): string => {
    const found = (mark.findings ?? []).filter(f => f.kind !== "never_open"), reasons = [...new Set(found.map(f => f.reason))];
    const inText = mark.via === "convert" && mark.unchecked !== "empty_text" && found.length > 0 && found.every(f => f.field === "text");
    const unread = mark.unchecked === "empty_text" ? text.noTextCouldBeExtractedFrom : mark.unchecked || mark.kinds?.includes("unchecked") ? text.somePagesAreScansAndCould : null;
    const parts = reasons.length || !unread ? [`die Prüfung hat ${text.keptReasons(reasons)}${inText ? " im Text" : ""} gefunden`] : [];
    if (unread) parts.push(unread);
    return parts.join("; ");
  },
  keptUpload: (mark: Pick<OpenCheckMark, "findings" | "kinds" | "via" | "unchecked">, kind: string | null, name: string | null): string => text.fileSavedButAgentsCannotSee(text.keptWhy(mark), text.peopleIn(kind, name)),
  keptNotice: (mark: Pick<OpenCheckMark, "findings" | "kinds" | "via" | "unchecked">, kind: string | null, name: string | null): string => {
    const why = text.keptWhy(mark);
    return text.peopleCanSeeItAsUsual(why.charAt(0).toUpperCase() + why.slice(1), text.peopleIn(kind, name));
  },

  peopleIn: (kind: string | null, name: string | null): string => `${kind === "team" ? "im Team" : kind === "project" ? "im Projekt" : "im Bereich"}${name ? ` „${name}“` : ""}`,

  ifARecordIsClosedAn: "Ist ein Eintrag geschlossen, kann ein KI-Agent mit persönlichem Schlüssel nicht darauf zugreifen, und er erscheint hier nicht. Eine Person mit Zugriff kann ihn am Arbeitsplatz mit ihrem eigenen Konto lesen; die verantwortliche Person kann ihn Agenten zeigen.",
  showTheRecordToAgents: (value0: string | number | null | undefined): string => `Eintrag Agenten zeigen? ${value0}`,
  thisRecordIsPartOfThe: "Dieser Eintrag gehört zum Quelleintrag und kann nur zusammen mit ihm vor Agenten verborgen werden.",
  thisRecordIsPartOfThe2: "Dieser Eintrag gehört zum Quelleintrag und kann Agenten nur zusammen mit ihm gezeigt werden.",
  neverOpenRule: (value0: string | number | null | undefined): string => `Regel „Nie offen“: ${value0}`,
  position: (value0: string | number | null | undefined): string => `, Position ${value0}`,
  looksLikeField: (value0: string | number | null | undefined, value1: string | number | null | undefined, value2: string | number | null | undefined): string => `sieht aus wie ${value0} (Feld „${value1}“${value2})`,
  toTheSpace: (value0: string | number | null | undefined): string => `in den Bereich „${value0}“`,
  toThisSpace: "in diesen Bereich",
  toYourPersonalSpace: "in Ihren persönlichen Bereich",
  youUploadedThisFileButThe: (value0: string | number | null | undefined): string => `Sie haben diese Datei ${value0} hochgeladen, aber bei der Prüfung ist Folgendes aufgefallen`,
  youSavedThisRecordButThe: (value0: string | number | null | undefined): string => `Sie haben diesen Eintrag ${value0} gespeichert, aber bei der Prüfung ist Folgendes aufgefallen`,
  yourAiAgentSavedThisRecord: (value0: string | number | null | undefined): string => `Ihr KI-Agent hat diesen Eintrag ${value0} gespeichert, aber bei der Prüfung ist Folgendes aufgefallen`,
  thisRecordWasSavedButThe: (value0: string | number | null | undefined): string => `Dieser Eintrag wurde ${value0} gespeichert, aber bei der Prüfung ist Folgendes aufgefallen`,
  andMore: (value0: string | number | null | undefined): string => ` und ${value0} weitere`,
  noTextCouldBeExtractedFrom: "aus der Datei ließ sich kein Text auslesen, daher gibt es nichts zu prüfen",
  somePagesAreScansAndCould: "das Dokument konnte nicht vollständig geprüft werden",
  aCheckFinding: "ein Fund der Prüfung",
  theCheckCouldNotBeCompleted: "die Prüfung konnte nicht abgeschlossen werden",
  disabledNoFindingsAdvice: "Die Administration hat „Für Agenten freigeben“ ausgeschaltet. Wenn Agenten das benötigen, speichern Sie, was sie brauchen, als neue Notiz.",
  noFindingConsentAdvice: "Wenn Agenten das benötigen, wählen Sie „Für Agenten freigeben“.",
  noFindingOpenAdvice: "Wählen Sie „Für Agenten freigeben“, um zu sehen, was möglich ist.",
  noFindingScope: "Nur dieser Eintrag in seinem heutigen Stand: der extrahierte Text, den das Gedächtnis geprüft hat. Das Gedächtnis fragt erneut, wenn sich dieser Eintrag oder daraus abgeleitete Einträge ändern, wenn eine Kollegin oder ein Kollege eine Anmerkung hinzufügt, wenn der Eintrag verschoben oder in einen anderen Bereich gelegt wird oder wenn jemand gesonderten Zugriff erhält. Später entdeckte Funde werden Agenten nicht gezeigt.",
  noFindingAck: "Ich habe diesen Eintrag verfasst und verstehe, dass Agenten den extrahierten Text sehen, den das Gedächtnis geprüft hat",
  ifAgentsNeedThisTellYour: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Wenn Agenten das benötigen, sagen Sie Ihrem Agenten „zeige ihn“ oder wählen Sie hier „${value0}“. Ihre Einwilligung gilt für ${value1}.`,
  ifAgentsNeedThisTellYour2: (value0: string | number | null | undefined): string => `Wenn Agenten das benötigen, sagen Sie Ihrem Agenten „zeige ihn“. Ihre Einwilligung gilt für ${value0}.`,
  ifAgentsNeedThisSelectMemory: (value0: string | number | null | undefined): string => `Wenn Agenten das benötigen, wählen Sie „${value0}“.`,
  thisCannotBeShownEvenWith: "Das kann auch mit Ihrer Einwilligung nicht gezeigt werden. Entfernen Sie es und speichern Sie einen neuen Eintrag.",
  noReadableTextAdvice: "Sie können stattdessen ein PDF hochladen, dessen Text sich markieren und kopieren lässt; sind die Seiten Bilder, braucht es zum Lesen einen Dokumentkonverter mit Texterkennung.",
  asANewNoteOrUpload: "als neue Notiz oder durch erneutes Hochladen einer korrigierten Datei (Bearbeiten dieses Eintrags hilft nicht: Das Gedächtnis prüft auch frühere Fassungen)",
  theAdministratorHasDisabledMakeAvailable: (value0: string | number | null | undefined): string => `Die Administration hat „Für Agenten freigeben“ ausgeschaltet. Wenn Agenten das benötigen, speichern Sie, was sie brauchen, ohne die Funde – ${value0}.`,
  allFindingsOfTheseKindsIn: "alle Funde dieser Art im Eintrag und in den daraus abgeleiteten Einträgen in ihrem heutigen Stand",
  theUsualShowToAgentsAction: "Wählen Sie „Für Agenten freigeben“.",
  showToAgentsWillCheckThe: "„Agenten zeigen“ prüft den Eintrag erneut und lehnt ab, wenn die Prüfung weiterhin etwas findet oder ihn nicht vollständig prüfen kann.",
  makeAvailableToAgents: "Für Agenten freigeben",
  thisRecordWasPreviouslyShownTo: (value0: string | number | null | undefined): string => `Dieser Eintrag wurde Agenten schon einmal gezeigt und dann verborgen. Um ihn erneut zu zeigen, wählen Sie „${value0}“.`,
  showTheRecordToAgents2: "Eintrag Agenten zeigen?",
  aiAgentsOfEveryoneWhoCan2: "KI-Agenten aller, die diesen Eintrag sehen können, etwa Claude Code oder Codex, können ihn lesen. Diese Agenten nutzen externe Cloud-Modelle, daher wird der Text des Eintrags aus Ihrem Unternehmen hinaus gesendet.",
  youCanHideTheRecordFrom: "Sie können den Eintrag wieder vor Agenten verbergen, aber was sie bereits gelesen haben, behalten sie.",
  iUnderstandTheConsequences: "Ich verstehe die Folgen",
  assignANewSpaceOwner: "Neue verantwortliche Person für den Bereich bestimmen?",
  theyWillBeAbleToDelete: "Die Person kann Einträge des Bereichs löschen und verschieben und dessen Mitglieder ändern. Die bisherige verantwortliche Person bleibt Mitglied.",
  youCanChangeTheOwnerAgain: "Sie können die verantwortliche Person hier erneut ändern.",
  assign: "Bestimmen",
  makeTheOwnerOf: (value0: string | number | null | undefined): string => `{} zur verantwortlichen Person für „${value0}“ machen?`,
  theNewOwnerManagesMembershipAnd: "Die neue verantwortliche Person verwaltet die Mitglieder und kann Einträge des Bereichs verschieben und löschen.",
  thePreviousOwnerWillRemainA: (value0: string | number | null | undefined): string => `Die bisherige verantwortliche Person, ${value0}, bleibt Mitglied mit Lese- und Schreibzugriff.`,
  theOrgTableAlsoSetsThe: "Die Organisationstabelle legt auch die verantwortliche Person eines Abteilungsbereichs fest und kann sie beim nächsten Import ändern.",
  applyMembershipChanges: "Änderungen der Mitglieder anwenden?",
  addedMembersWillImmediatelySeeSpace: "Hinzugefügte Mitglieder sehen die Einträge des Bereichs sofort; entfernte Mitglieder verlieren den Zugriff.",
  youCanChangeMembershipAgainHere: "Sie können die Mitglieder hier erneut ändern, aber nicht zurücknehmen, was hinzugefügte Mitglieder bereits gelesen haben.",
  apply: "Anwenden",
  agentsWillImmediatelyStopFindingAnd2: "Agenten finden und lesen den Eintrag sofort nicht mehr. Was sie bereits gelesen haben, behalten sie.",
  hideTheRecordFromAgents2: "Eintrag vor Agenten verbergen?",
  youCanShowItAgainHere: (value0: string | number | null | undefined): string => `Sie können ihn hier erneut zeigen, indem Sie „${value0}“ wählen.`,
  makeAvailableToAgents2: "Für Agenten freigeben?",
  theCheckFoundInformationInThe: "Die Prüfung hat im Eintrag Angaben gefunden, die KI-Agenten normalerweise nicht sehen.",
  inTheRecordItself: "im Eintrag selbst",
  inRecordsExtractedFromIt: "in daraus abgeleiteten Einträgen",
  agentsWillAlsoSeeColleaguesAnnotations: (value0: string | number | null | undefined): string => `Agenten sehen auch Anmerkungen von Kolleginnen und Kollegen zu diesem Eintrag: ${value0}.`,
  yourAiAgentsSuchAsClaude: "Ihre KI-Agenten, etwa Claude Code oder Codex, die mit Ihrem Schlüssel verbunden sind.",
  agentsUseExternalCloudModelsSo: "Agenten nutzen externe Cloud-Modelle, daher wird der Text des Eintrags aus Ihrem Unternehmen hinaus gesendet.",
  onlyThisRecordAsItIs: "Nur dieser Eintrag in seinem heutigen Stand und nur die oben genannten Arten von Angaben, wo immer sie im Eintrag vorkommen. Das Gedächtnis fragt erneut, wenn sich dieser Eintrag oder daraus abgeleitete Einträge ändern, wenn eine Kollegin oder ein Kollege eine Anmerkung hinzufügt, wenn der Eintrag verschoben oder in einen anderen Bereich gelegt wird oder wenn jemand gesonderten Zugriff erhält. Später entdeckte Funde werden Agenten nicht gezeigt.",
  theCountShowsHowManyPlaces: "Die Zahl zeigt, an wie vielen Stellen im Eintrag (Titel, Zusammenfassung, Text, Datei und abgeleitete Einträge) der Fund vorkommt. Die Zusammenfassung ist eine eigene Stelle, auch wenn sie den Textanfang wiederholt: Agenten sehen sie in den Suchergebnissen. An einer Stelle können mehrere Vorkommen dieser Angabe stehen, und Agenten sehen alle.",
  theFileContainsScannedPagesAgents: "Das Dokument konnte nicht vollständig geprüft werden. Agenten erhalten nur den extrahierten Text, den das Gedächtnis geprüft hat. Die Datei selbst bleibt nur für Menschen sichtbar.",
  iAmTheRecordAuthorAnd: "Ich habe diesen Eintrag verfasst und verstehe, dass Agenten die Angaben sehen, die die Prüfung gefunden hat",
  keepHidden: "Verborgen lassen",
  ifThisPageHasBeenOpen: "Ist diese Seite länger als 15 Minuten geöffnet, aktualisieren Sie sie, damit das Gedächtnis den Eintrag erneut prüfen kann.",
  thisRecordCannotBeShownTo: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Dieser Eintrag kann Agenten auch mit Ihrer Einwilligung nicht gezeigt werden, weil er ${value0} enthält. Wenn Agenten das benötigen, speichern Sie, was sie brauchen, ohne diese Angaben – ${value1}.`,
  passportDetailsSnilsAndBankCard: (value0: string | number | null | undefined): string => `Passdaten, nationale Ausweisnummern und Bankkartennummern können Agenten nur in Ihrem persönlichen Bereich gezeigt werden, wenn nur Sie ihn sehen. Andere Angaben können gezeigt werden: Speichern Sie sie ohne diese Daten – ${value0}.`,
  noTextWasFoundInThe: "Dieses Dokument kann Agenten nicht gezeigt werden: Aus ihm oder einer früheren Fassung davon wurde kein lesbarer Text gewonnen.",
  theRecordAndItsEditHistory: "Der Eintrag und sein Änderungsverlauf sind zu groß, um sie vollständig zu prüfen. Speichern Sie, was Agenten benötigen, als neue Notiz.",
  theAdministratorHasDisabledShowingScans: "Dieses Dokument kann Agenten nicht gezeigt werden: Eine frühere Fassung davon konnte nicht vollständig geprüft werden, oder die Administration hat das Anzeigen von Dokumenten, die nicht vollständig geprüft werden konnten, als Text ausgeschaltet.",
  inTheSpace: (value0: string | number | null | undefined): string => `im Bereich „${value0}“`,
  inThisSpace: "in diesem Bereich",
  youCanNoLongerChangeRecords: (value0: string | number | null | undefined): string => `Sie können Einträge ${value0} nicht mehr ändern, daher kann dieser Eintrag Agenten nicht gezeigt werden.`,
  recordsWithThisFindingCannotBe: "Einen Eintrag in „Unternehmenswissen“ können Sie Agenten auf diese Weise nicht zeigen. Speichern Sie, was Agenten benötigen, als neue Notiz.",
  thisRecordIsPlacedInCompany: "Dieser Eintrag liegt in „Unternehmenswissen“, daher kann er Agenten auf diese Weise nicht gezeigt werden.",
  someRecordsExtractedFromThisRecord: "Einige aus diesem Eintrag abgeleitete Einträge liegen in einem anderen Bereich, daher können nicht alle gemeinsam gezeigt werden.",
  meetingsAndRecordsDerivedFromThem: "Besprechungen und daraus abgeleitete Einträge können so nicht gezeigt werden. Das gilt auch für Einträge, deren Quelle gelöscht wurde oder deren Quellverweis unvollständig ist: Das Gedächtnis kann nicht prüfen, ob sie aus einer Besprechung stammen.",
  theAdministratorHasDisabledMakeAvailable2: "Die Administration hat „Für Agenten freigeben“ ausgeschaltet. Speichern Sie, was Agenten benötigen, als neue Notiz, oder wenden Sie sich an die Administration.",
  theAdministratorHasDisabledMakeAvailable3: "Die Administration hat „Für Agenten freigeben“ in Teams und Projekten ausgeschaltet. Speichern Sie, was Agenten benötigen, als neue Notiz, oder wenden Sie sich an die Administration.",
  theRecordCouldNotBeChecked: "Der Eintrag konnte gerade nicht geprüft werden. Versuchen Sie es in einer Minute erneut.",
  theFileIsStillBeingProcessed: "Die Datei wird noch verarbeitet. Öffnen Sie diese Seite erneut, wenn die Verarbeitung abgeschlossen ist.",
  theRecordCouldNotBeChecked2: "Der Eintrag konnte nicht geprüft werden. Aktualisieren Sie die Seite in einer Minute.",
  onlyTheRecordAuthorCanMake: "Nur wer den Eintrag verfasst hat, kann ihn für Agenten freigeben.",
  agentsSeeOnlyRecognisedTextThey: "Agenten sehen nur den extrahierten Text; die Datei selbst erhalten sie nicht.",
  saveAsANewNote: "Als neue Notiz speichern",
  uploadAgain: "Erneut hochladen",
  informationThatIsUsuallyHiddenFrom: "Angaben, die KI-Agenten normalerweise nicht sehen",
  and: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0} und ${value1}`,
  inTheText: " im Text",
  theCheckFound: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `die Prüfung hat${value0} ${value1} gefunden`,
  fileSavedButAgentsCannotSee: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Datei gespeichert, aber für Agenten noch nicht sichtbar: ${value0}. Für Menschen ${value1} bleibt sie wie gewohnt sichtbar.`,
  fileSavedAgentsCannotSeeIt: "Datei gespeichert. Für Agenten noch nicht sichtbar",
  peopleCanSeeItAsUsual: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0}. Für Menschen ${value1} bleibt der Eintrag wie gewohnt sichtbar.`,
};
export const CLOSED_CLASS_TEXT: Messages<typeof en.CLOSED_CLASS_TEXT> = {
  "closedClassLine": "Dieser Eintrag ist geschlossen: Nur Menschen können ihn hier am Arbeitsplatz lesen, und jedes Öffnen wird protokolliert. Ihr KI-Agent kann ihn nicht lesen, bis Sie ihn Agenten zeigen.",
  "closedSessionLine": "Geschlossene Einträge können Sie hier am Arbeitsplatz über Ihre Rolle im Bereich oder als Teilnehmende einer Besprechung lesen. Jedes Öffnen eines geschlossenen Eintrags wird im Audit-Protokoll festgehalten, sichtbar unter „Meine Aktivitäten“. Geschlossene Einträge werden nie an KI-Agenten gesendet. Damit Agenten Ihren Eintrag lesen können, zeigen Sie ihn Agenten.",
  "closedSpaceNotice": "Hier erscheinen nur offene Einträge: Das sehen KI-Agenten mit persönlichem Schlüssel. Menschen können geschlossene Einträge am Arbeitsplatz lesen, wenn sie sich mit ihrem eigenen Konto anmelden.",
  "closedHiddenLabel": "geschlossene Einträge verborgen",
  "closedHiddenHint": "Hier erscheinen nur offene Einträge, so wie sie ein KI-Agent mit persönlichem Schlüssel sieht. Geschlossene Einträge zeigen nur Datum und Eintragsnummer, ohne Titel und Text.",
  "closedHiddenActions": "Sie können Ihren verborgenen Eintrag Agenten zeigen oder in den Papierkorb legen, ohne ihn zu lesen: Beide Aktionen verwenden die Eintragsnummer. Agenten zeigen können Sie ihn nur hier am Arbeitsplatz, und was Agenten bereits gelesen haben, lässt sich nicht zurücknehmen.",
  "openClassWarning": "KI-Agenten aller, die diesen Bereich sehen können, etwa Claude Code oder Codex, können den Eintrag lesen. Diese Agenten nutzen externe Cloud-Modelle, daher wird der Text des Eintrags aus Ihrem Unternehmen hinaus gesendet. Sie können den Eintrag wieder vor Agenten verbergen, aber was sie bereits gelesen haben, behalten sie.",
  "openClassLead": "Was Agenten bereits gelesen haben, lässt sich nicht zurücknehmen.",
  "openSpaceWarning": "KI-Agenten aller Mitglieder, etwa Claude Code oder Codex, können Einträge in einem offenen Bereich lesen. Diese Agenten nutzen externe Cloud-Modelle, daher verlässt der Text der Einträge Ihr Unternehmen. Agenten sehen auch Name, Beschreibung und Adresse des Bereichs; die Adresse steht in Dateien des Repositorys (CLAUDE.md, AGENTS.md). Alle drei werden daher genauso geprüft wie offene Einträge. Wenn Einträge nicht an Cloud-Modelle gesendet werden dürfen, wählen Sie einen geschlossenen Bereich.",
  "repoClosedWarning": "KI-Agenten der Mitglieder können hier schreiben, aber keine Einträge zurücklesen, auch nicht die eigenen. Agenten, die im Repository arbeiten, brauchen einen offenen Bereich, um das Projektgedächtnis zu nutzen.",
  "repoReaderWarning": "Sie haben hier nur Lesezugriff. Ihr KI-Agent kann diesen Bereich lesen, aber nicht darin schreiben.",
  "closeClassWarning": "Agenten finden und lesen den Eintrag sofort nicht mehr. Der Eintrag und seine Originaldatei wandern dann in den geschlossenen Speicher. Agenten, die den Eintrag bereits gelesen haben, haben möglicherweise eine Kopie gespeichert: Das Verbergen wirkt nur auf künftigen Zugriff.",
  "closeClassConfirm": "Eintrag vor Agenten verbergen? Agenten finden und lesen den Eintrag sofort nicht mehr. Der Eintrag und seine Originaldatei wandern dann in den geschlossenen Speicher. Agenten, die den Eintrag bereits gelesen haben, haben möglicherweise eine Kopie gespeichert: Das Verbergen wirkt nur auf künftigen Zugriff.",
  "closedExplainTitle": "Warum manche Einträge verborgen sind",
  "showAnywayOpen": "Der Eintrag ist für Agenten bereits sichtbar.",
  "showAnywayInProgress": "Der Eintrag wird gerade vor Agenten verborgen oder ihnen gezeigt. Aktualisieren Sie die Seite in einer Minute.",
  "showAnywayClosing": "Der Eintrag wird gerade vor Agenten verborgen. Warten Sie eine Minute und versuchen Sie es erneut.",
  "showAnywayDone": "Erledigt: Der Eintrag wird Agenten gezeigt. Sie können ihn in wenigen Sekunden lesen. Sie können ihn hier wieder verbergen.",
  "showAnywayBecoming": "Der Eintrag wird für Agenten sichtbar. Das dauert einige Sekunden.",
  "showAnywayRefused": "Der Eintrag wurde Agenten nicht gezeigt, weil sich während des Vorgangs etwas geändert hat. Öffnen Sie ihn und prüfen Sie erneut. Einzelheiten stehen unter „Meine Aktivitäten“.",
  "showAnywayLook": "Ansehen, was die Prüfung gefunden hat",
  "uploadKeptAgain": "Diese Datei ist hier bereits hochgeladen und vor Agenten verborgen.",
  "uploadKeptLink": "Durchsehen und Agenten zeigen"
} as const;
export const ACCESS_ACTION: Messages<typeof en.ACCESS_ACTION> = {
  "show": "Agenten zeigen",
  "hide": "Vor Agenten verbergen",
  "title": "Zugriff für KI-Agenten",
  "more": "Details"
} as const;
export const SHOW_AGENTS_LINES: Messages<typeof en.SHOW_AGENTS_LINES> = [
  [
    "Wozu",
    "KI-Agenten finden den Eintrag und nutzen ihn, um Fragen von Ihnen und von Kolleginnen und Kollegen zu beantworten, die ihn sehen können."
  ],
  [
    "Wer ihn sehen wird",
    "KI-Agenten aller, die den Eintrag sehen können, etwa Claude Code oder Codex."
  ],
  [
    "Was Ihr Unternehmen verlässt",
    "Agenten nutzen externe Cloud-Modelle: Der Text des Eintrags wird aus Ihrem Unternehmen hinaus gesendet, und was sie bereits gelesen haben, lässt sich nicht zurücknehmen."
  ]
] as const;
export const SHOW_ANYWAY_LINES: Messages<typeof en.SHOW_ANYWAY_LINES> = {
  "found": "Was die Prüfung gefunden hat",
  "who": "Wer ihn sehen wird",
  "undo": "Lässt sich das rückgängig machen?",
  "scope": "Was Ihre Einwilligung umfasst"
} as const;
export const SHOW_ANYWAY_STALE: Messages<typeof en.SHOW_ANYWAY_STALE> = {
  "changed": "Der Eintrag hat sich geändert, während diese Seite geöffnet war. Sehen Sie die Funde erneut durch.",
  "more_found": "Die Prüfung hat im Eintrag etwas Neues gefunden. Sehen Sie die Funde erneut durch.",
  "audience": "Der Kreis derer, die den Eintrag sehen, hat sich geändert. Prüfen Sie erneut, wer ihn sehen wird.",
  "expired": "Diese Seite war zu lange geöffnet. Das Gedächtnis hat den Eintrag erneut geprüft; sehen Sie ihn noch einmal durch.",
  "consent_required": "Diese Seite ist veraltet. Aktualisieren Sie sie und bestätigen Sie erneut.",
  "consent_invalid": "Diese Seite ist veraltet. Aktualisieren Sie sie und bestätigen Sie erneut."
};
