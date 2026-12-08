// Messages in the language of the current request, in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const STATUS_TEXT: Messages<typeof en.STATUS_TEXT> = {
  expired: "Votre session est terminée",
  idsRequired: "Aucun identifiant de fiche n’a été fourni",
  tooMany: (max: number): string => `Vous pouvez demander au plus ${max} fiches à la fois`,
};
