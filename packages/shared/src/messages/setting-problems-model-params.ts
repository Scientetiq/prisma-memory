// Setting problems of models/capabilities.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_MODEL_PARAMS = defineMessages("shared.setting-problems-model-params", {
  samplingAnObjectIsExpected: {
    en: "sampling: an object is expected",
    ru: "sampling: ожидается объект",
  },
  samplingNotAllowedByThePreset: {
    en: "sampling.{key}: not allowed by the preset",
    ru: "sampling.{key}: пресет не допускает",
  },
  samplingOnlyEnableThinkingBooleanIs: {
    en: "sampling.{key}: only enable_thinking (boolean) is allowed",
    ru: "sampling.{key}: допустим только enable_thinking (boolean)",
  },
  samplingStopAStringOrString: {
    en: "sampling.stop: a string or string array is expected",
    ru: "sampling.stop: ожидается строка или массив строк",
  },
  samplingAFiniteNumberIsExpected: {
    en: "sampling.{key}: a finite number is expected",
    ru: "sampling.{key}: ожидается конечное число",
  },
  samplingOutOfRange: {
    en: "sampling.{key}: out of range",
    ru: "sampling.{key}: вне допустимого диапазона",
  },
  paramsAnObjectIsExpected: {
    en: "params: an object is expected",
    ru: "params: ожидается объект",
  },
  pathASameOriginAbsolutePath: {
    en: "path: a same-origin absolute path without dot segments, query or fragment is expected",
    ru: "path: ожидается абсолютный путь на том же источнике (origin) без сегментов с точками, параметров запроса и фрагмента",
  },
  headersAnObjectIsExpected: {
    en: "headers: an object is expected",
    ru: "headers: ожидается объект",
  },
  headersHeaderNotAllowedOrInvalid: {
    en: "headers.{k}: header not allowed or invalid value",
    ru: "headers.{k}: заголовок не разрешён или значение неверно",
  },
  authSchemeUnsupportedValue: {
    en: "auth_scheme: unsupported value",
    ru: "auth_scheme: неподдерживаемое значение",
  },
  unknownCapability: {
    en: "{k}: unknown capability",
    ru: "{k}: неизвестная возможность",
  },
  presetUnknownChatPreset: {
    en: "preset: unknown chat preset",
    ru: "preset: неизвестный пресет чата",
  },
  presetDoesNotMatchTheChat: {
    en: "preset: does not match the chat provider",
    ru: "preset: не соответствует провайдеру чата",
  },
  fixedByTheNativeMessagesApi: {
    en: "{key}: fixed by the native Messages API",
    ru: "{key}: фиксируется родным API Messages",
  },
  thinkingOnlyDisabledIsSupported: {
    en: "thinking: only disabled is supported",
    ru: "thinking: поддерживается только disabled",
  },
  apiVersionAYyyyMmDd: {
    en: "api_version: a YYYY-MM-DD API version is expected",
    ru: "api_version: ожидается версия API в формате ГГГГ-ММ-ДД",
  },
  fixedByTheNativeGeminiApi: {
    en: "{key}: fixed by the native Gemini API",
    ru: "{key}: фиксируется родным API Gemini",
  },
  seedOnlyOffOrSeedIs: {
    en: "seed: only off or seed is supported by Gemini",
    ru: "seed: Gemini поддерживает только off или seed",
  },
  authSchemeGeminiKeysUseX: {
    en: "auth_scheme: Gemini keys use x-goog-api-key",
    ru: "auth_scheme: ключи Gemini используют x-goog-api-key",
  },
  notSupportedByTheNativeGemini: {
    en: "{key}: not supported by the native Gemini API",
    ru: "{key}: родной API Gemini не поддерживает",
  },
  unsupportedValue: {
    en: "{key}: unsupported value",
    ru: "{key}: неподдерживаемое значение",
  },
  timeoutSecAPositiveBoundedNumber: {
    en: "timeout_sec: a positive bounded number is expected",
    ru: "timeout_sec: ожидается положительное число в допустимых пределах",
  },
  aShortIdentifierIsExpected: {
    en: "{key}: a short identifier is expected",
    ru: "{key}: ожидается короткий идентификатор",
  },
  extraBodyAnObjectIsExpected: {
    en: "extra_body: an object is expected",
    ru: "extra_body: ожидается объект",
  },
  extraBodyNotAllowedByThe: {
    en: "extra_body.{k}: not allowed by the preset",
    ru: "extra_body.{k}: пресет не допускает",
  },
  extraBodyChatTemplateKwargsOnly: {
    en: "extra_body.chat_template_kwargs: only enable_thinking (boolean) is allowed",
    ru: "extra_body.chat_template_kwargs: допустим только enable_thinking (boolean)",
  },
  extraBodyProviderOnlyRequireParameters: {
    en: "extra_body.provider: only require_parameters (boolean) is allowed",
    ru: "extra_body.provider: допустим только require_parameters (boolean)",
  },
  unknownRerankCapability: {
    en: "{k}: unknown rerank capability",
    ru: "{k}: неизвестная возможность реранкера",
  },
  presetUnknownOrMismatchedRerankPreset: {
    en: "preset: unknown or mismatched rerank preset",
    ru: "preset: неизвестный или неподходящий пресет реранкера",
  },
  formatDoesNotMatchTheProvider: {
    en: "format: does not match the provider",
    ru: "format: не соответствует провайдеру",
  },
  aPositiveBoundedSafeIntegerIs: {
    en: "{key}: a positive bounded safe integer is expected",
    ru: "{key}: ожидается положительное целое число в допустимых пределах",
  },
  relevanceFloorANumberBetweenZero: {
    en: "relevance_floor: a number between zero and one is expected",
    ru: "relevance_floor: ожидается число от нуля до единицы",
  },
  extraBodyOnlyTheOpenrouterProvider: {
    en: "extra_body.{k}: only the OpenRouter provider object is allowed",
    ru: "extra_body.{k}: допустим только объект провайдера OpenRouter",
  },
  extraBodyProviderUnsupportedFieldOr: {
    en: "extra_body.provider.{field}: unsupported field or value",
    ru: "extra_body.provider.{field}: неподдерживаемое поле или значение",
  },
  aNonnegativeSafeIntegerIsExpected: {
    en: "{key}: a nonnegative safe integer is expected",
    ru: "{key}: ожидается неотрицательное безопасное целое число",
  },
  aPositiveSafeIntegerIsExpected: {
    en: "{key}: a positive safe integer is expected",
    ru: "{key}: ожидается положительное безопасное целое число",
  },
});
