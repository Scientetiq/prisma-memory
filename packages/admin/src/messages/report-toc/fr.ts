// The report table of contents in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const tocText: Messages<typeof en.tocText> = {
  processing: "Traitement",
  byRecordType: "Par type de fiche",
  nightProcessing: "Traitement nocturne",
  quoteVerifier: "Vérificateur de citations",
  projectLinks: "Liens de projet",
  occurredAtTimesSavedBeforeTheFix: "Heures « Survenu à » enregistrées avant la correction",
  searchAndAdoption: "Recherche et adoption",
  weeklySearchQuality: "Qualité hebdomadaire de la recherche",
  adoption: "Adoption",
  accessAndRoles: "Accès et rôles",
  broadRoleAssignments: "Attributions de rôles étendues",
  accessOnBehalfOfPeople: "Accès au nom de personnes",
  extendedAccessAndOpenRecords: "Accès étendu et fiches ouvertes",
  keyProgramAndReportedClient: "Application de la clé et client déclaré",
  aDGroupBindings: "Liaisons de groupes AD",
  aDGroupSync: "Synchronisation des groupes AD",
  openCheck: "Contrôle avant ouverture",
  openCheck2: "Contrôle avant ouverture",
  companyKnowledgeCuratorReview: "Connaissances de l’entreprise : examen par les responsables des connaissances",
  spaceNamesWithFindings: "Noms d’espaces avec détections",
  spaces: "Espaces",
  newSpaces: "Nouveaux espaces",
  spacesWithoutAnActiveOwner: "Espaces sans propriétaire actif",
  departmentsWithoutAnActiveHead: "Départements sans responsable actif",
  departedEmployees: "Personnes ayant quitté l’entreprise",
  departedEmployeesWithoutACustodian: "Personnes ayant quitté l’entreprise, sans dépositaire",
  custodiansAssignedOutsideTheOrgTable: "Dépositaires désignés hors de l’organigramme",
  meetingsNotTransferringToTheCustodian: "Réunions non transmises au dépositaire",
  custodianIsTheMemoryAdministrator: "Dépositaire : une personne de l’équipe d’administration",
  backups: "Sauvegardes",
  serverBackups: "Sauvegardes du serveur",
  testData: "Données de test",
  testLeftovers: "Restes de test",
  permanentTestCleanup: "Nettoyage définitif des données de test",
  needsAction: (value1: string | number): string => `action requise (${value1})`,
  allClear: "tout est en ordre",
  countsAllAccountsIncludingTestAccounts: "Compte tous les comptes, y compris les comptes de test.",
  countsAllAccountsIncludingTestAccountsAs: "Compte tous les comptes, y compris les comptes de test, comme demandé dans l’adresse de la page.",
  countsEmployeesExcludingTestAccountsAndRole: "Compte les membres du personnel, hors comptes de test et aperçus de rôles.",
};

export const REPORT_TOC_TEXT: Messages<typeof en.REPORT_TOC_TEXT> = {
  funnelEmptyCatalog: "Le répertoire du personnel n’a pas été chargé. Les étapes d’adoption seront calculées après l’import d’un organigramme ou les premières connexions du personnel.",
};
