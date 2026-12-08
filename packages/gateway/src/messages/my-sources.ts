// Refusal texts of the page My sources.
import { defineMessages } from "./define.ts";

export const MY_SOURCES = defineMessages("gateway.my-sources", {
  consent_outdated: {
    en: "The consent text has changed. Read the current text and confirm it",
    ru: "Текст согласия изменился. Прочитайте текущий текст и подтвердите его",
  },
  status_conflict: {
    en: "The source cannot do this in its current state",
    ru: "В нынешнем состоянии источник этого сделать не может",
  },
  create_conflict: {
    en: "No source was added: you have reached the limit of sources, or your account cannot add one",
    ru: "Источник не добавлен: вы достигли предела числа источников, или ваша учётная запись не может его добавить",
  },
  name_invalid: {
    en: "name: from 1 to 200 characters, not only spaces, without control characters",
    ru: "name: от 1 до 200 символов, не только пробелы, без управляющих символов",
  },
  body: {
    en: "The request body must be a JSON object",
    ru: "Тело запроса должно быть объектом JSON",
  },
  accepted: {
    en: "accepted: true, after the person confirmed the consent text shown to them",
    ru: "accepted: true — после того как человек подтвердил показанный ему текст согласия",
  },
  consent_version: {
    en: "consent_version: the version of the consent text shown to the person",
    ru: "consent_version: версия текста согласия, показанного человеку",
  },
  receiving_off: {
    en: "Receiving from sources is switched off on this installation",
    ru: "Получение из источников на этой установке выключено",
  },
});
