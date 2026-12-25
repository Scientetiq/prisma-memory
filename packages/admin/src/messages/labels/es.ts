// Shared labels in Spanish. Same constants and keys as en.ts.
import type { DeactivationPolicy } from "../../lib/labels";
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import { formatCount } from "../../i18n/format";
import type * as en from "./en";

const DEACTIVATION_EFFECTS_DELETE = "Se elimina la pertenencia a los espacios. Todas las claves de la persona se revocan definitivamente. Si se reactiva la cuenta, harán falta claves nuevas. Su espacio personal queda congelado y los registros que contiene se eliminan al vencer el plazo de conservación configurado (access.dismissed_retention_days, 90 días de forma predeterminada). Los registros que la persona movió a proyectos, equipos y «Conocimiento de la empresa» permanecen allí. Si se subió un archivo tanto al espacio personal como a un equipo o proyecto, pasa al primer equipo o proyecto donde se guardó. Si solo se subió al espacio personal y a «Conocimiento de la empresa», pasa a «Conocimiento de la empresa» para que lo revise la curaduría. Si la curaduría ya lo había retirado de allí, se elimina junto con el espacio personal. Si se reactiva la cuenta antes de que venza el plazo de conservación, el espacio se descongela. En las cuentas de prueba (con direcciones de corp.test o del dominio .test), los registros se eliminan de inmediato del espacio de toda la empresa y, al cabo de una hora, de los demás espacios de la cuenta (access.test_leftovers_grace_minutes). El ajuste access.test_leftovers_scope controla si se realiza esta limpieza. Si el perfil está marcado como perfil de prueba (una marca que también pueden añadir las comprobaciones), los registros del espacio de toda la empresa se eliminan de inmediato sea cual sea la dirección.";

export const CATEGORY_TITLES: Messages<typeof en.CATEGORY_TITLES> = {
    models: "Modelos y puerta de enlace",
    retrieval: "Búsqueda semántica",
    storage: "Almacenamiento",
    integrations: "Integraciones",
    processing: "Procesamiento",
    limits: "Límites",
    search: "Búsqueda",
    access: "Acceso",
    meetings: "Reuniones",
    open_check: "Comprobación previa a la apertura",
    observability: "Observabilidad",
    ldap: "Inicio de sesión y LDAP",
    oidc: "Inicio de sesión único (OpenID Connect)",
    oauth: "Inicio de sesión de agentes (OAuth)",
    agent_auth: "Inicio de sesión de agentes (integrado)",
    smtp: "Correo (SMTP)",
    onboarding: "Primeros pasos",
    topics: "Temas",
    approvals: "Aprobación de acciones",
    edge: "Acceso externo",
    admin: "Administración",
    security: "Seguridad",
    locale: "Idioma",
};

export const CATEGORY_HINTS: Messages<typeof en.CATEGORY_HINTS> = {
    models: "Puerta de enlace de la plataforma, modelo de procesamiento, tiempos de espera y reintentos de los modelos.",
    retrieval: "Modelo de búsqueda semántica y modelo de reordenación en la puerta de enlace de la plataforma.",
    storage: "Almacenamiento compatible con S3 para archivos originales: buckets y credenciales separados por clase de datos.",
    integrations: "Conectores con sistemas externos (búsqueda de empresas y operaciones comerciales, recepción de datos) y conversor de documentos.",
    processing: "Franja nocturna, fragmentación, presupuestos de modelos, reintentos de tareas y versiones de prompts.",
    limits: "Límites de peticiones por clave y del tamaño de los archivos al subirlos.",
    search: "Diccionario de temas y ajustes en el orden de los resultados de búsqueda.",
    access: "URL de la memoria, proveedores de confianza, enlaces firmados, roles, servidor del portal, papelera, revisión de «Conocimiento de la empresa», limpieza de datos de prueba y eliminación definitiva. La duración de la sesión y el tiempo de espera por inactividad se configuran en «Inicio de sesión y LDAP» y la URL del portal, en «Correo». Aquí estos ajustes son de solo lectura.",
    meetings: "Consentimiento de las personas participantes en una reunión: el texto que la persona remitente confirma al marcar una casilla y la versión de ese texto. Las versiones nuevas tienen efecto inmediato y dejan sin validez la anterior.",
    oauth: "Conexión de agentes MCP mediante el proveedor de identidad de la empresa (OpenID Connect): URL del recurso, aplicaciones permitidas y duración de la conexión. No hace falta configurar el secreto del cliente. Al activar esta opción, «Conectar un agente» abre el inicio de sesión con la cuenta de la empresa. También se puede acceder desde «Visión general» y «Claves y agentes». La opción «Conectar con una clave personal» sigue disponible. Si desactivas la opción, solo se podrá conectar con claves.",
    agent_auth: "Inicio de sesión de agentes sin un proveedor de identidad independiente: el agente abre un navegador, inicias sesión en el portal y apruebas la conexión. Usa external para el proveedor de identidad de la empresa («Inicio de sesión de agentes (OAuth)»), builtin para el inicio de sesión propio de la memoria u off para permitir solo claves personales. Aquí también se configuran las aplicaciones registradas de antemano, los documentos de metadatos de ID de cliente (CIMD) y el registro dinámico de clientes (DCR).",
    observability: "Colector de OTLP, nivel de registro y resultados de las búsquedas.",
    onboarding: "Primeros pasos para personas y equipos: descripciones de espacios, «Visión general», «Reuniones que se pueden añadir», subida de carpetas, pasos del proceso y reuniones anteriores.",
    topics: "Temas de los espacios y cómo se asignan. Por ahora, este apartado está vacío.",
    approvals: "Tarjetas para aprobar acciones de los agentes. Por ahora, este apartado está vacío.",
    edge: "Acceso a la memoria por internet: inicio de sesión externo y servidor del perímetro externo que recibe los registros publicados.",
    admin: "Inicio de sesión, claves y sesiones de administración, segundas firmas, acceso de emergencia y alertas.",
    locale: "Idioma de las herramientas de la memoria para agentes: nombres y descripciones de las herramientas, instrucciones de conexión, recursos y prompts de MCP. Los identificadores y esquemas de las herramientas se mantienen. Los agentes reciben el texto actualizado en un plazo de 5 minutos o al reiniciar la sesión.",
};

