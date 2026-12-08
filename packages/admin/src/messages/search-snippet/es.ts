// Search snippets in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const searchSnippet: Messages<typeof en.searchSnippet> = {
  meetingTranscript: (value0: unknown): string => `transcripción de la reunión, ${value0}`,
  meetingTranscript2: "transcripción de la reunión",
  fromAMeeting: (value0: unknown): string => `de una reunión, ${value0}`,
  workProfileWrittenByTheColleague: "perfil profesional: escrito por la propia persona",
  fromTheColleagueDirectory: "del directorio de colegas",
  p: (value0: unknown, value1: unknown): string => `página ${value0}${value1}`,
  section: (value0: unknown): string => `sección «${value0}»`,
  fromADocument: (value0: unknown): string => `de un documento, ${value0}`,
  fromADocument2: "de un documento",
  addedByAnAiAgent: (value0: unknown): string => `añadido por un agente de IA, ${value0}`,
  addedByAnAiAgent2: "añadido por un agente de IA",
  generatedAutomatically: (value0: unknown): string => `generado automáticamente, ${value0}`,
  generatedAutomatically2: "generado automáticamente",
  similarityOfTheBestMatch: (value0: unknown): string => `Similitud de la mejor coincidencia: ${value0} %`,
};
