// Setting problems of models/usage.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_MODEL_USAGE = defineMessages("shared.setting-problems-model-usage", {
  anObjectIsExpected: {
    en: "{at}: an object {\"model\": …, \"input_per_mtok\": …, \"output_per_mtok\": …} is expected",
    ru: "{at}: ожидается объект {\"model\": …, \"input_per_mtok\": …, \"output_per_mtok\": …}",
  },
  unknownFields: {
    en: "{at}: unknown fields {extra}",
    ru: "{at}: неизвестные поля {extra}",
  },
  modelANameWithoutSpacesAt: {
    en: "{at}: model — a name without spaces at the ends",
    ru: "{at}: model — имя без пробелов по краям",
  },
  endpointTheHostAndOptionalPort: {
    en: "{at}: endpoint — the host and optional port of the base URL, for example api.example.com or model-server:8000",
    ru: "{at}: endpoint — узел и необязательный порт базового URL, например api.example.com или model-server:8000",
  },
  endpointWriteTheHostWithoutThe: {
    en: "{at}: endpoint — write the host without the default port ({endpoint})",
    ru: "{at}: endpoint — запишите узел без порта по умолчанию ({endpoint})",
  },
  aNumber0OrMore: {
    en: "{at}: {k} — a number, 0 or more",
    ru: "{at}: {k} — число, 0 или больше",
  },
  aListOfPricesIsExpected: {
    en: "a list of prices [{\"model\": …, \"input_per_mtok\": …, \"output_per_mtok\": …}] is expected",
    ru: "ожидается список цен [{\"model\": …, \"input_per_mtok\": …, \"output_per_mtok\": …}]",
  },
  atMostEntries: {
    en: "at most {pricesMax} entries",
    ru: "не более {pricesMax} записей",
  },
  aWholeNumberOfDaysFrom: {
    en: "a whole number of days from {usageRetentionRange} to {usageRetentionRange2}",
    ru: "целое число дней от {usageRetentionRange} до {usageRetentionRange2}",
  },
  anObjectIsExpected2: {
    en: "an object {\"currency\": \"USD\", \"daily\": null, \"monthly\": null, \"warn_ratio\": 0.8, \"search\": \"degrade\"} is expected",
    ru: "ожидается объект {\"currency\": \"USD\", \"daily\": null, \"monthly\": null, \"warn_ratio\": 0.8, \"search\": \"degrade\"}",
  },
  unknownFields2: {
    en: "unknown fields {extra}",
    ru: "неизвестные поля {extra}",
  },
  currencyAThreeLetterCodeIn: {
    en: "currency — a three-letter code in capitals, for example USD or EUR",
    ru: "currency — трёхбуквенный код заглавными буквами, например USD или EUR",
  },
  nullNoLimitOrAnAmount: {
    en: "{k} — null (no limit) or an amount from 0 to {budgetMax}",
    ru: "{k} — null (без лимита) или сумма от 0 до {budgetMax}",
  },
  warnRatioAShareAbove0: {
    en: "warn_ratio — a share above 0 and at most 1, for example 0.8",
    ru: "warn_ratio — доля больше 0 и не больше 1, например 0.8",
  },
  searchDegradeOrAllow: {
    en: "search — {degrade} or {allow}",
    ru: "search — {degrade} или {allow}",
  },
});
