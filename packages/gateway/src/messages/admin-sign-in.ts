// The refusal of the administrator sign-in whose English differs from the text of its code in
// contracts/edge/error-codes.json; the other sign-in refusals take the code's text.
import { defineMessages } from "./define.ts";

export const ADMIN_SIGN_IN = defineMessages("gateway.admin-sign-in", {
  identityUnconfirmed: {
    en: "Sign in to the memory workspace first",
    ru: "Сначала войдите в рабочее место памяти",
  },
});
