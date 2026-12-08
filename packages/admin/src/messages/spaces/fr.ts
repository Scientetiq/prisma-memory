// The space groups, months and project tabs in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const spaces: Messages<typeof en.spaces> = {
  personalAndCompanyWide: "Pour moi et pour toute l’entreprise",
  departmentAndTeams: "Département et équipes",
  projects: "Projets",
  myTeam: "Mon équipe",
  myTeams: "Mes équipes",
};

export const MONTHS: Messages<typeof en.MONTHS> = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

export const PROJECT_TAB_TITLES: Messages<typeof en.PROJECT_TAB_TITLES> = { overview: "Vue d’ensemble", records: "Fiches", members: "Membres", repo: "Développement", settings: "Paramètres" };
