// The search result snippet labels in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const searchSnippet: Messages<typeof en.searchSnippet> = {
  meetingTranscript: (value0: unknown): string => `Transkript der Besprechung, ${value0}`,
  meetingTranscript2: "Transkript der Besprechung",
  fromAMeeting: (value0: unknown): string => `aus einer Besprechung, ${value0}`,
  workProfileWrittenByTheColleague: "Arbeitsprofil: von der Person selbst verfasst",
  fromTheColleagueDirectory: "aus dem Personenverzeichnis",
  p: (value0: unknown, value1: unknown): string => `S. ${value0}${value1}`,
  section: (value0: unknown): string => `Abschnitt „${value0}“`,
  fromADocument: (value0: unknown): string => `aus einem Dokument, ${value0}`,
  fromADocument2: "aus einem Dokument",
  addedByAnAiAgent: (value0: unknown): string => `von einem KI-Agenten hinzugefügt, ${value0}`,
  addedByAnAiAgent2: "von einem KI-Agenten hinzugefügt",
  generatedAutomatically: (value0: unknown): string => `automatisch erzeugt, ${value0}`,
  generatedAutomatically2: "automatisch erzeugt",
  similarityOfTheBestMatch: (value0: unknown): string => `Ähnlichkeit: ${value0} % des besten Treffers`,
};
