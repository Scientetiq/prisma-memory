// The colleague directory in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const colleagues: Messages<typeof en.colleagues> = {
  colleagues: "Colegas",
  findAColleagueByNameOrDepartment: "Busca colegas por nombre o departamento y abre los registros relacionados con cada persona.",
  nameOrDepartment: "Nombre o departamento",
  forExampleSmith: "Por ejemplo: García",
  theColleagueDirectoryIsUnavailableToYou: "No tienes acceso al directorio de colegas. Solo pueden verlo las personas de la empresa.",
  noColleagueCardsYetTheyAppearWhen: "Aún no hay perfiles de colegas. Aparecerán cuando la administración suba la tabla organizativa.",
  noCardsOnThisPageTheyAre: "No hay perfiles en esta página. Están más abajo en la lista.",
  noOneFoundForCheckTheSpelling: (value0: unknown): string => `No se ha encontrado a nadie para «${value0}». Revisa cómo lo escribiste o busca por apellido o departamento.`,
  showingTheFirstRefineYourSearchTo: (value0: unknown): string => `Resultados iniciales (${value0}). Acota la búsqueda para encontrar a la persona que buscas.`,
  colleagueCardsAreInColleaguesSearchBy: "Los perfiles de colegas están en «Colegas». Allí puedes buscar por nombre y departamento.",
  recordsInvolving: "Registros relacionados con",
  colleague: "colega",
  unnamed: "Sin nombre",
};
