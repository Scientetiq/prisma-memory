// German texts of the refusals about the person's own interface language (table ../me-language.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { ME_LANGUAGE } from "../me-language.ts";

export default overlay<typeof ME_LANGUAGE>()({
  human_only: "Nur Sie selbst können Ihre Sprache sehen und ändern, angemeldet am Arbeitsplatz oder in der Konsole.",
  language_invalid: "language: eine der Sprachen, die diese Installation anbietet ({offered}), oder null, um der Installation zu folgen.",
});
