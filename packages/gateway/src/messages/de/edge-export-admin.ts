// German texts of the edge export in the admin panel (table ../edge-export-admin.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { EXPA } from "../edge-export-admin.ts";

export default overlay<typeof EXPA>()({
  reasonNotRecorded: "Grund nicht erfasst",
  edgeExportWasShutOffAutomatically:
    "Der Edge-Export wurde automatisch abgeschaltet ({value}). Die Administration muss die Abschaltung aufheben",
  aCanaryWasFoundOnThe: "Auf dem Edge-Server wurde ein Canary gefunden. Klären Sie das, bevor Sie den Export einschalten",
  edgeExportIsOff: "Der Edge-Export ist ausgeschaltet",
  edgeExportIsOnButThe:
    "Der Edge-Export ist eingeschaltet, aber der Exporter antwortet nicht. Widerrufe und die Wasserlinie werden nicht gesendet",
  notYetChecked: "noch nicht geprüft",
  watermarkLastSentSAgoBeyond:
    "Wasserlinie zuletzt vor {round} s gesendet, über dem Limit von {round2} s. Der Edge-Server hat sich selbst abgeschaltet („Totmannschalter“)",
  watermarkNotYetSentWaitingFor:
    "Wasserlinie noch nicht gesendet (wartet auf die vollständige Synchronisierung und den ersten Abgleich)",
  watermarkLastSentSAgo: "Wasserlinie zuletzt vor {round} s gesendet",
  signInLinksCannotReachTheEdge:
    "Anmeldelinks erreichen den Edge-Server nicht: Die Anker erlauben dem Exporter den Aufruf login_links nicht ({count} Änderungen warten). Installieren Sie Anker, die ihn erlauben, und starten Sie den Exporter neu",
  signInLinkChangesAreNotReaching:
    "Änderungen an Anmeldelinks erreichen den Edge-Server nicht: Die Aufrufe login_links schlagen weiter fehl ({count} warten, die älteste seit {round} s). Bis sie ankommen, gilt dort weder ein Einfrieren noch eine Neuausstellung. Prüfen Sie die Brücke und den Edge-Server; das Protokoll des Exporters nennt den Grund (links_failed)",
  theBridgeRefusedSignInLinks:
    "Die Brücke hat {count} Anmeldelinks abgelehnt: Sie fehlen auf dem Edge-Server. Das Dienstprotokoll des Exporters nennt sie (login_link_refused)",
  edgeExportIsOnCanaries: "Der Edge-Export ist eingeschaltet; {mark}; Canaries {canary}",
  reasonWhyTheShutdownIsBeing: "reason: Grund für das Aufheben der Abschaltung, 1 bis 500 Zeichen",
  killedAtAutomaticShutdownTimeShown:
    "killed_at: Zeitpunkt der automatischen Abschaltung, wie ihn die Admin-Konsole zeigt (ISO 8601)",
  liftingTheAutomaticExportShutdownRequires:
    "Zum Aufheben der automatischen Abschaltung des Exports ist die Admin-Ebene nötig, die nicht eingerichtet ist",
  idRecordIdentifier: "id: Kennung des Eintrags",
  releasingACanaryFindingRequiresThe:
    "Zum Freigeben eines Canary-Funds ist die Admin-Ebene nötig, die nicht eingerichtet ist",
  sinceAnIsoTimestampOrNull: "since: ein Zeitstempel in ISO 8601 oder null, um alle Funde freizugeben",
  releasingCanaryFindingsRequiresTheAdmin:
    "Zum Freigeben von Canary-Funden ist die Admin-Ebene nötig, die nicht eingerichtet ist",
  unkill_not_ready: "Die automatische Abschaltung kann noch nicht aufgehoben werden. Es steht noch ein sauberer Abgleich oder eine frische Canary-Prüfung aus. Einzelheiten stehen bei den Gründen",
});
