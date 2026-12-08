// Texts of bulk "show to agents" in the workspace. {n} — a number, {fields} — the names of refused body fields.
import { defineMessages } from "./define.ts";

export const BULK_OPEN = defineMessages("gateway.bulk-open", {
  label: {
    en: "Show to agents",
    ru: "Показать агентам",
  },
  effect: {
    en: "Show to agents after the check for passwords, keys and personal data",
    ru: "Показать агентам после проверки на пароли, ключи и персональные данные",
  },
  effect_derived: {
    en: "Show to agents together with its parts ({n}) after the check for passwords, keys and personal data",
    ru: "Показать агентам вместе с её частями ({n}) после проверки на пароли, ключи и персональные данные",
  },
  human_only: {
    en: "Only you, signed in to the workspace, can show your records to agents in bulk.",
    ru: "Показать свои записи агентам списком можете только вы — войдя в рабочее место.",
  },
  disabled: {
    en: "Your administrator has turned off showing records to agents in bulk; you can still show them one by one on the record page.",
    ru: "Администратор выключил показ записей агентам списком; по одной их по-прежнему можно показать на странице записи.",
  },
  check_disabled: {
    en: "The check for passwords, keys and personal data is turned off, so records cannot be shown to agents in bulk now.",
    ru: "Проверка на пароли, ключи и персональные данные выключена, поэтому сейчас записи нельзя показать агентам списком.",
  },
  types_invalid: {
    en: "types: a non-empty list of \"document\" and \"note\" without repeats.",
    ru: "types: непустой список из \"document\" и \"note\" без повторов.",
  },
  space_invalid: {
    en: "space: the short name of one of your spaces.",
    ru: "space: короткое имя одного из ваших пространств.",
  },
  body_invalid: {
    en: "The request must be a JSON object with the optional fields space and types.",
    ru: "Запрос должен быть JSON-объектом с необязательными полями space и types.",
  },
  unknown_fields: {
    en: "Unknown fields: {fields}; only space and types are accepted.",
    ru: "Неизвестные поля: {fields}; принимаются только space и types.",
  },
  space_org: {
    en: "Records of the company space are shown to agents one by one, on the record page.",
    ru: "Записи пространства компании показываются агентам по одной, на странице записи.",
  },
  ids_only: {
    en: "A plan that shows records to agents takes a list of record ids only.",
    ru: "План, который показывает записи агентам, принимает только список идентификаторов записей.",
  },
});
