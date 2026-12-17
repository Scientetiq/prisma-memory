// The activity page of the workspace in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const pageText: Messages<typeof en.pageText> = {
  myActions: "Meine Aktivitäten",
  automatic: "automatisch",
  theWorkspaceLoadedThisAutomaticallyWhen: "Der Arbeitsplatz hat dies beim Öffnen einer Seite automatisch geladen – es war keine Aktion einer Person oder eines Agenten.",
  whatYouAndYourAgentsDid: "Was Sie und Ihre Agenten in Ihrem Auftrag getan haben. Anfragetexte und Inhalte von Einträgen werden hier nie angezeigt.",
  whatToShow: "Was angezeigt wird",
  whoseActions: "Aktionen von",
  actionType: "Aktionstyp",
  auditLog: "Audit-Protokoll",
  noMoreActions: "Keine weiteren Aktionen.",
  noMatchingActions: "Keine passenden Aktionen.",
  showHighlights: "Wichtiges anzeigen",
  noActionsYetUploadAFile: "Noch keine Aktionen: Laden Sie eine Datei hoch oder verbinden Sie einen Agenten – seine Aktionen erscheinen hier.",
  connectAnAgent: "<tag0/>Agent verbinden",
  pages: "Seiten",
  backToTheStart: "← zurück zum Anfang",
  earlier: "früher →",
  records: "Einträge: {value0}",
  last: "{value0}, zuletzt – ",
  details: "Details",
  tool: "Werkzeug",
  program: "Agent",
  sourceTheProgramSuppliesItsOwn: (value0: string | number | null | undefined): string => `Quelle: ${value0}. Der Agent liefert seinen Namen selbst – das hat keinen Einfluss auf den Zugriff.`,
  results: "Ergebnisse",
  quotedTitle: (value0: string | number | null | undefined): string => `„${value0}“`,
};
