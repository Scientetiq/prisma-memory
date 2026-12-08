// French (fr) texts of ../original-storage.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { ORIGINAL_STORAGE } from "../original-storage.ts";

export default overlay<typeof ORIGINAL_STORAGE>()({
  storage_not_configured: "Le texte a été enregistré sans le fichier d’origine : le stockage d’objets n’est pas configuré pour cette classe.",
  storage_unavailable: "Le texte a été enregistré sans le fichier d’origine : le stockage d’objets est indisponible.",
  storage_refused: "Le texte a été enregistré sans le fichier d’origine : le stockage d’objets a refusé le fichier.",
  conversion_not_configured: "Le document n’a pas été accepté : son original n’a pas pu être stocké, car le stockage d’objets n’est pas configuré pour cette classe.",
  conversion_unavailable: "Le document n’a pas été accepté : son original n’a pas pu être stocké, car le stockage d’objets est indisponible.",
  conversion_refused: "Le document n’a pas été accepté : le stockage d’objets a refusé son fichier d’origine.",
  health_not_configured: "Le stockage des originaux pour {cls} n’est pas configuré ; le dernier import n’a pas conservé son original.",
  health_unavailable: "Le stockage des originaux pour {cls} était indisponible lors du dernier import.",
  health_refused: "Le stockage des originaux pour {cls} a refusé le dernier import.",
  state_unavailable: "Le résultat du dernier import d’original n’a pas pu être lu.",
});
