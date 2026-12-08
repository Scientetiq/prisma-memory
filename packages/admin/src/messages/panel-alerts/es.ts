// The alerts page in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const LEVEL_FILTERS: Messages<typeof en.LEVEL_FILTERS> = [
    { value: "all", title: "Todas" },
    { value: "page", title: "Urgente" },
    { value: "high", title: "Alta" },
    { value: "medium", title: "Media" },
    { value: "metric", title: "Contadores" },
];

export const STATUS_FILTERS: Messages<typeof en.STATUS_FILTERS> = [
    { value: "all", title: "Todas" },
    { value: "open", title: "Abiertas" },
    { value: "acked", title: "Vistas" },
    { value: "closed", title: "Cerradas" },
];

export const LEVEL_BADGES: Messages<typeof en.LEVEL_BADGES> = {
    page: { title: "urgente", tone: "danger", hint: "Avisa por correo de inmediato a la persona de guardia, de día o de noche: el perímetro externo podría estar en riesgo o haberse eludido alguna protección" },
    high: { title: "alta", tone: "danger", hint: "Avisa de inmediato a quienes reciben las alertas (las alertas que solo se envían de día esperan al horario laboral)" },
    medium: { title: "media", tone: "warn", hint: "Se incluye en el resumen periódico diario" },
    metric: { title: "contador", tone: "info", hint: "Solo se muestra aquí, sin enviar un correo" },
};

export const STATUS_BADGES: Messages<typeof en.STATUS_BADGES> = {
    open: { title: "abierta", tone: "danger" },
    acked: { title: "vista", tone: "ok" },
    closed: { title: "cerrada", tone: "muted" },
};

export const SUBJECT_TITLES: Messages<typeof en.SUBJECT_TITLES> = {
    person_id: "persona", connection_id: "conexión", service: "servicio", client_id: "agente", ip_prefix: "red", change: "cambio", test: "prueba",
};

export const HOST_FACT_TITLES: Messages<typeof en.HOST_FACT_TITLES> = {
    docker_members: "Integrantes del grupo docker",
    sudo_members: "Integrantes del grupo sudo",
    sudo_nopasswd: "sudo sin contraseña",
    runner: "Ejecutor de despliegue en el servidor",
    docker_user_rules: "Reglas personalizadas en la cadena DOCKER-USER",
    signer_owner: "Cuenta titular del archivo de la raíz de confianza",
    relay_local: "El puente se ejecuta en este servidor",
    relay_egress_rule: "La regla de salida del puente coincide con la red y la dirección del perímetro externo",
    relay_egress_drops: "Paquetes del puente descartados por la regla de salida",
    relay_credentials: "Credenciales del puente presentes",
    relay_stopped: "Puente detenido por el interruptor de emergencia",
    host_addrs: "Direcciones de este servidor",
    edge_tls_not_after: "Fechas de caducidad de los certificados presentados por el perímetro externo",
    edge_tls_checked_at: "Fecha de comprobación de la caducidad de los certificados del perímetro externo",
    pki_leaves_not_after: "Fechas de caducidad de los certificados de cliente del puente y del servidor intermediario",
    pki_roots_not_after: "Fechas de caducidad de los certificados raíz",
    pki_bridge_clients_not_after: "Fecha de caducidad más próxima de los certificados de cliente del puente",
    pki_bridge_clients_missing: "Clientes del puente con certificados que no se pueden leer",
};

export const QUOTA_KIND_TITLES: Messages<typeof en.QUOTA_KIND_TITLES> = {
    search: "búsquedas", read: "lecturas", list: "listados", text_tokens: "volumen de texto", originals: "archivos originales (cantidad)",
    originals_mib: "archivos originales (MiB)", c2_items: "registros cerrados (cantidad)", c2_mib: "registros cerrados (MiB)",
};

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  noAlertID: "Falta el ID de la alerta",
  markedAsAcknowledged: "Alerta marcada como vista",
  alertNotFoundItMayHaveExpired: "Alerta no encontrada. Puede que haya caducado",
  notAcknowledgedResponseValue1: (value1: string | number): string => `No se ha marcado como vista. Respuesta: ${value1}`,
  alertsWillAppearInAMinuteRefreshThePage: "Las alertas aparecerán en un minuto. Actualiza la página",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  alerts: "Alertas",
  alerts2: "Alertas",
  alertsBySeverity: "Alertas por gravedad",
  alertsByStatus: "Alertas por estado",
  alerts3: "Alertas",
  all: "todas",
  value1Value2: (value1: string | number, value2: string | number): string => `${value1} · ${value2}`,
  alerts4: "alertas",
  noAlerts: "No hay alertas.",
  when: "Cuándo",
  severity: "Gravedad",
  whatHappened: "Qué pasó",
  acknowledged: "Vista",
  when2: "Cuándo",
  firstSeenValue1: "detectada por primera vez: {value1}",
  severity2: "Gravedad",
  whatHappened2: "Qué pasó",
  eventCode: "Código del evento",
  groupingSubjectIdentifierNotAName: "Las alertas se agrupan por identificador de entidad, sin nombres",
  tag1Value2Tag1: " · <tag1>{value2}</tag1>",
  tag1Value2Tag1Value3Value4: "<tag1>{value2}</tag1>{value3}{value4}",
  acknowledged2: "Vista",
  acknowledge: "Marcar como vista",
  pending: "pendiente",
  alerts5: "alertas",
  deliveryTest: "Prueba de entrega",
  sendTestAlerts: "Enviar alertas de prueba",
  queuing: "Poniendo en cola…",
  prepareDigestNow: "Preparar resumen periódico ahora",
  queuing2: "Poniendo en cola…",
  aMemoryAdministratorCanSendTestAlertsAndPrepare: "La administración de la memoria puede enviar alertas de prueba y preparar un resumen periódico fuera del horario previsto.",
  hostFacts: "Datos del servidor",
  hostFacts2: "datos del servidor",
  theHostCheckHasNotReportedAnyFactsYet: "La comprobación del servidor aún no ha devuelto datos.",
  lastCheckValue1: "Última comprobación: {value1}",
  edgeQuotasRequestsThatWouldBeRefused: "Cuotas del perímetro externo: peticiones que se rechazarían",
  quotaReport: "informe de cuotas",
  noRequestsWouldHaveBeenRefusedInTheLast: "No se habría rechazado ninguna petición en los últimos 14 días.",
  who: "Quién",
  quota: "Cuota",
  daysWithRequestsThatWouldBeRefused: "Días con peticiones que se rechazarían",
  daysWithRefusedRequests: "Días con peticiones rechazadas",
  who2: "Quién",
  quota2: "Cuota",
  daysWithRequestsThatWouldBeRefused2: "Días con peticiones que se rechazarían",
  daysWithRefusedRequests2: "Días con peticiones rechazadas",
  rows: "filas",
};

