// French (fr) texts of ../setting-problems-model-policy.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_MODEL_POLICY } from "../setting-problems-model-policy.ts";

export default overlay<typeof SP_MODEL_POLICY>()({
  anObjectIsExpected: "{at} : un objet {\"base_url\": …, \"model\": …} est attendu",
  onlyTheFieldsBaseUrlAnd: "{at} : seuls les champs base_url et model sont autorisés",
  bothFieldsBaseUrlAndModel: "{at} : les deux champs base_url et model sont obligatoires",
  baseUrlAModelApiAddress: "{at} : base_url : une adresse d’API de modèle est attendue",
  modelAModelNameOrFor: "{at} : model : un nom de modèle (ou * pour tous les modèles de l’adresse) est attendu",
  aListOfPairsIsExpected: "une liste de paires [{\"base_url\": …, \"model\": …}] est attendue",
  atMostPairs: "{policyMaxPairs} paires au maximum",
  trueOrFalseIsExpected: "true ou false est attendu",
  entryAt: "entrée {n}",
  baseUrlProblem: "{at} : {field} : {problem}",
  modelProblem: "{at} : {field} : {problem}",
  allowedValues: "valeurs autorisées : {values}",
});
