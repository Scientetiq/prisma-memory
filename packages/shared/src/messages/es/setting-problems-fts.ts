import { overlay } from "../../i18n-overlay.ts";
import type { SP_FTS } from "../setting-problems-fts.ts";

export default overlay<typeof SP_FTS>()({
  aListOfTextSearchConfiguration:
    "{ftsConfigsSetting}: se espera una lista de nombres de configuraciones de búsqueda de texto, como [\"english\"] o [\"english\",\"russian\"]",
  atMostConfigurations: "{ftsConfigsSetting}: como máximo {ftsConfigsMax} configuraciones",
  isNotAConfigurationNameLower:
    "{ftsConfigsSetting}: \"{v}\" no es un nombre de configuración (letras minúsculas y \"_\", como \"english\", \"german\", \"simple\")",
  isListedTwice: "{ftsConfigsSetting}: \"{name}\" aparece dos veces en la lista",
});
