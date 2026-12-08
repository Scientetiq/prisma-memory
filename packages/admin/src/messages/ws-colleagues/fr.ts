// The colleagues page in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const texts: Messages<typeof en.texts> = {
  allColleagues: "Tous les collègues",
  colleagueCard: "Fiche du collègue",
  listCouldNotBeLoadedLine: "<tag1>Impossible de charger la liste.</tag1> {value1}",
  moreColleaguesLine: "Plus de collègues<tag1/>",
};
