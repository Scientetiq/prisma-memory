// Connect-with-sign-in texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  invalidLineBreakInConnectionParameters: "Ungültiger Zeilenumbruch in den Verbindungsparametern",
};
