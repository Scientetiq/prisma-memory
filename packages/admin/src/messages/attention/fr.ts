import { formatCount } from "../../i18n/format";
// The attention list in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const ATTENTION_TEXT: Messages<typeof en.ATTENTION_TEXT> = {
  report: "rapport",
  noLogin: "Aucune méthode de connexion n’est configurée : personne ne peut accéder au portail",
  ldap: "Connexion et LDAP",
  sso: "Authentification unique",
  missing: (missing: readonly string[]): string => `Paramètres obligatoires manquants (${missing.length}) : ${missing.join(", ")}`,
  groupBinds: "liaisons de groupes dans le rapport",
  groupSyncFailed: "Échec de la synchronisation des groupes de l’annuaire : l’annuaire n’a pas répondu, les appartenances aux groupes n’ont pas été modifiées",
  operator: (u: { login: string; person: string | null }): string => `${u.person ? `La personne liée à ${u.login} est inactive` : `Aucune personne n’est attribuée à ${u.login}`} : l’accès étendu à toute la mémoire (niveau 5) ne peut pas être accordé`,
  assign: "attribuer",
  orgNoOwner: "L’espace « Connaissances de l’entreprise » n’a pas de propriétaire : personne ne peut supprimer ni promouvoir ses fiches",
  assignSpaces: "attribuer dans « Espaces »",
  leftoversFailed: "Le nettoyage des données de test s’est arrêté après une erreur : suppression et archivage suspendus",
  deletion: (count: number): string => `Réunions dont la suppression a été demandée : ${formatCount(count)}`,
  deletionRequests: "demandes de suppression",
  openNew: (openNew: number): string => `Nouveaux espaces ouverts au cours des dernières 24 h : ${formatCount(openNew)} ; les agents cloud de leurs membres peuvent lire leurs fiches`,
  orphans: (orphans: number): string => `Espaces sans propriétaire actif : ${formatCount(orphans)} ; la personne propriétaire a quitté l’entreprise ou son compte est désactivé ; désignez-en une autre`,
  noHead: (noHead: number): string => `Départements sans responsable actif ni propriétaire désigné : ${formatCount(noHead)} ; pour l’instant, seule l’équipe d’administration de la mémoire peut gérer leurs espaces. Indiquez les responsables dans la liste du personnel ou désignez des propriétaires d’espaces`,
  staleTest: (staleTest: number): string => `Comptes de test actifs depuis plus d’un jour : ${formatCount(staleTest)} ; un test n’a pas fait le ménage derrière lui. Désactivez chaque compte depuis la page de la personne`,
  testPeople: "Personnes : comptes de test",
  keptTest: (keptTest: number): string => `Espaces de test encore actifs : ${formatCount(keptTest)} ; des collègues ou un service les utilisent ; décidez de leur sort`,
  markedStaff: (markedStaff: number): string => `Personnes marquées comme test avec une adresse hors test : ${formatCount(markedStaff)} ; vérifiez s’il s’agit de vrais collègues`,
  failedCheck: (title: string, detail: string): string => `Échec de la vérification « ${title} »${detail ? ` : ${detail}` : ""}`,
};
