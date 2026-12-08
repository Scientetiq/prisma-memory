// The skill install error texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  skillInstallInvalidArchiveAddressFormat: "skill-install : format d’adresse d’archive non valide",
  skillInstallArchiveChecksumIsNot: "skill-install : la somme de contrôle de l’archive n’est pas du SHA-256",
  invalidLineBreakInConnectionParameters: "Retour à la ligne non valide dans les paramètres de connexion",
};
