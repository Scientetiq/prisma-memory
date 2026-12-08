// The connect-with-sign-in texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  invalidLineBreakInConnectionParameters: "Saut de ligne non valide dans les paramètres de connexion",
};
