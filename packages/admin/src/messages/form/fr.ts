// Form messages in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const FORM_TEXT: Messages<typeof en.FORM_TEXT> = {
 openAckMissing: "Confirmez votre accord : les fiches du projet seront lues par les agents IA des personnes qui participent",
 openAckNote: "Cochez « Je comprends… » à l’étape 2, ou choisissez « Personnes uniquement »",
};
