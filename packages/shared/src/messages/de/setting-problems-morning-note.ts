// German problems of the morning note settings (morning-note-settings.ts) (table ../setting-problems-morning-note.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_MORNING_NOTE } from "../setting-problems-morning-note.ts";

export default overlay<typeof SP_MORNING_NOTE>()({
  anObject: "ein Objekt {enabled, time, tz, weekdays}",
  unknownFields: "unbekannte Felder: {extra}",
  enabledTrueOrFalse: "enabled — true oder false",
  timeHhMmFrom0000: "time — HH:MM von 00:00 bis 23:59, zum Beispiel 08:00",
  tzNullTheTimeZoneOf: "tz — null (die Zeitzone der Installation) oder eine IANA-Zeitzone, zum Beispiel Europe/Berlin",
  weekdaysAListOfDistinctWhole: "weekdays — eine Liste verschiedener ganzer Zahlen von 1 (Montag) bis 7 (Sonntag); eine leere Liste sendet nichts",
});
