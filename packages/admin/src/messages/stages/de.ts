import { formatCount } from "../../i18n/format";
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
// The processing-stage texts in German. Same constants and keys as en.ts.
export const STAGES_TEXT: Messages<typeof en.STAGES_TEXT> = {
    tooSlowText: "das Modell kann auf diesen Eintrag nicht rechtzeitig antworten – klicken Sie nachts auf „Erneut versuchen“ oder wenden Sie sich an die Entwicklung",
    converterWaitAdvice: "Sie müssen nichts tun: Die Umwandlung in Text wird automatisch fortgesetzt.",
    tooSlowAdvice: "Das Modell kann auf diesen Eintrag nicht rechtzeitig antworten. Klicken Sie auf „Erneut versuchen“, um es noch einmal zu probieren; wenn es wieder fehlschlägt, wenden Sie sich an die Administration.",
    waitingAdvice: "Sie müssen nichts tun: Die Verarbeitung wird automatisch wiederholt, sobald das Modell verfügbar ist.",
    conversionRetryAdvice: "Sie können auf „Jetzt verarbeiten“ klicken, um das Dokument erneut umzuwandeln (höchstens 10-mal pro Stunde). Wenn es wieder fehlschlägt, geht die Administration der Ursache nach.",
    conversionFinalAdvice: "Diese Datei kann nicht erneut verarbeitet werden: Ein weiterer Versuch führt zum selben Ergebnis.",
    busyAdvice: "Meist dauert es einige Minuten; Sie müssen nichts tun.",
    waitingLine: (busy: number, slow: number, first: string | null, retry: string | null): string => {
      const n = busy + slow;
      const what = busy && slow ? "ausgelastet oder ohne rechtzeitige Antwort" : slow ? "ohne rechtzeitige Antwort" : "ausgelastet";
      const since = first ? ` seit ${first}` : "";
      const next = retry ? `nächster Versuch ${retry}` : "neuer Versuch, sobald das Modell verfügbar ist";
      const times = pluralOf("de", n, { one: "einmal", other: `${formatCount(n)}-mal` });
      return n ? `wartet auf das Modell: ${times} ${what}${since}, ${next}` : `wartet auf das Modell: ${next}`;
    },
    queueAhead: (n: number): string => `Wartet auf Umwandlung in Text: ${pluralOf("de", n, { one: `${formatCount(n)} Dokument davor`, other: `${formatCount(n)} Dokumente davor` })}`,
    converterSince: (time: string): string => `Beim Konverter seit ${time}`,
    ocrRetry: (time: string | null): string => `Einige Seiten wurden noch nicht erkannt – neuer Versuch${time ? ` ${time}` : ""}`,
    converterRetry: (time: string | null): string => `Der Konverter konnte die Datei beim ersten Versuch nicht verarbeiten – neuer Versuch${time ? ` ${time}` : ""}`,
    errorsLine: (attempts: number, max: number): string => attempts >= max ? `Versuche: ${formatCount(attempts)} – automatische Wiederholungen ausgeschöpft (Grenze ${formatCount(max)})` : `Fehler: ${formatCount(attempts)} von ${formatCount(max)}`,
    busyLabel: (state: string, what: string, step: number, total: number): string => `${state} · ${what}, Schritt ${formatCount(step)} von ${formatCount(total)}`,
    busyDetail: (what: string, step: number, total: number): string => `${what} · Schritt ${formatCount(step)} von ${formatCount(total)}`,
    failed: (state: string, stages: readonly string[]): string => `${state}: ${stages.join(", ")}`,
    empty: "keine Verarbeitungsinformationen",
    running: "Verarbeitung läuft",
    waiting: "Wartet auf das Modell",
    queued: "In der Warteschlange zur Verarbeitung",
    missing: "keine Daten: Klassenwechsel oder Bereinigung",
    noStages: "keine Schritte",
    failedCount: (failed: number, total: number): string => `Fehler: ${formatCount(failed)} von ${formatCount(total)} Schritten`,
    done: "fertig",
    incomplete: (done: number, total: number): string => `unvollständig (${formatCount(done)} von ${formatCount(total)})`,
    retry: "Erneut versuchen",
    processNow: "Jetzt verarbeiten",
    conversionFinalWithReason: "Diese Datei kann nicht erneut verarbeitet werden: Ein weiterer Versuch führt zum selben Ergebnis. Den Grund finden Sie auf der Eintragsseite.",
    adviceWithReason: (why: string, advice: string): string => `${why} ${advice}`,
    finalAdvice: "Die Verarbeitung ist endgültig fehlgeschlagen: Ein weiterer Versuch führt zum selben Ergebnis. Wenden Sie sich an die Administration, damit sie die Datei oder die Dokumentverarbeitung prüft.",
    failedAdvice: "Klicken Sie auf „Erneut versuchen“, um fehlgeschlagene Schritte zu wiederholen. Besteht der Fehler weiter, wenden Sie sich an die Administration.",
    nightAdvice: "Die vollständige Verarbeitung läuft nachts. Brauchen Sie sie früher? Klicken Sie auf „Jetzt verarbeiten“ (höchstens 10-mal pro Stunde).",
    slowAdvice: "Die Verarbeitung dauert länger als üblich. Klicken Sie auf „Jetzt verarbeiten“, um den Eintrag an den Anfang der Warteschlange zu setzen (höchstens 10-mal pro Stunde).",

};

export const CONVERTER_WAIT_TEXT: Messages<typeof en.CONVERTER_WAIT_TEXT> = {
    queue: "Wartet auf Umwandlung in Text",
    at: "Beim Konverter",
    unavailable: "Der Konverter ist nicht erreichbar – die Verarbeitung wird automatisch fortgesetzt, Sie müssen nichts tun",
    config: "Der Konverter ist vorübergehend nicht verfügbar – die Administration sieht den Grund bereits",
    hold: "Umwandlung von der Administration angehalten",
    shaky: "Der Konverter arbeitet unzuverlässig – die Administration sieht das bereits",
    storage: "Der Speicher ist vorübergehend nicht verfügbar – die Verarbeitung wird automatisch fortgesetzt",
} as const;

export const STAGE_TITLES: Messages<typeof en.STAGE_TITLES> = { converted: "Dateiverarbeitung", indexed: "Suchvorbereitung", summary: "Zusammenfassung", events: "Entscheidungen und Aufgaben", entities: "Suche nach Verknüpfungen", described: "Beschreibung", moved: "Verschiebung beim Öffnen oder Schließen" };

export const STAGE_STATUS_TITLES: Messages<typeof en.STAGE_STATUS_TITLES> = { pending: "wartet", running: "läuft", failed: "Fehler", done: "fertig", skipped: "übersprungen" };
