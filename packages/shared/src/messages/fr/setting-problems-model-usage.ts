// French (fr) texts of ../setting-problems-model-usage.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_MODEL_USAGE } from "../setting-problems-model-usage.ts";

export default overlay<typeof SP_MODEL_USAGE>()({
  anObjectIsExpected: "{at} : un objet {\"model\": …, \"input_per_mtok\": …, \"output_per_mtok\": …} est attendu",
  unknownFields: "{at} : champs inconnus {extra}",
  modelANameWithoutSpacesAt: "{at} : model : un nom sans espace aux extrémités",
  endpointTheHostAndOptionalPort: "{at} : endpoint : l’hôte et le port facultatif de l’adresse de base, par exemple api.example.com ou model-server:8000",
  endpointWriteTheHostWithoutThe: "{at} : endpoint : écrivez l’hôte sans le port par défaut ({endpoint})",
  aNumber0OrMore: "{at} : {k} : un nombre, 0 ou plus",
  aListOfPricesIsExpected: "une liste de prix [{\"model\": …, \"input_per_mtok\": …, \"output_per_mtok\": …}] est attendue",
  atMostEntries: "{pricesMax} entrées au maximum",
  aWholeNumberOfDaysFrom: "un nombre entier de jours de {usageRetentionRange} à {usageRetentionRange2}",
  anObjectIsExpected2: "un objet {\"currency\": \"USD\", \"daily\": null, \"monthly\": null, \"warn_ratio\": 0.8, \"search\": \"degrade\"} est attendu",
  unknownFields2: "champs inconnus {extra}",
  currencyAThreeLetterCodeIn: "currency : un code de trois lettres en majuscules, par exemple USD ou EUR",
  nullNoLimitOrAnAmount: "{k} : null (aucune limite) ou un montant de 0 à {budgetMax}",
  warnRatioAShareAbove0: "warn_ratio : une proportion supérieure à 0 et au plus égale à 1, par exemple 0.8",
  searchDegradeOrAllow: "search : {degrade} ou {allow}",
});
