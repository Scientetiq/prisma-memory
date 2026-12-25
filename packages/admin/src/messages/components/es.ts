// Component texts in Spanish.
import { productName } from "../../i18n/brand";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { pluralOf } from "../../i18n/core";
import { formatCount } from "../../i18n/format";
export const ACTION_FORM_TEXT: Messages<typeof en.ACTION_FORM_TEXT> = {
  openRecord: "Abrir registro",
  recordActions: "en la página del registro: «{value1}» y «Eliminar»",
  sending: "Enviando…",
};

export const STEP_LABEL: Messages<typeof en.STEP_LABEL> = { ok: "éxito", fail: "error", warn: "advertencia", skip: "omitido" } as const;

export const ADMIN_PLANE_STUB_TEXT: Messages<typeof en.ADMIN_PLANE_STUB_TEXT> = {
  stubText: "Esta sección no está disponible en esta versión.",
};

export const AGENT_CARD_TEXT: Messages<typeof en.AGENT_CARD_TEXT> = {
  cloudAgent: "agente en la nube",
  agent: "Agente",
  keyPrefix: (prefix: string): string => `clave ${prefix}…`,
  validThrough: (day: string): string => `válida hasta ${day}`,
  noExpiry: "sin caducidad",
  edgeSignIn: "acceso externo · inicio de sesión en la página de la memoria",
  reconnectEdge: "Para volver a conectar, inicia la conexión desde el agente e introduce tu contraseña en la página de inicio de sesión de la memoria.",
  retiredByUpgrade: "Desconectado por una actualización. Vuelve a conectar este agente en la página «Conectar un agente».",
  connectionExpiry: "{value1} · hasta {value2}",
  disconnected: "conexión cerrada",
  disconnect: "Desconectar",
  disconnectConfirm: (title: string, hint: string): string => `¿Desconectar «${title}»? Se rechazarán sus próximas peticiones. ${hint}`,
};

export const CONNECTION_KIND_TITLES: Messages<typeof en.CONNECTION_KIND_TITLES> = { vscode: "VS Code", claude_desktop: "Claude Desktop", chatgpt: "ChatGPT", local_other: "Otro agente local" };

export const APPROVAL_PENDING_TEXT: Messages<typeof en.APPROVAL_PENDING_TEXT> = {
  request: "Solicitud: {value1}",
  openRequest: "Abrir solicitud",
};

export const CONFIRM_DIALOG_TEXT: Messages<typeof en.CONFIRM_DIALOG_TEXT> = {
  change: "Qué cambiará",
  who: "Quién podrá verlo",
  undo: "Si se puede deshacer",
  cancel: "Cancelar",
};

export const CONVERTER_BLOCK_TEXT: Messages<typeof en.CONVERTER_BLOCK_TEXT> = {
  title: "Conversor de documentos",
  state: "estado del conversor",
  holdNew: "Pausar nuevos documentos",
  holdNewConfirm: "¿Pausar el envío de nuevos documentos al conversor? Se terminarán de procesar los documentos que ya se han enviado. La lectura integrada de los archivos PDF y CSV también se pausará.",
  holdAll: "Pausar todo",
  holdAllConfirm: "¿Pausar toda la conversión de documentos? Los documentos quedarán en espera hasta que selecciones «Reanudar».",
  resume: "Reanudar",
  probe: "Comprobar conexión",
  probing: "Comprobando…",
  accountChangedHint: "Marca esta casilla solo si el cambio de la cuenta de la memoria en el conversor fue intencional. Se volverán a enviar los documentos que se enviaron con la cuenta anterior.",
  accountChanged: " Cambio de cuenta intencional",
  lead: "Un conversor configurado de forma adecuada puede procesar los archivos que admite, entre ellos escaneos y archivos de ofimática, y los archivos PDF subidos mientras está conectado. Sin él, la memoria lee por sí misma la capa de texto de los archivos PDF y las tablas de los archivos CSV. El conversor es de uso compartido y procesa los documentos por orden. Si está ocupado o no está disponible, los documentos quedan en espera. El procesamiento se reanuda automáticamente sin contar como un intento. La pausa que activa la administración también detiene la lectura integrada de los archivos PDF y CSV.",
  confirmNewAccount: "Para reenviar los documentos con la nueva cuenta, marca «Cambio de cuenta intencional» y selecciona «Comprobar conexión».",
  recent: "Conversiones recientes ({value1})",
  record: "Registro",
  status: "Estado",
  atConverter: "En el conversor",
  waiting: "En espera",
  retries: "Reintentos",
  orphans: "Copias recientes sin uso en el conversor ({value1})",
  orphansHint: "Ya no hay registros en la memoria que hagan referencia a estas copias. Facilita sus ID a la administración del conversor para que las elimine.",
  when: "Cuándo",
  whyUnused: "Por qué no se usa",
  converterId: "ID del conversor",
  document: "documento {document}",
};