export const CHECK_TITLES: Messages<typeof en.CHECK_TITLES> = {
    origin_allowlist: "lista de Origin permitidos",
    t1_gate: "filtro T1 (proveedores T1)",
    settings: "ajustes obligatorios",
    db_open: "base de datos de registros abiertos",
    db_closed: "base de datos de registros cerrados",
    audit_append_only: "historial de auditoría que solo permite añadir eventos",
    embedder: "servicio de representaciones para la búsqueda semántica",
    embedder_model: "modelo de búsqueda semántica",
    fts_index: "idioma de la búsqueda por palabras",
    embedding_index: "regeneración de representaciones para la búsqueda semántica",
    platform: "puerta de enlace de la plataforma",
    models: "modelos: conexiones y acceso a registros",
    storage: "almacenamiento de objetos",
    storage_isolation: "almacenamiento separado por clase de datos",
    original_storage: "almacenamiento de archivos originales",
    database: "base de datos principal",
    schema: "esquema de la base de datos",
    ldap: "inicio de sesión con el directorio (LDAP)",
    oidc: "inicio de sesión único (OpenID Connect)",
    oauth: "inicio de sesión de agentes con una cuenta de la empresa (OAuth)",
    smtp: "correo (SMTP)",
    llm: "modelo: pausa, carga y espera",
    converter: "conversor de documentos: conexión y cola",
    edge_export: "exportación al perímetro externo (acceso externo)",
    test_hooks: "mecanismos para pruebas de aceptación",
    open_check: "comprobación previa a la apertura de registros",
    class_consistency: "coherencia de las clases de datos entre las bases de datos",
    group_sync: "sincronización de grupos del directorio (pertenencia a espacios)",
    external_channel: "URL externa y URL de los agentes",
    external_login: "inicio de sesión externo: servicio de verificación y pausa",
    calls_lane: "llamadas desde fuera: socket del ejecutor",
    disk_guard: "capacidad del disco para recibir archivos",
    audit_outbox: "cola de salida del historial de auditoría",
    alert_channel: "correos de alerta de inicio de sesión externo",
    tls_links: "enlaces sin TLS (cifrado de la conexión)",
    secrets_source: "claves de servicio: fuentes de credenciales",
    local_admin_factor: "segundo factor de la administración local",
    workplace_local_factor: "código de inicio de sesión de las cuentas locales en el espacio de trabajo",
    deploy_profile: "perfil de despliegue",
    proxy_trust: "proxy que no es de confianza: se pierden las direcciones de los clientes",
};

export const EFFECT_TITLES: Messages<typeof en.EFFECT_TITLES> = {
    base: "Acceso básico",
    space_owner: "Titularidad de los espacios incluidos en el alcance",
    space_reader: "Lectura de los espacios incluidos en el alcance",
    admin: "Administración sin acceso al contenido",
    audit: "Lectura del historial de auditoría",
    none: "Sin efecto en la memoria",
};

export const EFFECT_HINTS: Messages<typeof en.EFFECT_HINTS> = {
    base: "Personal activo: tus registros, «Conocimiento de la empresa», tus equipos y el espacio de tu departamento.",
    space_owner: "La jefatura es titular del espacio de su departamento. Quien se designe para la curaduría tiene la titularidad de «Conocimiento de la empresa».",
    space_reader: "Permite leer los espacios incluidos en el alcance y requiere una asignación explícita. El acceso es de solo lectura.",
    admin: "Acceso a personas, servicios, claves, espacios y configuración. El contenido de los registros no está disponible.",
    audit: "Historial de auditoría: datos de las peticiones, sin el contenido de los registros.",
    none: "Roles que definen otros sistemas de su organización y roles de la memoria cuyo efecto está aplazado. Se conservan como referencia y no amplían el acceso a los datos de la memoria.",
};

export const ORIGIN_TITLES: Messages<typeof en.ORIGIN_TITLES> = { memory: "memoria", hub: "portal", service: "servicio", source_system: "sistema de origen" };

export const SCOPE_TITLES: Messages<typeof en.SCOPE_TITLES> = {
    own: "solo lo tuyo",
    org_unit: "departamento",
    org_branch: "rama del departamento",
    company: "empresa",
    space: "espacio",
    objects: "objetos",
    catalog: "directorio",
};

export const SCOPE_REF_HINTS: Messages<typeof en.SCOPE_REF_HINTS> = {
    org_unit: "código del departamento",
    org_branch: "código del departamento principal de la rama",
    space: "identificador corto del espacio",
    objects: "identificadores de objetos",
};

export const BASIS_TITLES: Messages<typeof en.BASIS_TITLES> = {
    request: "solicitud",
    manual: "decisión manual",
    org_table: "tabla organizativa",
    directory: "directorio (LDAP)",
    bitrix: "conector de CRM",
    sap: "SAP",
};

// Provenance codes stored by the gateway for grants and keys.
export const PROVENANCE_TITLES: Messages<typeof en.PROVENANCE_TITLES> = {
    installation_code: "código de instalación",
    self_service: "autoservicio",
};

export const SERVICE_KIND_TITLES: Messages<typeof en.SERVICE_KIND_TITLES> = {
    transcriber: "servicio de transcripción",
    chat: "chat",
    meeting_assistant: "asistente de reuniones",
    converter: "conversor",
    audio_agent: "agente de audio",
    pipeline: "flujo de procesamiento",
    other: "otro",
};

export const CLIENT_KIND_TITLES: Messages<typeof en.CLIENT_KIND_TITLES> = {
    claude_code: "Claude Code",
    codex: "Codex",
    cursor: "Cursor",
    cloud_other: "Otro agente en la nube",
    script: "Script o aplicación local",
};

