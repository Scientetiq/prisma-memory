// The connector pages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const connectors: Messages<typeof en.connectors> = {
  "personalDestination": "Espacio personal de la persona en cuyo nombre actúa el conector",
  "entityDestination": "Catálogo de entidades sin destino para registros",
  "openRecords": "Registros abiertos, visibles para los agentes",
  "choiceHint": "Busca personas y espacios antes de completar la configuración. Las sugerencias incluyen sus nombres e ID.",
  "peopleSearch": "Encontrar una persona por nombre o nombre de usuario",
  "spaceSearch": "Buscar espacio por nombre o identificador corto",
  "searchChoices": "Buscar opciones",
  "moreChoices": "Hay más coincidencias. Acota la búsqueda para encontrar a la persona o el espacio que buscas.",

  "page": "Conectores",
  "lead": "Conecta fuentes y consulta adónde van los registros, en nombre de quién se escriben y qué requiere atención.",
  "add": "Añadir conector",
  "choose": "1. Elegir tipo de conector",
  "configure": "2. Configurar fuente",
  "secrets": "3. Configurar secretos",
  "target": "4. Elegir destino",
  "activateHint": "5. Crea un borrador, prueba la conexión y activa el conector desde su página de detalles.",
  "kind": "Tipo",
  "name": "Nombre",
  "scope": "Alcance",
  "instance": "Instalación",
  "person": "Personal",
  "owner": "ID de la persona en cuyo nombre actúa",
  "ownerHint": "Para las reuniones y las fuentes personales se usa la ficha de persona vinculada a tu cuenta. Las fuentes de equipo requieren una persona activa con permiso de escritura.",
  "space": "ID del espacio de destino",
  "personalSpace": "Dejar vacío para usar tu espacio personal. Las fuentes que solo aportan entidades no tienen destino.",
  "closed": "Registros cerrados",
  "spaceClass": "Los registros adoptan la clase de datos del espacio de destino. En un espacio abierto, son visibles para los agentes.",
  "create": "Crear borrador",
  "created": "Borrador creado. Completa la prueba de conexión antes de activar el conector.",
  "partial": "Borrador creado, pero no se pudo guardar un secreto. Abre el conector y vuelve a configurar el secreto.",
  "open": "Abrir conector",
  "back": "Volver a conectores",
  "save": "Guardar configuración",
  "saved": "Configuración guardada. El conector se pausa si cambia el destino, la clase de datos o la persona en cuyo nombre actúa.",
  "working": "Guardando…",
  "done": "Acción completada. Actualiza para ver el estado más reciente.",
  "queued": "Ejecución en cola. Actualiza para ver el resultado. Una prueba en cola aún no cuenta como superada.",
  "once": "Secreto de firma de notificaciones HTTP",
  "onceWarning": "Guarda este secreto ahora. Solo se muestra en este resultado. Nunca lo introduzcas en campos de configuración ni en URL.",
  "hideSecret": "Ocultar secreto",
  "webhook": "Dirección para notificaciones HTTP",
  "publicBase": "URL pública de la puerta de enlace",
  "publicHint": "Introduce la dirección pública de la puerta de enlace que usan los sistemas emisores. Puede ser distinta de la dirección del panel de administración. Esta vista previa no se guarda.",
  "notVerified": "sin comprobar con una cuenta real",
  "status": "Estado",
  "destination": "Destino y clase de datos",
  "runAs": "En nombre de quién se escriben los registros",
  "sharedBudget": "El cupo diario de subida de esa persona incluye sus subidas directas y las que hacen este y otros conectores.",
  "noOwner": "El catálogo de entidades no tiene una persona en cuyo nombre actuar ni cupo de subida.",
  "lastRun": "Última sincronización",
  "nextRun": "Próxima sincronización",
  "lastOk": "Última sincronización completada con éxito",
  "lastError": "Último error",
  "empty": "Aún no hay conectores. Añade una fuente para empezar.",
  "runs": "Ejecuciones",
  "items": "Elementos",
  "reason": "Motivo y siguiente acción",
  "seen": "Detectados",
  "staged": "Preparados",
  "counts": "Recuentos de sincronización de las últimas 24 horas",
  "partialCounts": "Los recuentos están incompletos. Se alcanzó el límite de páginas de ejecuciones recientes.",
  "webhookCounts": "Las entregas por notificación HTTP aparecen en «Elementos». Los recuentos de sincronización solo incluyen las ejecuciones que consultan la fuente.",
  "filter": "Filtrar elementos",
  "all": "Todos los estados",
  "next": "Siguiente",
  "previous": "Página más reciente",
  "refresh": "Actualizar",
  "type": "Tipo",
  "externalId": "ID del elemento en la fuente",
  "version": "Versión",
  "record": "ID del registro",
  "none": "Sin valor",
  "error": "No se pudo cargar esta sección.",
  "unknown": "Se produjo un error desconocido en el conector.",
  "unknownAction": "Revisa la configuración del conector y los registros del servicio. Si el error persiste, informa del código.",
  "fieldError": "Revisa estos campos de configuración:",
  "invalid": "Revisa los campos enviados. Los identificadores deben ser UUID en minúsculas.",
  "readOnly": "Esta vista es de solo lectura.",
  "confirmDelete": "Entiendo que, al eliminar el conector, se eliminan su configuración y los elementos preparados. Los registros importados se conservan.",
  "consent": "Consentimiento para reuniones",
  "ackConsent": "He leído este consentimiento y lo confirmo como la persona en cuyo nombre actúa el conector.",
  "consentUnavailable": "No se pudo cargar el consentimiento vigente para reuniones. No se puede confirmar.",
  "consentAction": "Si el conector actúa en tu nombre, lee y confirma el consentimiento para reuniones que aparece más abajo.",
  "noSecret": "Este tipo de conector no requiere secretos del proveedor.",
  "secretSet": "Configurado. Los valores guardados nunca se devuelven.",
  "secretUnset": "Sin configurar",
  "fingerprint": "Huella",
  "secretPlaceholder": "Nuevo valor del secreto",
  "rotation": "El secreto de firma anterior sigue siendo válido durante 24 horas. Actualiza el sistema emisor antes de que se cumpla ese plazo.",
  "rotationConfirm": "Confirmo que tengo todo listo para guardar el nuevo secreto de firma y actualizar el sistema emisor.",
  "schedule": "Intervalo de sincronización (segundos)",
  "dailyItems": "Límite diario de elementos",
  "dailyMb": "Volumen diario (MiB)",
  "participants": "Participantes de la reunión",
  "ownerOnly": "Solo titular",
  "attended": "Titular y asistentes identificados por correo",
  "onChange": "Cuando cambia el contenido en la fuente",
  "newVersion": "Conservar versiones del documento",
  "newRecord": "Crear un registro nuevo",
  "onDelete": "Cuando la fuente elimina un elemento",
  "keep": "Conservar el registro importado",
  "trash": "Mover a la papelera los registros importados que cumplan los requisitos",
  "optional": "Usar el valor predeterminado del manifiesto u omitir",
  "trueValue": "Sí",
  "falseValue": "No",
  "actions": {
    "test": "Comprobar conexión",
    "run": "Sincronizar ahora",
    "pause": "Pausar",
    "resume": "Activar / reanudar",
    "reconfirm": "Confirmar consentimiento para reuniones",
    "rotate": "Renovar secreto de firma de notificaciones HTTP",
    "delete": "Eliminar conector",
    "secret": "Guardar secreto"
  },
  "states": {
    "draft": "Borrador",
    "active": "Activo",
    "paused": "En pausa",
    "error": "Requiere atención",
    "needs_reconfirm": "Requiere consentimiento",
    "revoked": "Revocado",
    "pending": "En cola",
    "queued": "En cola",
    "webhook": "Nueva consulta por notificación HTTP",
    "running": "En curso",
    "ok": "Con éxito",
    "failed": "Con error",
    "aborted": "Interrumpido",
    "staged": "Preparado",
    "delivering": "En entrega",
    "delivered": "Entregado",
    "unchanged": "Sin cambios",
    "held": "Retenido",
    "skipped": "Omitido",
    "deleted_at_source": "Eliminado en la fuente",
    "test": "Prueba de conexión",
    "sync": "Sincronización",
    "pull": "Sincronización",
    "backfill": "Importación de datos anteriores"
  },
  "jsonHint": "Introduce los valores estructurados en JSON. La configuración no contiene secretos."
};

