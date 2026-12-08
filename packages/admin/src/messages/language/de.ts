// The language switch in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const language: Messages<typeof en.language> = {
  name: "Deutsch",
  label: "Sprache der Oberfläche",
};
