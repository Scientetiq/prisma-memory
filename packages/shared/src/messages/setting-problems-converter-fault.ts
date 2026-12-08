// Setting problems of converter-fault.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_CONVERTER_FAULT = defineMessages("shared.setting-problems-converter-fault", {
  expectedASetOfValues: {
    en: "expected a set of values",
    ru: "ожидается набор значений",
  },
  conversionFaultsCanBeRequestedOnly: {
    en: "conversion faults can be requested only on a test installation",
    ru: "сбои преобразования можно запрашивать только на тестовой установке",
  },
  theSettingContainsUnexpectedFieldsRemove: {
    en: "the setting contains unexpected fields. Remove them",
    ru: "в настройке есть лишние поля. Удалите их",
  },
  faultLocationAfterUploadStartsAfter: {
    en: "fault location: after upload starts, after upload finishes, before submission is recorded, after text is received, before the result is saved or while polling the converter",
    ru: "место сбоя: после начала загрузки, после завершения загрузки, до записи отправки, после получения текста, до сохранения результата или во время опроса конвертера",
  },
  faultTypeWorkerShutdownConverterUnavailable: {
    en: "fault type: worker shutdown, converter unavailable, converter error or interrupted request",
    ru: "тип сбоя: остановка исполнителя, конвертер недоступен, ошибка конвертера или прерванный запрос",
  },
  repeatCountFrom1To: {
    en: "repeat count: from 1 to {conversionFaultMaxTimes}",
    ru: "число повторов: от 1 до {conversionFaultMaxTimes}",
  },
  recordTitleSubstring4To200: {
    en: "record title substring: 4 to 200 characters, or empty to match any record",
    ru: "часть названия записи: от 4 до 200 символов или пусто, чтобы подходила любая запись",
  },
});
