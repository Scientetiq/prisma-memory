import { overlay } from "../../i18n-overlay.ts";
import type { SP_ORG_REVIEW } from "../setting-problems-org-review.ts";

export default overlay<typeof SP_ORG_REVIEW>()({
  integerFromTo: "entero de {min} a {max}",
  numberFrom01To1: "número de 0.1 a 1 (1 lo desactiva)",
  unexpectedFields: "campos no esperados: {extra}",
  enabledMustBeTrueOrFalse: "enabled debe ser true o false",
  weekdayMustBeAnIntegerFrom: "weekday debe ser un entero de 1 (lunes) a 7 (domingo)",
  timeMustBeHhMmFor: "time debe tener el formato HH:MM, por ejemplo 09:00",
  tzMustBeAnIanaTime:
    "tz debe ser un nombre de zona horaria IANA, por ejemplo UTC o Area/City",
  objectFields: "objeto {fields}",
});
