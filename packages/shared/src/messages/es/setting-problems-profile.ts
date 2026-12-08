import { overlay } from "../../i18n-overlay.ts";
import type { SP_PROFILE } from "../setting-problems-profile.ts";

export default overlay<typeof SP_PROFILE>()({
  unexpectedFields: "campos no esperados: {extra}",
  tokensForTheEntireProfile: "tokens para todo el perfil",
  tokensForASingleSection: "tokens para una sola sección",
  daysBeforeCurrentWorkIsOut: "días antes de que «Trabajo actual» quede desactualizado",
  mustBeAnIntegerFromTo: "{k} ({words}) debe ser un entero de {min} a {max}",
  sectionMaxTokensCannotExceedMax:
    "section_max_tokens no puede superar max_tokens: una sección no puede ser más larga que todo el perfil",
  objectFields: "objeto {fields}",
});