export const LABELS_TEXT: Messages<typeof en.LABELS_TEXT> = {
    clientKindNone: "sin especificar (en la nube)",
    clientKindHint: "Un agente en la nube (Claude Code, Codex, Cursor u otros) guarda notas y documentos como registros abiertos en tu espacio personal mientras esté activada la opción correspondiente (consulta «Registros de agentes en tu espacio personal» en esta página). Tus agentes pueden encontrarlos, pero tus colegas no pueden verlos. Si la comprobación previa a la apertura detecta algo en un registro (números de teléfono, contraseñas, datos sujetos a un NDA…), se guarda como registro cerrado. En ese espacio, las reuniones siempre son cerradas. Los scripts y las aplicaciones locales suben datos sin usar el modelo. Todo lo que guardan en el espacio personal queda cerrado, con independencia de esta opción. Aquí, en el portal, puedes mostrar un registro a los agentes.",
    searchSliceOther: "otro",
    unknown: "se desconoce",
    conversionTextPartial: "el texto extraído puede estar incompleto o sin comprobar. Revisa el archivo original",
    conversionOpenPartialKept: "no se pudo comprobar el documento por completo, así que el archivo no está disponible. El texto extraído está en esta página",
    conversionTextNotFoundPdf: "no se obtuvo texto legible del archivo. El registro no se puede encontrar por las palabras del documento. Sube un PDF con texto que puedas seleccionar y copiar. Si las páginas del archivo son imágenes, para leerlo hace falta un conversor de documentos capaz de reconocer texto",
    conversionTextNotFound: "no se obtuvo texto legible del archivo. El registro no se puede encontrar por las palabras del documento. Sube un archivo que tenga texto",
    failedWhy: (why: string): string => `${why.charAt(0).toUpperCase()}${why.slice(1)}.`,
    conversionLine: (head: string, why: string): string => why ? `${head}: ${why}` : head,
    originalPartial: "El archivo no está disponible: no se pudo comprobar el documento por completo. El texto extraído está en esta página.",
    originalUnavailable: "El archivo no está disponible: no se obtuvo texto legible y no se pudo comprobar el documento por completo.",
    agentFileLine: (reasons: readonly string[]): string => `El texto está disponible para los agentes. El archivo está reservado a personas: ${reasons.length ? reasons.join("; ") : "contiene material que no aparece en el texto y que no se comprobó"}.`,
    queueLine: (lane: string | null | undefined, hint: string, minutes: number | null): string => `${lane ? `Cola: ${lane}` : "Cola de procesamiento"}. ${lane ? hint : "Las etapas se actualizan automáticamente."}${minutes !== null ? ` Espera estimada: ${formatCount(minutes)} ${pluralOf("es", minutes, { one: "minuto", other: "minutos" })}.` : ""}`.trim(),
    graceTitle: (minutes: number): string => {
      if (minutes === 60) return "una hora";
      if (minutes > 0 && minutes % 1440 === 0) { const n = minutes / 1440; return `${formatCount(n)} ${pluralOf("es", n, { one: "día", other: "días" })}`; }
      if (minutes > 0 && minutes % 60 === 0) { const n = minutes / 60; return `${formatCount(n)} ${pluralOf("es", n, { one: "hora", other: "horas" })}`; }
      return `${formatCount(minutes)} ${pluralOf("es", minutes, { one: "minuto", other: "minutos" })}`;
    },
    deactivationEffects: (p: DeactivationPolicy): string => {
      if (p.personal === "delete") return DEACTIVATION_EFFECTS_DELETE;
      const meetings = p.meetings === "wait"
        ? "Las reuniones de la persona siguen vinculadas a ella. Quienes participan pueden verlas, aunque no queda nadie a cargo de organizarlas."
        : `${p.after_days > 0 ? `Al cabo de ${formatCount(p.after_days)} ${pluralOf("es", p.after_days, { one: "día", other: "días" })}` : "Justo después de que la persona deje la empresa"} (access.dismissed_custody_after_days), las reuniones en las que también participen otras personas pasan a la persona depositaria. Esta pasa a encargarse de la organización. Quienes participan siguen viendo las reuniones.`;
      return "Se elimina la pertenencia a los espacios. Todas las claves de la persona se revocan definitivamente. Si se reactiva la cuenta, harán falta claves nuevas. "
        + "El espacio personal de quien dejó la empresa queda congelado y se conserva indefinidamente, incluida la papelera. No se elimina nada. "
        + "La custodia corresponde a su jefatura directa según la tabla organizativa. Si no figura ninguna, corresponde a la jefatura del departamento. Si ninguna está disponible, puedes asignar a alguien en el perfil de la persona. "
        + "La persona depositaria puede leer el espacio personal de quien dejó la empresa en el portal. Los agentes de la persona depositaria no pueden ver esos registros. "
        + `${meetings} Si se reactiva la cuenta, el espacio se descongela y las reuniones vuelven a la persona. `
        + "En las cuentas de prueba (con direcciones de corp.test o del dominio .test), los registros se eliminan de inmediato del espacio de toda la empresa y, al cabo de una hora, de los demás espacios de la cuenta (access.test_leftovers_grace_minutes). El ajuste access.test_leftovers_scope controla si se realiza esta limpieza. "
        + "En esas cuentas de prueba, el espacio personal se elimina al vencer el plazo de conservación configurado (access.dismissed_retention_days, 90 días de forma predeterminada). "
        + "Si el perfil está marcado como perfil de prueba (una marca que también pueden añadir las comprobaciones), los registros del espacio de toda la empresa se eliminan de inmediato sea cual sea la dirección.";
    },

};

export const CLAIMED_KIND_TITLES: Messages<typeof en.CLAIMED_KIND_TITLES> = {
    script: "Script",
    transport: "Biblioteca HTTP no reconocida",
    internal: "Comprobaciones y portal de la memoria",
};

export const CLAIMED_SOURCE_TITLES: Messages<typeof en.CLAIMED_SOURCE_TITLES> = {
    meta: "clientInfo en cada petición",
    initialize: "clientInfo al conectar (initialize)",
    user_agent: "cabecera User-Agent",
};

export const CLIENT_MISMATCH_TITLES: Messages<typeof en.CLIENT_MISMATCH_TITLES> = { warn: "no coincide", info: "aviso informativo" };

export const CLIENT_KIND_PANEL_HINTS: Messages<typeof en.CLIENT_KIND_PANEL_HINTS> = {
    personal: "client_kind indica dónde se usará la clave. Los agentes en la nube guardan notas y documentos como registros abiertos en el espacio personal hasta que la persona configure los registros de agentes como cerrados («Claves y agentes» → «Registros de agentes en tu espacio personal»). Si la comprobación previa a la apertura detecta algo en un registro, se guarda como cerrado. Los scripts y las aplicaciones locales guardan registros cerrados porque suben datos sin usar el modelo. Las reuniones en el espacio personal siempre se guardan como cerradas, sea cual sea la aplicación. La aplicación aparece en «Claves y agentes».",
    extended: "client_kind indica dónde se usará la clave. Una clave ampliada puede leer registros cerrados, así que los registros que se crean con ella en el espacio personal se guardan como cerrados en cualquier aplicación. Aquí el nombre de la aplicación solo sirve de etiqueta para la persona y para el historial de auditoría. No afecta a la clase de datos. La aplicación aparece en «Claves y agentes».",
};

export const PERSONAL_CLASS_REASON_TITLES: Messages<typeof en.PERSONAL_CLASS_REASON_TITLES> = {
    notebook: "los registros de agentes en el espacio personal son abiertos",
    notebook_off: "la persona configuró como cerrados los registros de agentes en el espacio personal",
    script: "clave para un script o una aplicación local",
    reads_closed: "la clave puede leer registros cerrados",
    service: "clave de servicio",
};

