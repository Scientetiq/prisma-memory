// The record view captions in German. Same constants and keys as en.ts.
import { RECORD_TYPE_TITLES } from "../labels/de";
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  parentCaption: (type: string, title: string | null, day: string | null): string => {
    const kind = type === "transcript" ? text.meeting : (RECORD_TYPE_TITLES[type] ?? type).replace(/^./, c => c.toUpperCase());
    return text.parentRecord(kind, title || text.untitled, day);
  },
  meetingBack: (title: string | null): string => text.meeting2(title || text.untitledParent),
  materialsBack: "← Meine Einträge",

  parentRecord: (kind: string, title: string, day: string | null): string => `${kind} „${title}“${day ? ` · ${day}` : ""}`,

  fromTheColleagueDirectory: "Aus dem Personenverzeichnis",
  generatedAutomaticallyFromAMeetingPlease: "Automatisch aus einer Besprechung erzeugt – bitte prüfen",
  generatedAutomaticallyFromADocumentPlease: "Automatisch aus einem Dokument erzeugt – bitte prüfen",
  meetingTranscript: "Transkript der Besprechung",
  uploadedAsAFile: "Als Datei hochgeladen",
  fromADocumentFolder: "Aus einem Dokumentordner",
  fromTheSourceSystem: "Aus dem Quellsystem",
  correctionBasedOnAPersonS: "Korrektur nach den Worten einer Person",
  aiAgentCorrection: "Korrektur durch einen KI-Agenten",
  writtenByAPerson: "Von einer Person geschrieben",
  generatedAutomaticallyPleaseCheck: "Automatisch erzeugt – bitte prüfen",
  uploadedByAnAiAgent: "Von einem KI-Agenten hochgeladen",
  writtenByAnAiAgent: "Von einem KI-Agenten geschrieben",
  untitled: "Ohne Titel",
  meeting: "Besprechung",
  meeting2: (value0: string | number | null | undefined): string => `← Besprechung „${value0}“`,
  meetingsWithMe: "← Besprechungen mit mir",
  record: "Eintrag",
  closedRecord: "Geschlossener Eintrag",
  you: (value0: string | number | null | undefined): string => `${value0} (Sie)`,
  generatedAutomaticallyFallback: "Automatisch erzeugt – bitte prüfen",
  writtenByAPersonFallback: "Von einer Person geschrieben",
  untitledParent: "Ohne Titel",
};
