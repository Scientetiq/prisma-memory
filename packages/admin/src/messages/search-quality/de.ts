// The search quality texts in German. Same constants and keys as en.ts.
import { pluralOf, type Messages } from "../../i18n/core";
import type * as en from "./en";
import { formatCount } from "../../i18n/format";

export const searchQuality: Messages<typeof en.searchQuality> = {
  fewerPeople: (n: number) => pluralOf("de", n, { one: `weniger als ${formatCount(n)} Person`, other: `weniger als ${formatCount(n)} Personen` }),
  fewerMembers: (n: number) => pluralOf("de", n, { one: `weniger als ${formatCount(n)} Mitglied`, other: `weniger als ${formatCount(n)} Mitglieder` }),
  peopleCount: (n: number) => pluralOf("de", n, { one: `${formatCount(n)} Person`, other: `${formatCount(n)} Personen` }),
  smallWeek: (n: number) => pluralOf("de", n, { one: `Zu wenige Daten: weniger als ${formatCount(n)} Person hat gesucht`, other: `Zu wenige Daten: weniger als ${formatCount(n)} Personen haben gesucht` }),
  smallSessions: (n: number) => pluralOf("de", n, { one: `Zu wenige Daten: weniger als ${formatCount(n)} Person hat mit KI-Agenten gearbeitet`, other: `Zu wenige Daten: weniger als ${formatCount(n)} Personen haben mit KI-Agenten gearbeitet` }),
  smallSpaces: (n: number, spaces: number) => pluralOf("de", n, { one: `Kleine Bereiche: weniger als ${formatCount(n)} Mitglied (${formatCount(spaces)})`, other: `Kleine Bereiche: weniger als ${formatCount(n)} Mitglieder (${formatCount(spaces)})` }),
  smallNote: (n: number) => pluralOf("de", n, {
    one: `Zahlen werden ausgeblendet, wenn weniger als ${formatCount(n)} Person gesucht hat, damit die Suchaktivität einzelner Personen nicht erkennbar ist.`,
    other: `Zahlen werden ausgeblendet, wenn weniger als ${formatCount(n)} Personen gesucht haben, damit die Suchaktivität einzelner Personen nicht erkennbar ist.`,
  }),
  emptyNothing: (n: number) => pluralOf("de", n, {
    one: `Noch nichts anzuzeigen: Es gab keine Suchen, oder weniger als ${formatCount(n)} Person hat gesucht.`,
    other: `Noch nichts anzuzeigen: Es gab keine Suchen, oder weniger als ${formatCount(n)} Personen haben gesucht.`,
  }),
  sliceHidden: (n: number) => pluralOf("de", n, { one: `Aufschlüsselung ausgeblendet: weniger als ${formatCount(n)} Person`, other: `Aufschlüsselung ausgeblendet: weniger als ${formatCount(n)} Personen` }),
  emptyQueriesLead: (n: number) => pluralOf("de", n, {
    one: `Was das Gedächtnis nicht finden konnte. Der Text einer Anfrage wird nur angezeigt, wenn mindestens ${formatCount(n)} Person dieselbe Frage gestellt hat. Anfragetexte werden 90 Tage lang gespeichert.`,
    other: `Was das Gedächtnis nicht finden konnte. Der Text einer Anfrage wird nur angezeigt, wenn mindestens ${formatCount(n)} verschiedene Personen dieselbe Frage gestellt haben. Anfragetexte werden 90 Tage lang gespeichert.`,
  }),
  emptyQueriesTail: (hidden: number, n: number) => `${pluralOf("de", hidden, {
    one: `${formatCount(hidden)} weitere Anfrage ohne Ergebnis wurde`,
    other: `${formatCount(hidden)} weitere Anfragen ohne Ergebnis wurden`,
  })} von weniger als ${pluralOf("de", n, { one: `${formatCount(n)} Person`, other: `${formatCount(n)} Personen` })} gestellt. Ihr Text ist verborgen.`,
  emptyQueriesNone: (n: number) => pluralOf("de", n, {
    one: `Keine Anfrage ohne Ergebnis wurde von mindestens ${formatCount(n)} Person gestellt.`,
    other: `Keine Anfrage ohne Ergebnis wurde von mindestens ${formatCount(n)} Personen gestellt.`,
  }),
  corrections: (day: string) => `wird bis ${day} vollständig sein`,
  notBuilt: "Die Berechnung ist noch nie gelaufen. Sie läuft alle 15 Minuten.",
  behind: (n: number) => pluralOf("de", n, {
    one: `Die Berechnung liegt ${formatCount(n)} Stunde zurück. Wenden Sie sich an die Administration.`,
    other: `Die Berechnung liegt ${formatCount(n)} Stunden zurück. Wenden Sie sich an die Administration.`,
  }),
  lastBuilt: "Letzte Berechnung:",
  numbersAppear: (n: number) => pluralOf("de", n, {
    one: `Zahlen erscheinen, sobald in einer Woche mindestens ${formatCount(n)} Person sucht`,
    other: `Zahlen erscheinen, sobald in einer Woche mindestens ${formatCount(n)} verschiedene Personen suchen`,
  }),
  previousWeek: (value: string) => `Vorwoche: ${value}`,
  change: (what: string, up: boolean, before: string, after: string) => `${what}: ${up ? "häufiger" : "seltener"}, ${before} → ${after}`,
  pooledLead: (n: number) => {
    const tail = n < 4 ? " Wochen dieses Zeitraums mit genügend suchenden Personen werden separat angezeigt und nicht in die Summe einbezogen." : "";
    const rest = " Die Zahlen erscheinen eine Woche nach Ende des Zeitraums, sobald die Korrekturen abgeschlossen sind, und bleiben danach unverändert. Einzelne Wochen werden ausgeblendet, damit die Aktivität einer einzelnen Person nicht durch Subtraktion erkennbar ist.";
    return pluralOf("de", n, {
      one: `Wochen mit zu wenigen suchenden Personen werden zu festen Vierwochenzeiträumen zusammengefasst: ${formatCount(n)} Woche ist hier zusammengefasst.${tail}${rest}`,
      other: `Wochen mit zu wenigen suchenden Personen werden zu festen Vierwochenzeiträumen zusammengefasst: ${formatCount(n)} Wochen sind hier zusammengefasst.${tail}${rest}`,
    });
  },
  poolWait: "Wochen mit zu wenigen suchenden Personen werden zu Vierwochenzeiträumen zusammengefasst. Die Zahlen erscheinen eine Woche nach Ende des Zeitraums, wenn im gesamten Zeitraum genügend Personen gesucht haben.",
  metricChange: (key: keyof typeof METRIC_WHAT, up: boolean, before: string, after: string, summary: boolean): string => {
    const change = searchQuality.change(METRIC_WHAT[key], up, before, after);
    return summary ? `Größte Änderung: ${change}.` : change;
  },
};

