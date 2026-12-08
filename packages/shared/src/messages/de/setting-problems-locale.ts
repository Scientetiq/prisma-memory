// German problems of the locale settings (locale.ts) (table ../setting-problems-locale.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_LOCALE } from "../setting-problems-locale.ts";

export default overlay<typeof SP_LOCALE>()({
  aListOfLanguageCodesIs: "erwartet wird eine Liste von Sprachcodes, etwa [\"en\", \"de\"]",
  eachLanguageOnce: "jede Sprache nur einmal",
  englishCannotBeRemoved: "Englisch („{defaultLocale}“) lässt sich nicht entfernen",
  allowedLanguages: "erlaubt: {values}",
  productNameNotText: "der Name muss ein Text sein",
  productNamePadded: "der Name darf nicht mit einem Leerzeichen beginnen oder enden",
  productNameLineBreak: "der Name muss einzeilig sein",
  productNameControl: "der Name darf keine Steuerzeichen enthalten",
  productNameFormat: "der Name darf keine unsichtbaren Formatierungszeichen enthalten, etwa einen Wechsel der Schreibrichtung",
  productNameReserved: "der Name darf <, >, \" und : nicht enthalten",
  productNameTooLong: "der Name darf höchstens {max} Zeichen lang sein",
});
