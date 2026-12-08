// Setting problems of profile-check.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_PROFILE = defineMessages("shared.setting-problems-profile", {
  unexpectedFields: {
    en: "unexpected fields: {extra}",
    ru: "лишние поля: {extra}",
  },
  tokensForTheEntireProfile: {
    en: "tokens for the entire profile",
    ru: "токенов на весь профиль",
  },
  tokensForASingleSection: {
    en: "tokens for a single section",
    ru: "токенов на один раздел",
  },
  daysBeforeCurrentWorkIsOut: {
    en: "days before “Current work” is out of date",
    ru: "дней до того, как «Сейчас в работе» устареет",
  },
  mustBeAnIntegerFromTo: {
    en: "{k} ({words}) must be an integer from {min} to {max}",
    ru: "{k} ({words}) должно быть целым числом от {min} до {max}",
  },
  sectionMaxTokensCannotExceedMax: {
    en: "section_max_tokens cannot exceed max_tokens: a section cannot be longer than the entire profile",
    ru: "section_max_tokens не может превышать max_tokens: раздел не может быть длиннее всего профиля",
  },
  objectFields: {
    en: "object {fields}",
    ru: "объект {fields}",
  },
});
