// Emergency access page in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const REASONS: Messages<typeof en.REASONS> = {
    keys_lost: "clés de sécurité perdues", sso_down: "fournisseur d’identité indisponible", directory_down: "annuaire indisponible", incident: "incident", drill: "exercice",
};
export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  emergencyAccess: "Accès d’urgence",
  emergencyAccess2: "Accès d’urgence",
  openAnEmergencyAccessWindowOnTheVMFrom: "Ouvrez une fenêtre d’accès d’urgence sur le serveur depuis le bastion avec memory-admin-cli breakglass open : chaque dépositaire saisit à tour de rôle sa moitié de la clé. Tant que la fenêtre est ouverte, la connexion sans clé de sécurité n’est autorisée que pour la lecture et pour les actions qui restreignent l’accès. Ces sessions ne peuvent pas fournir de seconde signature. La fenêtre reste ouverte admin.breakglass_max_hours au plus (2 heures maximum) ; sa fermeture révoque toutes ses sessions.",
  emergencyAccessStatus: "état de l’accès d’urgence",
  window: "Fenêtre",
  tag1WindowOpenTag1Value2: "<tag1>Fenêtre ouverte</tag1>{value2}.",
  closesAutomaticallyValue1ToCloseItEarlierRunMemory: "Fermeture automatique : {value1}. Pour la fermer plus tôt, exécutez memory-admin-cli breakglass close sur le serveur.",
  windowClosed: "Fenêtre fermée.",
};
