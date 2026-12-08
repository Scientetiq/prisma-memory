// French (fr) texts of ../setting-problems-morning-note.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_MORNING_NOTE } from "../setting-problems-morning-note.ts";

export default overlay<typeof SP_MORNING_NOTE>()({
  anObject: "un objet {enabled, time, tz, weekdays}",
  unknownFields: "champs inconnus : {extra}",
  enabledTrueOrFalse: "enabled : true ou false",
  timeHhMmFrom0000: "time : HH:MM de 00:00 à 23:59, par exemple 08:00",
  tzNullTheTimeZoneOf: "tz : null (le fuseau horaire de l’instance) ou un fuseau horaire IANA, par exemple Europe/Berlin",
  weekdaysAListOfDistinctWhole: "weekdays : une liste d’entiers distincts de 1 (lundi) à 7 (dimanche) ; une liste vide n’envoie rien",
});
