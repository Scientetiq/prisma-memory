// The record view texts in French. Same constants and keys as en.ts.
import { RECORD_TYPE_TITLES } from "../labels/fr";
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  parentCaption: (type: string, title: string | null, day: string | null): string => {
    const kind = type === "transcript" ? text.meeting : (RECORD_TYPE_TITLES[type] ?? type).replace(/^./, c => c.toUpperCase());
    return text.parentRecord(kind, title || text.untitled, day);
  },
  meetingBack: (title: string | null): string => text.meeting2(title || text.untitledParent),
  materialsBack: "← Mes fiches",

  parentRecord: (kind: string, title: string, day: string | null): string => `${kind} « ${title} »${day ? ` · ${day}` : ""}`,

  fromTheColleagueDirectory: "Issue de l’annuaire des collègues",
  generatedAutomaticallyFromAMeetingPlease: "Générée automatiquement à partir d’une réunion : à vérifier",
  generatedAutomaticallyFromADocumentPlease: "Générée automatiquement à partir d’un document : à vérifier",
  meetingTranscript: "Transcription de réunion",
  uploadedAsAFile: "Importée sous forme de fichier",
  fromADocumentFolder: "Issue d’un dossier de documents",
  fromTheSourceSystem: "Issue du système source",
  correctionBasedOnAPersonS: "Correction fondée sur les propos d’une personne",
  aiAgentCorrection: "Correction d’un agent IA",
  writtenByAPerson: "Rédigée par une personne",
  generatedAutomaticallyPleaseCheck: "Générée automatiquement : à vérifier",
  uploadedByAnAiAgent: "Importée par un agent IA",
  writtenByAnAiAgent: "Rédigée par un agent IA",
  untitled: "Sans titre",
  meeting: "Réunion",
  meeting2: (value0: string | number | null | undefined): string => `← Réunion « ${value0} »`,
  meetingsWithMe: "← Mes réunions",
  record: "Fiche",
  closedRecord: "Fiche fermée",
  you: (value0: string | number | null | undefined): string => `${value0} (vous)`,
  generatedAutomaticallyFallback: "Générée automatiquement : à vérifier",
  writtenByAPersonFallback: "Rédigée par une personne",
  untitledParent: "Sans titre",
};
