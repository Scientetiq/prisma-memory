// The team page texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const texts: Messages<typeof en.texts> = {
  metadataTitle: "Mon équipe",
  myTeam2: "Mon équipe",
  spacesAndProjects: "Espaces et projets",
  myTeams: "Mes équipes",
  teamSpacesYouManageRecordsMembersAnd: "Espaces d’équipe que vous gérez : les fiches, les membres et les paramètres se trouvent sur la page de chaque espace.",
  youAreACompanyKnowledgeCurator: "Vous êtes responsable des connaissances de l’entreprise.",
  youAreACurator2: "Vous êtes responsable des connaissances",
  youDoNotOwnAnyTeamLine: "Vous n’êtes propriétaire d’aucun espace d’équipe : un espace d’équipe appartient à un responsable de département ou à une personne désignée par l’équipe d’administration. Vos projets sont dans « Espaces et projets ».",
  youAreACuratorLine: "<tag1/>Vous êtes responsable des connaissances",
  recordsAwaitingACuratorSDecisionLine: "{value1} : fiches en attente d’une décision des responsables des connaissances<tag1/>",
};
