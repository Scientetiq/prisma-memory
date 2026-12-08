// Admin API interface messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const TEXT: Messages<typeof en.TEXT> = {
  atMostCharacters: (value1: string | number | null | undefined): string => `Límite de caracteres: ${value1}`,
  typeAtLeastCharacters: (value1: string | number | null | undefined): string => `Introduce texto (mínimo de caracteres: ${value1})`,
  suggestionsAreUnavailableInAuditorView: "Las sugerencias no están disponibles en la vista de auditoría",
  yourPanelSessionHasEndedSignIn: "La sesión del panel ha terminado. Inicia sesión de nuevo",
};
