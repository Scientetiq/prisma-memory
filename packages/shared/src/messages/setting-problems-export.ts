// Setting problems of export/settings.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_EXPORT = defineMessages("shared.setting-problems-export", {
  trueOrFalse: {
    en: "true or false",
    ru: "true или false",
  },
  oneOf: {
    en: "one of: {exportSpaceRoles}",
    ru: "одно из: {exportSpaceRoles}",
  },
  aWholeNumberFrom1To: {
    en: "a whole number from 1 to {exportDailyMax}",
    ru: "целое число от 1 до {exportDailyMax}",
  },
});
