import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-integrations.ts";

export default overlay<typeof M>()({
  converter_url:
    "Conversor de documentos: URL base sin /api/v1, por ejemplo http://converter.example.com. Si se deja vacío, se admiten Markdown, texto sin formato, PDF y CSV, y la memoria lee por sí misma la capa de texto de los PDF y la tabla de los CSV. Para reconocer escaneos y leer archivos de Word, PowerPoint y Excel hace falta un servicio de conversión del tipo que admite esta versión, y ese servicio no está disponible públicamente en esta versión",
  converter_login:
    "Nombre de usuario de la cuenta de servicio del conversor. La cuenta necesita los roles admin_upload y export_manager. Se puede comprobar con el botón «Comprobar conexión» del panel",
  converter_password: "Contraseña de la cuenta de servicio del conversor (se guarda cifrada)",
  converter_profile:
    "Perfil de procesamiento del conversor. Solo se admite fast-extraction, que genera un borrador rápido sin verificación completa. No se guardan otros valores. La memoria elige el perfil de exportación según el resultado del procesamiento",
  converter_classification:
    "Etiqueta de clase de datos con la que se envía el documento al conversor. Es la etiqueta propia del conversor y es independiente de la clase del registro en la memoria",
  converter_timeout_sec:
    "Segundos de espera para que el conversor termine el procesamiento. Si se supera el plazo, la etapa de conversión se marca con error y se vuelve a intentar",
  converter_poll_sec: "Intervalo en segundos entre consultas del estado del procesamiento y de la exportación",
  converter_request_timeout_sec:
    "Segundos de espera por cada petición al conversor: inicio de sesión, subida de una parte, consulta de estado o descarga del archivo",
  converter_result_max_bytes:
    "Número máximo de bytes de la respuesta del conversor que lee la memoria (128 MiB de forma predeterminada). Además del texto final, la respuesta puede incluir las imágenes del documento. Si supera el límite, se descarga como archivo comprimido. Si el archivo también supera el límite, el documento se marca como «Demasiado grande para convertir a texto». De 1 MiB a 1 GiB",
  converter_text_max_bytes:
    "Tamaño máximo en bytes del texto que la memoria acepta del conversor. Si se supera, el documento se marca como «Demasiado grande». Con 0 se usa el doble del límite de tamaño de subida",
  converter_max_reruns:
    "Número de nuevos intentos de procesar un documento tras un fallo temporal del conversor, antes de mostrar «Con error» (0–5). El botón «Reintentar» reinicia el contador",
  converter_window:
    "Número de documentos que se envían a la vez al conversor (1–8). Los demás esperan su turno, alternando entre las personas que los crearon. Aumentar el valor por encima de 1 solo si el conversor tiene más de un worker",
  converter_run_deadline_hours:
    "Horas de espera por cada ejecución del conversor antes de reiniciarla o mostrar «Con error» (9–72). El propio conversor cancela una ejecución al cabo de 8 horas",
  converter_accepted_suspect_min:
    "Minutos tras los que se considera atascado un documento que el conversor aceptó sin empezar a procesarlo (5–720). El documento deja de ocupar un lugar en la cola y se avisa a la administración",
  converter_accepted_rerun_min:
    "Minutos tras los que se vuelve a enviar a procesar un documento atascado de este modo (10–1440, después del momento en que se considera atascado)",
  converter_ocr_rerun_delay_min:
    "Minutos de espera antes de repetir una sola vez el reconocimiento de las páginas que el conversor no pudo leer (1–1440). Después se procesa el documento tal como esté",
  converter_doc_error_max:
    "Número de esperas consecutivas por el resultado de un documento cuando el conversor funciona pero no lo devuelve, antes de mostrar «Con error» (1–50). Ocho esperas equivalen a unas 2–3 horas. El resto de los documentos sigue procesándose mientras tanto",
  converter_patience_hours:
    "Horas que espera un documento si el conversor no está disponible antes de mostrar «Con error» (0–720). La administración puede reintentarlo después. Con 0 se espera sin límite: no se consumen intentos y se avisa a la administración tras 4 horas sin servicio",
  converter_dedup:
    "Antes de enviar un documento al conversor, buscar si ya se envió un archivo con el mismo contenido. Con «document», se vuelve a procesar en el conversor el documento de la misma clase que se haya encontrado, sin crear otra copia. Cada registro se procesa por separado y nunca se reutilizan resultados de otros registros. Con «off», cada archivo se vuelve a enviar",
  converter_formats:
    "Formatos de documentos admitidos para la conversión a texto: pdf, docx, doc, odt, rtf, pptx, ppt, odp, xlsx, ods, csv. La lista cuenta para los archivos de ofimática: PDF se admite siempre; sin conversor también se admite CSV, sea cual sea la lista, y la memoria lee ambos por sí misma. Con un conversor, CSV se admite si csv está en la lista y el conversor admite la conversión rápida de documentos de oficina; en ese caso lo lee el conversor. La memoria solo admite archivos de Word, PowerPoint y Excel si un conversor conectado admite la conversión rápida de documentos de oficina. Nunca se admiten archivos de ofimática con macros o protegidos con contraseña ni hojas de cálculo antiguas en formato .xls",
  converter_office_test_hook:
    "Solo para pruebas: admite archivos de Word, PowerPoint y Excel de personas con cuentas de prueba (attrs.test, dominio de prueba, sin perfil de demostración ni vínculo con el directorio) antes de habilitarlos para el resto, para comprobar el conversor en funcionamiento. Solo funciona si el conversor admite la conversión rápida de documentos de oficina. Para las demás personas se aplica la lista de formatos. Mientras esté activado, el estado de salud es degradado",
  connectors_daily_items:
    "Límite diario por defecto de elementos que entrega un conector (de 1 a 100000). El presupuesto diario de subida de la persona a cuyo nombre se escriben los registros (limits.upload_daily) es compartido y se sigue aplicando",
  connectors_daily_mb:
    "Límite diario por defecto de datos que entrega un conector, en MiB (de 1 a 102400). El presupuesto diario de subida de la persona a cuyo nombre se escriben los registros es compartido y se sigue aplicando",
  connectors_enabled:
    "Funcionamiento de los conectores: sincronizaciones programadas, elementos de webhooks y su entrega a la memoria. Si no se ha añadido ningún conector, no ocurre nada; false detiene todos los conectores sin eliminarlos",
  connectors_folder_roots:
    "Directorios que puede leer un conector de carpeta: rutas absolutas montadas en los workers en modo de solo lectura. Una carpeta fuera de ellos se rechaza; /, /proc, /sys, /dev, /etc y /run nunca se permiten",
  connectors_max_failures:
    "Ejecuciones fallidas seguidas tras las cuales un conector se detiene con el estado error hasta que la administración lo reanude (de 1 a 100)",
  connectors_packs:
    "Preajustes opcionales que cargar, como un paquete regional: identificadores de los paquetes que incluye esta compilación. Vacío: solo los conectores integrados",
  connectors_private_networks:
    "Redes dentro de los rangos privados a las que pueden llegar los conectores (una dirección o un CIDR en cada entrada, por ejemplo un servidor de registro interno). Vacío: los conectores solo llegan a direcciones públicas; las direcciones de loopback, de enlace local y de metadatos de la nube nunca son accesibles",
  connectors_sync_concurrency:
    "Cuántas ejecuciones de conectores ejecuta a la vez un proceso worker (de 1 a 8)",
  zoom_client_id:
    "Client ID de la aplicación de Zoom que la organización registró para las transcripciones de reuniones (una General app, user-managed, en la propia cuenta de Zoom de la organización; su dirección de redirección es la dirección del portal seguida de /auth/sources/callback). Con el secreto de cliente y access.workplace_url definidos y los conectores no desactivados (integrations.connectors_enabled), el tipo Zoom se ofrece en «Mis fuentes»: allí pueden conectar su propia cuenta las personas de la cuenta de Zoom en la que se registró la aplicación; es posible que una persona de otra cuenta de Zoom no pueda. Vacío: el tipo Zoom no está disponible",
  zoom_client_secret:
    "Secreto de cliente de esa aplicación de Zoom (se guarda cifrado). Vacío: el tipo Zoom no está disponible",
  google_client_id:
    "Client ID del cliente OAuth de Google que la organización registró para las transcripciones de reuniones (tipo Web application, tipo de usuario Internal, con la Google Meet REST API habilitada; su dirección de redirección es la dirección del portal seguida de /auth/sources/callback, y Google solo la acepta con https y un nombre de host bajo un dominio de nivel superior público, no con una dirección IP ni con un nombre como memory.internal). Con el secreto de cliente y access.workplace_url definidos y los conectores no desactivados (integrations.connectors_enabled), el tipo Google Meet se ofrece en «Mis fuentes»: solo pueden conectarse las cuentas de la organización a la que pertenece el cliente. Vacío: el tipo Google Meet no está disponible",
  google_client_secret:
    "Secreto de cliente de ese cliente OAuth de Google (se guarda cifrado). Vacío: el tipo Google Meet no está disponible",
  webhooks_enabled:
    "Aceptar entregas de sistemas externos en /api/v1/hooks/<connector id> (webhooks firmados de los conectores). Desactivado: la dirección responde 404 como si no existiera",
  webhooks_max_body_mb:
    "Cuerpo más grande de una petición de webhook, en MiB (de 1 a 32); una petición mayor se rechaza antes de leerla",
  webhooks_shared_secret_enabled:
    "Aceptar también un token push de tipo bearer en lugar de una firma, para herramientas que no pueden firmar. En ese caso no se demuestra la autenticidad del cuerpo; las entregas repetidas solo se descartan por las claves de los elementos",
  webhooks_tolerance_sec:
    "Diferencia permitida entre la hora firmada de un webhook y el reloj de este servidor, en segundos (de 60 a 900); una entrega más antigua o posterior se rechaza como posible repetición",
});
