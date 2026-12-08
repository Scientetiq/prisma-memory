// The workspace layout texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const layoutText: Messages<typeof en.layoutText> = {
  manager: "Führungskraft",
  employee: "Mitarbeitende",
  leavePreview: "Vorschau verlassen",
  workspace: "Arbeitsplatz",
  yourAgentConnectionExpiresSoonCheck: "<tag0>Die Verbindung Ihres Agenten läuft bald ab.</tag0> Prüfen Sie Ablaufdatum und Anmeldeschritte unter <tag1>„Agent verbinden“</tag1>. ",
  yourAgentKeyExpiresSoon: "Ihr Agentenschlüssel läuft bald ab",
  yourAgentKeysExpireSoon: (value0: string | number | null | undefined): string => `Ihre Agentenschlüssel laufen bald ab (${value0})`,
  validThrough: "{value0}„{value1}“ – gültig bis einschließlich <tag0/>",
  keysCannotBeExtendedIssueA: "Schlüssel können nicht verlängert werden: Stellen Sie unter <tag0>„Schlüssel und Agenten“</tag0> einen neuen aus und ersetzen Sie ihn im Agenten.",
  preview: "Vorschau",
  signOutOfTheWorkspace: "Vom Arbeitsplatz abmelden",
  ifThisContinuesContactTheAdministrator: "<tag0>{value0}</tag0> Wenn das Problem bestehen bleibt, wenden Sie sich an die Administration. <tag1/><tag2/>",
};
