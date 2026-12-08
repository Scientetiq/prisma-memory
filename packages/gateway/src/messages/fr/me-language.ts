// French (fr) texts of the refusals about the person's own interface language (table ../me-language.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { ME_LANGUAGE } from "../me-language.ts";

export default overlay<typeof ME_LANGUAGE>()({
  human_only: "Seule la personne concernée, connectée au portail ou à la console, peut voir et changer sa langue.",
  language_invalid: "language : l’une des langues proposées par cette installation ({offered}), ou null pour suivre l’installation.",
});