export const KEY_KIND_TITLES: Messages<typeof en.KEY_KIND_TITLES> = {
    personal: "personal",
    service: "de servicio",
    extended: "ampliada",
    system: "de sistema",
    session: "sesión del portal",
};

export const SESSION_SOURCE_TITLES: Messages<typeof en.SESSION_SOURCE_TITLES> = { ldap: "cuenta de AD", oidc: "inicio de sesión único", test: "inicio de sesión para pruebas de aceptación" };

export const SPACE_KIND_TITLES: Messages<typeof en.SPACE_KIND_TITLES> = { personal: "espacio personal", team: "espacio de equipo", org: "Conocimiento de la empresa", project: "proyecto" };

export const CREATED_VIA_TITLES: Messages<typeof en.CREATED_VIA_TITLES> = { workplace: "portal", mcp: "agente (MCP)", admin: "panel de administración", org_table: "tabla organizativa", unknown: "no consta" };

export const GROUP_STATUS_TITLES: Messages<typeof en.GROUP_STATUS_TITLES> = {
    pending: "pendiente de sincronización", ok: "sincronizado", missing: "el grupo no está en el directorio. Se mantiene la pertenencia al espacio", too_large: "límite superado: pertenencia congelada", error: "error del directorio",
};

export const CLASS_TITLES: Messages<typeof en.CLASS_TITLES> = { open: "abierta", closed: "cerrada" };

export const AUDIT_EVENT_TITLES: Messages<typeof en.AUDIT_EVENT_TITLES> = {
    read: "lectura",
    search: "búsqueda",
    list: "consulta de lista",
    write: "escritura",
    promote: "movimiento entre espacios",
    open: "mostrar a los agentes",
    forget: "eliminación y papelera",
    extended_key_use: "clave ampliada",
    t1_fallback: "respuesta con algunas comprobaciones omitidas (T1)",
    confirmation: "confirmación",
    admin: "administración",
    processing: "procesamiento",
    auth_failure: "inicio de sesión rechazado",
    rate_limited: "límite de peticiones superado",
    class_move: "cambio de acceso (abierto/cerrado)",
    purge: "eliminación definitiva",
    directory: "búsqueda en el directorio",
    external: "acceso externo",
};

export const RECORD_TYPE_TITLES: Messages<typeof en.RECORD_TYPE_TITLES> = { document: "documento", transcript: "reunión", event: "decisión o tarea", summary: "resumen de la reunión", profile: "perfil", note: "nota" };

export const SPACE_ROLE_TITLES: Messages<typeof en.SPACE_ROLE_TITLES> = { owner: "titular", member: "integrante", reader: "solo lectura" };

export const SPACE_ROLE_YOU: Messages<typeof en.SPACE_ROLE_YOU> = { owner: "eres titular", member: "formas parte del espacio", reader: "tienes acceso de solo lectura" };

export const SPACE_ROLE_HINTS: Messages<typeof en.SPACE_ROLE_HINTS> = {
    owner: "puede leer todo el espacio, escribir registros, mover los suyos, eliminar registros del espacio y gestionar a las personas añadidas manualmente al espacio",
    member: "puede leer todo el espacio, añadir registros y mover o eliminar los suyos",
    reader: "solo puede leer los registros del espacio",
};

export const VIA_TITLES: Messages<typeof en.VIA_TITLES> = { personal: "espacio personal", org_unit: "tabla organizativa: departamento", grant: "asignación de rol", manual: "se añadió manualmente", org: "todo el personal de la empresa", group: "grupo de AD" };

export const EVENT_KIND_TITLES: Messages<typeof en.EVENT_KIND_TITLES> = { decision: "decisión", action: "tarea", question_risk: "riesgo o pregunta", fact: "hecho", note: "nota" };

export const ORIGIN_RECORD_TITLES: Messages<typeof en.ORIGIN_RECORD_TITLES> = { document: "de un documento", human: "lo dijo una persona", model: "creado automáticamente", agent: "registro de un agente" };

export const SOURCE_KIND_TITLES: Messages<typeof en.SOURCE_KIND_TITLES> = {
    upload: "subida de archivo", agent: "mediante MCP (agente o portal)", ingest: "recibido de un sistema de origen",
    transcript: "transcripción de la reunión", email: "correo", promote: "movido desde otro espacio",
    correction: "corrección aportada por una persona",
};

export const SEARCH_MODE_TITLES: Messages<typeof en.SEARCH_MODE_TITLES> = { hybrid: "estándar", keyword: "palabras exactas", semantic: "por significado", recent: "recientes" };

export const SEARCH_MODE_HINTS: Messages<typeof en.SEARCH_MODE_HINTS> = { hybrid: "pregunta con tus propias palabras: la búsqueda tiene en cuenta las palabras y su significado", keyword: "códigos, abreviaturas y nombres exactos", semantic: "significado parecido, aunque se usen otras palabras", recent: "registros nuevos que coinciden con los filtros, sin introducir una consulta" };

export const CONVERSION_STATUS_TITLES: Messages<typeof en.CONVERSION_STATUS_TITLES> = { pending: "conversión en curso", done: "conversión completada", failed: "error de conversión" };

