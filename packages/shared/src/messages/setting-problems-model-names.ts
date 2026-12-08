// Setting problems of models/names.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_MODEL_NAMES = defineMessages("shared.setting-problems-model-names", {
  removeTheSpacesAtTheStart: {
    en: "remove the spaces at the start and at the end of the model name",
    ru: "уберите пробелы в начале и в конце имени модели",
  },
  theModelNameMustBeOne: {
    en: "the model name must be one line without control characters",
    ru: "имя модели должно быть одной строкой без управляющих символов",
  },
  theModelNameIsLongerThan: {
    en: "the model name is longer than {modelMax} characters",
    ru: "имя модели длиннее {modelMax} символов",
  },
  theGeminiModelMustBeA: {
    en: "the Gemini model must be a simple name of letters, digits, dots, underscores and dashes, without dot segments",
    ru: "модель Gemini должна быть простым именем из букв, цифр, точек, подчёркиваний и дефисов, без сегментов из точек",
  },
});
