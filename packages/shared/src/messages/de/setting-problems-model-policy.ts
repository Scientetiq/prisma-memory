// German problems of the model allow lists (models/policy.ts) (table ../setting-problems-model-policy.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_MODEL_POLICY } from "../setting-problems-model-policy.ts";

export default overlay<typeof SP_MODEL_POLICY>()({
  anObjectIsExpected: "{at}: erwartet wird ein Objekt {\"base_url\": …, \"model\": …}",
  onlyTheFieldsBaseUrlAnd: "{at}: nur die Felder base_url und model sind erlaubt",
  bothFieldsBaseUrlAndModel: "{at}: beide Felder base_url und model sind erforderlich",
  baseUrlAModelApiAddress: "{at}: base_url — erwartet wird die Adresse einer Modell-API",
  modelAModelNameOrFor: "{at}: model — erwartet wird ein Modellname (oder * für jedes Modell der Adresse)",
  aListOfPairsIsExpected: "erwartet wird eine Liste von Paaren [{\"base_url\": …, \"model\": …}]",
  atMostPairs: "höchstens {policyMaxPairs} Paare",
  trueOrFalseIsExpected: "erwartet wird true oder false",
  entryAt: "Eintrag {n}",
  baseUrlProblem: "{at}: {field} — {problem}",
  modelProblem: "{at}: {field} — {problem}",
  allowedValues: "erlaubt: {values}",
});
