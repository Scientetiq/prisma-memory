// Setting problems of org-review.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_ORG_REVIEW = defineMessages("shared.setting-problems-org-review", {
  integerFromTo: {
    en: "integer from {min} to {max}",
    ru: "целое число от {min} до {max}",
  },
  numberFrom01To1: {
    en: "number from 0.1 to 1 (1 disables it)",
    ru: "число от 0.1 до 1 (1 отключает)",
  },
  unexpectedFields: {
    en: "unexpected fields: {extra}",
    ru: "лишние поля: {extra}",
  },
  enabledMustBeTrueOrFalse: {
    en: "enabled must be true or false",
    ru: "enabled должно быть true или false",
  },
  weekdayMustBeAnIntegerFrom: {
    en: "weekday must be an integer from 1 (Monday) to 7 (Sunday)",
    ru: "weekday должно быть целым числом от 1 (понедельник) до 7 (воскресенье)",
  },
  timeMustBeHhMmFor: {
    en: "time must be HH:MM, for example 09:00",
    ru: "time должно быть в формате ЧЧ:ММ, например 09:00",
  },
  tzMustBeAnIanaTime: {
    en: "tz must be an IANA time zone name, for example UTC or Area/City",
    ru: "tz должно быть именем часового пояса IANA, например UTC или Area/City",
  },
  objectFields: {
    en: "object {fields}",
    ru: "объект {fields}",
  },
});
