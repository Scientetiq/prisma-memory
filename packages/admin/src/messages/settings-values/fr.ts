// The settings value validation texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const SETTINGS_VALUES_TEXT: Messages<typeof en.SETTINGS_VALUES_TEXT> = {
  numberRequired: "Saisissez un nombre",
  booleanRequired: "Choisissez « activé » ou « désactivé »",
  invalidJson: (message: string): string => `JSON non valide : ${message}`,
  arrayRequired: "Tableau JSON attendu : [ … ]",
  objectRequired: "Objet JSON attendu : { … }",
  secretEdgeSpaceHint: "Le mot de passe commence ou se termine par une espace. Il sera enregistré tel que saisi.",
  changedInOtherWindow: "Ce paramètre a été modifié dans une autre fenêtre. Actualisez la page",
  clearKeyQuestion: (key: string, dirty: boolean): string => `Effacer la clé « ${key} » ? La mémoire cessera de fonctionner pour tous les collègues et leurs agents jusqu’à la saisie d’une nouvelle clé. La console n’affiche pas les clés : il faudra la clé elle-même pour rétablir le service.${dirty ? " Les modifications non enregistrées des autres champs de cette catégorie seront perdues." : ""}`,
  emptiedQuestion: (keys: string[]): string => `${keys.length === 1 ? `Le paramètre obligatoire « ${keys[0]} » est vide.` : `Des paramètres obligatoires sont vides : ${keys.map((k) => `« ${k} »`).join(", ")}.`} Enregistrer maintenant arrêtera la mémoire pour tous les collègues et leurs agents jusqu’à la saisie de nouvelles valeurs. Enregistrer avec une valeur vide ?`,
  requiredEmptyError: "Paramètre obligatoire : une valeur vide arrêtera la mémoire pour tout le monde. Saisissez une valeur. L’effacer exige une confirmation.",
  changedElsewhere: "le paramètre a été modifié dans un autre onglet. Actualisez la page et réessayez",
};
