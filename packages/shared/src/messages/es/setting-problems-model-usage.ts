import { overlay } from "../../i18n-overlay.ts";
import type { SP_MODEL_USAGE } from "../setting-problems-model-usage.ts";

export default overlay<typeof SP_MODEL_USAGE>()({
  anObjectIsExpected:
    "{at}: se espera un objeto {\"model\": …, \"input_per_mtok\": …, \"output_per_mtok\": …}",
  unknownFields: "{at}: campos desconocidos {extra}",
  modelANameWithoutSpacesAt: "{at}: model: un nombre sin espacios en los extremos",
  endpointTheHostAndOptionalPort:
    "{at}: endpoint: el host y el puerto opcional de la URL base, por ejemplo api.example.com o model-server:8000",
  endpointWriteTheHostWithoutThe:
    "{at}: endpoint: escribe el host sin el puerto predeterminado ({endpoint})",
  aNumber0OrMore: "{at}: {k}: un número, 0 o más",
  aListOfPricesIsExpected:
    "se espera una lista de precios [{\"model\": …, \"input_per_mtok\": …, \"output_per_mtok\": …}]",
  atMostEntries: "como máximo {pricesMax} entradas",
  aWholeNumberOfDaysFrom:
    "un número entero de días de {usageRetentionRange} a {usageRetentionRange2}",
  anObjectIsExpected2:
    "se espera un objeto {\"currency\": \"USD\", \"daily\": null, \"monthly\": null, \"warn_ratio\": 0.8, \"search\": \"degrade\"}",
  unknownFields2: "campos desconocidos {extra}",
  currencyAThreeLetterCodeIn:
    "currency: un código de tres letras en mayúsculas, por ejemplo USD o EUR",
  nullNoLimitOrAnAmount: "{k}: null (sin límite) o un importe de 0 a {budgetMax}",
  warnRatioAShareAbove0:
    "warn_ratio: una proporción mayor que 0 y como máximo 1, por ejemplo 0.8",
  searchDegradeOrAllow: "search: {degrade} o {allow}",
});
