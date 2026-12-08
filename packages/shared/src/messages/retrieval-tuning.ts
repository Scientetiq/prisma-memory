// Why a value of retrieval.tuning is refused on save (the settings page of the panel): the allowed range of each field.
// {fields} is the list of the known fields, {field} an unknown one.
import { defineMessages } from "./define.ts";

export const RETRIEVAL_TUNING = defineMessages("shared.retrieval-tuning", {
  candidates: {
    en: "a whole number from 1 to 1000",
    ru: "целое число от 1 до 1000",
  },
  title_candidates: {
    en: "a whole number from 0 (no title list) to 1000",
    ru: "целое число от 0 (без списка по заголовкам) до 1000",
  },
  rrf_k: {
    en: "a number from 1 to 1000",
    ru: "число от 1 до 1000",
  },
  w_keyword: {
    en: "a number from 0.001 to 10",
    ru: "число от 0.001 до 10",
  },
  w_vector: {
    en: "a number from 0.001 to 10",
    ru: "число от 0.001 до 10",
  },
  w_title: {
    en: "a number from 0.001 to 10 (no title list: title_candidates = 0)",
    ru: "число от 0.001 до 10 (без списка по заголовкам: title_candidates = 0)",
  },
  ef_search: {
    en: "a whole number from 1 to 1000",
    ru: "целое число от 1 до 1000",
  },
  ef_search_no_iterative: {
    en: "a whole number from 1 to 1000",
    ru: "целое число от 1 до 1000",
  },
  max_scan_tuples: {
    en: "a whole number from 1 to 10000000",
    ru: "целое число от 1 до 10000000",
  },
  vector_timeout_ms: {
    en: "a whole number of milliseconds from 100 to 60000",
    ru: "целое число миллисекунд от 100 до 60000",
  },
  notAnObject: {
    en: "an object with the fields {fields}",
    ru: "объект с полями {fields}",
  },
  unknownField: {
    en: "unknown field {field} (known: {fields})",
    ru: "неизвестное поле {field} (известные: {fields})",
  },
});
