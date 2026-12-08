import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-retrieval.ts";

export default overlay<typeof M>()({
  embeddings_model:
    "Nombre del modelo de búsqueda semántica en la puerta de enlace de modelos. Mientras haya registros preparados para la búsqueda semántica, solo se puede guardar el modelo que los preparó: con otro modelo sería más difícil encontrar esos registros. Cambiar de modelo exige recalcular los vectores mediante un procedimiento de mantenimiento fuera del panel de administración. La comprobación «Modelo de búsqueda semántica» de «Visión general» indica si hay una discrepancia",
  rerank_model:
    "Nombre del modelo de reordenación en la puerta de enlace de modelos. Si se deja vacío, se combinan los resultados de la búsqueda por palabras clave y de la búsqueda semántica sin reordenarlos",
  batch: "Número de fragmentos que se envían al modelo de búsqueda semántica en una sola petición",
  max_tokens:
    "Tamaño máximo de un fragmento para el modelo de búsqueda semántica, en tokens. Reservado: esta versión no usa este valor (el tamaño de los fragmentos se toma de processing.chunk)",
  rerank_top: "Cuántos de los primeros resultados combinados se envían al modelo de reordenación",
  retry_429_sec:
    "Pausa antes de reintentar, en segundos, cuando el modelo de búsqueda semántica indica que está ocupado y que se reintente más tarde. La espera aumenta con cada reintento",
  query_cache:
    "Caché en memoria de vectores de consultas: número máximo de entradas (size; 0 la desactiva) y duración en segundos (ttl_sec). Guarda solo hashes y vectores de consultas; la política de datos se comprueba antes de cada búsqueda en la caché",
  reembed:
    "Nuevo cálculo de vectores: fragmentos por petición al modelo de búsqueda semántica (batch), máximo de fragmentos por ejecución (una ejecución con trabajo pendiente vuelve a empezar de inmediato), pausa entre peticiones en milisegundos, cada cuánto busca el barrido fragmentos sin vectores (minutos), si el modelo siguiente pasa a ser el modelo de búsqueda por sí solo cuando todos los fragmentos que puede ver tienen su vector (auto_switch; nunca si dejaría fragmentos solo con palabras clave), cuántos días se conserva el modelo anterior para poder volver atrás (retain_days), si se vuelven a calcular los vectores creados por una dirección, un modelo o un espacio anteriores de una conexión (y los vectores almacenados antes de esta versión) (recompute_stale; off: no se buscan y esperan a este valor, que cuesta una petición por fragmento; once: recalcula los vectores obsoletos en el momento de fijarlo y se desactiva solo cuando no queda ninguno), y si la administración ha visto la línea de estado de salud sobre los vectores almacenados antes de esta versión que se dieron por creados por la conexión actual (adoption_seen; true la oculta)",
  tuning:
    "Ajuste de la búsqueda: cuántos fragmentos se toman de la lista por palabras clave y de la lista de vectores (candidates) y cuántos registros de la lista de títulos (title_candidates; 0 desactiva la lista de títulos), la constante de fusión y el peso de cada lista (rrf_k, w_keyword, w_vector, w_title), con qué amplitud se busca en el índice de vectores (ef_search; ef_search_no_iterative para pgvector sin el barrido iterativo; max_scan_tuples, que no se envía con 20000, el valor por defecto de pgvector, de modo que un valor fijado en la base de datos o en el rol sigue aplicándose) y cuánto tiempo puede ejecutarse la consulta de vectores en milisegundos (vector_timeout_ms) antes de que la búsqueda responda solo por palabras clave. Un campo omitido conserva su valor por defecto",
});
