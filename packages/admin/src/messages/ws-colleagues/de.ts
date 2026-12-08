// Colleagues page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const texts: Messages<typeof en.texts> = {
  allColleagues: "Alle im Kollegium",
  colleagueCard: "Personenkarte",
  listCouldNotBeLoadedLine: "<tag1>Die Liste konnte nicht geladen werden.</tag1> {value1}",
  moreColleaguesLine: "Weitere Personen<tag1/>",
};