export const VIEW_TEXT: Messages<typeof en.VIEW_TEXT> = {
  alertsLead: "Las alertas cubren los inicios de sesión de administración, los cambios en roles, claves y protecciones, el envío del historial de auditoría y la lectura en nombre de otras personas. También cubren eventos del perímetro externo y del inicio de sesión externo: servicios que han dejado de responder, certificados, nuevas conexiones y redes e intentos de acceso a la red del perímetro externo. Las alertas urgentes y las de gravedad alta se envían de inmediato por correo electrónico. Las alertas de gravedad media se incluyen en el resumen periódico diario (admin.alert_digest_hour). Las repetidas se agrupan en una fila que indica cuántas veces se produjeron. Las alertas solo se envían por correo si el correo está activado y hay destinatarios configurados en admin.alert_recipients. En caso contrario, solo aparecen aquí. Las alertas de gravedad alta pendientes de envío se envían en un solo correo cuando se restablece el servicio. Las alertas no contienen textos de registros, consultas ni contraseñas.",
  testHint: "Tres alertas de prueba (urgente, alta y media) siguen el mismo recorrido que las reales. La urgente y la de gravedad alta llegan por correo en un minuto. La de gravedad media se incluye en el resumen periódico («Preparar resumen periódico ahora»). Así se comprueba que las alertas llegan a la persona de guardia.",
  hostFactsHint: "Estos datos sirven de orientación y por sí solos no demuestran que el sistema sea seguro. Cada hora, la comprobación del servidor informa de quién puede gestionar contenedores, del acceso a sudo sin contraseña, del ejecutor de despliegue y del puente al perímetro externo (en este servidor en el modo «basic»). El apartado «Preparación» muestra los mismos datos.",
  quotaHint: "Datos de los últimos 14 días: a qué personas se les habrían rechazado peticiones externas en modo de observación (edge.quota_mode), a cuáles se les rechazaron por los límites diarios y en cuántos días ocurrió. Antes de pasar de la observación a la aplicación de los límites, comprueba que el trabajo legítimo podrá continuar.",
  administratorWithoutAProfile: "persona de la administración sin perfil",
  repeatedValue1Times: (value1: string | number): string => `repeticiones: ${value1}`,
  fromTheEdgeValue1: (value1: string | number): string => `desde el perímetro externo · ${value1}`,
  fromTheEdge: "desde el perímetro externo",
  mailIsDisabledSmtpEnabled: "el correo está desactivado (smtp.enabled)",
  noRecipientsSetAdminAlertRecipients: "sin destinatarios configurados (admin.alert_recipients)",
  alertEmailsAreNotBeingSentValue1AlertsAppear: (value1: string | number): string => `No se están enviando alertas por correo: ${value1}. Las alertas solo aparecen aquí. Las alertas de gravedad alta llegarán en un solo correo cuando se restablezca el servicio.`,
  testAlertsQueuedUrgentAndHighAlertsWillArrive: "Alertas de prueba en cola. La urgente y la de gravedad alta llegarán por correo en un minuto. La de gravedad media se incluirá en el resumen periódico",
  value1ResponseValue2: (value1: string | number, value2: string | number): string => `${value1} (respuesta ${value2})`,
  notQueuedValue1: (value1: string | number): string => `No se ha puesto en cola: ${value1}`,
  digestQueuedEmailsValue1: (value1: string | number): string => `Resumen periódico en cola. Correos: ${value1}`,
  nothingToIncludeNoNewMediumAlertsOrUnreviewed: "Nada que incluir: no hay alertas medias nuevas ni alertas de seguridad pendientes de revisión",
  alertEmailsAreNotBeingSentEnableMailAnd: "No se están enviando alertas por correo. Activa el correo y configura los destinatarios",
  notQueuedResponseValue1: (value1: string | number): string => `No se ha puesto en cola. Respuesta: ${value1}`,
  yes: "sí",
  no: "no",
  no2: "no",
};