export const CONVERSION_ERROR_TITLES: Messages<typeof en.CONVERSION_ERROR_TITLES> = {
    converter_too_large: "no se pudo procesar el documento con los recursos disponibles",
    converter_unsupported: "el conversor no admite este formato",
    converter_auth: "el conversor rechazó las credenciales. Consulta con la administración",
    converter_timeout: "el conversor no respondió a tiempo",
    converter_rejected: "el conversor rechazó el archivo y no lo procesó",
    converter_no_text: "no se encontró texto en el archivo. Sube un archivo que tenga texto",
    converter_run_gone: "se perdió el intento de conversión. Vuelve a subir el archivo con otro nombre: será un documento nuevo y este registro se conservará",
    converter_http: "la conversión falló por un error durante el procesamiento. La administración puede reintentarla",
    converter_network: "el conversor no respondió. La administración puede reintentar la conversión",
    converter_fail_retryable: "el conversor no pudo procesar el archivo. Puedes seleccionar «Procesar ahora»",
    converter_cancelled: "el conversor detuvo el procesamiento. Puedes seleccionar «Procesar ahora»",
    converter_stuck: "el conversor no llegó a iniciar el procesamiento del documento. Puedes seleccionar «Procesar ahora»",
    converter_deadline: "el conversor superó el plazo de conversión. Puedes seleccionar «Procesar ahora»",
    converter_result_missing: "el conversor no devolvió el resultado final. La administración revisará el error",
    converter_copies_limit: "el conversor perdió varias veces el archivo subido. La administración puede reintentar la conversión",
    converter_doc_error: "el conversor no devuelve el resultado de este documento. La administración revisará el error",
    converter_encrypted: "el archivo tiene contraseña. Quítala y vuelve a subirlo",
    converter_malformed: "el archivo está dañado. Corrígelo y sube el archivo corregido",
    converter_gave_up: "no se pudo procesar el documento",
    converter_unexpected: "el procesamiento falló. La administración revisará el error",
    converter_patience: "el conversor lleva mucho tiempo sin responder. La administración puede reintentar la conversión",
    converter_assurance_conflict: "el conversor no devolvió texto en este intento. La administración revisará el error",
    original_changed: "el archivo almacenado ha cambiado. Vuelve a subir el archivo con otro nombre: será un documento nuevo y este registro se conservará",
    original_missing: "este registro no contiene ningún archivo. Vuelve a subir el archivo con otro nombre: será un documento nuevo y este registro se conservará",
    open_check: "el documento no superó la comprobación para datos abiertos a los agentes",
    open_check_later: "no se pudo hacer la comprobación para datos abiertos a los agentes. Vuelve a subir el documento más tarde",
    open_check_partial: "no se pudo comprobar el documento por completo. Súbelo a un espacio cerrado cuyos miembros puedan leerlo",
    open_check_finding: "el documento no superó la comprobación para datos abiertos a los agentes. Súbelo a un espacio cerrado cuyos miembros puedan leerlo",
    open_check_fallback_failed: "el cambio a acceso cerrado tras una detección falló varias veces. El documento está oculto y nadie puede descargar el archivo. El archivo original se conserva en un equipo o proyecto. Al seleccionar «Reintentar» en «Cambios de clase de datos», el documento pasará a acceso cerrado y la conversión continuará automáticamente",
    version_refused: "la versión nueva no se añadió al documento",
};

export const CONVERSION_PDF_TITLES: Messages<typeof en.CONVERSION_PDF_TITLES> = {
    converter_no_text: "no se encontró texto en el archivo. Parece que contiene páginas escaneadas o fotografiadas. Sube un PDF con texto que puedas seleccionar y copiar. Si las páginas del archivo son imágenes, para leerlo hace falta un conversor de documentos capaz de reconocer texto",
};

export const CONVERSION_OFFICE_TITLES: Messages<typeof en.CONVERSION_OFFICE_TITLES> = {
    converter_too_large: "la tabla es demasiado grande para leerla completa. El texto preparado puede ocupar alrededor de 1 MB y cada valor lleva en él el nombre de su columna, así que basta un archivo de unos cientos de kilobytes para alcanzar ese límite. Además, un CSV puede tener como máximo 4 MB, 100\u00a0000 filas, 256 columnas y 65\u00a0536 caracteres por celda (algunos, como muchos emojis, cuentan como más de uno). Divide el archivo en partes o acorta las celdas largas y vuelve a subirlo",
    converter_no_text: "no se encontró texto en el archivo: la tabla está vacía. Sube un archivo corregido que tenga texto en sus celdas",
};

export const CONVERSION_VERSION_TITLES: Messages<typeof en.CONVERSION_VERSION_TITLES> = {
    original_changed: "el archivo almacenado ha cambiado. Vuelve a subir el archivo como nueva versión del documento",
    original_missing: "este registro no contiene ningún archivo. Vuelve a subir el archivo como nueva versión del documento",
    converter_run_gone: "se perdió el intento de conversión. Vuelve a subir el archivo como nueva versión del documento",
    open_check_later: "no se pudo hacer la comprobación para datos abiertos a los agentes. Vuelve a subir el archivo más tarde como nueva versión del documento",
};

export const AGENT_FILE_WHY_TEXT: Messages<typeof en.AGENT_FILE_WHY_TEXT> = {
    images: "contiene imágenes que no se comprobaron",
    pictures_skipped: "contiene imágenes que no se comprobaron",
    pdf_hidden_parts: "contiene comentarios, archivos adjuntos o campos de formulario que no aparecen en el texto",
    office: "el archivo puede contener imágenes, comentarios o diapositivas ocultas que no aparecen en el texto",
    table_truncated: "la tabla aparece incompleta en el texto",
    active_content: "contiene macros u otro contenido que no se comprobó",
    other_format: "los agentes no reciben archivos en este formato",
};

export const QUEUE_LANE_TITLES: Messages<typeof en.QUEUE_LANE_TITLES> = { now: "prioritaria", day: "cola diurna", night: "cola nocturna" };

export const QUEUE_LANE_HINTS: Messages<typeof en.QUEUE_LANE_HINTS> = {
    now: "Estos registros se procesan primero, normalmente en unos minutos.",
    day: "Estos registros se procesan durante el día.",
    night: "Estos registros se procesan de noche y podrás encontrarlos en la búsqueda por la mañana. ¿Los necesitas antes? Usa «Procesar ahora» para darles prioridad.",
};

export const MY_AUDIT_TITLES: Messages<typeof en.MY_AUDIT_TITLES> = { admin: "gestión" };

export const KEY_STATUS_TITLES: Messages<typeof en.KEY_STATUS_TITLES> = { current: "esta sesión", active: "activa", revoked: "revocada", expired: "caducada" } as const;

export const SOURCE_TITLES: Messages<typeof en.SOURCE_TITLES> = { org_table: "tabla organizativa", directory: "directorio", manual: "manual", grant: "asignación", org: "estructura organizativa", group: "grupo de AD" };

export const RELATION_TITLES: Messages<typeof en.RELATION_TITLES> = { head: "jefatura", deputy: "jefatura adjunta", member: "personal" };

export const SPACE_STATUS_TITLES: Messages<typeof en.SPACE_STATUS_TITLES> = { active: "activos", archived: "archivados", all: "todos" } as const;

export const PEOPLE_STATUS_TITLES: Messages<typeof en.PEOPLE_STATUS_TITLES> = { true: "activas", false: "desactivadas (en el archivo)", all: "todas" } as const;

export const LEFTOVERS_SCOPE_TITLES: Messages<typeof en.LEFTOVERS_SCOPE_TITLES> = { off: "desactivado", org: "solo el espacio de toda la empresa", all: "todos sus espacios" };

export const LEFTOVERS_SKIPPED_TITLES: Messages<typeof en.LEFTOVERS_SKIPPED_TITLES> = {
    read_by_staff: "el personal leyó el registro",
    placed_by_staff: "una persona de la empresa colocó el documento",
    staff_participants: "una persona participante en la reunión forma parte del personal",
    pending_participants: "falta que las personas participantes en la reunión inicien sesión",
    unresolved_participants: "no se encontró en el directorio a las personas participantes en la reunión",
    foreign_owner: "el registro está vinculado a material de otra persona",
};

