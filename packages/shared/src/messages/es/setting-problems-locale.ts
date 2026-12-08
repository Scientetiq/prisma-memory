import { overlay } from "../../i18n-overlay.ts";
import type { SP_LOCALE } from "../setting-problems-locale.ts";

export default overlay<typeof SP_LOCALE>()({
  aListOfLanguageCodesIs: "se espera una lista de códigos de idioma, como [\"en\", \"de\"]",
  eachLanguageOnce: "cada idioma una sola vez",
  englishCannotBeRemoved: "el inglés (\"{defaultLocale}\") no se puede quitar",
  allowedLanguages: "permitidos {values}",
  productNameNotText: "el nombre debe ser un texto",
  productNamePadded: "el nombre no debe empezar ni terminar con un espacio",
  productNameLineBreak: "el nombre debe ocupar una sola línea",
  productNameControl: "el nombre no debe contener caracteres de control",
  productNameFormat: "el nombre no debe contener caracteres de formato invisibles, como un cambio de dirección del texto",
  productNameReserved: "el nombre no debe contener <, >, \" ni :",
  productNameTooLong: "el nombre debe tener como máximo {max} caracteres",
});
