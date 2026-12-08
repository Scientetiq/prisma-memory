// Decision and task labels in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  decisions: "Decisiones",
  tasks: "Tareas",
  risksAndQuestions: "Riesgos y preguntas",
  facts: "Hechos",
  other: "Otros",
  whoDecided: "Quién decidió",
  whoDoesIt: "Quién se encarga",
  whoSaidIt: "Quién lo dijo",
};