export const COPY_BLOCK_TEXT: Messages<typeof en.COPY_BLOCK_TEXT> = {
  copyLabel: (label: string): string => `Copiar: ${label}`,
  copied: "Copiado",
  copy: "Copiar",
  failed: "No se pudo copiar. Selecciona el texto y cópialo manualmente.",
};

export const ERROR_ACTIONS_TEXT: Messages<typeof en.ERROR_ACTIONS_TEXT> = {
  home: "Volver a Visión general",
  failed: "No se pudo abrir esta sección.",
  retryHint: " Inténtalo de nuevo. Si el problema continúa, consulta con la administración de la memoria.",
  retrying: "Reintentando…",
  retry: "Reintentar",
  details: "Detalles técnicos",
};

export const EXTERNAL_NOTICES_TEXT: Messages<typeof en.EXTERNAL_NOTICES_TEXT> = {
  dismiss: "Entendido",
};

export const HEALTH_BANNER_TEXT: Messages<typeof en.HEALTH_BANNER_TEXT> = {
  unreachable: "La puerta de enlace no está disponible.",
  instance: (id: string): string => `instancia ${id}`,
  statusLine: "{value1}Puerta de enlace: {value2}",
  missingSettings: "Faltan ajustes obligatorios, así que la memoria no responde a los agentes ni a los servicios (HTTP 503). El panel de administración sigue disponible. Completa en <mark1>Configuración</mark1> los ajustes marcados como «sin definir».",
  failClosed: "La puerta de enlace rechaza peticiones por seguridad hasta que se superen las comprobaciones de abajo. El panel de administración sigue disponible. Configura la puerta de enlace en <mark1>Configuración</mark1>.",
};

export const STATUS_TITLES: Messages<typeof en.STATUS_TITLES> = { ok: "en buen estado", degraded: "funciona con limitaciones", fail_closed: "rechaza peticiones por seguridad" } as const;

export const HEALTH_DEGRADED_TEXT: Messages<typeof en.HEALTH_DEGRADED_TEXT> = {
  genericExplain: "La lectura y la búsqueda de texto completo funcionan. Las etapas de procesamiento que necesitan un modelo o almacenamiento están a la espera de un nuevo intento.",
  fresh: "novedades",
  freshCount: ", novedades: {value1}",
  statusLine: "{value1}Puerta de enlace: <mark1>funciona con limitaciones</mark1>{value2}{value3}",
  failedChecks: " · comprobaciones con error: {value1}.",
  details: "detalles",
  overview: "Consultar en «Visión general» qué requiere atención",
};

export const LLM_STATE_BLOCK_TEXT: Messages<typeof en.LLM_STATE_BLOCK_TEXT> = {
  title: "Modelo",
  state: "estado del modelo",
  resume: "Reanudar",
  resumeConfirm: "¿Reanudar las peticiones al modelo? Se mantendrán las pausas en la cola de pruebas.",
  tryNow: "Probar ahora",
  lead: "Un modelo atiende a toda la empresa y procesa una petición a la vez. Si está ocupado o tarda en responder, el procesamiento queda en espera y se reintenta automáticamente.",
  pausedBy: "En pausa por",
};

