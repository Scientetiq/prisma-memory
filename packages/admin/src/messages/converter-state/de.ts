// The document converter state texts in German. Same constants and keys as en.ts.
import { formatNumber } from "../../i18n/format";
import { pluralOf, type Messages } from "../../i18n/core";
import { formatCount } from "../../i18n/format";
import type * as en from "./en";

export const ORPHAN_WHY: Messages<typeof en.ORPHAN_WHY> = {
  purge: "der Eintrag wurde endgültig gelöscht",
  open_check_refused: "das Dokument wurde nicht in einen gemeinsamen Bereich aufgenommen",
  open_check_fallback: "das Dokument wurde in die geschlossenen Einträge verschoben; der Eintrag hat jetzt eine andere Kopie",
};

export const PHASE_TEXT: Messages<typeof en.PHASE_TEXT> = { uploading: "wird zum Konverter hochgeladen", submitted: "beim Konverter", rerun_wait: "wartet auf erneute Texterkennung", fetching: "Ergebnis wird abgeholt" };

export const STAGE_TEXT: Messages<typeof en.STAGE_TEXT> = { done: "fertig", failed: "fehlgeschlagen", running: "läuft", pending: "wartet", skipped: "nicht nötig" };

export const CONVERTER_TEXT: Messages<typeof en.CONVERTER_TEXT> = {
  ACCEPTED: "angenommen", PROCESSING: "wird verarbeitet", VERIFYING: "wird geprüft", PASS_AUTOMATED: "fertig", PASS_WITH_REVIEW: "fertig",
  NEEDS_REVIEW: "fertig", REJECTED_AUTOMATED: "fertig (Entwurf)", CANCELLED: "abgebrochen", FAILED: "Fehler",
};

export const WAIT_TEXT: Messages<typeof en.WAIT_TEXT> = {
  queue: "in der Warteschlange", at_converter: "beim Konverter", doc_error: "der Konverter hat noch kein Ergebnis geliefert", unavailable: "Konverter nicht erreichbar",
  config: "der Konverter weist das Konto ab", hold: "von der Administration pausiert", ocr_rerun: "wartet auf erneute Texterkennung", shaky: "Unterbrechungen beim Konverter",
  storage: "Speicher nicht erreichbar", other: "wartet",
};

export const converterState: Messages<typeof en.converterState> = {
  since: (when: string) => `seit ${when.replace(/^um /, "")}`,
  bytes: (n: string) => `${n} B`,
  units: ["KB", "MB", "GB", "TB"],
  health: (detail: string) => `Zustandsprüfung: ${detail}`,
  caps: (fast: boolean, version: string, when: string) => `${fast ? "Schneller Modus ist verfügbar" : "Schneller Modus ist nicht verfügbar"}${version ? `, Version des Konverters ${version}` : ""} (geprüft ${when})`,
  unchecked: "Die Fähigkeiten des Konverters wurden noch nicht geprüft. Klicken Sie auf „Verbindung prüfen“",
  window: (k: number, effective: number, flight: number, suspect: number) => `Gleichzeitig beim Konverter: bis zu ${pluralOf("de", k, { one: `${k} Dokument`, other: `${k} Dokumente` })}${effective !== k ? ` (derzeit erlaubt: ${effective})` : ""}; in Arbeit: ${flight}${suspect ? `; angenommen, aber zu lange nicht gestartet: ${suspect}` : ""}`,
  queue: (n: number, since: string, kinds: string) => `Warten auf Umwandlung in Text: ${formatCount(n)}${since ? `, das älteste wartet ${since}` : ""}${kinds ? ` – ${kinds}` : ""}`,
  empty: "Derzeit wartet kein Dokument auf die externe Umwandlung und keines wird dort verarbeitet",
  configNone: "kein Dokumentkonverter verbunden",
  uploads: (n: number, bytes: string) => `In 30 Tagen an den Konverter gesendet: ${pluralOf("de", n, { one: `${formatCount(n)} Dokument`, other: `${formatCount(n)} Dokumente` })}${n ? `, ${bytes}` : ""}`,
  noUploads: "Das Protokoll konnte nicht gelesen werden: Die Zahl der in 30 Tagen gesendeten Dokumente ist nicht verfügbar",
  orphans: (n: number) => `Beim Konverter bleiben Kopien, die das Gedächtnis nicht mehr braucht: ${formatCount(n)} (über ein Jahr). Entfernen Sie sie von Hand beim Konverter; ihre IDs stehen unten`,
  noOrphans: "Das Protokoll konnte nicht gelesen werden: Ungenutzte Kopien beim Konverter sind nicht verfügbar",
  reruns: (n: number) => `Wiederholungen der Texterkennung: ${n}`,
  newRuns: (n: number) => `neue Läufe: ${n}`,
  terminal: (state: string) => `${state} – automatische Wiederholungen wurden eingestellt`,
  other: "andere",
  missingRoles: (roles: string) => `Dem Konto des Gedächtnisses fehlen Berechtigungen beim Konverter: ${roles}`,
  woken: (n: number) => `Wartende Dokumente werden jetzt fortgesetzt: ${n}`,
  byteSize: (n: number): string => {
    if (n < 1024) return converterState.bytes(formatCount(n));
    let value = n / 1024, unit = 0;
    while (value >= 1024 && unit < converterState.units.length - 1) { value /= 1024; unit++; }
    return `${formatNumber(value, { maximumFractionDigits: value < 10 ? 1 : 0 })} ${converterState.units[unit]}`;
  },
  queueDetails: (n: number, when: string, kinds: Array<{ title: string; count: number }>): string => converterState.queue(n, when ? converterState.since(when) : "", kinds.map((kind) => `${kind.title}: ${kind.count}`).join(", ")),
  uploadsWithBytes: (n: number, bytes: number): string => converterState.uploads(n, converterState.byteSize(bytes)),
  repeatSummary: (reruns: number, newRuns: number): string => [reruns ? converterState.reruns(reruns) : "", newRuns ? converterState.newRuns(newRuns) : ""].filter(Boolean).join(", ") || "—",
  recentState: (phase: string | null, status: string, wait: keyof typeof WAIT_TEXT | null, terminal: boolean): string => {
    const state = phase && PHASE_TEXT[phase] ? PHASE_TEXT[phase]! : status === "pending" && wait ? WAIT_TEXT[wait] : STAGE_TEXT[status] ?? status;
    return terminal ? converterState.terminal(state) : state;
  },
};
