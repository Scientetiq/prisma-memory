// Portal search in Spanish. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const texts: Messages<typeof en.texts> = {
  resultTitle: (mode: string, n: number, strong: number, weak: number, allWeak: boolean, top: number, page: number): string => {
    const onPage = page > 1 ? ` · página ${page}` : "";
    if (mode === "recent" || !weak && top <= 0) return `${mode === "recent" ? "Novedades" : "Resultados"}: ${n} ${pluralOf("es", n, { one: "registro", other: "registros" })}${onPage}`;
    if (allWeak) return `Más resultados: ${weak} ${pluralOf("es", weak, { one: "coincidencia más débil", other: "coincidencias más débiles" })}${onPage}`;
    return `Resultados: ${strong} ${pluralOf("es", strong, { one: "coincidencia fuerte", other: "coincidencias fuertes" })}${weak ? ` y ${weak} ${pluralOf("es", weak, { one: "coincidencia más débil", other: "coincidencias más débiles" })}` : ""}${onPage}`;
  },
  weakMore: (n: number): string => `Mostrar ${n} ${pluralOf("es", n, { one: "coincidencia más débil", other: "coincidencias más débiles" })}`,
  metadataTitle: "Búsqueda",
  defaultAskInYourOwnWordsExact: "Estándar: pregunta con tus propias palabras. Palabras exactas: códigos, números y nombres. Por significado: cuando el registro puede usar otras palabras.",
  untitled: "Sin título",
  spaceArchivedReadOnly: "Espacio archivado: solo lectura",
  archived: "archivado",
  companyKnowledgeCuratorReview: "«Conocimiento de la empresa»: revisión por la curaduría",
  exactWordsForCodesAbbreviationsAndExact: "«palabras exactas» para códigos, abreviaturas y nombres exactos",
  byMeaningForARephrasedQuestion: "«por significado» para una pregunta formulada de otra manera",
  defaultToAskInYourOwnWords: "«estándar» para preguntar con tus propias palabras",
  anotherSpace: "otro espacio",
  tryAnotherModeInFilters: (value0: unknown): string => `Prueba otro modo en «Filtros»: ${value0}.`,
  page: (value0: unknown): string => ` · página ${value0}`,
  results: "Resultados",
  found: "Resultados",
  more: (value0: unknown, value1: unknown): string => `${value0}${value1} más`,
  search2: "Buscar",
  searchesAllRecordsAvailableToYouSelect: "Busca en todos los registros a los que tienes acceso. Selecciona un resultado para abrir el registro.",
  whatToSearchFor: "Qué buscar",
  forExampleDeliveryDeadline: "Por ejemplo: plazo de entrega",
  filters: "Filtros",
  active: " · activos",
  searchMode: "Modo de búsqueda",
  space: "Espacio",
  allMySpaces: "todos mis espacios",
  fromDate: "Desde",
  toDate: "Hasta",
  clearFilters: "Borrar filtros",
  askInYourOwnWordsAsYou: "Pregunta con tus propias palabras, como si hablaras con alguien de la empresa. Por ejemplo:",
  tooManyRequests: "Demasiadas peticiones.",
  searchNotCompleted: "Búsqueda no completada.",
  thisSearchIncludesClosedRecordsButOnly: "La búsqueda abarca registros cerrados. En esta vista solo se muestran los abiertos, igual que al buscar con un agente de IA que usa una clave personal. Para buscar en registros cerrados, inicia sesión en el portal con tu propia cuenta.",
  archivedProjectsWereNotSearchedSelect: " No se buscó en los proyectos archivados. Selecciona «",
  inFilters: "» en «Filtros».",
  show: " · mostrar",
  searchResultPages: "Páginas de resultados de búsqueda",
  lastOf: (value0: unknown): string => ` (última de ${value0})`,
  first: "« Primera",
  previous: "‹ Anterior",
  next: "Siguiente ›",
  thisIsTheLastPage: "esta es la última página",
  whatSNewLine: "<tag1/>Novedades",
  filtersLine: "Filtros{value1}{value2}",
  archivedLine: "{value1} (archivado)",
  whatToSearchForLine: "<tag1>Qué buscar</tag1>{value1}",
  whichDecisionsAndTasksLine: "<tag1>Qué decisiones y tareas</tag1>{value1}",
  nothingOnThisPageBackToLine: "No hay resultados en esta página. <tag1>Volver a la primera página</tag1>.",
  nothingFoundLine: "No se ha encontrado nada.{value1}{value2}",
  pageOnThisPageLine: "<tag1>Página: {value1}{value2} · en esta página: {value3}</tag1><tag2>{value4}{value5}{value6}</tag2>",
  searchStopsAfterPageNarrowYourLine: "La búsqueda se detiene tras la página {value1}. Acota la búsqueda con filtros (espacio, tipo, periodo) o con el modo «palabras exactas» para que el resultado que buscas aparezca más arriba.",
};

export const EXAMPLES: Messages<typeof en.EXAMPLES> = ["qué se decidió sobre los plazos", "acuerdos con la empresa contratista", "riesgos del proyecto", "quién se encarga de la entrega"];