export const connectorErrors: Messages<typeof en.connectorErrors> = {
  "egress_request_invalid": {
    "text": "El conector generó una petición que la política de tráfico saliente rechaza por el método, las cabeceras, el tamaño o una dirección que lleva el token de acceso de la ejecución.",
    "action": "Comunícaselo a quien desarrolló el conector. La ejecución se reintentará automáticamente."
  },
  "egress_dns": {
    "text": "No se pudo resolver el nombre del servidor del proveedor.",
    "action": "Comprueba la dirección y la configuración de DNS de los workers. La ejecución se reintentará automáticamente."
  },
  "egress_tls": {
    "text": "Falló la conexión TLS con el proveedor por un problema con el certificado o la negociación.",
    "action": "Comprueba el certificado del proveedor. La ejecución se reintentará automáticamente."
  },
  "egress_unreachable": {
    "text": "No se pudo conectar con el proveedor.",
    "action": "Si el problema es breve, no hace falta intervenir. La ejecución se reintentará automáticamente."
  },
  "egress_timeout": {
    "text": "El proveedor no respondió a tiempo.",
    "action": "Si el problema es breve, no hace falta intervenir. La ejecución se reintentará automáticamente."
  },
  "egress_too_large": {
    "text": "La respuesta del proveedor supera el tamaño que el conector puede leer.",
    "action": "Reduce el tamaño de página del conector. La ejecución se reintentará automáticamente."
  },
  "egress_aborted": {
    "text": "La petición se interrumpió porque terminó la ejecución o se detuvieron los workers.",
    "action": "La próxima ejecución continuará automáticamente."
  },
  "egress_bad_json": {
    "text": "La respuesta del proveedor no contiene el JSON que esperaba el conector.",
    "action": "Comprueba la dirección del conector. La ejecución se reintentará automáticamente."
  },
  "auth_failed": {
    "text": "El proveedor rechazó las credenciales del conector.",
    "action": "Configura una clave o un token válido en los secretos del conector y reanúdalo."
  },
  "rate_limited": {
    "text": "El servicio pidió reducir la frecuencia de las peticiones.",
    "action": "Espera. El procesamiento se reanudará automáticamente tras el tiempo de espera solicitado."
  },
  "vendor_unavailable": {
    "text": "El servicio del proveedor respondió con un error propio.",
    "action": "Si el problema es breve, no hace falta intervenir. La ejecución se reintentará automáticamente."
  },
  "vendor_not_found": {
    "text": "El proveedor indicó que el recurso solicitado no existe.",
    "action": "Comprueba la dirección y la configuración del conector."
  },
  "vendor_refused": {
    "text": "El proveedor rechazó la petición.",
    "action": "Comprueba la configuración del conector."
  },
  "secret_unreadable": {
    "text": "No se pudo descifrar un secreto del conector: la clave de configuración cambió o el valor está dañado.",
    "action": "Vuelve a configurar el secreto y reanuda el conector."
  },
  "secret_missing": {
    "text": "Falta configurar un secreto obligatorio del conector.",
    "action": "Configura el secreto y reanuda el conector."
  },
  "config_invalid": {
    "text": "La configuración del conector no corresponde a su tipo.",
    "action": "Corrige la configuración y reanuda el conector."
  },
  "kind_unknown": {
    "text": "Esta versión no incluye ese tipo de conector o su paquete está desactivado.",
    "action": "Activa el paquete en integrations.connectors_packs o elimina el conector."
  },
  "pull_unsupported": {
    "text": "Este tipo de conector solo recibe notificaciones HTTP. No consulta la fuente por su cuenta.",
    "action": "Envía los elementos a su dirección de notificaciones HTTP."
  },
  "folder_root_denied": {
    "text": "La carpeta del conector no está dentro de una carpeta raíz permitida (integrations.connectors_folder_roots).",
    "action": "Monta la carpeta dentro de una carpeta raíz permitida o añade la carpeta raíz a la lista. Después, reanuda el conector."
  },
  "entity_system:missing": {
    "text": "El conector escribe entidades, pero no tiene un código de sistema.",
    "action": "Configura el código de sistema y reanuda el conector."
  },
  "entity_system:invalid": {
    "text": "El código de sistema del conector no es válido.",
    "action": "Corrige el código de sistema y reanuda el conector."
  },
  "entity_system:reserved": {
    "text": "El código de sistema del conector está reservado por la memoria o por un paquete.",
    "action": "Elige otro código de sistema y reanuda el conector."
  },
  "entity_system:taken": {
    "text": "Otro conector ya escribe entidades con este código de sistema.",
    "action": "Elige otro código de sistema y reanuda el conector."
  },
  "state_too_large": {
    "text": "El conector intentó guardar más de 16 KiB de datos de estado.",
    "action": "Comunícaselo a quien desarrolló el conector."
  },
  "state_readonly": {
    "text": "El conector intentó cambiar su estado durante una prueba que no escribe datos.",
    "action": "Comunícaselo a quien desarrolló el conector."
  },
  "state_not_json": {
    "text": "El conector intentó guardar datos de estado que no están en JSON estándar.",
    "action": "Comunícaselo a quien desarrolló el conector."
  },
  "storage_unavailable": {
    "text": "El almacenamiento de objetos no está disponible.",
    "action": "Comprueba el almacenamiento de objetos. El procesamiento se reintentará automáticamente."
  },
  "oauth_refused": {
    "text": "La autorización de este conector en el proveedor ya no se puede usar.",
    "action": "Abre Mis fuentes y vuelve a conectar la cuenta, o pausa y reanuda el conector. Si vuelve a ocurrir, un administrador comprueba la aplicación en el proveedor: la API está habilitada y el permiso está permitido."
  },
  "oauth_app_missing": {
    "text": "La conexión con este proveedor no está configurada aquí, o el proveedor rechaza la aplicación.",
    "action": "Un administrador comprueba que los conectores están activados, que la URL del portal está configurada y que el ID de cliente y el secreto de la aplicación están en la configuración."
  },
  "oauth_scope_missing": {
    "text": "El proveedor no concedió un permiso que este conector necesita.",
    "action": "Vuelve a conectar la cuenta y concede ese permiso."
  },
  "listing_too_large": {
    "text": "La lista de reuniones de un día en el proveedor es más larga de lo que un conector puede recorrer.",
    "action": "Pausa y reanuda el conector para volver a intentar ese día. Una nueva conexión empieza una nueva lectura, que comienza después de ese día solo cuando el día tiene más de 30 días."
  },
  "oauth_attempt_pending": {
    "text": "La cuenta se estaba conectando, por lo que esta ejecución no empezó a recoger datos.",
    "action": "No hace falta intervenir. La recogida se omitió a propósito."
  },
  "oauth_owner_inactive": {
    "text": "La persona en cuyo nombre actúa el conector no está activa. El conector se cerró y sus tokens se eliminaron.",
    "action": "No hace falta intervenir en este conector."
  },
  "connector_not_active": {
    "text": "La ejecución solicitada no se inició porque el conector está inactivo.",
    "action": "Reanuda el conector y vuelve a ejecutarlo."
  },
  "connector_revoked": {
    "text": "El conector se revocó o se eliminó mientras la ejecución estaba en espera.",
    "action": "Ninguna."
  },
  "lease_lost": {
    "text": "Otro worker se hizo cargo de la ejecución cuando el anterior dejó de responder.",
    "action": "Una única ejecución sigue en curso. No hace falta intervenir."
  },
  "interrupted": {
    "text": "El worker que se encargaba de la ejecución se detuvo antes de completarla.",
    "action": "La próxima ejecución continuará automáticamente."
  },
  "aborted": {
    "text": "Los workers se detuvieron durante la ejecución. Se conserva el cursor de la última página completada.",
    "action": "La próxima ejecución continuará automáticamente."
  },
  "deadline": {
    "text": "La ejecución superó el tiempo máximo. Se conserva el cursor de la última página completada.",
    "action": "La próxima ejecución continuará donde se detuvo esta."
  },
  "internal": {
    "text": "Un error inesperado interrumpió el procesamiento.",
    "action": "El procesamiento se reintentará automáticamente. Si el error persiste, consulta los registros del servicio."
  },
  "egress_blocked:url": {
    "text": "La dirección configurada no es una URL válida para el conector. No se admiten nombres de usuario, contraseñas ni el puerto 0.",
    "action": "Corrige la dirección o la lista de redes privadas permitidas en «Integraciones» y reanuda el conector."
  },
  "egress_blocked:scheme": {
    "text": "El conector debe usar https, salvo en las redes privadas permitidas, donde también se admite http sin cifrar.",
    "action": "Corrige la dirección o la lista de redes privadas permitidas en «Integraciones» y reanuda el conector."
  },
  "egress_blocked:host": {
    "text": "El conector intentó acceder a un servidor no autorizado. Solo puede acceder al servidor indicado en su manifiesto o en la dirección configurada.",
    "action": "Corrige la dirección o la lista de redes privadas permitidas en «Integraciones» y reanuda el conector."
  },
  "egress_blocked:private": {
    "text": "La dirección pertenece a una red privada que no figura en integrations.connectors_private_networks.",
    "action": "Corrige la dirección o la lista de redes privadas permitidas en «Integraciones» y reanuda el conector."
  },
  "egress_blocked:loopback": {
    "text": "La dirección pertenece al bucle local del servidor. Los conectores no pueden acceder a ella.",
    "action": "Corrige la dirección o la lista de redes privadas permitidas en «Integraciones» y reanuda el conector."
  },
  "egress_blocked:link_local": {
    "text": "La dirección es de enlace local. Los conectores no pueden acceder a ella.",
    "action": "Corrige la dirección o la lista de redes privadas permitidas en «Integraciones» y reanuda el conector."
  },
  "egress_blocked:metadata": {
    "text": "La dirección corresponde a un servicio de metadatos en la nube. Los conectores no pueden acceder a él.",
    "action": "Corrige la dirección o la lista de redes privadas permitidas en «Integraciones» y reanuda el conector."
  },
  "egress_blocked:reserved": {
    "text": "La dirección está en un intervalo reservado o de uso especial. Los conectores no pueden acceder a ella.",
    "action": "Corrige la dirección o la lista de redes privadas permitidas en «Integraciones» y reanuda el conector."
  },
  "egress_blocked:redirect": {
    "text": "El proveedor respondió con una redirección que el conector no tiene permitido seguir.",
    "action": "Corrige la dirección o la lista de redes privadas permitidas en «Integraciones» y reanuda el conector."
  },
  "owner_inactive": {
    "text": "El conector actúa en nombre de una persona que no figura en el sistema, tiene el acceso desactivado o corresponde a un perfil de demostración.",
    "action": "Elige una persona activa en cuyo nombre pueda actuar el conector y reanúdalo."
  },
  "run_as_denied": {
    "text": "El conector escribe reuniones o registros en un espacio personal. La persona en cuyo nombre actúa no creó el conector o no confirmó personalmente el consentimiento para reuniones.",
    "action": "Elimina el conector. Cada persona debe conectar sus propias reuniones y fuentes personales."
  },
  "space_denied": {
    "text": "El espacio de destino se archivó o ya no existe, o la persona en cuyo nombre actúa el conector ya no puede escribir en él.",
    "action": "Haz que la persona vuelva a formar parte del espacio o elige otro destino. Después, reanuda el conector."
  },
  "space_unsupported": {
    "text": "En esta versión, los conectores no escriben en el espacio de toda la empresa.",
    "action": "Elige como destino un espacio de equipo, de proyecto o personal."
  },
  "class_gate": {
    "text": "El conector solo entrega registros cerrados y el espacio de destino haría que este registro quedara abierto.",
    "action": "Elige un espacio cerrado o configura el conector para que use la clase de datos del espacio."
  },
  "consent_outdated": {
    "text": "El texto del consentimiento para reuniones cambió desde que lo confirmó la persona en cuyo nombre actúa el conector.",
    "action": "La persona en cuyo nombre actúa el conector debe confirmar el texto vigente. Después, las reuniones retenidas cuyo contenido aún se conserva vuelven a la entrega, que aplica sus comprobaciones habituales y necesita un conector activo."
  },
  "open_check": {
    "text": "El registro quedaría abierto a los agentes y la comprobación previa a la apertura detectó contenido que debe quedar cerrado.",
    "action": "Corrige el contenido en la fuente o envíalo a un espacio cerrado."
  },
  "class_denied": {
    "text": "La memoria no permitió guardar este registro con esta clase de datos.",
    "action": "Comprueba el espacio de destino y su clase de datos."
  },
  "never_open": {
    "text": "Una regla de esta instalación impide que este contenido pase a la clase abierta.",
    "action": "Envía el contenido a un espacio cerrado."
  },
  "placement_unavailable": {
    "text": "El mismo archivo ya existe en otro espacio de la persona en cuyo nombre actúa el conector. La memoria no puede añadirlo al espacio de destino del conector.",
    "action": "Mueve o elimina la copia existente y vuelve a intentar la entrega del elemento retenido."
  },
  "over_daily_budget": {
    "text": "Este elemento por sí solo supera todo el cupo diario de subida de la persona en cuyo nombre actúa el conector. Quedaría en espera indefinidamente.",
    "action": "Aumenta limits.upload_daily y vuelve a intentar la entrega del elemento retenido, o envía un elemento más pequeño desde la fuente."
  },
  "versions_unavailable": {
    "text": "El documento cambió en la fuente y esta instalación aún no permite conservar versiones de documentos.",
    "action": "Espera a que se puedan conservar versiones de documentos o configura el conector para que cree un registro nuevo cada vez que cambie el documento."
  },
  "version_denied": {
    "text": "El documento cambió en la fuente. La persona en cuyo nombre actúa el conector no puede añadir una versión porque otra persona creó la versión actual.",
    "action": "Configura el conector para que actúe en nombre de quien creó la versión actual, o para que cree un registro nuevo cuando cambie el documento. Después, vuelve a intentar la entrega del elemento retenido."
  },
  "record_moved": {
    "text": "El documento cambió en la fuente y el registro correspondiente se movió fuera del espacio de destino. El conector no sigue el registro al nuevo espacio.",
    "action": "Devuelve el registro al espacio de destino o elimínalo para que se cree otro. Después, vuelve a intentar la entrega del elemento retenido."
  },
  "over_connector_daily": {
    "text": "Este elemento por sí solo supera todo el volumen diario del conector. Quedaría en espera indefinidamente.",
    "action": "Aumenta el volumen diario del conector (daily_mb en la política o integrations.connectors_daily_mb) y vuelve a intentar la entrega del elemento retenido."
  },
  "connector_daily": {
    "text": "Se alcanzó la cuota diaria de elementos o de volumen del conector.",
    "action": "Los elementos en espera se entregarán automáticamente al día siguiente. Si se aumenta la cuota diaria, la nueva cuota se aplica enseguida a los elementos nuevos. Los que ya están en espera seguirán esperando hasta el día siguiente."
  },
  "upload_daily": {
    "text": "Se agotó el cupo diario de subida de la persona en cuyo nombre actúa el conector. También cuentan las subidas que hace esa persona.",
    "action": "La entrega se reanudará automáticamente al día siguiente."
  },
  "in_progress": {
    "text": "El registro de destino se estaba moviendo. La entrega se reintentará automáticamente.",
    "action": "Ninguna."
  },
  "invalid_argument": {
    "text": "La memoria rechazó el elemento porque no es válido.",
    "action": "Corrige el elemento en la fuente y vuelve a enviarlo."
  },
  "too_large": {
    "text": "El elemento supera el tamaño que admite esta instalación.",
    "action": "Envía un elemento más pequeño o aumenta el límite de subida."
  },
  "staged_missing": {
    "text": "El contenido preparado del elemento ya no está disponible. Se eliminó tras 7 días sin entregarse.",
    "action": "Vuelve a enviar el elemento desde la fuente."
  },
  "staged_invalid": {
    "text": "No se pudo leer el contenido preparado del elemento.",
    "action": "Vuelve a enviar el elemento desde la fuente."
  },
  "format_not_accepted": {
    "text": "La memoria no admite actualmente este formato de archivo.",
    "action": "Activa el formato en el conversor de documentos y vuelve a enviar el archivo."
  },
  "entities_unresolved": {
    "text": "El elemento se entregó. Algunas de las entidades a las que hace referencia no se encontraron ni se enlazaron.",
    "action": "No hace falta intervenir. El enlace por nombre se realiza durante el procesamiento."
  },
  "delete_kept": {
    "text": "El elemento se eliminó en la fuente. El registro se conserva en la memoria porque el conector mantiene los registros importados cuando se eliminan sus elementos de origen.",
    "action": "Si corresponde, elimina el registro manualmente o configura el conector para que mueva esos registros a la papelera."
  },
  "delete_trashed": {
    "text": "El elemento se eliminó en la fuente. El registro se movió a la papelera de la persona en cuyo nombre actúa el conector. Solo se mueve el registro en su forma más reciente. Si una reunión, una nota o un documento cambió en la fuente, se conservan en la memoria las versiones anteriores de la reunión y los registros anteriores de la nota o del documento.",
    "action": "La persona puede restaurar el registro mientras siga en la papelera y eliminar manualmente las versiones anteriores si corresponde."
  },
  "delete_skipped_shared": {
    "text": "El elemento se eliminó en la fuente. El registro se conserva porque el conector no lo creó por su cuenta: el registro ya existía antes de que se creara el conector, otro elemento de un conector hace referencia a él, se añadió el mismo archivo a otro espacio o el registro tiene ahora otra persona titular.",
    "action": "Si corresponde, elimina el registro manualmente."
  },
  "delete_skipped_moved": {
    "text": "El elemento se eliminó en la fuente. El registro se conserva porque ya no está en el espacio de destino del conector: se movió o el espacio de destino no se puede usar, por ejemplo, porque está archivado. No se volverá a intentar la eliminación.",
    "action": "Si corresponde, elimina el registro manualmente."
  },
  "delete_skipped_owner": {
    "text": "El elemento se eliminó en la fuente. El registro se conserva porque, al tramitar la eliminación, la persona en cuyo nombre debía actuar el conector no pudo hacerlo: ya no figuraba en el sistema, tenía el acceso desactivado o no era la persona en cuyo nombre escribe el conector. No se volverá a intentar la eliminación.",
    "action": "Si corresponde, elimina el registro manualmente."
  },
  "delete_no_record": {
    "text": "El elemento se eliminó en la fuente antes de convertirse en un registro o el registro correspondiente ya no existe.",
    "action": "Ninguna."
  },
  "delete_failed": {
    "text": "El elemento se eliminó en la fuente. Tras varios intentos fallidos de mover el registro a la papelera, el registro se conserva.",
    "action": "Consulta el registro de la puerta de enlace. Si corresponde, elimina el registro manualmente."
  },
  "operator_unlinked": {
    "text": "Tu cuenta de administración no está vinculada a ninguna ficha de persona activa.",
    "action": "Vincula tu cuenta a una persona antes de conectar fuentes personales o reuniones."
  },
  "connector_untested": {
    "text": "Este borrador no tiene ninguna prueba de conexión superada.",
    "action": "Ejecuta una prueba y actualiza la página para ver el resultado. Después, activa el conector."
  },
  "connector_config": {
    "text": "La configuración no corresponde a este tipo de conector.",
    "action": "Corrige los campos resaltados y vuelve a guardar."
  },
  "connector_request": {
    "text": "La petición del conector contiene un campo no válido.",
    "action": "Comprueba el nombre, los identificadores, el destino y el formato de los campos."
  },
  "connector_policy": {
    "text": "La política de sincronización no es válida.",
    "action": "Comprueba que el intervalo y los límites diarios coincidan con lo indicado en el manifiesto."
  },
  "connector_kind": {
    "text": "Este tipo de conector no está disponible.",
    "action": "Elige un tipo de conector que esté activado en esta instalación."
  },
  "connector_kind_personal": {
    "text": "Cada persona conecta este tipo en Mis fuentes.",
    "action": "Pide a la persona que conecte su propia cuenta en Mis fuentes. Aquí solo puedes cambiar el nombre, la programación y los límites diarios."
  },
  "connector_owner": {
    "text": "Este conector necesita actuar en nombre de una persona.",
    "action": "Elige una persona activa que pueda escribir en el destino."
  },
  "connector_scope": {
    "text": "Este tipo de conector no admite el alcance seleccionado.",
    "action": "Elige uno de los alcances disponibles."
  },
  "connector_preset": {
    "text": "La configuración predefinida del conector no está disponible.",
    "action": "Activa el paquete o crea el conector sin la configuración predefinida."
  },
  "connector_secret": {
    "text": "No se pudo guardar el secreto.",
    "action": "Introduce un valor de entre 1 y 8192 caracteres e inténtalo de nuevo."
  },
  "connector_secret_name": {
    "text": "Este tipo de conector no tiene definido este secreto.",
    "action": "Usa los campos de los secretos indicados. Para cambiar el secreto de firma de las notificaciones HTTP, utiliza la opción de renovación."
  },
  "connector_consent": {
    "text": "Falta confirmar el consentimiento para reuniones.",
    "action": "La persona en cuyo nombre actúa el conector debe leer el consentimiento vigente para reuniones y confirmarlo."
  },
  "connector_no_meetings": {
    "text": "Este conector no entrega reuniones.",
    "action": "No hace falta confirmar el consentimiento para reuniones."
  },
  "connector_no_pull": {
    "text": "Este conector recibe elementos en lugar de solicitarlos a la fuente.",
    "action": "Envía una petición firmada al punto de recepción de notificaciones HTTP."
  },
  "connector_no_webhook": {
    "text": "Este conector no tiene un punto de recepción de notificaciones HTTP.",
    "action": "Usa la sincronización para este tipo de conector."
  },
  "connector_busy": {
    "text": "Ya hay una ejecución en cola o en curso.",
    "action": "Espera a que termine y actualiza esta página para ver el resultado."
  },
  "run_as_fixed": {
    "text": "En este conector no se puede cambiar la persona en cuyo nombre actúa.",
    "action": "Elimina el conector. La otra persona debe crear el suyo."
  },
  "personal_target": {
    "text": "Un espacio personal no puede ser el destino de un conector de equipo.",
    "action": "Deja vacío el destino para usar tu propio espacio personal."
  },
  "entity_scope": {
    "text": "Los catálogos de entidades requieren alcance de instalación.",
    "action": "Elige el alcance de instalación y deja sin indicar la persona en cuyo nombre actúa el conector."
  },
  "role_forbidden": {
    "text": "Tu rol de administración no permite realizar esta acción.",
    "action": "Pide a la administración de la memoria que haga el cambio."
  },
  "breakglass_only": {
    "text": "El acceso de emergencia solo permite acciones que restrinjan lo que puede hacer el conector.",
    "action": "Pausa o elimina el conector. Para otros cambios, usa el acceso de administración habitual."
  },
  "forbidden": {
    "text": "Tu cuenta no permite realizar esta acción.",
    "action": "Comprueba tu rol y la persona en cuyo nombre actúa el conector."
  },
  "not_found": {
    "text": "No se encontró el conector.",
    "action": "Vuelve a la lista y actualízala."
  },
  "gateway_unreachable": {
    "text": "La puerta de enlace no está disponible.",
    "action": "Comprueba el servicio de la puerta de enlace e inténtalo de nuevo."
  },
  "response_lost": {
    "text": "Se perdió la respuesta y se desconoce el resultado.",
    "action": "Actualiza la página y comprueba el estado del conector antes de repetir una acción."
  },
  "tool_error": {
    "text": "Falló la herramienta de consulta externa.",
    "action": "Comprueba la herramienta configurada y sus argumentos. La consulta se reintentará automáticamente."
  },
  "pack_disabled": {
    "text": "El paquete opcional de conectores está desactivado.",
    "action": "Activa el paquete en «Integraciones»."
  },
  "headers_missing": {
    "text": "Faltan las cabeceras de firma de la notificación HTTP.",
    "action": "Configura el sistema emisor para que firme el cuerpo sin modificarlo según Standard Webhooks."
  },
  "headers_invalid": {
    "text": "Las cabeceras de firma de la notificación HTTP no son válidas.",
    "action": "Comprueba el formato de la firma en el sistema emisor."
  },
  "timestamp_out_of_window": {
    "text": "La marca de tiempo de la notificación HTTP firmada está fuera del intervalo admitido.",
    "action": "Sincroniza el reloj del sistema emisor y envía una petición con una firma nueva."
  },
  "secret_invalid": {
    "text": "El secreto de firma de la notificación HTTP no es válido.",
    "action": "Renueva el secreto y actualiza el sistema emisor."
  },
  "signature_mismatch": {
    "text": "La firma de la notificación HTTP no coincide con el cuerpo sin modificar.",
    "action": "Usa el secreto de firma vigente y firma los bytes exactos que envías."
  },
  "push_token": {
    "text": "La credencial de envío no es válida.",
    "action": "Usa una credencial vigente y autorizada para este conector."
  },
  "push_disabled": {
    "text": "La recepción de notificaciones HTTP está desactivada en esta instalación.",
    "action": "Revisa el alcance de la recepción de notificaciones HTTP y luego actívala en «Integraciones»."
  }
};

