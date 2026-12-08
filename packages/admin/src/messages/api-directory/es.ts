// The directory API messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const DIRECTORY_TEXT: Messages<typeof en.DIRECTORY_TEXT> = {
  expired: "Tu sesión ha terminado. Inicia sesión de nuevo",
  tooShort: (min: number): string => `Mínimo de caracteres: ${min}`,
  tooLong: (max: number): string => `Máximo de caracteres: ${max}`,
};
