// The colleague directory in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const texts: Messages<typeof en.texts> = {
  allColleagues: "Todas las personas",
  colleagueCard: "Perfil de colega",
  listCouldNotBeLoadedLine: "<tag1>No se pudo cargar la lista.</tag1> {value1}",
  moreColleaguesLine: "Más colegas<tag1/>",
};
