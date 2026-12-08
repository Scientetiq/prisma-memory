import { overlay } from "../../i18n-overlay.ts";
import type { RETRIEVAL_TUNING } from "../retrieval-tuning.ts";

export default overlay<typeof RETRIEVAL_TUNING>()({
  candidates: "un número entero de 1 a 1000",
  title_candidates: "un número entero de 0 (sin lista de títulos) a 1000",
  rrf_k: "un número de 1 a 1000",
  w_keyword: "un número de 0,001 a 10",
  w_vector: "un número de 0,001 a 10",
  w_title: "un número de 0,001 a 10 (sin lista de títulos: title_candidates = 0)",
  ef_search: "un número entero de 1 a 1000",
  ef_search_no_iterative: "un número entero de 1 a 1000",
  max_scan_tuples: "un número entero de 1 a 10 000 000",
  vector_timeout_ms: "un número entero de milisegundos de 100 a 60 000",
  notAnObject: "un objeto con los campos {fields}",
  unknownField: "campo desconocido {field} (conocidos: {fields})",
});