export const LEFTOVERS_KEPT_TITLES: Messages<typeof en.LEFTOVERS_KEPT_TITLES> = {
    staff_records: "contiene registros del personal",
    staff_members: "entre sus integrantes hay personal de la empresa",
    skipped_records: "contiene registros que no se pueden eliminar",
    service_space: "un servicio escribe en este espacio",
    unit_active: "el departamento está activo",
};

export const TEST_PURGE_MODE_TITLES: Messages<typeof en.TEST_PURGE_MODE_TITLES> = { off: "desactivado", auto: "automático, cada hora" };

export const TEST_PURGE_STOP_TITLES: Messages<typeof en.TEST_PURGE_STOP_TITLES> = {
    S1: "el plan incluye datos que nunca se deben eliminar",
    S2: "hay registros que incumplen las reglas",
    S3: "se superó el límite por ejecución",
    S4: "todavía se están procesando registros",
    S5: "no hay una copia de seguridad verificada",
    S6: "la comprobación independiente del plan dio un resultado distinto",
    S7: "el plan está desactualizado o dañado",
    S8: "la cantidad de personas empleadas o de espacios activos no coincide con la prevista",
    S9: "el historial de auditoría rechazó el evento",
    S10: "el modo de eliminación definitiva o la limpieza de datos de prueba están desactivados",
    S11: "la limpieza de registros no avanza",
    S12: "la lista de reuniones no coincide con la aprobada",
    S13: "la base de datos rechazó datos que el plan marcaba para eliminar",
    S14: "se vieron afectados datos ajenos a las pruebas",
    S15: "una de las reuniones aprobadas parece real",
    S16: "hay otras conexiones activas durante la franja de mantenimiento",
    S17: "hace falta la aprobación del departamento",
    S18: "la limpieza de registros lleva más de 5 min en curso",
};

export const TEST_PURGE_BACKLOG_TITLES: Messages<typeof en.TEST_PURGE_BACKLOG_TITLES> = {
    people: "cuentas", spaces: "espacios", keys: "claves", sessions: "sesiones", org_units: "departamentos", services: "servicios", entities: "entidades",
};

export const LEFTOVERS_KIND_TITLES: Messages<typeof en.LEFTOVERS_KIND_TITLES> = { org: "toda la empresa", personal: "personales", team: "equipos", project: "proyectos", dep: "departamentos" };

export const OBO_DENIAL_TITLES: Messages<typeof en.OBO_DENIAL_TITLES> = {
    obo_not_allowed: "el servicio no tiene permiso para actuar en nombre de otras personas",
    obo_unknown_person: "no se reconoce a la persona o su cuenta está inactiva",
    obo_demo_person: "perfil del entorno de demostración de roles",
    obo_key_paused: "la clave está en pausa",
};

export const OPEN_CHECK_KIND_TITLES: Messages<typeof en.OPEN_CHECK_KIND_TITLES> = { secret: "secretos", pii: "datos personales", money: "importes", contract: "contratos", nda: "NDA", custom: "reglas personalizadas", unchecked: "sin comprobar", never_open: "«No abrir nunca»" };

export const MOVE_VIA_TITLES: Messages<typeof en.MOVE_VIA_TITLES> = {
    person: "por una persona o por la administración", open_check_fallback: "detección de la memoria en la comprobación previa a la apertura (espacio personal o archivo de un equipo o proyecto)",
    agent_relayed: "por un agente a petición de la persona", human_workplace: "por una persona con «Hacer accesible a los agentes»",
    despite_rollback: "la administración deshizo el uso compartido en equipos y proyectos",
    resume_refused: "la memoria volvió a cerrar el acceso porque no se superó la segunda comprobación",
    nda_recheck: "la memoria volvió a comprobar el registro con la lista de NDA",
};

export const MOVE_CONFIRMATION_TITLES: Messages<typeof en.MOVE_CONFIRMATION_TITLES> = { agent_relayed: "a petición de la persona, a través de un agente", human_workplace: "por una persona en el portal" };

export const OPEN_CHECK_VIA_TITLES: Messages<typeof en.OPEN_CHECK_VIA_TITLES> = {
    remember: "guardar en la memoria", upload: "subir archivo", promote: "mover", open: "mostrar a los agentes", convert: "comprobación tras extraer el texto", move: "cambio de clase de datos", derive: "generado por el modelo",
    space: "nombre del espacio",
    open_word: "apertura a petición de una persona",
    link: "enlace del registro",
    correct: "corrección",
    handover: "transferir una decisión de reunión a un proyecto",
    nda_recheck: "nueva comprobación con la lista de NDA",
};

export const OPEN_CHECK_FIELD_TITLES: Messages<typeof en.OPEN_CHECK_FIELD_TITLES> = {
    text: "texto", title: "título", filename: "nombre del archivo", source: "fuente", summary: "resumen", entities: "entidades", original: "original", derived: "registro derivado",
    participants: "participantes de la reunión",
    name: "nombre del espacio", description: "descripción del espacio", readme: "«Sobre este espacio»", slug: "identificador corto del espacio",
    quote: "cita", rationale: "justificación",
};

export const OPEN_CHECK_UNCHECKED_TITLES: Messages<typeof en.OPEN_CHECK_UNCHECKED_TITLES> = {
    timeout: "se agotó el tiempo de espera", conversion_pending: "conversión en curso", conversion_failed: "error de conversión", empty_text: "sin texto",
    partial_text: "no comprobado por completo",
    original_unavailable: "no se leyó el original", original_too_large: "el original es demasiado grande", check_failed: "error en la comprobación",
    busy: "el servidor de comprobación está ocupado",
    tree_too_large: "el historial de cambios es demasiado largo",
};

export const OPEN_REFUSED_TITLES: Messages<typeof en.OPEN_REFUSED_TITLES> = {
    changed: "El registro no se ha mostrado a los agentes porque cambió después de que dieras tu consentimiento. Ábrelo y revísalo de nuevo",
    audience: "El registro no se ha mostrado a los agentes porque cambiaron las personas que pueden verlo. Ábrelo y revísalo de nuevo",
    no_write: "El registro no se ha mostrado a los agentes. Ya no puedes editar registros en este espacio",
    disabled: "El registro no se ha mostrado a los agentes. La administración ha desactivado el uso compartido",
    found: "El registro no se ha mostrado a los agentes porque hay una nueva detección. Ábrelo y revísalo de nuevo",
    never_open: "El registro no se ha mostrado a los agentes. La administración no permite mostrarles estos registros",
    unchecked: "El registro no se ha mostrado a los agentes porque no se pudo comprobar a tiempo. Intenta mostrarlo de nuevo en unos minutos",
    consent_needed: "El registro no se ha mostrado a los agentes porque diste tu consentimiento antes de que se actualizara la memoria. Ábrelo y vuelve a confirmar que quieres mostrarlo",
};

