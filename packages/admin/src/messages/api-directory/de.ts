// Directory API texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const DIRECTORY_TEXT: Messages<typeof en.DIRECTORY_TEXT> = {
  expired: "Ihre Sitzung ist beendet – melden Sie sich erneut an",
  tooShort: (min: number): string => `Geben Sie mindestens ${min} Zeichen ein`,
  tooLong: (max: number): string => `Verwenden Sie höchstens ${max} Zeichen`,
};
