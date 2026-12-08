// German problems of the model prices and budget settings (models/usage.ts) (table ../setting-problems-model-usage.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_MODEL_USAGE } from "../setting-problems-model-usage.ts";

export default overlay<typeof SP_MODEL_USAGE>()({
  anObjectIsExpected: "{at}: erwartet wird ein Objekt {\"model\": …, \"input_per_mtok\": …, \"output_per_mtok\": …}",
  unknownFields: "{at}: unbekannte Felder {extra}",
  modelANameWithoutSpacesAt: "{at}: model — ein Name ohne Leerzeichen an den Rändern",
  endpointTheHostAndOptionalPort: "{at}: endpoint — Host und optionaler Port der Basis-URL, zum Beispiel api.example.com oder model-server:8000",
  endpointWriteTheHostWithoutThe: "{at}: endpoint — den Host ohne Standardport schreiben ({endpoint})",
  aNumber0OrMore: "{at}: {k} — eine Zahl, 0 oder größer",
  aListOfPricesIsExpected: "erwartet wird eine Liste von Preisen [{\"model\": …, \"input_per_mtok\": …, \"output_per_mtok\": …}]",
  atMostEntries: "höchstens {pricesMax} Einträge",
  aWholeNumberOfDaysFrom: "eine ganze Zahl von Tagen von {usageRetentionRange} bis {usageRetentionRange2}",
  anObjectIsExpected2: "erwartet wird ein Objekt {\"currency\": \"USD\", \"daily\": null, \"monthly\": null, \"warn_ratio\": 0.8, \"search\": \"degrade\"}",
  unknownFields2: "unbekannte Felder {extra}",
  currencyAThreeLetterCodeIn: "currency — ein Code aus drei Großbuchstaben, zum Beispiel USD oder EUR",
  nullNoLimitOrAnAmount: "{k} — null (kein Limit) oder ein Betrag von 0 bis {budgetMax}",
  warnRatioAShareAbove0: "warn_ratio — ein Anteil über 0 und höchstens 1, zum Beispiel 0.8",
  searchDegradeOrAllow: "search — {degrade} oder {allow}",
});
