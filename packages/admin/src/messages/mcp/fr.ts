// The MCP error texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  gatewayIsNotResponding: "La passerelle ne répond pas",
  theMemoryResponseWasInterruptedDuring: "La réponse de la mémoire a été interrompue pendant le transfert",
};
