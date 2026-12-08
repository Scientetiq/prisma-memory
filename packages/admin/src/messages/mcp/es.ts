// MCP connection messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  gatewayIsNotResponding: "La puerta de enlace no responde",
  theMemoryResponseWasInterruptedDuring: "Se interrumpió la transferencia de la respuesta de la memoria",
};
