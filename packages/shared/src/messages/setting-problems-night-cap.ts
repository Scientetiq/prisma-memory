// Setting problems of night-cap.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_NIGHT_CAP = defineMessages("shared.setting-problems-night-cap", {
  aWholeNumberOfTokensFrom: {
    en: "a whole number of tokens from {fmtNumber} to {fmtNumber2}",
    ru: "целое число токенов от {fmtNumber} до {fmtNumber2}",
  },
  theNighttimeTokenCapCannotBe: {
    en: "the nighttime token cap cannot be empty: enter {range}",
    ru: "ночной лимит токенов не может быть пустым: укажите {range}",
  },
});
