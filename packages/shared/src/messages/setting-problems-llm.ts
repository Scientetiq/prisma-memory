// Setting problems of llm-state.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_LLM = defineMessages("shared.setting-problems-llm", {
  noMoreThanOneRequestTo: {
    en: "no more than one request to the model at a time; a value that sets another number or another field is not saved",
    ru: "не более одного запроса к модели одновременно; значение с другим числом или другим полем не сохраняется",
  },
  expectedASetOfValues: {
    en: "expected a set of values",
    ru: "ожидается набор значений",
  },
  theSettingContainsUnexpectedFieldsRemove: {
    en: "the setting contains unexpected fields. Remove them",
    ru: "в настройке есть лишние поля. Удалите их",
  },
  pauseWhenTheModelIsBusy: {
    en: "pause when the model is busy: a whole number of seconds from 10 seconds to one hour",
    ru: "пауза, когда модель занята: целое число секунд от 10 секунд до часа",
  },
  maximumPauseWhenTheModelIs: {
    en: "maximum pause when the model is busy: at least as long as the initial pause and up to 6 hours",
    ru: "максимальная пауза, когда модель занята: не короче начальной паузы и не более 6 часов",
  },
  consecutiveSlowResponsesBeforePausing1: {
    en: "consecutive slow responses before pausing: 1 to 20",
    ru: "число медленных ответов подряд до паузы: от 1 до 20",
  },
  waitAfterAnInterruptedRequest0: {
    en: "wait after an interrupted request: 0 to 15 minutes, specified in seconds",
    ru: "ожидание после прерванного запроса: от 0 до 15 минут, задаётся в секундах",
  },
  requestCompletionTimeAllowedAtShutdown: {
    en: "request completion time allowed at shutdown: 0 to 25 seconds",
    ru: "время на завершение запроса при остановке: от 0 до 25 секунд",
  },
  timeBeforeAnAlertForA: {
    en: "time before an alert for a long wait: 1–168 hours",
    ru: "время до оповещения о долгом ожидании: 1–168 часов",
  },
  pauseBeforeRetryingAWholeNumber: {
    en: "pause before retrying: a whole number of seconds from 5 seconds to one hour",
    ru: "пауза перед повторной попыткой: целое число секунд от 5 секунд до часа",
  },
  maximumPauseBeforeRetryingAtLeast: {
    en: "maximum pause before retrying: at least as long as the initial pause and up to 6 hours",
    ru: "максимальная пауза перед повторной попыткой: не короче начальной паузы и не более 6 часов",
  },
  daytimeWaitBeforeDeferringAMeeting: {
    en: "daytime wait before deferring a meeting to the night queue: 0 to 1440 minutes",
    ru: "дневное ожидание до переноса встречи в ночную очередь: от 0 до 1440 минут",
  },
  consecutiveSlowResponsesBeforeARecord: {
    en: "consecutive slow responses before a record takes too long: 2 to 20",
    ru: "число медленных ответов подряд до того, как запись обрабатывается слишком долго: от 2 до 20",
  },
  provideARecordTitleSubstringOf: {
    en: "provide a record title substring of 8 to 200 characters. You can request a fault only for your own test records",
    ru: "укажите часть названия записи от 8 до 200 символов. Сбой можно запросить только для собственных тестовых записей",
  },
  alwaysBusyYesOrNo: {
    en: "“always busy”: yes or no",
    ru: "«всегда занята»: да или нет",
  },
  numberOfBusyResponses0To: {
    en: "number of “busy” responses: 0 to 20",
    ru: "число ответов «занята»: от 0 до 20",
  },
  faultTypeBusyUnavailableNetworkInterruption: {
    en: "fault type: busy, unavailable, network interruption, timeout, gateway error, rejected key or unknown model",
    ru: "тип сбоя: занята, недоступна, обрыв сети, тайм-аут, ошибка шлюза, отклонённый ключ или неизвестная модель",
  },
  aConfigurationFaultKeyOrModel: {
    en: "a configuration fault (key or model name) can be set only to “always”. It does not change the attempt count",
    ru: "сбой конфигурации (ключ или имя модели) можно задать только как «всегда». Число попыток он не меняет",
  },
  timeToHoldTheModel0: {
    en: "time to hold the model: 0 to 60 seconds, specified in milliseconds",
    ru: "время удержания модели: от 0 до 60 секунд, задаётся в миллисекундах",
  },
  cannedResponseYesOrNo: {
    en: "“canned response”: yes or no",
    ru: "«готовый ответ»: да или нет",
  },
  cannedResponsesAndModelHoldsAre: {
    en: "canned responses and model holds are allowed only on a test installation",
    ru: "готовые ответы и удержание модели разрешены только на тестовой установке",
  },
});
