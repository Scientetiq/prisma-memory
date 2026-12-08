// Preview messages in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const PREVIEW_TEXT: Messages<typeof en.PREVIEW_TEXT> = {
  previewDenied: "L’aperçu est en lecture seule",
  previewDeniedHint: "Dans l’aperçu, vous pouvez uniquement parcourir, rechercher et lire. Pour apporter des modifications, quittez l’aperçu et connectez-vous au portail avec votre propre compte.",
  bar: (persona: string, role: string): string => `Vous consultez en tant que ${persona} (${role}, profil de démonstration fictif). Lecture seule : vous ne pouvez ici ni enregistrer, importer ou supprimer des fiches, ni les montrer aux agents, ni générer de clés, ni modifier les membres.`,
};
