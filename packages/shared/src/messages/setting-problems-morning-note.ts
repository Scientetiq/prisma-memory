// Setting problems of morning-note-settings.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_MORNING_NOTE = defineMessages("shared.setting-problems-morning-note", {
  anObject: {
    en: "an object {enabled, time, tz, weekdays}",
    ru: "объект {enabled, time, tz, weekdays}",
  },
  unknownFields: {
    en: "unknown fields: {extra}",
    ru: "неизвестные поля: {extra}",
  },
  enabledTrueOrFalse: {
    en: "enabled — true or false",
    ru: "enabled — true или false",
  },
  timeHhMmFrom0000: {
    en: "time — HH:MM from 00:00 to 23:59, for example 08:00",
    ru: "time — ЧЧ:ММ от 00:00 до 23:59, например 08:00",
  },
  tzNullTheTimeZoneOf: {
    en: "tz — null (the time zone of the instance) or an IANA time zone, for example Europe/Berlin",
    ru: "tz — null (часовой пояс установки) или часовой пояс IANA, например Europe/Berlin",
  },
  weekdaysAListOfDistinctWhole: {
    en: "weekdays — a list of distinct whole numbers from 1 (Monday) to 7 (Sunday); an empty list sends nothing",
    ru: "weekdays — список различных целых чисел от 1 (понедельник) до 7 (воскресенье); пустой список ничего не отправляет",
  },
});
