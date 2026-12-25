// The fixed words of a meeting's summary that the panel reads, in German. Same keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const frameWords: Messages<typeof en.frameWords> = {
  labelled: "{label}: {value}",
  outcome: "Ergebnis",
  actions: "Aufgaben und Vereinbarungen",
  dueInline: "Frist",
};
