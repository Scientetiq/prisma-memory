// The upload API errors in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const UPLOAD_TEXT: Messages<typeof en.UPLOAD_TEXT> = {
  tooLarge: (max: number): string => `Le fichier dépasse ${max} Mo`,
  origin: "Les fichiers ne peuvent être importés que depuis les pages du portail",
  expired: "Votre session est terminée : connectez-vous à nouveau",
  formRequired: "Un formulaire contenant un fichier était attendu",
  fileRequired: "Aucun fichier n’a été fourni",
  invalidSpace: "Espace non valide",
  cannotWrite: "Vous ne pouvez pas écrire dans cet espace. Choisissez votre espace personnel ou un espace dont vous êtes propriétaire ou membre",
};
