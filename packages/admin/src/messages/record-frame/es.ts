// The fixed words of a meeting's summary that the panel reads, in Spanish. Same keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const frameWords: Messages<typeof en.frameWords> = {
  labelled: "{label}: {value}",
  outcome: "Resultado",
  actions: "Tareas y acuerdos",
  dueInline: "plazo",
};
