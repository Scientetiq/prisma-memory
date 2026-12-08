// Space group titles in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const spaces: Messages<typeof en.spaces> = {
  personalAndCompanyWide: "Persönlich und unternehmensweit",
  departmentAndTeams: "Abteilung und Teams",
  projects: "Projekte",
  myTeam: "Mein Team",
  myTeams: "Meine Teams",
};

export const MONTHS: Messages<typeof en.MONTHS> = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"] as const;

export const PROJECT_TAB_TITLES: Messages<typeof en.PROJECT_TAB_TITLES> = { overview: "Übersicht", records: "Einträge", members: "Mitglieder", repo: "Entwicklung", settings: "Einstellungen" };
