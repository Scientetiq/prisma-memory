// French (fr) texts of ../retrieval-tuning.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { RETRIEVAL_TUNING } from "../retrieval-tuning.ts";

export default overlay<typeof RETRIEVAL_TUNING>()({
  candidates: "un nombre entier de 1 à 1000",
  title_candidates: "un nombre entier de 0 (pas de liste de titres) à 1000",
  rrf_k: "un nombre de 1 à 1000",
  w_keyword: "un nombre de 0,001 à 10",
  w_vector: "un nombre de 0,001 à 10",
  w_title: "un nombre de 0,001 à 10 (pas de liste de titres : title_candidates = 0)",
  ef_search: "un nombre entier de 1 à 1000",
  ef_search_no_iterative: "un nombre entier de 1 à 1000",
  max_scan_tuples: "un nombre entier de 1 à 10000000",
  vector_timeout_ms: "un nombre entier de millisecondes de 100 à 60000",
  notAnObject: "un objet avec les champs {fields}",
  unknownField: "champ inconnu {field} (champs connus : {fields})",
});