export const LOGIN_STATUS_CARD_TEXT: Messages<typeof en.LOGIN_STATUS_CARD_TEXT> = {
  unavailable: "Resumen no disponible ({value1}): {value2}",
  lastCheck: "Última comprobación",
  notInNinetyDays: "sin comprobaciones en los últimos 90 días",
  passed: "superada",
  failed: "con error{value1}",
  lastSignIn: "Último inicio de sesión correcto",
  lastDay: "Últimas 24 horas",
  counts: "inicios de sesión: {value1}, rechazados: {value2} · <mark1>Inicios de sesión en el historial de auditoría</mark1>",
};

export const MEETING_ROW_TEXT: Messages<typeof en.MEETING_ROW_TEXT> = {
  ready: "Lista",
  failed: "No se pudo procesar",
  processing: "En proceso",
  untitled: "Sin título",
  projectMeeting: "Reunión del proyecto",
  noProjectMeetings: "Aún no hay reuniones del proyecto. Una reunión aparece aquí cuando se transfiere una de sus decisiones al proyecto o cuando quien la organiza la marca como reunión del proyecto.",
};

export const MISSING_PLAIN: Messages<typeof en.MISSING_PLAIN> = {
  title: "Página no encontrada",
  lead: "Puede que el enlace ya no sea válido o que haya un error en la dirección. Es posible que el registro se haya eliminado o movido. Intenta encontrarlo en «Búsqueda».",
  home: "Volver a Visión general",
  search: "Buscar",
} as const;

export const PAGER_TEXT: Messages<typeof en.PAGER_TEXT> = {
  first: "« Primera página",
  back: "‹ Volver",
  next: "Siguiente ›",
  last: "esta es la última página",
  total: "Total",
};

export const PEOPLE_PICKER_TEXT: Messages<typeof en.PEOPLE_PICKER_TEXT> = {
  get waitingPlain(): string { return `aún no ha iniciado sesión en ${productName()}. Podrás invitar a esta persona después de su primer inicio de sesión`; },
  get invitePlain(): string { return `aún no ha iniciado sesión en ${productName()}. Se incorporará al proyecto cuando inicie sesión por primera vez`; },
  sessionEnded: "Tu sesión ha terminado. Actualiza la página e inicia sesión de nuevo",
  searchFailed: "La búsqueda no respondió. Inténtalo de nuevo",
  seconds: (seconds: number): string => `${seconds} s`,
  oneMinute: "un minuto",
  rateLimited: (wait: string): string => `Demasiadas búsquedas seguidas. Espera ${wait} antes de seguir escribiendo`,
  networkFailed: "La búsqueda no respondió. Comprueba tu conexión e inténtalo de nuevo",
  searching: "Buscando personas con acceso a la memoria…",
  notFound: "La búsqueda no encontró a nadie con acceso a la memoria. Revisa lo que has escrito o introduce la dirección de correo electrónico completa de la persona.",
  notSelected: (query: string): string => `«${query}» no está en la selección. Para invitar a alguien, elige una persona de la lista de sugerencias`,
  inviteColleague: "Invitar a una persona",
  newOwner: "Nueva persona titular",
  inviteAnother: "Invitar a otra persona",
  anotherPlaceholder: "Otra persona: apellido, nombre o correo",
  placeholder: "Apellido, nombre o correo de la persona",
  actHint: "Empieza a escribir un apellido, un nombre o un correo. La memoria sugerirá personas con acceso. Al seleccionar a alguien, se envía de inmediato una invitación al proyecto.",
  singleHint: "Elige a alguien que ya forme parte del proyecto o empieza a escribir un apellido, un nombre o un correo.",
  collectHint: "Empieza a escribir un apellido, un nombre o un correo. La memoria sugerirá personas con acceso. Cada persona invitada aparece en una fila. Este paso es opcional. Puedes invitar a otras personas más adelante desde la página del proyecto.",
  inviteToProject: "Invitar al proyecto",
  emailPending: "por correo: se comprobará la dirección al crear el proyecto",
  removePerson: (name: string): string => `Quitar a ${name}`,
  remove: "Quitar",
  chooseAnother: "Elegir a otra persona",
  limit: "Máximo de personas que puedes invitar a la vez: {value1}. Añade a las demás desde la página del proyecto.",
  suggestions: "Coincidencias",
  currentMembers: "Integrantes del proyecto",
  inviteByEmail: (email: string): string => `Invitar por correo a ${email}`,
  emailSearchFailed: "La búsqueda no respondió. Se comprobará la dirección de correo al crear el proyecto",
  invite: "Invitar",
  inviteShort: "Invitar",
  alreadyMember: "ya forma parte del proyecto",
  notSignedIn: "Figura en el directorio de la empresa, pero aún no ha iniciado sesión en la memoria",
  firstTen: "Primeras 10 coincidencias. Acota la búsqueda por apellido.",
  role: "Permisos de la persona invitada",
  inviting: "Invitando…",
  moreChars: (n: number): string => `Escribe ${n} ${pluralOf("es", n, { one: "carácter", other: "caracteres" })} más`,
};

