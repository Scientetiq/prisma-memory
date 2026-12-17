// The emergency access page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const REASONS: Messages<typeof en.REASONS> = {
    keys_lost: "Sicherheitsschlüssel verloren", sso_down: "Identitätsanbieter nicht erreichbar", directory_down: "Verzeichnis nicht erreichbar", incident: "Vorfall", drill: "Übung",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  emergencyAccess: "Notfallzugriff",
  emergencyAccess2: "Notfallzugriff",
  openAnEmergencyAccessWindowOnTheVMFrom: "Der Notfallzugriff setzt eine dafür eingerichtete Installation voraus. Das Skript deploy/bin/memory-admin kann kein Fenster öffnen, wenn admin.bastion_cidrs gesetzt ist oder die Anker gelten. Wo der Notfallzugriff eingerichtet ist und der Aufruf die Prüfung der Quelladresse besteht, lautet die Syntax memory-admin breakglass open --reason <reason>; <reason> ist einer der Werte keys_lost, sso_down, directory_down, incident, drill. Die verwahrenden Personen geben nacheinander jeweils ihre Hälfte des Schlüssels ein. Solange das Fenster offen ist, ist die Anmeldung ohne Sicherheitsschlüssel nur zum Lesen und für Aktionen erlaubt, die den Zugriff einschränken. Diese Sitzungen können keine Gegenzeichnung geben. Das Fenster dauert höchstens admin.breakglass_max_hours (bis zu 2 Stunden); beim Schließen werden alle seine Sitzungen widerrufen.",
  emergencyAccessStatus: "Status des Notfallzugriffs",
  window: "Fenster",
  tag1WindowOpenTag1Value2: "<tag1>Fenster offen</tag1>{value2}.",
  closesAutomaticallyValue1ToCloseItEarlierRunMemory: "Schließt sich automatisch: {value1}. Um es früher zu schließen, führen Sie auf dem Server memory-admin breakglass close aus.",
  windowClosed: "Fenster geschlossen.",
};
