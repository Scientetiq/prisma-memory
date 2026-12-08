// The administrator sessions texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const adminSessions: Messages<typeof en.adminSessions> = {
  signOut: "Se déconnecter partout", pending: "Fermeture des sessions…",
  question: "Se déconnecter sur cet appareil et sur tous les autres ?",
  acknowledge: "Je comprends que toutes mes sessions de la console vont se terminer, y compris celle-ci.",
  confirm: "Confirmez la fermeture de ces sessions.",
  failed: "La fermeture des sessions n’a pas pu être confirmée. Réessayez.",
  cancel: "Annuler", ended: "Session terminée.", end: "Terminer la session", endQuestion: "Terminer cette session d’administration ?",
  endAcknowledge: "Je comprends que cette session et ses sessions d’outils vont se terminer.",
  invalid: "Rechargez la liste et choisissez une session.", denied: "Seule l’équipe d’administration de la mémoire peut terminer la session d’une autre personne.",
  title: "Sessions d’administration", hint: "Sessions actives de la console. Terminer une session met aussi fin à ses sessions d’outils. Terminer la session d’une autre personne de l’équipe d’administration déclenche une alerte de niveau élevé.",
  empty: "Aucune session active.", loadFailed: "Impossible de charger les sessions d’administration. Rechargez la page pour réessayer.",
  listenerRequired: "La liste des sessions nécessite un écouteur d’administration distinct.",
  truncated: "Plus de sessions sont actives que la liste ne peut en afficher. Limitez la liste à une seule personne de l’équipe d’administration.",
  owner: "Administrateur", started: "Début", seen: "Dernière activité", expires: "Expire", address: "Adresse du client", method: "Méthode de connexion", action: "Action",
  current: "Cette session", tool: "Session d’outil", breakglass: "Accès d’urgence", unknown: "Inconnu",
  filter: "Filtrer", all: "Tous les administrateurs",
  methods: { sso: "Authentification unique", sso_webauthn: "Authentification unique et clé de sécurité", sso_breakglass: "Authentification unique, accès d’urgence", local: "Mot de passe", local_breakglass: "Mot de passe, accès d’urgence", tool: "Session d’outil" },
};
