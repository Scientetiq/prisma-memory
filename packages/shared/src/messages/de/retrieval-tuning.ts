// German texts of why a value of retrieval.tuning is refused on save (table ../retrieval-tuning.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { RETRIEVAL_TUNING } from "../retrieval-tuning.ts";

export default overlay<typeof RETRIEVAL_TUNING>()({
  candidates: "eine ganze Zahl von 1 bis 1000",
  title_candidates: "eine ganze Zahl von 0 (keine Titelliste) bis 1000",
  rrf_k: "eine Zahl von 1 bis 1000",
  w_keyword: "eine Zahl von 0,001 bis 10",
  w_vector: "eine Zahl von 0,001 bis 10",
  w_title: "eine Zahl von 0,001 bis 10 (keine Titelliste: title_candidates = 0)",
  ef_search: "eine ganze Zahl von 1 bis 1000",
  ef_search_no_iterative: "eine ganze Zahl von 1 bis 1000",
  max_scan_tuples: "eine ganze Zahl von 1 bis 10000000",
  vector_timeout_ms: "eine ganze Zahl von Millisekunden von 100 bis 60000",
  notAnObject: "ein Objekt mit den Feldern {fields}",
  unknownField: "unbekanntes Feld {field} (bekannt: {fields})",
});
