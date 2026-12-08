// German texts of ../personal-admins.ts.
import { overlay } from "@memory/shared/i18n-overlay";
import type { PERSONAL_ADMIN } from "../personal-admins.ts";

export default overlay<typeof PERSONAL_ADMIN>()({
  confirmed: "Persönlicher Administrator bestätigt: {login} ({how})",
  ended: "Persönlicher Administrator beendet: {login} ({how})",
  viaCli: "über die Befehlszeile des Servers",
  viaPanel: "im Admin-Bereich durch {by}",
  directoryOff:
    "Das Verzeichnis wurde ausgeschaltet{who}: ab jetzt wird ein persönlicher Administrator auf dem Server bestätigt (memory-admin personal-admin confirm)",
  outsideFactorReset:
    "Der zweite Faktor für die Anmeldung von außen von {login} wurde über die Befehlszeile des Servers zurückgesetzt; beendete Sitzungen der Person von außen: {revoked}",
});
