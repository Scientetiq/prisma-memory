// French (fr) texts of ../setting-problems-org-review.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_ORG_REVIEW } from "../setting-problems-org-review.ts";

export default overlay<typeof SP_ORG_REVIEW>()({
  integerFromTo: "entier de {min} à {max}",
  numberFrom01To1: "nombre de 0,1 à 1 (1 le désactive)",
  unexpectedFields: "champs inattendus : {extra}",
  enabledMustBeTrueOrFalse: "enabled doit valoir true ou false",
  weekdayMustBeAnIntegerFrom: "weekday doit être un entier de 1 (lundi) à 7 (dimanche)",
  timeMustBeHhMmFor: "time doit être au format HH:MM, par exemple 09:00",
  tzMustBeAnIanaTime: "tz doit être un nom de fuseau horaire IANA, par exemple UTC ou Area/City",
  objectFields: "objet {fields}",
});
