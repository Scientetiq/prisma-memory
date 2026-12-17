import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-models.ts";

export default overlay<typeof M>()({
  gateway_base_url:
    "Dirección de la puerta de enlace de modelos (un punto de acceso compatible con OpenAI, como LiteLLM), por ejemplo http://<gateway>:8080/v1",
  gateway_api_key: "Clave de servicio de la memoria en la puerta de enlace de modelos. Se guarda cifrada",
  llm_model: "Nombre del modelo que procesa los registros, tal como figura en la puerta de enlace de modelos",
  wire_fragment:
    "Parámetros fijos que se añaden a cada petición al modelo (temperatura, muestreo y modo de razonamiento). Los prompts de cada tarea no los cambian",
  timeout_sec: "Tiempo de espera de una respuesta del modelo, en segundos",
  repair_retries: "Número de veces que se vuelve a consultar al modelo si su respuesta no tiene el formato requerido",
  schema_unsupported_keywords:
    "Palabras clave de JSON Schema que la puerta de enlace de modelos no admite. Se eliminan del esquema que se envía al modelo. La respuesta se sigue validando con el esquema completo",
  t0_aliases:
    "Nombres de los modelos que se ejecutan dentro de la empresa, en la puerta de enlace de modelos. Solo se admite un modelo fuera de la lista si se permiten proveedores externos de confianza (access.t1_providers) y el registro es abierto. De otro modo, se rechaza la llamada y se guarda un evento t1_fallback en el historial de auditoría",
  allow_closed:
    "Puntos de conexión de modelos que pueden recibir registros cerrados (y abiertos): una lista de pares {\"base_url\": \"https://…/v1\", \"model\": \"name\"}; el modelo \"*\" equivale a todos los modelos de esa dirección. Una llamada a un modelo solo sale si la dirección y el modelo de su conexión figuran aquí o, para registros abiertos, en models.allow_open; en caso contrario se rechaza y el registro espera. Una dirección o un modelo modificados son un par nuevo: necesita su propia entrada",
  allow_open:
    "Puntos de conexión de modelos que solo pueden recibir registros abiertos: pares {\"base_url\": …, \"model\": …} como en models.allow_closed. Los registros cerrados nunca se envían a ellos; un par que figure también en models.allow_closed puede recibir ambos",
  audit_calls:
    "Cómo se anotan en el historial de auditoría las llamadas a un punto de conexión de modelos que no figura en models.allow_closed: each: un evento por llamada; hourly: un evento por punto de conexión, modelo, clase de datos y hora, con el número de llamadas. Las llamadas rechazadas se anotan siempre una a una",
  budget:
    "Presupuesto de dinero de las llamadas a modelos, en un solo objeto: \"daily\" es el límite por día UTC, \"monthly\" por mes UTC, en la moneda de models.prices (\"currency\", un código de tres letras); null: sin límite, 0: no se puede gastar nada. Cuando el dinero gastado alcanza un límite, no empieza ninguna llamada nueva a un modelo: las etapas de procesamiento, incluida la indexación de registros nuevos, esperan sin gastar sus reintentos y continúan en el periodo siguiente o cuando se suba el límite (como máximo 30 minutos después; Reintentar en el panel despierta de inmediato las etapas de modelo en espera y Procesar ahora, todas las etapas de un registro, indexación incluida); un registro que llega entretanto se encuentra enseguida con la búsqueda de texto completo y recibe sus vectores, resumen, eventos y entidades cuando las etapas continúan; la búsqueda sigue sin los modelos (\"search\": \"degrade\") o sigue pagando (\"allow\"). \"warn_ratio\" es la parte de un límite a partir de la cual se registra una advertencia y se muestra en el estado de salud. El límite es flexible: las llamadas que ya están en curso cuando se alcanza terminan y se contabilizan, de modo que el gasto puede superarlo en su coste. Solo cuentan las llamadas con precio (models.prices, o el coste que informa un proveedor). La prueba de una conexión de modelo nunca se detiene. El tope nocturno de tokens sigue en vigor",
  chat_api_key:
    "Clave de API del modelo de chat (se guarda cifrada). Solo se envía a la dirección del chat. Vacío: sin clave, o la clave de la puerta de enlace cuando la dirección del chat tiene el esquema, el servidor y el puerto de la dirección de la puerta de enlace",
  chat_base_url:
    "Dirección base de la API del modelo de chat, por ejemplo https://api.example.com/v1 (http:// o https://, sin nombre de usuario, consulta ni fragmento). Vacío: la dirección de la puerta de enlace, y solo mientras el proveedor esté vacío",
  chat_model:
    "Nombre del modelo de chat en su dirección. Vacío: el nombre de models.llm_model",
  chat_params:
    "Preajuste e invalidaciones de capacidades de la conexión de chat, en un solo objeto, por ejemplo {\"preset\": \"openai\"}. Se guarda completo: un campo que se quita no vuelve",
  chat_provider:
    "Conexión del modelo de chat: el tipo de API (openai-compatible, anthropic o gemini); none desactiva el modelo de chat. Vacío: la puerta de enlace de la plataforma con models.gateway_base_url, models.gateway_api_key y models.llm_model",
  embeddings_api_key:
    "Primera conexión del modelo de búsqueda semántica: clave (se guarda cifrada); vacío: la clave de la puerta de enlace de modelos si la dirección es la de la puerta de enlace, y en caso contrario un servidor sin clave",
  embeddings_b_api_key:
    "Segunda conexión del modelo de búsqueda semántica: clave (se guarda cifrada); vacío: la clave de la primera conexión, solo para la misma dirección",
  embeddings_b_base_url:
    "Segunda conexión del modelo de búsqueda semántica: dirección base, por ejemplo https://api.example.com/v1 o http://embedder:8080/v1",
  embeddings_b_model:
    "Segunda conexión del modelo de búsqueda semántica: nombre del modelo",
  embeddings_b_params:
    "Segunda conexión del modelo de búsqueda semántica: invalidaciones del perfil del generador de vectores (preajuste, dimensiones, prefijos, tipo de entrada, tamaño de lote), que se leen completas",
  embeddings_b_provider:
    "Segunda conexión del modelo de búsqueda semántica (prepara el modelo siguiente mientras la primera atiende la búsqueda; tras un cambio, esta atiende la búsqueda y la primera prepara el siguiente): tipo de API (openai-compatible, voyage, cohere o gemini); none: desactivada; vacío: sin elegir",
  embeddings_base_url:
    "Primera conexión del modelo de búsqueda semántica: dirección base, por ejemplo https://api.example.com/v1 o http://embedder:8080/v1",
  embeddings_model:
    "Primera conexión del modelo de búsqueda semántica: nombre del modelo",
  embeddings_params:
    "Primera conexión del modelo de búsqueda semántica: invalidaciones del perfil del generador de vectores (preajuste, dimensiones, prefijos, tipo de entrada, tamaño de lote), que se leen completas",
  embeddings_provider:
    "Primera conexión del modelo de búsqueda semántica (la única al instalar; cualquiera de las dos conexiones puede alojar el modelo de búsqueda y la otra prepara el siguiente): tipo de API (openai-compatible, voyage, cohere o gemini); none: desactivada; vacío: sin elegir (se usan la dirección y la clave de la puerta de enlace de modelos)",
  health_strict:
    "Comprobación estricta del estado de salud de los modelos: true: health pasa a fail_closed cuando el modelo de chat o de embeddings no tiene ni proveedor propio ni dirección de la pasarela de la plataforma, cuando el rol de chat o de embeddings no tiene proveedor propio, no se puede usar y un valor de la pasarela de la plataforma está vacío (models.gateway_base_url, models.gateway_api_key o el modelo del rol, models.llm_model o retrieval.embeddings_model) o cuando la pasarela de la plataforma no sirve el modelo configurado; cualquier otro problema de modelo (una conexión propia rechazada o incompleta, un proveedor sin adaptador, una pasarela inaccesible, un par que no está ni en models.allow_closed ni en models.allow_open, un valor no fijado por los anclajes) solo marca el servicio como degradado; false: cualquier problema de modelo solo marca el servicio como degradado y, sin ningún modelo, la búsqueda funciona por texto",
  prices:
    "Precios de los modelos, introducidos por la administración: una lista de entradas {\"model\": \"name\", \"input_per_mtok\": 0.15, \"output_per_mtok\": 0.6} con \"endpoint\" opcional (servidor y puerto de la dirección base; sin él, el modelo en cualquier dirección), \"cached_input_per_mtok\" y \"per_search_unit\"; precios por millón de tokens y por unidad de búsqueda, todos en una misma moneda. Se usa en su lugar el coste que el proveedor informa con la respuesta (OpenRouter lo informa en sus créditos). Vacío: el uso se contabiliza solo en tokens, no en dinero",
  rerank_api_key:
    "Clave de API del modelo de reordenación (se guarda cifrada). Solo se envía a la dirección del modelo de reordenación. Vacío: sin clave, o la clave de la puerta de enlace cuando esa dirección tiene el esquema, el servidor y el puerto de la dirección de la puerta de enlace",
  rerank_base_url:
    "Dirección base de la API del modelo de reordenación, por ejemplo https://api.example.com (http:// o https://, sin nombre de usuario, consulta ni fragmento). Vacío: la dirección de la puerta de enlace, y solo mientras el proveedor esté vacío",
  rerank_model:
    "Nombre del modelo de reordenación en su dirección. Vacío: el nombre de retrieval.rerank_model; sin nombre, no hay reordenación",
  rerank_params:
    "Preajuste e invalidaciones de capacidades de la conexión del modelo de reordenación, en un solo objeto. Se guarda completo: un campo que se quita no vuelve",
  rerank_provider:
    "Conexión del modelo de reordenación: el tipo de API (cohere, voyage, jina, tei u openrouter); none desactiva la reordenación (la búsqueda conserva su orden combinado). Vacío: la puerta de enlace de la plataforma con models.gateway_base_url, models.gateway_api_key y retrieval.rerank_model",
  usage_retention_days:
    "Cuántos días se conserva el uso diario de los modelos (de 1 a 3650); los días más antiguos se eliminan una vez al día",
});
