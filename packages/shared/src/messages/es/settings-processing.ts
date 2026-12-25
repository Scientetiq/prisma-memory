import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-processing.ts";

export default overlay<typeof M>()({
  night_window:
    "Franja nocturna para el procesamiento intensivo en segundo plano. Indicar los horarios de días laborables y fines de semana como HH:MM-HH:MM, según el día en que empieza la franja. tz es opcional y acepta un nombre de IANA. Si se omite, se usa la zona horaria de la instalación (locale.timezone)",
  chunk:
    "Cómo se divide el texto en fragmentos para la búsqueda: tamaño objetivo, máximo y mínimo de cada fragmento en tokens, y solapamiento máximo entre fragmentos contiguos",
  budgets:
    "Cantidad de texto que se envía al modelo en una sola llamada y por partes. Las reuniones largas se procesan por partes",
  events:
    "Extracción de eventos de reuniones: decisiones, tareas y plazos. Con suppress_corrected (true de forma predeterminada), si una persona corrigió un evento (memory_correct extraction_error), volver a extraerlo no lo recupera. El modelo lo encuentra otra vez, pero se guarda oculto y la búsqueda y la página de la reunión conservan la versión corregida. El recuento aparece en la línea «Sin restaurar: corregido por una persona» del informe. Con false, tanto el evento corregido como el nuevo evento del modelo quedan vigentes. Si el campo no está en el valor guardado, se usa true",
  concurrency:
    "Número de peticiones al modelo que se ejecutan a la vez de día y de noche. Se admite una sola petición a la vez. Se rechaza guardar otro número u otro campo, y cualquier valor guardado se lee como una petición a la vez",
  llm_gate:
    "Protección del modelo contra el exceso de peticiones. busy_backoff_sec: tiempo de espera si el modelo responde que está ocupado (de 10 segundos a una hora). La pausa se duplica con cada respuesta de ese tipo hasta busy_backoff_cap_sec. Una respuesta correcta la restablece. slow_streak_open: número de veces seguidas que el modelo no responde a tiempo a partir del cual también se hace una pausa. after_abort_hold_sec: tiempo durante el cual no se llama al modelo después de cancelar una petición, porque aún puede estar procesándola. shutdown_grace_sec: plazo que se da a una petición en curso antes de interrumpirla al detener el procesamiento. La etapa continúa al arrancar de nuevo. waiting_alert_hours: horas que se puede esperar la respuesta del modelo antes de que el panel de administración muestre un aviso",
  llm_retry:
    "Reintento de una etapa cuando el modelo no responde a tiempo. La primera pausa es base_sec (de 5 segundos a una hora) y después se duplica hasta cap_sec. now_patience_min: minutos que una reunión con procesamiento inmediato espera de día si el modelo está ocupado, antes de pasar al procesamiento nocturno. Con 0, pasa directamente a la noche. poison_after: número de veces seguidas que un registro no recibe respuesta a tiempo mientras el modelo sí responde para otros registros, a partir del cual se considera demasiado largo. De día, pasa a la noche. De noche, queda pendiente de que la administración seleccione «Reintentar». Las respuestas que no cumplen el esquema se reintentan según processing.retries",
  retries:
    "Reintentos de tareas de procesamiento: cuántas veces se reintentan y con qué pausa. per_call_sec es el tiempo para una llamada al modelo. Con ese valor se calcula el plazo de una reunión larga que se procesa por partes",
  daytime_token_cap:
    "Límite diurno de trabajo del modelo para reuniones, en tokens por día desde la medianoche en la zona horaria de la franja nocturna. Una reunión que superaría el límite espera al procesamiento nocturno. El botón «Procesar ahora» no está sujeto al límite. El límite es aproximado: no se cuentan las reuniones ya aceptadas que siguen en procesamiento, así que el modelo puede procesar más en un día. Con 0, se desactiva",
  nighttime_token_cap:
    "Cantidad de tokens que consume el modelo en una noche para todo el trabajo en segundo plano: recálculo por una nueva versión del prompt, reuniones pasadas y otras tareas nocturnas. Al alcanzar el límite, el procesamiento nocturno se detiene hasta la noche siguiente. Las reuniones con procesamiento inmediato y el botón «Procesar ahora» no están sujetos al límite. Una reunión de dos horas consume unos 107 000 tokens. Indicar un entero de 10 000 a 200 000 000. No se puede dejar vacío",
  entity_linking:
    "Vinculación de registros con empresas, oportunidades comerciales y proyectos. external_lookup: buscar nombres en los conectores que permiten buscar entidades (valor booleano o null). max_lookups_per_record: máximo de búsquedas por registro (entero de 0 a 100). Se rechazan otras claves. Los cambios en external_lookup se aplican cuando los workers vuelven a leer sus ajustes, algo que intentan cada minuto. Un nombre cuya búsqueda ya ha empezado aún puede enviarse a otros conectores. Este ajuste rige las búsquedas durante el procesamiento. Las pruebas de conexión solo envían la consulta sintética fija «connection test»",
  prompts:
    "Versiones de los prompts de las etapas de procesamiento. Una nueva versión hace que se vuelvan a procesar los registros de noche",
  backfill_per_night: "Número de registros que se vuelven a procesar por noche para una nueva versión",
  profiles_sync_at:
    "Hora a la que se generan cada día los perfiles de personas y departamentos. Ajuste reservado: esta versión no lo lee",
  report_at:
    "Hora del informe de la mañana para la administración. Ajuste reservado: esta versión no lo lee",
  class_move_fault:
    "Solo para pruebas: provocar un fallo al cambiar de clase. {\"pause_sec\": N} introduce una pausa entre la copia y la eliminación de las filas de origen. {\"fail\": \"verify\"} hace fallar la comprobación del número de filas. {\"fail\": \"storage\"} hace fallar el traslado del archivo original. {\"keep\": true} conserva las filas tras un traslado fallido para probar el conciliador. {\"pause_before_check_sec\": N} introduce una pausa tras la copia y antes de la comprobación previa a la apertura al mover a la clase abierta, para que la prueba cambie la configuración mientras tanto. Mientras el ajuste tenga un valor, el estado de salud se muestra como degradado",
  links_test_hook:
    "Solo para pruebas: crear y leer enlaces de personas de prueba de la misma instancia. Copias de enlaces para pruebas de caja blanca, sin usar el grafo. Mientras esté activado, el estado de salud se muestra como degradado",
  llm_fault:
    "Solo para pruebas sin modelo: {\"title_contains\": \"…\" (8–200 characters, required), \"busy\": true — always fail, \"busy_times\": N — fail the first N times, \"kind\": busy | unavailable | network | timeout | http_500 | http_401 | unknown_model, \"hold_ms\": hold the model for up to 60000 ms, \"fake_ok\": true — a canned answer}. Se aplica solo a los registros con la cadena obligatoria title_contains en el título (8–200 caracteres). busy provoca siempre un fallo y busy_times lo provoca los primeros N intentos. kind indica el tipo de fallo. hold_ms retiene el modelo hasta 60 000 ms y fake_ok devuelve una respuesta predefinida. Solo se permiten la retención y las respuestas predefinidas en instalaciones de prueba. Mientras el ajuste tenga un valor, el estado de salud se muestra como degradado",
  open_check_fault:
    "Solo para pruebas: con {\"busy\": true, \"title_contains\": \"…\"}, la comprobación previa a la apertura responde «el servidor de comprobación está ocupado» antes de ejecutar las reglas si la cadena aparece en el título del registro o documento, o en el nombre de archivo. Se aplica tanto en la puerta de enlace como en el worker después de la conversión. Mientras el ajuste tenga un valor, el estado de salud se muestra como degradado",
  conversion_fault:
    "Solo para pruebas en una instalación de prueba: provocar un fallo de conversión. {\"point\": after_session | after_complete | before_submitted_patch | after_fetch | before_final | poll, \"action\": crash (the worker stops) | unavailable (the converter is unavailable) | http500 (a converter error) | abort (the request is aborted), \"times\": how many times in total (1–50, 1 by default), \"title_contains\": a substring of the title or file name (empty — any document)}. point indica cuándo se produce el fallo. action determina el efecto: crash detiene el worker, unavailable hace que el conversor no esté disponible, http500 devuelve un error del conversor y abort cancela la petición. times indica cuántas veces ocurre en total (1–50, 1 de forma predeterminada). title_contains indica una cadena del título o el nombre de archivo. Si se deja vacío, se aplica a cualquier documento. Mientras el ajuste tenga un valor, el estado de salud se muestra como degradado",
  disk_guard_fault:
    "Solo para pruebas en una instalación de prueba: simular el espacio libre en las rutas del control de espacio en disco. {\"free_percent\": N} (0–100, N % libre) o {\"unreadable\": true} (no se puede leer la ruta). «path» limita la prueba a esa ruta de la lista. Si se omite, se aplica a todas. Solo funciona si se configuró la lista de rutas. Un objeto vacío desactiva la prueba. Sin mecanismos de prueba no se guarda un valor no vacío. Mientras el ajuste tenga un valor, el estado de salud se muestra como degradado",
  scheduler_interval_sec:
    "Frecuencia en segundos con la que el planificador inicia etapas de procesamiento (cada 5 minutos de forma predeterminada). Las etapas de un mismo registro se suceden sin esperar",
  reclaim_running_on_start:
    "Devolver al estado pendiente las etapas en curso al arrancar un worker, ya que quedaron sin proceso asignado tras reiniciar. Desactivar si se ejecutan varias instancias del worker",
  converter_holds:
    "Pausa de la conversión de documentos. Con «new», los documentos nuevos esperan y los que ya se enviaron al conversor terminan. Con «all», se detiene todo. Dejar vacío para no pausar. Durante la pausa no se consumen intentos de procesamiento",
  documents_lane:
    "Cuándo se describe y se enlaza un documento subido por una persona (en el portal, por un agente o mediante la API de ingesta): now: justo después de la subida, en el carril diurno con menor prioridad que las reuniones y que las peticiones explícitas de «Procesar ahora», dentro del tope diurno de tokens (el tope cuenta solo las etapas terminadas, así que una ráfaga de subidas puede superarlo); night: en la franja nocturna. Las instalaciones actualizadas desde una versión anterior conservan night. Las importaciones masivas eligen su propio carril",
  rebuild_disk:
    "Comprobación de espacio libre al inicio de una ejecución del nuevo cálculo de vectores: cuando el worker estima que la ejecución añadirá vectores, auto y require omiten el relleno de vectores sin un informe de la puerta de enlace de diez minutos como máximo; con una medición, el relleno exige que al menos el 15\u00a0% del volumen medido quede libre tras el crecimiento estimado; cuando el informe dice que no se vigila ninguna ruta de disco, auto permite el relleno y require lo omite; un cambio del idioma de búsqueda con la base ya llena sigue la misma regla; skip: sin comprobación",
});
