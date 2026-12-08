// French (fr) texts of ../setting-problems-fts.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_FTS } from "../setting-problems-fts.ts";

export default overlay<typeof SP_FTS>()({
  aListOfTextSearchConfiguration: "{ftsConfigsSetting} : une liste de noms de configurations de recherche textuelle est attendue, par exemple [\"english\"] ou [\"english\",\"russian\"]",
  atMostConfigurations: "{ftsConfigsSetting} : {ftsConfigsMax} configurations au maximum",
  isNotAConfigurationNameLower: "{ftsConfigsSetting} : « {v} » n’est pas un nom de configuration (lettres minuscules et « _ », comme « english », « german », « simple »)",
  isListedTwice: "{ftsConfigsSetting} : « {name} » figure deux fois",
});
