import { overlay } from "../../i18n-overlay.ts";
import type { SP_MODEL_PARAMS } from "../setting-problems-model-params.ts";

export default overlay<typeof SP_MODEL_PARAMS>()({
  samplingAnObjectIsExpected: "sampling: se espera un objeto",
  samplingNotAllowedByThePreset: "sampling.{key}: no lo permite el preajuste",
  samplingOnlyEnableThinkingBooleanIs:
    "sampling.{key}: solo se permite enable_thinking (boolean)",
  samplingStopAStringOrString:
    "sampling.stop: se espera una cadena de texto o una lista de cadenas",
  samplingAFiniteNumberIsExpected: "sampling.{key}: se espera un número finito",
  samplingOutOfRange: "sampling.{key}: fuera de rango",
  paramsAnObjectIsExpected: "params: se espera un objeto",
  pathASameOriginAbsolutePath:
    "path: se espera una ruta absoluta del mismo origen, sin segmentos de puntos, consulta ni fragmento",
  headersAnObjectIsExpected: "headers: se espera un objeto",
  headersHeaderNotAllowedOrInvalid: "headers.{k}: encabezado no permitido o valor no válido",
  authSchemeUnsupportedValue: "auth_scheme: valor no admitido",
  unknownCapability: "{k}: capacidad desconocida",
  presetUnknownChatPreset: "preset: preajuste de chat desconocido",
  presetDoesNotMatchTheChat: "preset: no coincide con el proveedor de chat",
  fixedByTheNativeMessagesApi: "{key}: fijado por la API nativa Messages",
  thinkingOnlyDisabledIsSupported: "thinking: solo se admite disabled",
  apiVersionAYyyyMmDd: "api_version: se espera una versión de API con el formato YYYY-MM-DD",
  fixedByTheNativeGeminiApi: "{key}: fijado por la API nativa de Gemini",
  seedOnlyOffOrSeedIs: "seed: Gemini solo admite off o seed",
  authSchemeGeminiKeysUseX: "auth_scheme: las claves de Gemini usan x-goog-api-key",
  notSupportedByTheNativeGemini: "{key}: no lo admite la API nativa de Gemini",
  unsupportedValue: "{key}: valor no admitido",
  timeoutSecAPositiveBoundedNumber: "timeout_sec: se espera un número positivo acotado",
  aShortIdentifierIsExpected: "{key}: se espera un identificador corto",
  extraBodyAnObjectIsExpected: "extra_body: se espera un objeto",
  extraBodyNotAllowedByThe: "extra_body.{k}: no lo permite el preajuste",
  extraBodyChatTemplateKwargsOnly:
    "extra_body.chat_template_kwargs: solo se permite enable_thinking (boolean)",
  extraBodyProviderOnlyRequireParameters:
    "extra_body.provider: solo se permite require_parameters (boolean)",
  unknownRerankCapability: "{k}: capacidad de reordenación desconocida",
  presetUnknownOrMismatchedRerankPreset:
    "preset: preajuste de reordenación desconocido o que no coincide",
  formatDoesNotMatchTheProvider: "format: no coincide con el proveedor",
  aPositiveBoundedSafeIntegerIs: "{key}: se espera un entero seguro positivo y acotado",
  relevanceFloorANumberBetweenZero:
    "relevance_floor: se espera un número entre cero y uno",
  extraBodyOnlyTheOpenrouterProvider:
    "extra_body.{k}: solo se permite el objeto provider de OpenRouter",
  extraBodyProviderUnsupportedFieldOr:
    "extra_body.provider.{field}: campo o valor no admitido",
  aNonnegativeSafeIntegerIsExpected:
    "{key}: se espera un entero seguro no negativo",
  aPositiveSafeIntegerIsExpected:
    "{key}: se espera un entero seguro positivo",
});
