// The "needs attention" messages in German. Same constants and keys as en.ts.
import { formatCount } from "../../i18n/format";

import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const ATTENTION_TEXT: Messages<typeof en.ATTENTION_TEXT> = {
  report: "Bericht",
  noLogin: "Es ist keine Anmeldemethode eingerichtet: Niemand kann auf den Arbeitsplatz zugreifen",
  ldap: "Anmeldung und LDAP",
  sso: "Single Sign-on",
  missing: (missing: readonly string[]): string => `Pflichteinstellungen fehlen (${missing.length}): ${missing.join(", ")}`,
  groupBinds: "Gruppenbindungen im Bericht",
  groupSyncFailed: "Abgleich der Verzeichnisgruppen fehlgeschlagen: Das Verzeichnis hat nicht geantwortet, daher wurden Gruppenmitgliedschaften nicht geändert",
  operator: (u: { login: string; person: string | null }): string => `${u.person ? `Die Person hinter ${u.login} ist inaktiv` : `${u.login} ist keine Person zugeordnet`}: Erweiterter Zugriff auf das gesamte Gedächtnis (Stufe 5) kann nicht erteilt werden`,
  assign: "zuweisen",
  orgNoOwner: "Unternehmenswissen hat keine verantwortliche Person: Niemand kann seine Einträge löschen oder hochstufen",
  assignSpaces: "unter „Bereiche“ zuweisen",
  leftoversFailed: "Die Bereinigung von Testdaten wurde nach einem Fehler angehalten – Löschen und Archivieren sind pausiert",
  deletion: (count: number): string => `Besprechungen, deren Löschung Teilnehmende beantragt haben: ${formatCount(count)}`,
  deletionRequests: "Löschanträge",
  openNew: (openNew: number): string => `Neue offene Bereiche in den letzten 24 Stunden: ${formatCount(openNew)} – Cloud-Agenten der Teilnehmenden können deren Einträge lesen`,
  orphans: (orphans: number): string => `Bereiche ohne aktive verantwortliche Person: ${formatCount(orphans)} – die Person ist ausgeschieden oder deaktiviert; weisen Sie eine neue zu`,
  noHead: (noHead: number): string => `Abteilungen ohne aktive Führungskraft oder zugewiesene verantwortliche Person: ${formatCount(noHead)} – vorerst kann nur die Administration ihre Bereiche verwalten. Geben Sie Führungskräfte in der Personalliste an oder weisen Sie verantwortliche Personen für Bereiche zu`,
  staleTest: (staleTest: number): string => `Testkonten, die länger als einen Tag aktiv sind: ${formatCount(staleTest)} – ein Test hat nicht hinter sich aufgeräumt. Deaktivieren Sie jedes Konto auf der Seite der Person`,
  testPeople: "Personen: Testkonten",
  keptTest: (keptTest: number): string => `Noch aktive Testbereiche: ${formatCount(keptTest)} – Kolleginnen und Kollegen oder ein Dienst nutzen sie; entscheiden Sie, was damit geschehen soll`,
  markedStaff: (markedStaff: number): string => `Als Test markierte Personen mit Nicht-Test-Adresse: ${formatCount(markedStaff)} – prüfen Sie, ob es echte Kolleginnen und Kollegen sind`,
  failedCheck: (title: string, detail: string): string => `Prüfung „${title}“ fehlgeschlagen${detail ? `: ${detail}` : ""}`,
};
