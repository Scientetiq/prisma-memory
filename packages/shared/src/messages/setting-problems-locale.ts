// Setting problems of locale.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_LOCALE = defineMessages("shared.setting-problems-locale", {
  aListOfLanguageCodesIs: {
    en: "a list of language codes is expected, such as [\"en\", \"de\"]",
    ru: "ожидается список кодов языков, например [\"en\", \"de\"]",
  },
  eachLanguageOnce: {
    en: "each language once",
    ru: "каждый язык — один раз",
  },
  englishCannotBeRemoved: {
    en: "English (\"{defaultLocale}\") cannot be removed",
    ru: "английский (\"{defaultLocale}\") удалить нельзя",
  },
  allowedLanguages: {
    en: "allowed {values}",
    ru: "допустимо: {values}",
  },
  productNameNotText: {
    en: "the name must be text",
    ru: "название должно быть текстом",
  },
  productNamePadded: {
    en: "the name must not start or end with a space",
    ru: "название не должно начинаться или заканчиваться пробелом",
  },
  productNameLineBreak: {
    en: "the name must be one line",
    ru: "название должно быть в одну строку",
  },
  productNameControl: {
    en: "the name must not contain control characters",
    ru: "в названии не должно быть управляющих символов",
  },
  productNameFormat: {
    en: "the name must not contain invisible formatting characters, such as a change of text direction",
    ru: "в названии не должно быть невидимых символов форматирования, например смены направления текста",
  },
  productNameReserved: {
    en: "the name must not contain <, >, \" or :",
    ru: "в названии не должно быть символов <, >, \" и :",
  },
  productNameTooLong: {
    en: "the name must be at most {max} characters",
    ru: "название должно быть не длиннее {max} символов",
  },
});