export const PERSON_SUGGEST_TEXT: Messages<typeof en.PERSON_SUGGEST_TEXT> = {
  linkedPerson: "persona del enlace",
  selected: "selección: {value1}{value2}",
  unavailable: "Las sugerencias no están disponibles. Puedes introducir el nombre de usuario completo",
  searching: "Buscando…",
  notFound: "La búsqueda no encontró a ninguna persona activa",
};

export const SLUG_PREVIEW: Messages<typeof en.SLUG_PREVIEW> = {
  label: "Dirección",
  empty: "La dirección se generará a partir del nombre",
  edit: "editar",
  note: "Se añadirá un número si la dirección ya está en uso.",
} as const;

export const RECORD_ROW_TEXT: Messages<typeof en.RECORD_ROW_TEXT> = {
  untitled: "Sin título",
};

export const REPORT_DESPITE_TEXT: Messages<typeof en.REPORT_DESPITE_TEXT> = {
  summary: "Últimas {value1} h. Registros que quienes los crearon hicieron accesibles pese a las detecciones: {value2}. De ese total, solo con texto accesible: {value3}. Registros rechazados por el worker: {value4}.",
  record: "Registro",
  space: "Espacio",
  author: "Autoría",
  when: "Cuándo",
  accepted: "Detecciones aceptadas",
  authorOnly: "visible solo para quien lo creó",
  shared: "visible para otras personas",
  textOnly: "solo texto (no comprobado por completo)",
};

