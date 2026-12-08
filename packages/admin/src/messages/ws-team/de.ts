// The team page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const texts: Messages<typeof en.texts> = {
  metadataTitle: "Mein Team",
  myTeam2: "Mein Team",
  spacesAndProjects: "Bereiche und Projekte",
  myTeams: "Meine Teams",
  teamSpacesYouManageRecordsMembersAnd: "Teambereiche, die Sie verwalten: Einträge, Mitglieder und Einstellungen finden Sie auf der Seite des jeweiligen Bereichs.",
  youAreACompanyKnowledgeCurator: "Sie gehören zur Kuration von „Unternehmenswissen“.",
  youAreACurator2: "Sie gehören zur Kuration",
  youDoNotOwnAnyTeamLine: "Sie sind für keinen Teambereich verantwortlich: Einen Teambereich übernimmt die Führungskraft der Abteilung oder eine von der Administration bestimmte Person. Ihre Projekte finden Sie unter „Bereiche und Projekte“.",
  youAreACuratorLine: "<tag1/>Sie gehören zur Kuration",
  recordsAwaitingACuratorSDecisionLine: "{value1} – Einträge, die auf die Entscheidung der Kuration warten<tag1/>",
};
