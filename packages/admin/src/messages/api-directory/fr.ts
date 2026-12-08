// The directory search texts in French. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const DIRECTORY_TEXT: Messages<typeof en.DIRECTORY_TEXT> = {
  expired: "Votre session est terminée : connectez-vous à nouveau",
  tooShort: (min: number): string => `Saisissez au moins ${min} ${pluralOf("fr", min, { one: "caractère", other: "caractères" })}`,
  tooLong: (max: number): string => `${max} ${pluralOf("fr", max, { one: "caractère", other: "caractères" })} au maximum`,
};
