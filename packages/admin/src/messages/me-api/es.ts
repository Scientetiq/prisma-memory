// Session API messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const ME_API_TEXT: Messages<typeof en.ME_API_TEXT> = {
  unauthorized: "no se ha aceptado la sesión",
};