export const SQ_TEXT: Messages<typeof en.SQ_TEXT> = {
  lead: "Hilft die Suche im Gedächtnis? Findet sie etwas, öffnen Personen die Ergebnisse, und an welcher Position? Berechnet aus Protokollen, ohne Eintragstexte und ohne Zahlen zu einzelnen Personen. Die Daten werden alle 15 Minuten aktualisiert; jede Woche erscheint nach ihrem Ende.",
  exactHint: "Der Agent hat gemeldet, welche Suche ihn dazu gebracht hat, einen Eintrag zu öffnen. Weitere Öffnungen verknüpft das Gedächtnis automatisch: derselbe Schlüssel, innerhalb von 10 Minuten nach der Suche.",
  current: "Die Woche läuft noch. Die Zahlen erscheinen am Montag",
  rules: "die Berechnungsregeln wurden in dieser Woche geändert; vergleichen Sie mit Vorsicht",
  off: "Die Berechnung ist von der Administration in den Einstellungen („Überwachung“) ausgeschaltet. Frühere Daten bleiben erhalten.",
  failed: "Die Berechnung ist fehlgeschlagen. Wenden Sie sich an die Administration.",
  stale: "Die Aufschlüsselungen werden nach einer Änderung der Einstellungen neu berechnet. Prüfen Sie in 15 Minuten erneut.",
  queued: "Neuberechnung gestartet. Aktualisieren Sie die Seite in einer Minute.",
};

export const METRIC_WHAT: Messages<typeof en.METRIC_WHAT> = {
  zero_share: "Nichts gefunden",
  read1_share: "Erstes Ergebnis geöffnet",
  read3_share: "Eines der ersten drei Ergebnisse geöffnet",
  no_read_share: "Keine Ergebnisse geöffnet",
  reformulated_share: "Frage sofort umformuliert",
  corrected_share: "Ergebnisse später korrigiert",
  outdated_share: "Ergebnisse als veraltet markiert",
  useful_share: "Ergebnisse als nützlich markiert",
};
