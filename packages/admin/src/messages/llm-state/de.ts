// The model state texts in German. Same constants and keys as en.ts.
import { pluralOf, type Messages } from "../../i18n/core";
import type * as en from "./en";

export const llmState: Messages<typeof en.llmState> = {
  config: "Das Modell ist wegen seiner Einstellungen nicht verfügbar. Prüfen Sie Gateway-Adresse, Schlüssel und Modellnamen unter „Modelle“",
  slow: (when: string) => `Das Modell antwortet zu langsam. Nächster Versuch ${when}`,
  busy: (when: string, streak: number) => `Das Modell ist ausgelastet. Nächster Versuch ${when}${streak ? ` (${pluralOf("de", streak, { one: `${streak} Mal`, other: `${streak} Mal` })} in Folge als „ausgelastet“ gemeldet)` : ""}`,
  paused: (at: string, why: string) => `Anfragen an das Modell sind bis ${at} pausiert: ${why}`,
  reserved: (at: string) => `Das Modell ist für Testprüfungen der Entwicklung reserviert. Es wird bis ${at} freigegeben`,
  stub: "Das Modell ist ausgeschaltet: Stattdessen werden Testantworten verwendet",
  lease: (at: string) => `Das Modell ist nur über die Testwarteschlange verfügbar: Erlaubnis bis ${at}`,
  noLease: "Das Modell ist nur über die Testwarteschlange verfügbar: derzeit keine Erlaubnis",
  working: "Das Modell arbeitet",
  dirty: (when: string) => `Das Modell beendet möglicherweise noch eine unterbrochene Anfrage. Neue Anfragen starten ${when}`,
  requests: (n: number, purpose: string) => `Derzeit beim Modell: ${pluralOf("de", n, { one: `${n} Anfrage`, other: `${n} Anfragen` })}${purpose ? ` – ${purpose}` : ""}`,
  processing: "Verarbeitung von Einträgen",
  probe: "Testanfrage",
  noRequests: "Derzeit gibt es keine Anfragen an das Modell",
  waiting: (n: number, now: number, night: number, next: string) => `Warten auf das Modell: ${n} (jetzt: ${now}, nachts: ${night})${next ? `, nächster Versuch ${next}` : ""}`,
  tooSlow: (n: number) => `Das Modell kann nicht rechtzeitig antworten: ${pluralOf("de", n, { one: `${n} Eintrag`, other: `${n} Einträge` })}. Klicken Sie nachts auf „Erneut versuchen“ oder wenden Sie sich an die Entwicklung`,
  hold: (owner: string, why: string, at: string, note: string) => `${owner} – ${why}, bis ${at}${note ? ` (${note})` : ""}`,
  reset: (failed: number, waiting: number) => `Zurückgesetzt: fehlgeschlagen – ${failed}, wartet auf das Modell – ${waiting}.`,
  converter: (n: number) => `Dokumente, die auf den Konverter warten, werden jetzt geprüft: ${n}. Pause und Warteschlange des Konverters gelten weiterhin.`,
  oneByOne: "Sie laufen nacheinander: Das Modell wird vom ganzen Unternehmen gemeinsam genutzt. Ist es noch ausgelastet, versuchen sie es automatisch erneut.",
  queueLater: "Einige Einträge konnten nicht sofort in die Warteschlange gestellt werden. Der Durchlauf der Warteschlange holt sie nach.",
  pausedFor: (at: string, reason: string): string => llmState.paused(at, (Object.hasOwn(HOLD_WHY, reason) ? HOLD_WHY[reason] : undefined) ?? reason),
  requestsFor: (n: number, purpose: string, stage: string): string => llmState.requests(n, purpose ? purpose === "stage" ? (Object.hasOwn(WHAT, stage) ? WHAT[stage] : undefined) ?? llmState.processing : llmState.probe : ""),
  holdDetail: (owner: string, reason: string, at: string, note: string): string => llmState.hold(owner, (Object.hasOwn(HOLD_WHY, reason) ? HOLD_WHY[reason] : undefined) ?? reason, at, note),
};

export const WHAT: Messages<typeof en.WHAT> = { summary: "Zusammenfassung der Besprechung", events: "Entscheidungen und Aufgaben der Besprechung", described: "Beschreibung des Dokuments" };

export const HOLD_WHY: Messages<typeof en.HOLD_WHY> = { test: "eine Prüfung läuft", admin: "von der Administration festgelegt", floor: "das Modell ist für Testprüfungen der Entwicklung reserviert" };
