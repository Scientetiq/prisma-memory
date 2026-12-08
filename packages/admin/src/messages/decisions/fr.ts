// The decision and task kinds in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  decisions: "Décisions",
  tasks: "Tâches",
  risksAndQuestions: "Risques et questions",
  facts: "Faits",
  other: "Autres",
  whoDecided: "Qui a décidé",
  whoDoesIt: "Qui s’en charge",
  whoSaidIt: "Qui l’a dit",
};
