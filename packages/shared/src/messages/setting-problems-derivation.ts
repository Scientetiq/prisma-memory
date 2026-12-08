// Setting problems of derivation.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_DERIVATION = defineMessages("shared.setting-problems-derivation", {
  trueOrFalse: {
    en: "true or false",
    ru: "true или false",
  },
  aNumberFrom01To: {
    en: "a number from 0.1 to 1 (1 means no downweighting)",
    ru: "число от 0.1 до 1 (1 — без понижения веса)",
  },
});
