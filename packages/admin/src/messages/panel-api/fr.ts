// Panel API messages in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const TEXT: Messages<typeof en.TEXT> = {
  atMostCharacters: (value1: string | number | null | undefined): string => `${value1} caractères au maximum`,
  typeAtLeastCharacters: (value1: string | number | null | undefined): string => `Saisissez au moins ${value1} caractères`,
  suggestionsAreUnavailableInAuditorView: "Les suggestions ne sont pas disponibles en vue d’audit",
  yourPanelSessionHasEndedSignIn: "Votre session de la console est fermée : connectez-vous à nouveau",
};
