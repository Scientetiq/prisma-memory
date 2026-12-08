// Skill installation errors in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  skillInstallInvalidArchiveAddressFormat: "skill-install: el formato de la dirección del archivo no es válido",
  skillInstallArchiveChecksumIsNot: "skill-install: la suma de comprobación del archivo no tiene el formato SHA-256",
  invalidLineBreakInConnectionParameters: "Salto de línea no válido en los parámetros de conexión",
};
