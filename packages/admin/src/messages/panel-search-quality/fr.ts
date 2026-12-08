// The search quality page texts in French. Same constants and keys as en.ts.
import { searchQuality as qualityText, SQ_TEXT } from "../search-quality/fr";
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const searchQualityPage: Messages<typeof en.searchQualityPage> = {
  searchQuality: "Qualité de la recherche",
  searches: "Recherches",
  nothingFound: "Rien trouvé",
  firstResult: "Premier résultat",
  amongTheFirstThree: "Parmi les trois premiers",
  nothingOpened: "Aucun résultat ouvert",
  rephrased: "Reformulées",
  positionOfFirstOpenedResult: "Position du premier résultat ouvert",
  resultsLaterCorrected: "Résultats corrigés par la suite",
  markedOutdated: "Marqués comme périmés",
  markedUseful: "Marqués comme utiles",
  weekNote: "remarque sur la semaine",
  searchesInThePeriod: "Recherches sur la période",
  openedTheFirstResult: "Premier résultat ouvert",
  openedOneOfTheFirstThree: "L’un des trois premiers ouvert",
  toSeeWhetherPeopleUseMemoryAtAll: "{value}. {value2} Pour voir si les personnes utilisent la mémoire, ouvrez <link1>Rapport → Adoption</link1>.",
  recalculateNow: "Recalculer maintenant",
  arrowsCompareWithThePreviousWeek: " ; les flèches comparent avec la semaine précédente",
  weekOf: "Semaine du {value}{value2}{value3} :",
  searchesInTheWeek: "Recherches de la semaine",
  immediatelyRephrased: "Reformulées aussitôt",
  explicitlyLinked: "Liées explicitement",
  largestChange: "Plus forte variation : {value}.",
  explicitlyLinked2: "« Liées explicitement » : {value}",
  byWeek: "Par semaine",
  howManyWeeksToShow: "Nombre de semaines à afficher",
  week: "Semaine",
  more: "plus",
  weeks3: "Semaines",
  completedWeeks: "Semaines terminées",
  breakdowns: "Ventilations",
  theLastCompletedWeeksUsingOnlyWeeksWith: (value: string | number) => `Les 4 dernières semaines terminées (${value}), en ne retenant que les semaines où assez de personnes ont fait des recherches. Les valeurs concernant trop peu de personnes sont regroupées sous « autre ».`,
  theLastCompletedWeeks: "Les 4 dernières semaines terminées.",
  value: "Valeur",
  frequentQueriesWithNoResults: "Requêtes fréquentes sans résultat",
  query: "Requête",
  people: "Personnes",
  weekCount: (n: number) => `${n} ${pluralOf("fr", n, { one: "semaine", other: "semaines" })}`,

  weekHeading: (range: string, current: boolean, previous: boolean): string => `Semaine du ${range}${current ? " (la semaine est en cours ; les chiffres apparaîtront lundi)" : ""}${previous ? " ; les flèches comparent avec la semaine précédente" : ""} :`,
  weekNotes: (current: boolean, correctionDay: string | null, rules: boolean): string => [current ? SQ_TEXT.current : null, correctionDay ? qualityText.corrections(correctionDay) : null, rules ? SQ_TEXT.rules : null].filter(Boolean).join(" ; "),
  pooledSummary: (range: string, weeks: number): string => `${range}. ${qualityText.pooledLead(weeks)}`,
  smallWeekSummary: (range: string, min: number): string => `${range} : ${qualityText.smallWeek(min)}.`,
  emptyGuidance: (min: number): string => `${qualityText.numbersAppear(min)}. ${qualityText.poolWait} Pour voir si les personnes utilisent la mémoire, ouvrez <link1>Rapport → Adoption</link1>.`,
  exactExplanation: (): string => `« Liées explicitement » : ${SQ_TEXT.exactHint}`,
  metricDetail: (key: "searches" | "nothingFound" | "amongTheFirstThree" | "firstResult" | "nothingOpened" | "rephrased" | "positionOfFirstOpenedResult" | "resultsLaterCorrected" | "markedOutdated" | "markedUseful", value: string): string => `${searchQualityPage[key]} : ${value}`,
  hiddenSlice: (min: number): string => `${qualityText.sliceHidden(min)}.`,
};

export const searchQualityActions: Messages<typeof en.searchQualityActions> = {
  calculationIsAlreadyRunningNumbersWillRefreshWhen: "Le calcul est déjà en cours. Les chiffres seront actualisés à la fin. Actualisez la page dans quelques minutes.",
  recalculationStartedRefreshThePageInAMinute: "Recalcul lancé. Actualisez la page dans une minute.",
  couldNotStartNowCalculationWillRunAutomatically: "Impossible de le lancer maintenant. Le calcul s’exécutera automatiquement d’ici 15 minutes.",
  notStarted: (value: string | number) => `Non lancé : ${value}`,
};
