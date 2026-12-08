// The search snippet labels in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const searchSnippet: Messages<typeof en.searchSnippet> = {
  meetingTranscript: (value0: unknown): string => `transcription de réunion, ${value0}`,
  meetingTranscript2: "transcription de réunion",
  fromAMeeting: (value0: unknown): string => `issu d’une réunion, ${value0}`,
  workProfileWrittenByTheColleague: "profil professionnel rédigé par la personne",
  fromTheColleagueDirectory: "issu de l’annuaire des collègues",
  p: (value0: unknown, value1: unknown): string => `p. ${value0}${value1}`,
  section: (value0: unknown): string => `section « ${value0} »`,
  fromADocument: (value0: unknown): string => `issu d’un document, ${value0}`,
  fromADocument2: "issu d’un document",
  addedByAnAiAgent: (value0: unknown): string => `ajouté par un agent IA, ${value0}`,
  addedByAnAiAgent2: "ajouté par un agent IA",
  generatedAutomatically: (value0: unknown): string => `généré automatiquement, ${value0}`,
  generatedAutomatically2: "généré automatiquement",
  similarityOfTheBestMatch: (value0: unknown): string => `Similarité : ${value0} % de la meilleure correspondance`,
};
