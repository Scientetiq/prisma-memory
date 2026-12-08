// Search quality page and actions in Spanish.
import { searchQuality as qualityText, SQ_TEXT } from "../search-quality/es";
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const searchQualityPage: Messages<typeof en.searchQualityPage> = {
  searchQuality: "Calidad de la búsqueda",
  searches: "Búsquedas",
  nothingFound: "No se ha encontrado nada",
  firstResult: "Primer resultado",
  amongTheFirstThree: "Entre los tres primeros",
  nothingOpened: "Sin aperturas",
  rephrased: "Reformuladas",
  positionOfFirstOpenedResult: "Posición del primer resultado que se abrió",
  resultsLaterCorrected: "Resultados corregidos después",
  markedOutdated: "Marcados como desactualizados",
  markedUseful: "Marcados como «Útil»",
  weekNote: "nota de la semana",
  searchesInThePeriod: "Búsquedas en el periodo",
  openedTheFirstResult: "Se abrió el primer resultado",
  openedOneOfTheFirstThree: "Se abrió uno de los tres primeros resultados",
  toSeeWhetherPeopleUseMemoryAtAll: "{value}. {value2} Para saber si se usa la memoria, consulta <link1>Informe → Adopción</link1>.",
  recalculateNow: "Recalcular ahora",
  arrowsCompareWithThePreviousWeek: ", con flechas que indican la variación respecto a la semana anterior",
  weekOf: "Semana {value}{value2}{value3}:",
  searchesInTheWeek: "Búsquedas en la semana",
  immediatelyRephrased: "Reformuladas de inmediato",
  explicitlyLinked: "Vinculadas explícitamente",
  largestChange: "Mayor variación: {value}.",
  explicitlyLinked2: "«Vinculadas explícitamente»: {value}",
  byWeek: "Por semana",
  howManyWeeksToShow: "Cuántas semanas mostrar",
  week: "Semana",
  more: "más",
  weeks3: "Semanas",
  completedWeeks: "Semanas completas",
  breakdowns: "Desgloses",
  theLastCompletedWeeksUsingOnlyWeeksWith: (value: string | number) => `De las últimas 4 semanas completas (${value}), solo se incluyen aquellas en las que buscaron suficientes personas. Los valores que corresponden a muy pocas personas se agrupan en «otro».`,
  theLastCompletedWeeks: "Las últimas 4 semanas completas.",
  value: "Valor",
  frequentQueriesWithNoResults: "Consultas frecuentes sin resultados",
  query: "Consulta",
  people: "Personas",
  weekCount: (n: number) => `${n} ${pluralOf("es", n, { one: "semana", other: "semanas" })}`,

  weekHeading: (range: string, current: boolean, previous: boolean): string => `Semana ${range}${current ? " (en curso, con cifras disponibles el lunes)" : ""}${previous ? ", con flechas que indican la variación respecto a la semana anterior" : ""}:`,
  weekNotes: (current: boolean, correctionDay: string | null, rules: boolean): string => [current ? SQ_TEXT.current : null, correctionDay ? qualityText.corrections(correctionDay) : null, rules ? SQ_TEXT.rules : null].filter(Boolean).join("; "),
  pooledSummary: (range: string, weeks: number): string => `${range}. ${qualityText.pooledLead(weeks)}`,
  smallWeekSummary: (range: string, min: number): string => `${range}: ${qualityText.smallWeek(min)}.`,
  emptyGuidance: (min: number): string => `${qualityText.numbersAppear(min)}. ${qualityText.poolWait} Para saber si se usa la memoria, consulta <link1>Informe → Adopción</link1>.`,
  exactExplanation: (): string => `«Vinculadas explícitamente»: ${SQ_TEXT.exactHint}`,
  metricDetail: (key: "searches" | "nothingFound" | "amongTheFirstThree" | "firstResult" | "nothingOpened" | "rephrased" | "positionOfFirstOpenedResult" | "resultsLaterCorrected" | "markedOutdated" | "markedUseful", value: string): string => `${searchQualityPage[key]}: ${value}`,
  hiddenSlice: (min: number): string => `${qualityText.sliceHidden(min)}.`,
};

export const searchQualityActions: Messages<typeof en.searchQualityActions> = {
  calculationIsAlreadyRunningNumbersWillRefreshWhen: "El cálculo ya está en curso. Las cifras se actualizarán cuando termine. Actualiza la página en un par de minutos.",
  recalculationStartedRefreshThePageInAMinute: "Se inició el recálculo. Actualiza la página en un minuto.",
  couldNotStartNowCalculationWillRunAutomatically: "No se pudo iniciar el cálculo. Se ejecutará automáticamente en un plazo de 15 minutos.",
  notStarted: (value: string | number) => `No se inició el cálculo: ${value}`,
};
