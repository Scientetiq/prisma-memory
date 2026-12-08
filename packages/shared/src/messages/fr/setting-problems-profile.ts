// French (fr) texts of ../setting-problems-profile.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_PROFILE } from "../setting-problems-profile.ts";

export default overlay<typeof SP_PROFILE>()({
  unexpectedFields: "champs inattendus : {extra}",
  tokensForTheEntireProfile: "jetons pour l’ensemble du profil",
  tokensForASingleSection: "jetons pour une seule section",
  daysBeforeCurrentWorkIsOut: "jours avant que « Travail en cours » soit périmé",
  mustBeAnIntegerFromTo: "{k} ({words}) doit être un entier de {min} à {max}",
  sectionMaxTokensCannotExceedMax: "section_max_tokens ne peut pas dépasser max_tokens : une section ne peut pas être plus longue que le profil entier",
  objectFields: "objet {fields}",
});
