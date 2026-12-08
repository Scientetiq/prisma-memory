// German problems of the org review settings (org-review.ts) (table ../setting-problems-org-review.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_ORG_REVIEW } from "../setting-problems-org-review.ts";

export default overlay<typeof SP_ORG_REVIEW>()({
  integerFromTo: "ganze Zahl von {min} bis {max}",
  numberFrom01To1: "Zahl von 0.1 bis 1 (1 schaltet es aus)",
  unexpectedFields: "unerwartete Felder: {extra}",
  enabledMustBeTrueOrFalse: "enabled muss true oder false sein",
  weekdayMustBeAnIntegerFrom: "weekday muss eine ganze Zahl von 1 (Montag) bis 7 (Sonntag) sein",
  timeMustBeHhMmFor: "time muss HH:MM sein, zum Beispiel 09:00",
  tzMustBeAnIanaTime: "tz muss der Name einer IANA-Zeitzone sein, zum Beispiel UTC oder Area/City",
  objectFields: "Objekt {fields}",
});
