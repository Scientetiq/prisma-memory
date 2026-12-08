// Language switch in Spanish. The locale name is shown in its own language.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const language: Messages<typeof en.language> = {
  /** Name of this language in this language. */
  name: "Español",
  /** Accessible name of the switch. */
  label: "Idioma de la interfaz",
};