export const REPORT_QUALITY_TEXT: Messages<typeof en.REPORT_QUALITY_TEXT> = {
  details: "Más detalles en «Calidad de la búsqueda»",
  title: "Calidad de la búsqueda esta semana",
  week: (span: string): string => `Semana: ${span}.`,
  searches: "Búsquedas",
  nothingFound: "No se ha encontrado nada",
  firstThree: "Lecturas entre los tres primeros resultados",
  nothingOpened: "No se abrió ningún resultado",
  largestChange: "Mayor cambio desde la semana pasada: {value1}.",
  periodSearches: "Búsquedas en este periodo",
  rollout: "Adopción",
  rolloutHint: (span: string, counted: string): string => `Cómo empiezan a usar la memoria las personas de la empresa. Semana: ${span}. Solo se muestran recuentos, sin nombres ni contenido de los registros.${counted}`,
  conversations: "Conversaciones de agentes de IA con la memoria",
  notCalculated: "Aún no se han calculado las cifras de esta semana. Vuelve a consultar más adelante.",
  conversationCount: "Conversaciones de agentes de IA con la memoria: {value1}",
  queryCount: "con una pregunta a la memoria: {value1}",
  pastNotesFound: "encontraron notas guardadas anteriormente: {value1}",
  pastNotesOpened: "abrieron una de esas notas: {value1}",
  colleagueNotes: "encontraron notas de colegas: {value1}",
  overviewPastNotes: "la consulta de novedades al inicio encontró notas anteriores: {value1}",
  conversationHint: "Una conversación es un periodo de actividad del agente sin pausas de más de 30 minutos. El agente consulta las novedades al inicio de cada conversación, por lo que esa consulta se cuenta por separado.",
  openCheck: "Comprobación previa a la apertura",
  agentNotes: "Notas nuevas de agentes de IA: {value1}, de las cuales {value2} se guardaron como cerradas. La comprobación previa a la apertura bloqueó otras {value3} y no se guardaron.",
  other: "resto",
  otherChecks: "Otros motivos de comprobación: {value1}.",
  notesBySpace: "Notas por espacio",
  space: "Espacio",
  kind: "Tipo",
  notes: "Notas",
  newThisWeek: "Nuevas esta semana",
  personalSpaces: "Espacios personales ({value1})",
  archived: "archivado",
  spaceFallback: "espacio",
  totalNotes: "Total de notas",
  individualSpaces: "Espacios por separado",
  privacyHint: "Solo se muestran recuentos. Los espacios personales y los pequeños se agrupan en filas para que no se puedan identificar las notas de cada persona.",
  adoptionHeading: "Adopción de la memoria entre colegas",
  catalogCount: "Personas en el directorio: {value1}",
  step: "Paso",
  people: "Colegas",
  insufficientData: "datos insuficientes",
  usualDays: (days: string): string => `plazo habitual (en días): ${days}`,
  firstRead: "Del primer inicio de sesión al primer registro que abre un agente: {value1}",
  funnelHint: "Los pasos reflejan el estado actual: si se revoca una clave, el paso 2 vuelve a quedar incompleto. Los pasos 3 y 4 abarcan los últimos 12 meses desde el inicio del recuento.",
};

export const RETRY_LATER_TEXT: Messages<typeof en.RETRY_LATER_TEXT> = {
  get limited(): string { return `Espera un momento. La página de ${productName()} se actualizará automáticamente.`; },
  refreshSoon: "Esta página se actualizará automáticamente en breve.",
  retry: "Reintentar",
  retryNow: "Reintentar ahora",
};

export const ROW_MENU_TEXT: Messages<typeof en.ROW_MENU_TEXT> = {
  more: "Más acciones",
};

export const SECRET_BOX_TEXT: Messages<typeof en.SECRET_BOX_TEXT> = {
  copy: "Copiar",
  copied: "Copiado",
  failed: "No se pudo copiar. Selecciona el valor y cópialo manualmente",
};

