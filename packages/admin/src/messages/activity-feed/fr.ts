// The activity feed in French. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import * as en from "./en";
export const text: Messages<typeof en.text> = {
  highlights: "Temps forts",
  agents: "Agents",
  me: "Moi",
  all: "Tout",
  records: "Fiches",
  search: "Recherche",
  deletions: "Suppressions",
  errors: "Erreurs",
  yourAgent: "Votre agent",
  you: "Vous",
  onYourBehalf: "en votre nom",
  administratorInViewAsMode: "Équipe d’administration en mode « Voir en tant que »",
  actorService: "Service",
  actorMemory: "Mémoire",
  actorAdministrator: "Équipe d’administration",
  actorOrgCurator: "Responsable des connaissances",
  actorColleague: "Collègue",
  actorMeetingParticipant: "Personne participant à la réunion",
  actorSpaceOwner: "Propriétaire de l’espace",
  actorSpaceMember: "Membre de l’espace",
  actorColleagueProposal: "Collègue (proposition)",
  and: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0} et ${value1}`,
  fileSavedAgentsCannotSeeIt: (value0: string | number | null | undefined): string => `fichier enregistré. Les agents ne peuvent pas encore le voir : le contrôle avant ouverture a détecté ${value0}`,
  record: "fiche",
  untitled: "sans titre",
  agentRequest: "requête d’agent",
  workspaceAction: "action dans le portail",
  serviceRequest: "requête de service",
  shown: (value0: string | number | null | undefined): string => `affiché : ${value0}`,
  actionsRows: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `actions : ${value0}, lignes : ${value1}`,
  inOneMinute: "en une minute",
  moreRecords: (n: number): string => pluralOf("fr", n, { one: `et ${n} autre fiche`, other: `et ${n} autres fiches` }),
  goneRecords: (n: number): string => n === 1 ? "fiche indisponible ou supprimée" : `${n} fiches indisponibles ou supprimées`,
  minutesSpan: (n: number): string => `en ${n} ${pluralOf("fr", n, { one: "minute", other: "minutes" })}`,
  hoursSpan: (n: number): string => `en ${n} ${pluralOf("fr", n, { one: "heure", other: "heures" })}`,
  daysSpan: (n: number): string => `en ${n} ${pluralOf("fr", n, { one: "jour", other: "jours" })}`,
  repeats: (n: number, span: string): string => `${n} fois ${span}`,
};


export const FEED_EVENT: Messages<typeof en.FEED_EVENT> = {
  read: "lecture", search: "recherche", list: "consultation d’une liste", write: "enregistrement", promote: "déplacement entre espaces",
  open: "ouverture aux agents", forget: "suppression", extended_key_use: "lecture d’une fiche fermée par un agent avec accès étendu",
  t1_fallback: "réponse avec certaines vérifications omises", confirmation: "confirmation", admin: "gestion des clés et des connexions", processing: "traitement par la mémoire",
  auth_failure: "refus : clé non acceptée", rate_limited: "refus : requêtes trop fréquentes", class_move: "changement d’accès", purge: "nettoyage", directory: "recherche de collègues",
  external: "accès externe",
};

export const REFUSED_TOOL_PLAIN: Messages<typeof en.REFUSED_TOOL_PLAIN> = {
  memory_search: "recherche", memory_read: "lecture d’une fiche", memory_list: "consultation d’une liste", memory_me: "votre profil",
  memory_remember: "enregistrement d’une fiche", memory_upload: "import d’un fichier", memory_meeting_upload: "import d’une réunion",
  memory_process_now: "traitement d’une fiche", memory_space_create: "création d’un projet", memory_project_create: "création d’un espace de projet", memory_space_add_member: "invitation d’un collègue",
  memory_space_remove_member: "retrait d’un collègue", memory_promote: "déplacement d’une fiche", memory_open: "ouverture d’une fiche aux agents",
  memory_close: "masquage d’une fiche aux agents", memory_delete: "suppression d’une fiche", memory_correct: "correction d’une fiche",
  memory_plan: "modification groupée", memory_apply: "modification groupée",
};
