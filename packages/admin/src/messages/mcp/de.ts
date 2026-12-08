// MCP transport error texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  gatewayIsNotResponding: "Das Gateway antwortet nicht",
  theMemoryResponseWasInterruptedDuring: "Die Antwort des Gedächtnisses wurde während der Übertragung unterbrochen",
};