export const SECTION_SETTINGS_FORM_TEXT: Messages<typeof en.SECTION_SETTINGS_FORM_TEXT> = {
  ldapInsecure: "Sin cifrado, las contraseñas se transmiten por la red en claro. Cualquiera que pueda ver el tráfico entre el servidor de la memoria y el controlador de directorio puede leerlas. El modo «basic» permite esta conexión si los controladores no ofrecen LDAPS. Las contraseñas de quienes inician sesión desde fuera viajan por el mismo canal. En el modo «advanced», el inicio de sesión externo requiere cifrado. Cambia a LDAPS o StartTLS en cuanto los controladores lo admitan.",
  smtpInsecure: "Sin cifrado, el nombre de usuario, la contraseña y los correos de la cuenta remitente se transmiten por la red en claro. Cualquiera que pueda ver el tráfico entre el servidor de la memoria y el servidor de correo puede leerlos. Usa STARTTLS o TLS para el funcionamiento habitual.",
  checkSavedFirst: "Hay cambios sin guardar, pero las comprobaciones usan la configuración guardada. ¿Continuar con la configuración guardada? Para comprobar tus cambios, selecciona primero «Guardar».",
  ldapPasswordHint: "Contraseña de la cuenta de servicio del directorio.",
  clearPassword: "borrar contraseña",
  saveLogin: "Guardar configuración de inicio de sesión",
  dirtyLogin: "Hay cambios sin guardar en la configuración de inicio de sesión. ¿Salir y perderlos?",
  oidcSecretHint: "Busca el secreto en la configuración del cliente en el proveedor de identidad. En Keycloak se encuentra en la pestaña «Credentials» del cliente.",
  clearSecret: "borrar secreto",
  saveSso: "Guardar configuración de SSO",
  dirtySso: "Hay cambios sin guardar en la configuración del inicio de sesión único (SSO). ¿Salir y perderlos?",
  smtpPasswordHint: "Contraseña de la cuenta remitente del correo.",
  saveMail: "Guardar configuración de correo",
  dirtyMail: "Hay cambios sin guardar en la configuración de correo. ¿Salir y perderlos?",
  setKeep: "definido, conservar sin cambios",
  notSet: "sin definir",
  workspaceValue: "Para este portal: {value1}",
  pemFormat: "Formato: un bloque de {value1} a {value2}",
  example: "Por ejemplo: {value1}",
  set: "definido",
  missing: "sin definir",
  requiredHint: "Para activar esta sección, hay que completar este campo",
  saving: "Guardando…",
  invalidFields: "Algunos campos no cumplen los requisitos. Consulta las indicaciones debajo de cada campo.",
  checksUseSaved: "Hay cambios sin guardar. Las comprobaciones de abajo usan la configuración guardada.",
  mailSavesFirst: "Hay cambios sin guardar. Se guardarán antes de enviar el correo de prueba.",
};

export const SETTINGS_SEARCH_TEXT: Messages<typeof en.SETTINGS_SEARCH_TEXT> = {
  label: "Encontrar un ajuste",
  hint: "Por ejemplo, «papelera», «modelo» o el nombre de un ajuste. Busca por etiqueta o clave en todas las secciones.",
  empty: "No se ha encontrado nada. Prueba con otra palabra u otro nombre de ajuste.",
};

export const SHELL_TEXT: Messages<typeof en.SHELL_TEXT> = {
  logout: "Cerrar sesión",
  skip: "Ir al contenido",
  closeMenu: "Cerrar menú",
  openMenu: "Abrir menú",
  navigation: "Navegación",
  sections: "Secciones",
};

export const SPACE_CARD_TEXT: Messages<typeof en.SPACE_CARD_TEXT> = {
  noData: "sin datos",
  archived: "{value1}archivado",
  newProject: "Nuevo proyecto",
  newProjectHint: "Memoria compartida para el equipo del proyecto",
  recordNoun: (n: number): string => pluralOf("es", n, { one: "registro", other: "registros" }),
  processingCount: (n: number): string => `${formatCount(n)} en proceso`,
};

export const SPACE_SEARCH_TEXT: Messages<typeof en.SPACE_SEARCH_TEXT> = {
  searchIn: (name: string): string => `Buscar en «${name}»`,
};

export const TABLE_WRAP_TEXT: Messages<typeof en.TABLE_WRAP_TEXT> = {
  moreColumns: "más columnas →",
  start: "← volver al inicio",
};

export const TEST_AFTER_SAVE_TEXT: Messages<typeof en.TEST_AFTER_SAVE_TEXT> = {
  saveFailedText: "No se guardó la configuración. Corrige los campos marcados arriba. No se envió ningún correo.",
  sending: "Enviando…",
  saving: "Guardando…",
  hint: "Se guardará la configuración de arriba antes de enviar el correo para que refleje tus cambios.",
};

export const TOASTS_TEXT: Messages<typeof en.TOASTS_TEXT> = {
  failed: "No se pudo completar la acción. Actualiza la página e inténtalo de nuevo",
  close: "Cerrar notificación",
};

