import { overlay } from "../../i18n-overlay.ts";
import type { SP_MORNING_NOTE } from "../setting-problems-morning-note.ts";

export default overlay<typeof SP_MORNING_NOTE>()({
  anObject: "un objeto {enabled, time, tz, weekdays}",
  unknownFields: "campos desconocidos: {extra}",
  enabledTrueOrFalse: "enabled: true o false",
  timeHhMmFrom0000: "time: HH:MM de 00:00 a 23:59, por ejemplo 08:00",
  tzNullTheTimeZoneOf:
    "tz: null (la zona horaria de la instalación) o una zona horaria IANA, por ejemplo Europe/Berlin",
  weekdaysAListOfDistinctWhole:
    "weekdays: una lista de números enteros distintos de 1 (lunes) a 7 (domingo); una lista vacía no envía nada",
});
