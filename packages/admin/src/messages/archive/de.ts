// The archive texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const archive: Messages<typeof en.archive> = {
  completedProjectsAndTeamSpacesYouCan: "Abgeschlossene Projekte und Teambereiche, die Sie lesen können. Nur Lesen: Sie können Einträge lesen, löschen und vor Agenten verbergen, aber nicht hinzufügen oder verschieben. Die Suche findet sie nur, wenn „Archivierte Einträge einbeziehen“ ausgewählt ist.",
  theProjectIsFinishedArchiveItRecords: "Das Projekt ist abgeschlossen – archivieren Sie es. Die Einträge bleiben erhalten: Mitglieder können sie lesen, und die Suche findet sie nur, wenn „Archivierte Einträge einbeziehen“ ausgewählt ist. Hier können Sie keine Einträge hinzufügen oder verschieben und keine Einträge aus dem Papierkorb in ein archiviertes Projekt wiederherstellen. Sie oder die Administration können das Projekt aus dem Archiv wiederherstellen.",
  records: (value0: unknown): string => ` Einträge: ${value0}.`,
  archiveProjectAgentsWillNoLongerWrite: (value0: unknown, value1: unknown): string => `Projekt „${value0}“ archivieren?${value1} Agenten schreiben dann nicht mehr hierhin, und die Suche findet seine Einträge standardmäßig nicht mehr.`,
  theProjectIsFinishedAgentsNoLonger: "Das Projekt ist abgeschlossen: Agenten schreiben hier nicht mehr",
  youOrTheMemoryAdministratorCanRestore: "Sie oder die Administration können es aus dem Archiv wiederherstellen.",
  transferOwnershipOfTo: (value0: unknown): string => `Verantwortung für „${value0}“ an {} übertragen?`,
  youWillRemainAMemberTheNew: "Sie bleiben Mitglied: Die neue verantwortliche Person verwaltet Mitglieder, Gruppen von Mitarbeitenden und den Namen.",
  theProjectWillBecomeActiveAgainMembers: "Das Projekt wird wieder aktiv: Die Agenten der Mitglieder können hier schreiben, und die Suche findet seine Einträge.",
  projectArchived: "Projekt archiviert.",
  anyProjectRecordsRemainMembersCanRead: "Eventuelle Einträge des Projekts bleiben erhalten: Mitglieder können sie lesen, und die Suche findet sie nur, wenn „Archivierte Einträge einbeziehen“ ausgewählt ist. Projekte mit Einträgen erscheinen unter „Bereiche und Projekte“ → „Projektarchiv“. Hier stellen Sie das Projekt mit „Aus dem Archiv wiederherstellen“ wieder her.",
  projectActiveAgain: "Projekt wieder aktiv.",
  membersAgentsCanWriteHereAgainAnd: "Die Agenten der Mitglieder können wieder hier schreiben, und die Suche findet seine Einträge standardmäßig. Die Mitgliedschaft über Gruppen wird mit dem Unternehmensverzeichnis abgeglichen.",
  theProjectIsArchivedAgentsCannotWrite: "Das Projekt ist archiviert: Agenten schreiben hier nicht. Entfernen Sie die Verbindungszeile aus CLAUDE.md oder AGENTS.md in den Repositories des Projekts.",
  whileTheProjectIsArchivedYouCannot: "Solange das Projekt archiviert ist, können Sie weder Name, Beschreibung oder verantwortliche Person ändern noch Mitglieder oder Gruppen hinzufügen. Sie können Mitglieder entfernen oder Gruppen lösen. Für andere Änderungen stellen Sie es aus dem Archiv wieder her.",
  roleAndMembershipBasisWhileTheProject: "Rolle und Grundlage der Mitgliedschaft. Solange das Projekt archiviert ist, können Sie nur Mitglieder entfernen. Personen, die eine Gruppe verlassen, verlieren die Mitgliedschaft; neue Gruppenmitglieder werden nicht Teil des Projekts.",
  includeArchivedRecords: "Archivierte Einträge einbeziehen",
  recordsFromCompletedProjects: "Einträge abgeschlossener Projekte",
  theSpaceIsArchivedReadOnlySearch: "Der Bereich ist archiviert: nur Lesen. Die Suche findet seine Einträge nur, wenn „Archivierte Einträge einbeziehen“ ausgewählt ist.",
  unarchiveConfirm: ((value0: unknown): string => `Projekt aus dem Archiv wiederherstellen? ${value0}`)("Das Projekt wird wieder aktiv: Die Agenten der Mitglieder können hier schreiben, und die Suche findet seine Einträge."),
  archivedGroupsHint: "Solange das Projekt archiviert ist, können Sie Gruppen nur lösen. Personen, die eine Gruppe verlassen, verlieren die Mitgliedschaft; neue Gruppenmitglieder werden nicht Teil des Projekts. "
  + /* i18n */ "Solange das Unternehmensverzeichnis nicht antwortet, bleibt die Mitgliedschaft über Gruppen bestehen, bis die von der Administration festgelegte Frist ohne erfolgreiche Synchronisierung abläuft; danach wird sie entfernt, bis das Verzeichnis wieder antwortet.",
};

export const ARCHIVE_TEXT: Messages<typeof en.ARCHIVE_TEXT> = {

  archivedReadonly: "Nur Lesen: Sie können Einträge lesen, löschen und vor Agenten verbergen, aber nicht hinzufügen, verschieben oder Agenten zeigen.",

  trashArchived: "Der Bereich ist archiviert – hier können keine Einträge wiederhergestellt werden. Die verantwortliche Person oder die Administration muss ihn zuerst aus dem Archiv wiederherstellen.",

  openInArchive: "Der Bereich ist archiviert: Sie können einen Eintrag Agenten nur zeigen, wenn er ihnen erst nach der Archivierung des Bereichs verborgen wurde.",
};

export const TRANSFER_SPEC: Messages<typeof en.TRANSFER_SPEC> = {
  question: "Verantwortung für den Bereich übertragen?",
  change: "Die neue verantwortliche Person verwaltet Mitglieder, Gruppen von Mitarbeitenden und den Namen; Sie bleiben Mitglied.",
  undo: "Nur die neue verantwortliche Person oder die Administration kann die Verantwortung zurückgeben.",
  danger: true,
  ack: { label: "Ich verstehe: Ich werde Mitglied, und die neue verantwortliche Person verwaltet den Bereich" },
};