export const UI_TEXT: Messages<typeof en.UI_TEXT> = {
  details: "Detalles técnicos",
  responseLost: "Se perdió la conexión con la memoria antes de que terminara de llegar la respuesta.",
  directoryUnavailable: "El directorio de la empresa no responde. Inténtalo más tarde.",
  failed: "La memoria respondió con un error.",
  loadFailed: "No se pudo cargar: {value1}.",
  externalUnavailable: "El inicio de sesión desde fuera no está configurado en este servidor. Avisa a la administración de la memoria.",
  externalUnavailableAdmin: "El inicio de sesión desde fuera no está configurado en este servidor: la puerta de enlace no puede leer las anclas de confianza firmadas del perímetro externo (no hay dirección MCP). Revisa el enlace con el servidor externo (setup edge-link) y la línea edge_document_unavailable del registro de la puerta de enlace.",
  confirmationNotShown: "No se hizo nada: no se pudo mostrar la confirmación de esta acción. Necesita que el navegador ejecute scripts. Permite los scripts en este sitio, recarga la página e inténtalo de nuevo.",
};

export const VIEW_AS_TEXT: Messages<typeof en.VIEW_AS_TEXT> = {
  auditorBarText: "Estás viendo el panel de administración con el rol de auditoría de seguridad. Puedes consultar «Historial de auditoría», «Informe» y «Calidad de la búsqueda». Los cambios están desactivados.",
  returnAdmin: "Volver al modo de administración",
};

export const GROUP_VALIDITY_TEXT: Messages<typeof en.GROUP_VALIDITY_TEXT> = {
  stale: "No se pudo comprobar a tiempo: se ha retirado el acceso a integrantes hasta que responda el directorio",
  validUntil: "pertenencia válida hasta {until}",
};

export const PAGER_NOUNS: Messages<typeof en.PAGER_NOUNS> = {
  rows: "filas", records: "registros", meetings: "reuniones", colleagues: "colegas", clients: "clientes", consents: "consentimientos",
  proposals: "propuestas", versions: "versiones", alerts: "alertas", decisions: "decisiones", risks: "preguntas y riesgos", deadlines: "plazos",
};

export const PAGER_COUNTS: Messages<typeof en.PAGER_COUNTS> = {
  rows: (n: number): string => `Filas en pantalla: ${n}`,
  records: (n: number): string => `Registros en pantalla: ${n}`,
  meetings: (n: number): string => `Reuniones en pantalla: ${n}`,
  colleagues: (n: number): string => `Colegas en pantalla: ${n}`,
  clients: (n: number): string => `Clientes en pantalla: ${n}`,
  consents: (n: number): string => `Consentimientos en pantalla: ${n}`,
  proposals: (n: number): string => `Propuestas en pantalla: ${n}`,
  versions: (n: number): string => `Versiones en pantalla: ${n}`,
  alerts: (n: number): string => `Alertas en pantalla: ${n}`,
  decisions: (n: number): string => `Decisiones en pantalla: ${n}`,
  risks: (n: number): string => `Preguntas y riesgos en pantalla: ${n}`,
  deadlines: (n: number): string => `Plazos en pantalla: ${n}`,
  custom: (noun: string, n: number): string => `En pantalla (${noun}): ${n}`,
  local: (label: string, total: number, shown: number, page: number, pages: number): string => `${label}: ${total}${total > shown ? ` · en pantalla: ${shown}` : ""}${pages > 1 ? ` · página ${page} de ${pages}` : ""}`,
};

export const STATUS_LINE_TEXT: Messages<typeof en.STATUS_LINE_TEXT> = {
  setupOpenUntil: "modo de configuración inicial abierto hasta",
  securityBasic: "modo de seguridad: basic",
  securityAdvanced: "modo de seguridad: advanced",
  returnRequested: " (se ha solicitado volver a basic)",
  details: "detalles",
};
