import { overlay } from "../../i18n-overlay.ts";
import type { SP_MODEL_POLICY } from "../setting-problems-model-policy.ts";

export default overlay<typeof SP_MODEL_POLICY>()({
  anObjectIsExpected: "{at}: se espera un objeto {\"base_url\": …, \"model\": …}",
  onlyTheFieldsBaseUrlAnd: "{at}: solo se permiten los campos base_url y model",
  bothFieldsBaseUrlAndModel: "{at}: los dos campos base_url y model son obligatorios",
  baseUrlAModelApiAddress: "{at}: base_url: se espera una dirección de API de modelo",
  modelAModelNameOrFor:
    "{at}: model: se espera un nombre de modelo (o * para todos los modelos de la dirección)",
  aListOfPairsIsExpected:
    "se espera una lista de parejas [{\"base_url\": …, \"model\": …}]",
  atMostPairs: "como máximo {policyMaxPairs} parejas",
  trueOrFalseIsExpected: "se espera true o false",
  entryAt: "entrada {n}",
  baseUrlProblem: "{at}: {field}: {problem}",
  modelProblem: "{at}: {field}: {problem}",
  allowedValues: "permitidos {values}",
});
