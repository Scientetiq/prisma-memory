// The settings page texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  title: "Paramètres",
  lead: "Tous les paramètres de la mémoire sont enregistrés ici, dans la base de données, et non dans des fichiers ou des variables d’environnement. Les modifications s’appliquent sans redémarrage : la mémoire relit ses paramètres toutes les minutes.",
  ranking: "Classement et dictionnaire des sujets",
  anchors: "Ancres de confiance",
  loadWhat: "les paramètres",
  missingTitle: (n: number): string => `Des paramètres obligatoires sont manquants (${n}) :`,
  missingHint: ". Tant qu’ils sont vides, la mémoire est indisponible pour les collègues et leurs agents. Seule cette console reste ouverte.",
  sections: "Rubriques des paramètres",
  missingBadge: "Paramètres obligatoires manquants",
  unknownSection: "Cette rubrique des paramètres n’est pas encore connue de la console. Les libellés utilisent des noms techniques.",
  empty: "Cette rubrique ne contient pas encore de paramètres.",
  converter: "Convertisseur de documents",
  converterHint: "Connectez-vous avec le compte de service (identifiant et mot de passe du convertisseur ci-dessus) et vérifiez ses rôles : <upload>admin_upload</upload> et <export>export_manager</export> sont obligatoires. Enregistrez les paramètres avant de vérifier.",
  checkConverter: "Vérifier la connexion au convertisseur",
  checking: "Vérification…",
  converterCheckHint: "Cette vérification ne modifie rien : connexion, requête « qui suis-je », déconnexion. Le journal d’audit consigne la vérification sans les identifiants.",
};
