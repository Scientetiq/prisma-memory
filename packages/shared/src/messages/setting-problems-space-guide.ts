// Setting problems of space-guide.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_SPACE_GUIDE = defineMessages("shared.setting-problems-space-guide", {
  unexpectedFields: {
    en: "unexpected fields: {extra}",
    ru: "лишние поля: {extra}",
  },
  maxTokensTokensForTheEntire: {
    en: "max_tokens (tokens for the entire guide) must be an integer from {maxTokensRange} to {maxTokensRange2}",
    ru: "max_tokens (токенов на всё описание пространства) должно быть целым числом от {maxTokensRange} до {maxTokensRange2}",
  },
  objectFields: {
    en: "object {fields}",
    ru: "объект {fields}",
  },
});
