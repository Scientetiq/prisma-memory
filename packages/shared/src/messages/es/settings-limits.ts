import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-limits.ts";

export default overlay<typeof M>()({
  personal_per_minute:
    "Límites por minuto de una clave personal, por categoría: nombres de herramientas MCP y categorías REST (me_audit, me_keys, ingest, status, original, directory, que es la búsqueda en el directorio por sesión del portal o clave de servicio, y deletion_requests, que es la lista de solicitudes de eliminación de reuniones que pide cada página del portal). Las peticiones internas del portal tienen sus propias categorías, con un límite predeterminado de 120: session_me para consultar el perfil de la sesión, sin afectar a memory_me de los agentes, me_keys_view para listar claves y conexiones de la sesión (para emitir o revocar claves se usa me_keys) y nav para el resumen del menú. open_preview corresponde a «Hacer accesible a los agentes»: indica qué detectó la comprobación y quién verá el registro (30 de forma predeterminada). show_anyway indica a la página del registro si esa acción está activada (120 de forma predeterminada). Para una clave de servicio, el límite se multiplica por limits.service_key_multiplier. El valor de cada categoría debe ser un entero de 1 a 100 000. El 0 bloquearía todo sin avisar, por lo que no se guarda",
  process_now_per_hour:
    "Veces por hora que una persona puede solicitar el procesamiento inmediato de una reunión (memory_process_now), de 1 a 1000",
  directory_cache_sec:
    "Búsqueda en el directorio (GET /api/v1/directory/search): tiempo en segundos durante el que se reutiliza la respuesta para la misma consulta (0–3600). Con 0, no se usa la caché",
  personal_keys_max:
    "Número de claves personales activas que una persona puede emitir para sí misma (en el portal, POST /api/v1/me/keys)",
  projects_per_person:
    "Número de espacios que puede crear una persona: proyectos en el portal y espacios de equipo mediante un agente (memory_space_create). No se cuentan los espacios archivados. Se cuentan los que la persona creó, de modo que recibir la titularidad de un espacio no consume el límite. La administración puede crear espacios sin límite",
  service_key_multiplier:
    "Factor por el que se multiplican los límites por minuto de limits.personal_per_minute para una clave de servicio",
  upload_max_bytes:
    "Tamaño máximo en bytes de cada archivo que se sube, de 1 MiB (1048576) a 20 MiB (20971520). El esquema de subida rechaza siempre los archivos de más de 20 MiB",
  upload_daily:
    "Límite diario de archivos nuevos (documentos y transcripciones de reuniones) y mebibytes que puede subir una persona, sumando todas sus claves, sus agentes y el portal: files (1–1 000 000), mib (1–10 485 760). El día se rige por la zona horaria de la franja nocturna. Volver a subir un archivo o el mismo texto de una reunión no consume el límite. Tampoco se cuentan las transcripciones que envía el servicio de reuniones en nombre de una persona. Al superar el límite, se rechaza la subida con un aviso claro («Puedes continuar mañana o pedir a la administración de la memoria que aumente el límite»). La lectura y la búsqueda siguen funcionando como siempre",
  remember_max_tokens:
    "Tamaño máximo en tokens del texto de una nota (memory_remember y otras operaciones de escritura de texto). Si el texto es más largo, se rechaza y se indica que se puede subir como documento",
  read_default_tokens:
    "Cantidad de texto que devuelve memory_read de un registro cuando el agente no indica max_tokens, en tokens estimados (un entero de 1000 a 64 000, con el límite de limits.read_max_tokens). La estimación depende de la escritura: unos 0,35 tokens por letra latina, 0,45 por letra cirílica y 1,1 por carácter chino o japonés. Así, un fragmento de un registro en ruso tiene menos caracteres que uno en inglés. Si el registro es más largo, se continúa con next_range",
  read_max_tokens:
    "Cantidad máxima de tokens de un registro que puede devolver una lectura, sea cual sea el valor de max_tokens indicado en la petición",
  preauth:
    "Límites de peticiones por minuto antes de comprobar la clave y de acceder a la base de datos o al historial de auditoría. Los contadores se guardan en la memoria de la puerta de enlace y se ponen a cero al reiniciarla. per_address_per_minute (60–100 000): desde una dirección de cliente (la dirección que resulta de aplicar X-Forwarded-For de un servidor intermediario de confianza). proxy_per_minute (600–1 000 000): cuando la dirección del cliente resulta ser la del propio servidor intermediario de confianza (no añadió X-Forwarded-For, por lo que todo su tráfico comparte una dirección). global_per_minute (1000–10 000 000): todas las peticiones, por separado para cada canal (interno, equipos de agentes y externo). El tráfico a la dirección externa no consume el límite de los servicios internos. auth_failures_per_minute (5–10 000): comprobaciones fallidas de claves desde una dirección. Al superarlo, las peticiones con una clave desconocida o incorrecta desde esa dirección reciben un 429 hasta que termine el minuto. Se admiten las claves que hayan pasado la comprobación desde esa dirección en los últimos 15 minutos. Se guarda un solo evento en el historial de auditoría para todos esos fallos. Las direcciones IPv6 se cuentan por red /64. No se cuenta el tráfico del servidor del panel de administración o del portal (las redes desde las que se acepta la clave de sistema y el servidor del portal). Si el servidor intermediario añade X-Forwarded-For, el límite se aplica a cada cliente. Si no, todo el tráfico a través del servidor intermediario comparte proxy_per_minute (unas 100 peticiones por segundo) y un solo cliente puede agotar el límite para el resto durante un minuto. Los fallos desde la dirección del propio servidor intermediario no bloquean el acceso, solo dejan de aparecer en el historial de auditoría. El valor 0 desactiva el límite correspondiente",
  plan_max_items:
    "Número máximo de registros en un plan de cambios masivos (1–2000). Si se supera, acotar el criterio. Los registros derivados se cuentan aparte como consecuencias del plan",
  export_daily:
    "Cuántas exportaciones de espacios puede iniciar una persona en 24 horas (1–1000), contadas a partir del historial de auditoría",
});
