// The processing stage error texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { StageErrorInfo } from "../../lib/stage-errors";
import { CONVERSION_ERROR_TITLES } from "../labels/de";
const RETRY = "Klicken Sie beim Eintrag auf „Erneut versuchen“ oder wiederholen Sie alle fehlgeschlagenen Schritte.";
const DEV = "Hilft eine Wiederholung nicht, geben Sie den Code an die Entwicklung weiter.";
export const STAGE_ERROR_INFO: Messages<typeof en.STAGE_ERROR_INFO> = {
    converter_rejected: { title: "Das Dokument wurde nicht verarbeitet", advice: "Der Grund ist je Eintrag verschieden. Klicken Sie auf „diese Einträge anzeigen“ und fahren Sie mit der Maus über einen Grund, um ihn ganz zu lesen." },
    converter_too_large: { title: CONVERSION_ERROR_TITLES.converter_too_large!, advice: "Mögliche Ursachen: die Größe der Datei, die Anzahl ihrer Seiten, die Menge ihres Textes, die Datenmenge nach dem Entpacken, die Größe des Ergebnisses oder zu wenig Arbeitsspeicher. Ein Aufteilen der Datei kann helfen. Wenn dieses Dokument an einen externen Konverter ging, kann dessen Administration das Größenlimit prüfen." },
    converter_unsupported: { title: CONVERSION_ERROR_TITLES.converter_unsupported!, advice: "Eine Wiederholung schlägt erneut fehl. Bitten Sie die verfassende Person, die Datei als PDF oder DOCX zu speichern." },
    converter_no_text: { title: "In der Datei wurde kein Text gefunden", advice: "Laden Sie eine Datei hoch, die Text enthält, bei einem Scan eine Fassung mit erkanntem Text." },
    office_index_bound: { title: "Die Vorbereitung der Suche wurde abgebrochen: Die Abschnitte des Dokuments überschreiten die Grenze für ihre Anzahl oder Gesamtlänge", advice: `Das Dokument lässt sich lesen, aber die Suche findet seinen Text vielleicht nicht. ${DEV}` },
    converter_auth: { title: CONVERSION_ERROR_TITLES.converter_auth!, advice: "Prüfen Sie den Schlüssel des Konverters unter „Einstellungen“ und wiederholen Sie dann." },
    converter_timeout: { title: CONVERSION_ERROR_TITLES.converter_timeout!, advice: `Der Konverter war ausgelastet oder die Datei ist groß. ${RETRY}` },
    converter_network: { title: "Der Konverter ist über das Netzwerk nicht erreichbar", advice: `Prüfen Sie, ob der Konverter läuft, und wiederholen Sie dann. ${RETRY}` },
    converter_http: { title: "Die Umwandlung endete mit einem Fehler", advice: `${RETRY} ${DEV}` },
    converter_run_gone: { title: CONVERSION_ERROR_TITLES.converter_run_gone!, advice: "Bitten Sie die verfassende Person, die Datei unter einem anderen Dateinamen erneut hochzuladen." },
    converter_assurance_conflict: { title: "Der Konverter hat für diesen Lauf keinen Export geliefert", advice: `${RETRY} Bleibt der Fehler bestehen, geben Sie den Code an die Entwicklung weiter: Auch der schnelle Weg hat keinen Text geliefert.` },
    converter_wait: { title: "Warten auf den Dokumentkonverter", advice: "Es ist nichts zu tun: Versuche werden nicht verbraucht, und die Verarbeitung wird automatisch fortgesetzt, sobald der Konverter das Dokument annimmt." },
    open_check: { title: "Das Dokument hat die Prüfung für Daten, die Agenten offenstehen, nicht bestanden", advice: "Eine Wiederholung schlägt erneut fehl. Den Grund finden Sie auf der Eintragsseite." },
    open_check_fallback_failed: { title: "Das Verschieben in den geschlossenen Zugriff nach der Prüfung ist fehlgeschlagen", advice: "Wiederholen Sie das Verschieben unten unter „Klassenwechsel“ – die Verarbeitung wird automatisch mit geschlossenem Zugriff fortgesetzt." },
    model_busy: { title: "Das Modell war ausgelastet", advice: "Es ist nichts zu tun: Der Schritt wird automatisch wiederholt, sobald das Modell verfügbar ist." },
    model_slow: { title: "Das Modell hat nicht rechtzeitig geantwortet", advice: "Es ist nichts zu tun: Der Schritt wird automatisch wiederholt." },
    model_config: { title: "Das Modell ist wegen seiner Einstellungen nicht verfügbar", advice: "Prüfen Sie die Konfiguration des Modells unter „Einstellungen“; der Schritt wartet und wird automatisch wiederholt." },
    llm_too_slow: { title: "Das Modell kann diesen Eintrag nicht rechtzeitig beantworten", advice: "Wiederholen Sie in der Nacht, wenn das Modell verfügbar ist; hilft das nicht, wenden Sie sich an die Entwicklung." },
    llm_timeout: { title: "Das Modell hat nicht rechtzeitig geantwortet", advice: RETRY },
    schema_error: { title: "Die Antwort des Modells entsprach nicht dem verlangten Format", advice: `${RETRY} ${DEV}` },
    platform_http: { title: "Das Modell-Gateway hat einen Fehler gemeldet", advice: `Prüfen Sie oben auf der Seite den Abschnitt „Modell“. ${RETRY}` },
    platform_gate: { title: "Das Modell-Gateway hat die Anfrage abgelehnt", advice: "Prüfen Sie oben auf der Seite den Abschnitt „Modell“ und den Gateway-Schlüssel unter „Einstellungen“." },
    platform_busy: { title: "Das Modell war ausgelastet", advice: RETRY },
    platform_bad_response: { title: "Das Modell hat eine nicht erkannte Antwort geliefert", advice: `${RETRY} ${DEV}` },
    platform_aborted: { title: "Die Anfrage an das Modell wurde unterbrochen", advice: RETRY },
    aborted: { title: "Durch einen Neustart unterbrochen", advice: "Es ist nichts zu tun: Der Schritt wird automatisch fortgesetzt." },
    stuck_running: { title: "Der Schritt wurde nicht rechtzeitig beendet", advice: RETRY },
    worker_restart: { title: "Der Schritt wurde durch einen Neustart des Workers unterbrochen", advice: RETRY },
    handoff: { title: "Der Eintrag wurde während der Verarbeitung zwischen offenem und geschlossenem Zugriff verschoben", advice: "Es ist nichts zu tun: Der Schritt wird am neuen Ort fortgesetzt." },
    index_held_long: { title: "Die Vorbereitung der Suche wartet lange auf eine Verschiebung zwischen offenem und geschlossenem Zugriff", advice: "Prüfen Sie die Verschiebung des Eintrags im Tab „Klassenwechsel“: Sie wird nicht abgeschlossen. Der Schritt wiederholt sich selbst höchstens alle 30 Minuten." },
    index_source_check_failed: { title: "Die Prüfung des Eintrags vor dem Aufruf des Modells ist fehlgeschlagen (Datenbankfehler)", advice: `Prüfen Sie die Datenbanken des Gedächtnisses. ${RETRY} ${DEV}` },
    index_store_locked: { title: "Die Vorbereitung der Suche hat ihr Ergebnis nicht gespeichert: Beim letzten Versuch hielt ein anderer Vorgang den Eintrag", advice: `Der Schritt wiederholt sich nicht selbst. Prüfen Sie, ob ein langer Vorgang auf der Datenbank des Gedächtnisses läuft (Neuaufbau des Suchindex, Verschieben eines Eintrags), und warten Sie, bis er endet. ${RETRY} ${DEV}` },
    index_wait: { title: "Die Vorbereitung der Suche wartet: Eintrag oder Suchindex sind durch einen anderen Vorgang belegt", advice: `Es ist nichts zu tun: Der Schritt wiederholt sich in einer Minute selbst. Ein Versuch wird nur verbraucht, wenn das Modell gelaufen ist und sein Ergebnis nicht gespeichert werden konnte; sind die Versuche aufgebraucht, wird aus dem Warten ein Fehler – lesen Sie dann dessen Hinweis. Ist ein Schritt mit diesem Grund bereits als fehlgeschlagen markiert, wiederholt er sich nicht selbst. ${RETRY}` },
    error: { title: "Verarbeitungsfehler", advice: `${RETRY} ${DEV}` },
    superseded: { title: "Eine neue Version des Eintrags wird verarbeitet", advice: "Es ist nichts zu tun: Die neue Version wird verarbeitet." },
    open_check_fallback: { title: "Das Dokument wird in den geschlossenen Zugriff verschoben", advice: "Es ist nichts zu tun: Die Verschiebung läuft automatisch; siehe Tab „Klassenwechsel“." },
    version_wait: { title: "Wartet auf die aktuelle Version des Dokuments", advice: "Es ist nichts zu tun: Versuche werden nicht verbraucht; die neue Version wird fertiggestellt, sobald das Dokument frei ist." },
    version_refused: { title: "Die neue Version wurde dem Dokument nicht hinzugefügt", advice: "Eine Wiederholung liefert dasselbe Ergebnis. Öffnen Sie den Eintrag: Dort steht der Grund und was mit der Datei zu tun ist." },
};

export const text: Messages<typeof en.text> = {
  retry: RETRY,
  fallback: `${RETRY} ${DEV}`,
  missing: "Grund nicht erfasst",
  failed: "fehlgeschlagen",
};
