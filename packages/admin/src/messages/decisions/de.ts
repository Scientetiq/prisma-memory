// Decision-kind labels in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  decisions: "Entscheidungen",
  tasks: "Aufgaben",
  risksAndQuestions: "Risiken und Fragen",
  facts: "Fakten",
  other: "Sonstiges",
  whoDecided: "Entschieden von",
  whoDoesIt: "Zuständig",
  whoSaidIt: "Gesagt von",
};