export const AUDIT_ACTION_TITLES: Messages<typeof en.AUDIT_ACTION_TITLES> = {
    plan: "plan de cambios masivos creado",
    plan_apply: "plan de cambios aplicado",
    plan_cancel: "plan de cambios cancelado",
    plan_view: "plan de cambios consultado",
    // Space export records the start and end of the download.
    export: "exportación del espacio iniciada",
    export_done: "exportación del espacio finalizada",
    correct: "corrección aplicada en la memoria",
    correct_proposed: "corrección propuesta",
    correct_confirm: "corrección confirmada",
    correct_reject: "corrección rechazada",
    correct_withdraw: "corrección retirada",
    link_confirm: "reemplazo o corrección confirmados",
    corrections_view: "correcciones consultadas",
    suppressed_by_correction: "la nueva extracción no recuperó el evento porque una persona lo corrigió",
    move_space: "registro movido entre espacios",
    return: "registro devuelto al espacio personal",
    delete: "registro movido a la papelera",
    restore: "registro restaurado desde la papelera",
    trash_purge: "registro eliminado definitivamente de la papelera",
    purge_now: "registro eliminado definitivamente",
    close: "registro oculto para los agentes",
    close_failed: "el registro no se pudo mover y los agentes pueden volver a encontrarlo. Pulsa de nuevo «Ocultar a los agentes»",
    open: "registro mostrado a los agentes",
    key_issue_self: "clave personal emitida",
    key_revoke_self: "clave personal revocada",
    key_client_kind_set: "clave personal marcada como clave para un script",
    session_end: "sesión del portal cerrada",
    sessions_end_all: "todas las sesiones del portal cerradas",
    login: "inicio de sesión en el portal",
    person_created: "perfil creado al iniciar sesión por primera vez",
    person_login_changed: "nombre de usuario actualizado (correo del directorio)",
    person_name_changed: "nombre o departamento tomados del directorio",
    oidc_check: "comprobación del proveedor de identidad",
    smtp_test: "correo de prueba",
    operator_linked: "cuenta de administración vinculada a una persona",
    mail_retry: "reintento de envío de correo",
    mail_cancel: "envío del correo cancelado",
    hidden_locator: "localizador de un registro cerrado",
    section_candidates: "títulos de secciones mostrados a un agente. Varias secciones coinciden y no se facilitó el texto",
    placement: "ubicación del archivo",
    open_check_refused: "rechazo en la comprobación previa a la apertura",
    open_check_fallback: "registro guardado como cerrado tras la comprobación previa a la apertura",
    open_check_fallback_failed: "no se pudo cerrar el acceso tras la comprobación previa a la apertura",
    open_relayed: "registro mostrado a los agentes a petición tuya, a través de un agente",
    open_despite: "mostraste el registro a los agentes pese a una detección",
    open_refused: "el registro no se mostró a los agentes. Puede que haya cambiado el registro o quién puede verlo, que se haya desactivado el uso compartido o que haya una nueva detección. Abre el registro y revísalo de nuevo",
    open_failed: "el registro no se mostró a los agentes porque no se pudo mover. Vuelve a solicitar que se muestre",
    open_done: "registro mostrado a los agentes a petición tuya. La memoria lo comprobó de nuevo y abrió el acceso",
    open_word_denied: "un agente pidió mostrar un registro a los agentes. Solo tú puedes hacerlo en el portal",
    close_rollback: "registro oculto para los agentes por la administración. Se deshizo la apertura de registros con detecciones en equipos y proyectos",
    convert_refused: "no se volvió a procesar el archivo porque los agentes solo ven el texto. Oculta primero el registro",
    space_archive: "espacio archivado",
    space_unarchive: "espacio restaurado del archivo",
    extended_open_denied: "se impidió a un agente con acceso ampliado crear un registro abierto",
    derived_refused: "el agente no guardó la reformulación porque la verían personas sin acceso a la fuente",
    handover: "decisión de una reunión transferida a un proyecto",
    handover_form: "formulario «Transferir al proyecto» abierto",
    meeting_participant_left: "una persona se quitó de la lista de participantes de la reunión",
    obo_consent_grant: "permitiste al servicio buscar y leer en la memoria en tu nombre",
    obo_consent_revoke: "terminó el permiso del servicio para leer en tu nombre",
    obo_read_no_consent: "se denegó la lectura porque un servicio pidió acceso en tu nombre sin consentimiento",
    key_open_write_on: "la administración permitió que la clave creara registros abiertos",
    key_open_write_off: "la clave no puede crear registros abiertos",
    key_issue: "clave emitida por la administración",
    key_update: "clave modificada por la administración",
    org_useful: "valoración «Útil» en «Conocimiento de la empresa»",
    org_unuseful: "valoración «Útil» retirada",
    org_wrong: "valoración «Incorrecto / no es para todo el mundo». Los agentes no pueden encontrar el registro hasta que la curaduría decida",
    org_unwrong: "valoración «Incorrecto / no es para todo el mundo» retirada",
    org_confirm: "registro confirmado por la curaduría de «Conocimiento de la empresa»",
    org_return: "registro devuelto desde «Conocimiento de la empresa»",
    org_return_auto: "registro devuelto automáticamente desde «Conocimiento de la empresa». La curaduría no lo confirmó dentro del plazo",
    org_delete: "registro eliminado por la curaduría de «Conocimiento de la empresa». Primero se devolvió y después pasó a la papelera",
    org_digest: "correo a la curaduría de «Conocimiento de la empresa»",
    org_review_now: "tarea de revisión de «Conocimiento de la empresa» iniciada",
    org_review_expire: "plazo de revisión del registro modificado (mecanismo de prueba)",
    my_meetings: "lista «Reuniones en las que participo» mostrada",
    trash: "papelera mostrada",
    deletion_requests: "solicitudes de eliminación mostradas",
    participants: "lista de participantes de la reunión mostrada",
    status_derived: "información extraída del registro mostrada",
    derivation_sources: "fuentes de la reformulación mostradas",
    deletion_requested: "una persona participante solicitó eliminar la reunión",
    deletion_declined: "la persona titular conservó la reunión",
    deletion_kept: "la administración conservó la reunión",
    deletion_request_keep: "la administración conservó la reunión tras recibir una solicitud de eliminación",
    deletion_request_delete: "la administración eliminó la reunión tras recibir la solicitud",
    organizer_transfer: "reunión confiada a ti porque quien la organizaba dejó la empresa",
    organizer_return: "reunión devuelta a quien la organizaba antes",
    organizer_return_reactivated: "reunión devuelta a quien la organizaba antes porque volvió a la empresa",
    organizer_return_wait: "reunión devuelta a quien la organizaba antes, según la configuración de la administración",
    close_organizer_transfer: "reunión oculta para los agentes porque cambió la persona que la organiza",
    organizer_return_trashed: "reunión devuelta a quien la organizaba antes. Se trasladó a la papelera de esa persona con un nuevo plazo de conservación",
    close_nda_recheck: "registro oculto para los agentes porque se encontró el nombre de un cliente de la lista de NDA actualizada",
    open_nda_recheck: "registro de nuevo accesible a los agentes. La nueva comprobación no encontró problemas",
    open_recheck_held: "registro oculto para los agentes. En la nueva comprobación se encontró el nombre de un cliente de la lista de NDA",
    open_recheck_on_restore: "el registro está en la papelera. Si se restaura, seguirá oculto para los agentes",
    close_nda_recheck_rules: "registro oculto para los agentes. La nueva comprobación detectó contenido que no se les puede mostrar",
    close_nda_recheck_unchecked: "registro oculto para los agentes. La nueva comprobación falló tres veces",
    open_recheck_held_rules: "registro oculto para los agentes. La nueva comprobación detectó contenido que no se les puede mostrar",
    open_recheck_held_unchecked: "registro oculto para los agentes. La nueva comprobación falló tres veces",
    open_recheck_on_restore_rules: "el registro está en la papelera. La nueva comprobación detectó contenido que no se puede mostrar a los agentes. Si se restaura, seguirá oculto para ellos",
    open_recheck_on_restore_unchecked: "el registro está en la papelera. La nueva comprobación falló. Si se restaura, seguirá oculto para los agentes",
    open_recheck_kept: "el registro sigue oculto para los agentes",
    open_recheck_start: "nueva comprobación de registros abiertos con la lista de NDA iniciada",
    open_recheck_done: "nueva comprobación de registros abiertos con la lista de NDA finalizada",
    custody_assign: "persona depositaria asignada al espacio personal de una persona que dejó la empresa",
    custody_change: "cambio de la persona depositaria del espacio personal de una persona que dejó la empresa",
    custody_end: "custodia del espacio personal concluida",
    custody_set: "persona depositaria asignada por la administración",
    custody_manager_detached: "se ignoró el vínculo con la jefatura directa de la persona que dejó la empresa. La dirección de correo ahora pertenece a otra persona del equipo",
    custody_read: "lectura de un registro de una persona que dejó la empresa",
    custody_read_closed: "lectura de un registro cerrado de una persona que dejó la empresa",
    custody: "lista de registros de una persona que dejó la empresa mostrada",
    custody_copy: "registro de una persona que dejó la empresa copiado a tu espacio personal",
    profile: "perfil profesional modificado",
    profile_refused: "el perfil profesional no se guardó porque se detectó información sobre la vida privada en el texto",
    profile_view: "se abrió el perfil profesional que está oculto para los agentes",
    profile_public: "cambió lo que tus colegas pueden ver en el perfil",
    profile_public_off: "perfil retirado de «Conocimiento de la empresa»",
    space_guide: "guía «Cómo trabajamos» modificada",
    space_guide_view: "guía «Cómo trabajamos» abierta",
    optin_enabled: "acceso externo activado",
    optin_disabled: "acceso externo desactivado",
    revoke_all: "todas las conexiones externas desactivadas",
    optin_confirm_requested: "se envió una solicitud al soporte técnico para activar el acceso externo por primera vez"
};

