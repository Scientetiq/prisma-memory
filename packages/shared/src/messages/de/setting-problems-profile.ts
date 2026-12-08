// German problems of the work profile settings (profile-check.ts) (table ../setting-problems-profile.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_PROFILE } from "../setting-problems-profile.ts";

export default overlay<typeof SP_PROFILE>()({
  unexpectedFields: "unerwartete Felder: {extra}",
  tokensForTheEntireProfile: "Tokens für das gesamte Profil",
  tokensForASingleSection: "Tokens für einen einzelnen Abschnitt",
  daysBeforeCurrentWorkIsOut: "Tage, bis „Aktuelle Arbeit“ veraltet ist",
  mustBeAnIntegerFromTo: "{k} ({words}) muss eine ganze Zahl von {min} bis {max} sein",
  sectionMaxTokensCannotExceedMax: "section_max_tokens darf max_tokens nicht überschreiten: Ein Abschnitt kann nicht länger sein als das gesamte Profil",
  objectFields: "Objekt {fields}",
});
