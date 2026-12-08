// The settings-section save texts in French. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const SETTINGS_SECTION_TEXT: Messages<typeof en.SETTINGS_SECTION_TEXT> = {
  unknownSection: (category: string): string => `La passerelle ne connaît pas la rubrique ${category}. Mettez à jour le schéma (contracts/schema) et redémarrez la passerelle`,
  stale: "Rien n’a été enregistré : des paramètres ont été modifiés dans une autre fenêtre. Rechargez la page et réessayez",
  staleFields: (labels: string): string => `Modifications dans une autre fenêtre : ${labels}`,
  fixFields: "Corrigez les champs en surbrillance. Rien n’a été enregistré",
  noChanges: "Aucune modification à enregistrer",
  notSavedFields: "Non enregistré : corrigez les champs en surbrillance",
  notSaved: (message: string): string => `Non enregistré : ${message}`,
  changed: (labels: string): string => `Modifications : ${labels}`,
  sessionsEnded: (label: string, n: number): string => `${label} : ${n} ; les paramètres de connexion ont changé, les personnes devront se reconnecter`,
  saved: (n: number): string => `${pluralOf("fr", n, { one: "Paramètre enregistré", other: "Paramètres enregistrés" })} : ${n}`,
};