export const ROLE_TITLES: Messages<typeof en.ROLE_TITLES> = {
    employee: "Personal", unit_head: "Jefatura de departamento", unit_deputy: "Jefatura adjunta", company_management: "Dirección de la empresa",
    branch_reader: "Solo lectura en la rama del departamento", memory_admin: "Administración de la memoria", security_auditor: "Auditoría de seguridad", org_curator: "Curaduría de Conocimiento de la empresa",
    domain_owner: "Titular de dominio",
};

export const KEY_OPEN_WRITE_TITLES: Messages<typeof en.KEY_OPEN_WRITE_TITLES> = {
    allowed: "como siempre",
    denied: "no permite crear registros abiertos",
    marked: "los registros abiertos se marcan",
};

export const EXTENDED_ATTEMPT_TITLES: Messages<typeof en.EXTENDED_ATTEMPT_TITLES> = {
    remember: "guardar en la memoria", upload: "subir archivo", placement: "ubicación del archivo", promote: "mover", correct: "corrección", link: "enlace «Reemplazado»", space_meta: "descripción del espacio",
};

export const ENTITY_ROLE_TITLES: Messages<typeof en.ENTITY_ROLE_TITLES> = {
    mentioned: "mención", participant: "participante", customer: "cliente", deal: "operación comercial", owner: "titular", author: "autoría", space: "espacio de proyecto",
};

export const SEARCH_SLICE_TITLES: Messages<typeof en.SEARCH_SLICE_TITLES> = {
    channel: { agent: "agentes de IA", workplace: "personas en el portal" },
    key_kind: { personal: "clave personal de agente", extended: "acceso ampliado", connection: "inicio de sesión con la cuenta de la empresa", obo: "servicio en nombre de una persona empleada",
        service: "servicio", session: "portal", unknown: "desconocido" },
    closed_seen: { open: "solo registros abiertos", closed: "incluyó registros cerrados" },
};

export const SEARCH_SLICE_DIMS: Messages<typeof en.SEARCH_SLICE_DIMS> = [{title: "Quién buscó"},
    {title: "Modo de búsqueda"},
    {title: "Método de conexión"},
    {title: "Aplicación"},
    {title: "Resultados mostrados"}];

export const ROLLOUT_STEP_TITLES: Messages<typeof en.ROLLOUT_STEP_TITLES> = {
    1: "Visitaron el portal", 2: "Conectaron un agente de IA", 3: "Su agente encontró algo en la memoria", 4: "Su agente abrió un resultado",
    5: "Tienen una nota propia", 6: "Tienen una reunión en la memoria", 7: "Forman parte de un espacio de proyecto",
};
