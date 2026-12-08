// German texts of the refusals of assigning a custodian to a former employee (table ../custody.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { CUSTODY } from "../custody.ts";

export default overlay<typeof CUSTODY>()({
  personMissing: "Diese Person gibt es nicht.",
  personActive: "Diese Person arbeitet aktiv im Unternehmen. Eine verwahrende Person wird nur für ausgeschiedene Personen bestimmt.",
  personDemo: "Für eine Demo-Person der Musterumgebung kann keine verwahrende Person bestimmt werden.",
  nothingToKeep:
    "Diese Person hat keine eigenen Einträge oder Besprechungen, deshalb ist keine verwahrende Person nötig.",
  custodianMissing: "Diese Person gibt es nicht.",
  custodianInactive: "Die verwahrende Person muss aktiv im Unternehmen arbeiten.",
  custodianSelf: "Die ausgeschiedene Person kann nicht ihre eigene verwahrende Person sein.",
  custodianOperator:
    "Sie können sich nicht selbst als verwahrende Person bestimmen. Die Administration des Gedächtnisses liest keine Einträge von Mitarbeitenden.",
  operatorUnlinked:
    "Weisen Sie sich unter „Admin-Zugriff“ aus, damit das Gedächtnis prüfen kann, dass Sie eine andere Person als verwahrende Person bestimmen.",
  custodianCircle:
    "Bestimmen Sie für ein Testkonto ein Testkonto als verwahrende Person und für eine Person aus dem Unternehmen eine Person aus dem Unternehmen.",
  reasonNeeded:
    "Geben Sie einen Grund an, denn Sie bestimmen eine andere Person als die Führungskraft in der Organisationstabelle.",
  reasonLateManager:
    "Geben Sie einen Grund an, zum Beispiel „Führungskraft nach dem Ausscheiden der Person eingetragen“. Die E-Mail-Adresse dieser Führungskraft ist im Gedächtnis erst nach dem Ausscheiden der Person aufgetaucht, deshalb erfolgt die Zuordnung von Hand.",
  reasonLength: "Der Grund muss 3 bis 200 Zeichen lang sein.",
  held_refused: "Diese Besprechung lässt sich nicht endgültig löschen: Sie wurde Ihnen von einer ausgeschiedenen Person übertragen, und deren Einträge werden aufbewahrt. Sie bleibt im Papierkorb und kann wiederhergestellt werden",
  held_restore_hint: "Sie können den Eintrag aus dem Papierkorb wiederherstellen",
  held_deleted: "im Papierkorb und ist von der endgültigen Löschung ausgenommen, solange die Einträge der bisherigen Besprechungsleitung aufbewahrt werden",
  held_trash: "wird so lange aufbewahrt, wie die Einträge der bisherigen Besprechungsleitung aufbewahrt werden",
});