export const connectorSkipReasons: Messages<typeof en.connectorSkipReasons> = {
  "no_transcript": {
    "text": "La reunión no tenía una transcripción terminada cuando el conector dejó atrás su día.",
    "action": "Activa las transcripciones en el proveedor."
  },
  "transcript_unreadable": {
    "text": "No se pudo usar la transcripción de la reunión: no tenía texto utilizable, o la respuesta del proveedor sobre ella no tenía la forma esperada.",
    "action": "No hace falta intervenir. Comunícalo si ocurre a menudo."
  },
  "transcript_too_large": {
    "text": "La reunión supera un límite de una reunión: el tamaño de su transcripción, el número de sus transcripciones o segmentos, o las peticiones necesarias para leerla.",
    "action": "No hace falta intervenir."
  },
  "download_host_unlisted": {
    "text": "Una dirección de descarga de la reunión, o una redirección desde ella, no era de las que el conector puede seguir.",
    "action": "Comunícaselo a quien desarrolló el conector."
  },
  "download_refused": {
    "text": "El proveedor rechazó la petición de los datos de esta reunión.",
    "action": "Comprueba en el proveedor quién puede descargar los datos de esta reunión."
  },
  "provider_gone": {
    "text": "El proveedor respondió que los datos de esta reunión no están disponibles.",
    "action": "No hace falta intervenir."
  },
  "provider_unavailable": {
    "text": "Esta reunión no se pudo leer antes de que el conector dejara atrás su día: una petición para leerla falló, o leerla llevó más tiempo del permitido para una reunión.",
    "action": "Vuelve a conectar la cuenta en Mis fuentes para leerla de nuevo, si la reunión aún está dentro de los días que cubre una primera lectura. Si tras volver a conectarla la reunión se omite de la misma forma, puede que leerla lleve más tiempo del permitido para una reunión o que una petición para leerla haya vuelto a fallar."
  },
  "field_invalid": {
    "text": "No se pudo usar el identificador, el inicio o el elemento de la reunión.",
    "action": "Comunícaselo a quien desarrolló el conector."
  }
};
