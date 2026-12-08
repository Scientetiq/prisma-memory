// Texts of llm-gate-admin.ts that people read in the admin panel or the workplace: check details, states and refusals. Rendered in the
// reader's language when shown (stored texts: in the installation language). Setting keys, codes and commands stay as
// written. Entries whose ru equals en are not translated yet.
import { plural } from "@memory/i18n";
import { defineMessages } from "./define.ts";

export const LLMG = defineMessages("gateway.llm-gate-admin", {
  modelConfigurationIsNotUsable: {
    en: "model configuration is not usable: {modelConfigurationText}",
    ru: "настройки модели непригодны: {modelConfigurationText}",
  },
  noRecordWaits: {
    en: "no record waits",
    ru: "нет ждущих записей",
  },
  recordWaits: {
    en: "1 record waits",
    ru: "ждёт 1 запись",
  },
  recordsWait: {
    en: "{pending} records wait",
    ru: "ждут записей: {pending}",
  },
  aiIsOffForAModel: {
    en: "AI is off: {value} for a model",
    ru: "ИИ выключен; для модели: {value}",
  },
  modelBudgetExhaustedUntilTheBudget: {
    en: "model budget exhausted: {value} until the budget is raised or the next period starts",
    ru: "бюджет модели исчерпан; {value} — до повышения бюджета или начала следующего периода",
  },
  recordsWait2: {
    en: "{blocked} records wait",
    ru: "ждут записей: {blocked}",
  },
  forAPermittedModel: {
    en: "{detail}; {value} for a permitted model",
    ru: "{detail}; для разрешённой модели: {value}",
  },
  theModelIsUnavailableWithThe: {
    en: "the model is unavailable with the current settings: check the gateway address, key and model name",
    ru: "модель недоступна при текущих настройках: проверьте адрес шлюза, ключ и имя модели",
  },
  respondsTooSlowly: {
    en: "responds too slowly",
    ru: "отвечает слишком медленно",
  },
  isBusy: {
    en: "is busy",
    ru: "занята",
  },
  theModelCallsArePausedUntil: {
    en: "the model {value}: calls are paused until {hhmm}",
    ru: "модель {value}: обращения приостановлены до {hhmm}",
  },
  theModelHasAnsweredWithAn: {
    en: "the model has answered with an error {answered_error_streak} times in a row — see the unprocessed list",
    ru: "модель отвечает ошибкой уже {answered_error_streak} раз подряд — см. список необработанного",
  },
  oneDay: {
    en: "one day",
    ru: "сутки",
  },
  modelRequestsHaveBeenWaitingMore: {
    en: "model requests have been waiting more than {value}: {forModel}",
    ru: "запросы к модели ждут дольше, чем {value}: {forModel}",
  },
  nightJobsHaveBeenWaitingMore: {
    en: "night jobs have been waiting more than {span} because of the nightly model limit. The rest will run on following nights. Waiting for the model: {forModel}",
    ru: "ночные задания ждут дольше, чем {span}, из-за ночного предела обращений к модели. Остальные выполнятся в следующие ночи. Ждут модель: {forModel}",
  },
  setByAnAdministrator: {
    en: "set by an administrator",
    ru: "поставил администратор",
  },
  aCheckIsRunning: {
    en: "a check is running",
    ru: "идёт проверка",
  },
  theModelIsReservedForDeveloper: {
    en: "the model is reserved for developer test checks",
    ru: "модель отдана тестовым проверкам разработчика",
  },
  pausedUntil: {
    en: "paused until {hhmm}: {why}",
    ru: "приостановлено до {hhmm}: {why}",
  },
  modelDisabledUsingCannedResponses: {
    en: "model disabled: using canned responses",
    ru: "модель выключена: вместо её ответов — заготовки",
  },
  theModelRequiresATestLease: {
    en: "the model requires a test lease: the lease expires at {hhmm}",
    ru: "модель доступна только по тестовому разрешению: разрешение действует до {hhmm}",
  },
  theModelRequiresATestLease2: {
    en: "the model requires a test lease: no lease is active",
    ru: "модель доступна только по тестовому разрешению: сейчас разрешения нет",
  },
  waitingForTheModel: {
    en: "waiting for the model: {forModel}",
    ru: "ждут модель: {forModel}",
  },
  theModelIsWorking: {
    en: "the model is working",
    ru: "модель работает",
  },
  theRequestBodyIsNotJson: {
    en: "The request body is not JSON",
    ru: "Тело запроса — не JSON",
  },
  theRequestBodyMustBeA: {
    en: "The request body must be a JSON object",
    ru: "Тело запроса должно быть объектом JSON",
  },
  ownerMustBeToCharactersLatin: {
    en: "owner must be 1 to 80 characters: Latin letters, digits and . _ : @ -",
    ru: "owner — от 1 до 80 символов: латинские буквы, цифры и . _ : @ -",
  },
  pauseDurationTtlSecMustBe: {
    en: "Pause duration (ttl_sec) must be a whole number from 30 seconds to 4 hours",
    ru: "Длительность паузы (ttl_sec) — целое число от 30 секунд до 4 часов",
  },
  pauseReasonReasonMustBeFloor: {
    en: "Pause reason (reason) must be floor (test queue), test (test) or admin (administrator)",
    ru: "Причина паузы (reason) — floor (тестовая очередь), test (проверка) или admin (администратор)",
  },
  explanationNoteMustBeAString: {
    en: "Explanation (note) must be a string of up to 120 characters",
    ru: "Пояснение (note) — строка до 120 символов",
  },
  leaseDurationTtlSecMustBe: {
    en: "Lease duration (ttl_sec) must be a whole number from 10 seconds to 2 minutes",
    ru: "Срок разрешения (ttl_sec) — целое число от 10 секунд до 2 минут",
  },
  registrationDurationTtlSecMustBe: {
    en: "Registration duration (ttl_sec) must be a whole number from 15 seconds to 5 minutes",
    ru: "Срок регистрации (ttl_sec) — целое число от 15 секунд до 5 минут",
  },
  hoursSpan: {
    en: "{hours} h",
    ru: "{hours} ч",
  },
  minutesSpan: {
    en: "{minutes} min",
    ru: "{minutes} мин",
  },
  recordsWaitCount: {
    en: plural({ one: "{count} record waits", other: "{count} records wait" }),
    ru: plural({ one: "{count} запись ждёт", few: "{count} записи ждут", many: "{count} записей ждут", other: "{count} записей ждут" }),
  },
  theModelHasAnsweredWithAnCount: {
    en: plural({ one: "the model has answered with an error {count} time in a row — see the unprocessed list", other: "the model has answered with an error {count} times in a row — see the unprocessed list" }),
    ru: plural({ one: "модель {count} раз подряд ответила ошибкой — см. список необработанных", few: "модель {count} раза подряд ответила ошибкой — см. список необработанных", many: "модель {count} раз подряд ответила ошибкой — см. список необработанных", other: "модель {count} раз подряд ответила ошибкой — см. список необработанных" }),
  },
});
