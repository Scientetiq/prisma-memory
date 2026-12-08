// The search quality page of the admin console, in German. Same constants and keys as en.ts.
import { searchQuality as qualityText, SQ_TEXT } from "../search-quality/de";
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const searchQualityPage: Messages<typeof en.searchQualityPage> = {
  searchQuality: "Suchqualität",
  searches: "Suchanfragen",
  nothingFound: "Nichts gefunden",
  firstResult: "Erstes Ergebnis",
  amongTheFirstThree: "Unter den ersten drei",
  nothingOpened: "Nichts geöffnet",
  rephrased: "Umformuliert",
  positionOfFirstOpenedResult: "Position des ersten geöffneten Ergebnisses",
  resultsLaterCorrected: "Später korrigierte Ergebnisse",
  markedOutdated: "Als veraltet markiert",
  markedUseful: "Als nützlich markiert",
  weekNote: "Hinweis zur Woche",
  searchesInThePeriod: "Suchanfragen im Zeitraum",
  openedTheFirstResult: "Erstes Ergebnis geöffnet",
  openedOneOfTheFirstThree: "Eines der ersten drei Ergebnisse geöffnet",
  toSeeWhetherPeopleUseMemoryAtAll: "{value}. {value2} Ob Personen das Gedächtnis überhaupt nutzen, sehen Sie unter <link1>Bericht → Nutzung</link1>.",
  recalculateNow: "Jetzt neu berechnen",
  arrowsCompareWithThePreviousWeek: "; Pfeile vergleichen mit der Vorwoche",
  weekOf: "Woche vom {value}{value2}{value3}:",
  searchesInTheWeek: "Suchanfragen in der Woche",
  immediatelyRephrased: "Sofort umformuliert",
  explicitlyLinked: "Ausdrücklich verknüpft",
  largestChange: "Größte Änderung: {value}.",
  explicitlyLinked2: "„Ausdrücklich verknüpft“: {value}",
  byWeek: "Nach Woche",
  howManyWeeksToShow: "Wie viele Wochen angezeigt werden",
  week: "Woche",
  more: "mehr",
  weeks3: "Wochen",
  completedWeeks: "Abgeschlossene Wochen",
  breakdowns: "Aufschlüsselungen",
  theLastCompletedWeeksUsingOnlyWeeksWith: (value: string | number) => `Die letzten 4 abgeschlossenen Wochen (${value}); berücksichtigt werden nur Wochen mit genügend suchenden Personen. Werte mit zu wenigen Personen werden unter „Sonstige“ zusammengefasst.`,
  theLastCompletedWeeks: "Die letzten 4 abgeschlossenen Wochen.",
  value: "Wert",
  frequentQueriesWithNoResults: "Häufige Anfragen ohne Ergebnisse",
  query: "Anfrage",
  people: "Personen",
  weekCount: (n: number) => pluralOf("de", n, { one: `${n} Woche`, other: `${n} Wochen` }),

  weekHeading: (range: string, current: boolean, previous: boolean): string => `Woche vom ${range}${current ? " (die Woche läuft noch; die Zahlen erscheinen am Montag)" : ""}${previous ? "; Pfeile vergleichen mit der Vorwoche" : ""}:`,
  weekNotes: (current: boolean, correctionDay: string | null, rules: boolean): string => [current ? SQ_TEXT.current : null, correctionDay ? qualityText.corrections(correctionDay) : null, rules ? SQ_TEXT.rules : null].filter(Boolean).join("; "),
  pooledSummary: (range: string, weeks: number): string => `${range}. ${qualityText.pooledLead(weeks)}`,
  smallWeekSummary: (range: string, min: number): string => `${range}: ${qualityText.smallWeek(min)}.`,
  emptyGuidance: (min: number): string => `${qualityText.numbersAppear(min)}. ${qualityText.poolWait} Ob Personen das Gedächtnis überhaupt nutzen, sehen Sie unter <link1>Bericht → Nutzung</link1>.`,
  exactExplanation: (): string => `„Ausdrücklich verknüpft“: ${SQ_TEXT.exactHint}`,
  metricDetail: (key: "searches" | "nothingFound" | "amongTheFirstThree" | "firstResult" | "nothingOpened" | "rephrased" | "positionOfFirstOpenedResult" | "resultsLaterCorrected" | "markedOutdated" | "markedUseful", value: string): string => `${searchQualityPage[key]}: ${value}`,
  hiddenSlice: (min: number): string => `${qualityText.sliceHidden(min)}.`,
};

export const searchQualityActions: Messages<typeof en.searchQualityActions> = {
  calculationIsAlreadyRunningNumbersWillRefreshWhen: "Die Berechnung läuft bereits. Die Zahlen werden aktualisiert, sobald sie fertig ist. Aktualisieren Sie die Seite in ein paar Minuten.",
  recalculationStartedRefreshThePageInAMinute: "Neuberechnung gestartet. Aktualisieren Sie die Seite in einer Minute.",
  couldNotStartNowCalculationWillRunAutomatically: "Start jetzt nicht möglich. Die Berechnung läuft innerhalb von 15 Minuten automatisch.",
  notStarted: (value: string | number) => `Nicht gestartet: ${value}`,
};
