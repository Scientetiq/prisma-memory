// French (fr) texts of ../setting-problems-locale.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_LOCALE } from "../setting-problems-locale.ts";

export default overlay<typeof SP_LOCALE>()({
  aListOfLanguageCodesIs: "une liste de codes de langue est attendue, par exemple [\"en\", \"de\"]",
  eachLanguageOnce: "chaque langue une seule fois",
  englishCannotBeRemoved: "l’anglais (« {defaultLocale} ») ne peut pas être retiré",
  productNameNotText: "le nom doit être un texte",
  productNamePadded: "le nom ne doit ni commencer ni se terminer par une espace",
  productNameLineBreak: "le nom doit tenir sur une seule ligne",
  productNameControl: "le nom ne doit pas contenir de caractères de contrôle",
  productNameFormat: "le nom ne doit pas contenir de caractères de mise en forme invisibles, par exemple un changement du sens d’écriture",
  productNameReserved: "le nom ne doit pas contenir <, >, \" ni :",
  productNameTooLong: "le nom ne doit pas dépasser {max} caractères",
  allowedLanguages: "langues autorisées : {values}",
});
