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
  // the sources a person connects with their own provider account (meeting-sources.ts)
  kind_invalid: {
    en: "kind: a kind of account that people connect themselves on this installation",
    ru: "kind: вид аккаунта, который люди подключают сами на этой установке",
  },
  language_invalid: {
    en: "language: a language code such as en or en-US",
    ru: "language: код языка, например en или en-US",
  },
  oauth_body: {
    en: "state and code: strings of 1 to 2048 characters",
    ru: "state и code: строки от 1 до 2048 символов",
  },
  source_limit: {
    en: "No source was added: you have reached the limit of meeting sources, those not yet connected included",
    ru: "Источник не добавлен: вы достигли предела числа источников встреч, считая ещё не подключённые",
  },
  oauth_app_missing: {
    en: "Connecting this kind of account is not set up here, or the provider refuses the application",
    ru: "Подключение аккаунтов этого вида здесь не настроено, или провайдер не принимает приложение",
  },
  oauth_scope_missing: {
    en: "The provider did not grant a permission this source needs. Reconnect and allow it",
    ru: "Провайдер не дал разрешение, которое нужно этому источнику. Подключите аккаунт заново и разрешите его",
  },
  oauth_refused: {
    en: "The account is not connected. Connect it again",
    ru: "Аккаунт не подключён. Подключите его заново",
  },
  oauth_attempt_invalid: {
    en: "This sign-in is no longer valid. Start again",
    ru: "Этот вход больше не действует. Начните заново",
  },
  oauth_exchange_refused: {
    en: "The provider did not complete the sign-in. Start again",
    ru: "Провайдер не завершил вход. Начните заново",
  },
  oauth_provider_unavailable: {
    en: "The provider gave no usable answer. Try again later",
    ru: "Провайдер не дал пригодного ответа. Попробуйте позже",
  },
});
