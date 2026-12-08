// Spanish texts of the language notes of the "me" interface (table ../me-language.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { ME_LANGUAGE } from "../me-language.ts";

export default overlay<typeof ME_LANGUAGE>()({
  human_only: "Solo tú, con la sesión iniciada en el portal o en el panel, puedes ver y cambiar tu idioma.",
  language_invalid: "language: uno de los idiomas que ofrece esta instalación ({offered}), o null para seguir el de la instalación.",
});
