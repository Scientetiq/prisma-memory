// The emergency access page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const REASONS: Messages<typeof en.REASONS> = {
    keys_lost: "Sicherheitsschlüssel verloren", sso_down: "Identitätsanbieter nicht erreichbar", directory_down: "Verzeichnis nicht erreichbar", incident: "Vorfall", drill: "Übung",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  emergencyAccess: "Notfallzugriff",
  emergencyAccess2: "Notfallzugriff",
  openAnEmergencyAccessWindowOnTheVMFrom: "Öffnen Sie ein Fenster für den Notfallzugriff auf dem Server vom Bastion-Host aus mit memory-admin-cli breakglass open: Die verwahrenden Personen geben nacheinander jeweils ihre Hälfte des Schlüssels ein. Solange das Fenster offen ist, ist die Anmeldung ohne Sicherheitsschlüssel nur zum Lesen und für Aktionen erlaubt, die den Zugriff einschränken. Diese Sitzungen können keine Gegenzeichnung geben. Das Fenster dauert höchstens admin.breakglass_max_hours (bis zu 2 Stunden); beim Schließen werden alle seine Sitzungen widerrufen.",
  emergencyAccessStatus: "Status des Notfallzugriffs",
  window: "Fenster",
  tag1WindowOpenTag1Value2: "<tag1>Fenster offen</tag1>{value2}.",
  closesAutomaticallyValue1ToCloseItEarlierRunMemory: "Schließt sich automatisch: {value1}. Um es früher zu schließen, führen Sie auf dem Server memory-admin-cli breakglass close aus.",
  windowClosed: "Fenster geschlossen.",
};
