// Setting problems of models/policy.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_MODEL_POLICY = defineMessages("shared.setting-problems-model-policy", {
  anObjectIsExpected: {
    en: "{at}: an object {\"base_url\": …, \"model\": …} is expected",
    ru: "{at}: ожидается объект {\"base_url\": …, \"model\": …}",
  },
  onlyTheFieldsBaseUrlAnd: {
    en: "{at}: only the fields base_url and model are allowed",
    ru: "{at}: допустимы только поля base_url и model",
  },
  bothFieldsBaseUrlAndModel: {
    en: "{at}: both fields base_url and model are required",
    ru: "{at}: обязательны оба поля base_url и model",
  },
  baseUrlAModelApiAddress: {
    en: "{at}: base_url — a model API address is expected",
    ru: "{at}: base_url — ожидается адрес API модели",
  },
  modelAModelNameOrFor: {
    en: "{at}: model — a model name (or * for every model of the address) is expected",
    ru: "{at}: model — ожидается имя модели (или * для любой модели этого адреса)",
  },
  aListOfPairsIsExpected: {
    en: "a list of pairs [{\"base_url\": …, \"model\": …}] is expected",
    ru: "ожидается список пар [{\"base_url\": …, \"model\": …}]",
  },
  atMostPairs: {
    en: "at most {policyMaxPairs} pairs",
    ru: "не более {policyMaxPairs} пар",
  },
  trueOrFalseIsExpected: {
    en: "true or false is expected",
    ru: "ожидается true или false",
  },
  entryAt: {
    en: "entry {n}",
    ru: "запись {n}",
  },
  baseUrlProblem: {
    en: "{at}: {field} — {problem}",
    ru: "{at}: {field} — {problem}",
  },
  modelProblem: {
    en: "{at}: {field} — {problem}",
    ru: "{at}: {field} — {problem}",
  },
  allowedValues: {
    en: "allowed {values}",
    ru: "допустимо: {values}",
  },
});
