// External perimeter status and export controls in Spanish.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { EdgeExportStatus, RecordEdgeStatus } from "../../lib/edge-status";

export const EDGE_STATE_TEXT: Messages<typeof en.EDGE_STATE_TEXT> = {
  shown: "Visible fuera de la red",
  held: "No visible fuera de la red",
  close_confirmed: "Cierre solicitado y confirmado por el perímetro externo",
  close_failed: "No visible fuera de la red: error al cerrar el registro",
  not_shown: "No visible fuera de la red",
  revoked: "Ya no es visible fuera de la red",
};

export const EDGE_REASON_TEXT: Messages<typeof en.EDGE_REASON_TEXT> = {
  close_requested: "se solicitó cerrar el registro por iniciativa tuya o de la persona titular del espacio",
  hidden: "el registro se ocultó",
  deleted: "el registro se movió a la papelera",
  open_check: "la comprobación encontró texto que no se puede mostrar",
  held: "el archivo no superó la comprobación previa a la publicación",
  org_review: "la curaduría de «Conocimiento de la empresa» retuvo el registro",
  audience_people: "el registro solo es visible para las personas seleccionadas",
  restore_tomb: "la memoria se restauró desde una copia de seguridad",
  manual: "la administración retuvo el registro",

  canary_trip: "se encontró un marcador canary en el registro del perímetro externo",
};

export const EDGE_SHOW: Messages<typeof en.EDGE_SHOW> = {
  button: "Volver a mostrar fuera",
  hint: "El registro se comprobará de nuevo como si fuera nuevo. Solo se mostrará fuera de la red si supera la comprobación.",
  confirm: "¿Volver a mostrar este registro fuera de la red? Los agentes de colegas que se conecten desde fuera podrán verlo si ya tienen acceso interno.",
  done: "El registro está en comprobación antes de volver a mostrarse fuera de la red",
  nothing: "El registro no está retenido. No hay nada que liberar",
  failed: "No se pudo completar la acción",
} as const;

export const KILL_REASON_TEXT: Messages<typeof en.KILL_REASON_TEXT> = {
  canary: "se encontró un registro canary cerrado o su marcador en el perímetro externo",
  reconcile_extra_twice: "la conciliación encontró datos de más en el perímetro externo dos veces seguidas",
  canary_pre_send: "se incluyó un registro canary en un lote de salida",
  restore: "la base de datos se restauró desde una copia de seguridad. La exportación queda en pausa hasta que se compruebe la recuperación",
};

export const UNKILL_REASON_TEXT: Messages<typeof en.UNKILL_REASON_TEXT> = {
  not_killed: "no hay ninguna parada automática activa",
  reconcile_none: "aún no se ha ejecutado ninguna conciliación",
  reconcile_before_kill: "no se ha ejecutado ninguna conciliación desde la parada automática. Se ejecuta automáticamente. Espera hasta 15 minutos",
  reconcile_stale: "ha pasado demasiado tiempo desde la última conciliación. Comprueba que el servicio de conciliación esté en marcha",
  reconcile_skipped: "se omitió la última conciliación",
  reconcile_error: "la última conciliación terminó con error",
  reconcile_extra: "la conciliación encontró datos de más en el perímetro externo",
  reconcile_revoke: "aún no se han retirado los datos de más del perímetro externo",
  canary_found: "se encontró un registro canary en el perímetro externo y se revocó el acceso a ese registro. Podrás levantar la parada cuando el próximo análisis de marcadores no encuentre ninguno. Este análisis se ejecuta automáticamente con la conciliación. Libera los registros retenidos indicados abajo solo después de investigar y reconstruir el perímetro externo",
  canary_unchecked: "no se han comprobado los registros canary desde la parada automática",
  canary_stale: "los registros canary no se han comprobado recientemente",
  canary_scan_missing: "no se han analizado los marcadores canary en el perímetro externo desde la parada automática",
  canary_none: "no hay registros canary. Vuelve a crearlos",

  restore_auth_unchecked: "la base de datos se restauró desde una copia de seguridad, pero no se ha comprobado el inicio de sesión externo (segundo factor, códigos de recuperación y sesiones). Sigue el paso 4 del procedimiento de recuperación desde una copia de seguridad",
  kill_changed: "la parada automática volvió a activarse mientras consultabas la página. Actualiza la página",
};

export const CANARY_HOLD_RELEASE_CONFIRM: Messages<typeof en.CANARY_HOLD_RELEASE_CONFIRM> = {
  question: "¿Liberar este registro retenido?",
  change: "El registro volverá a la cola y solo se enviará al perímetro externo si supera la comprobación previa a la publicación y la comprobación de marcadores canary. Libéralo después de investigar y reconstruir el perímetro externo.",
  verb: "Liberar",
} as const;

export const CANARY_HOLDS_RELEASE_ALL_CONFIRM: Messages<typeof en.CANARY_HOLDS_RELEASE_ALL_CONFIRM> = {
  question: "¿Liberar todos los registros retenidos por detecciones de canaries?",
  change: "Todos los registros retenidos volverán a la cola y solo se enviarán al perímetro externo si superan la comprobación previa a la publicación y la comprobación de marcadores. Hazlo después de investigar y reconstruir el perímetro externo.",
  verb: "Liberar todos",
  danger: true,
} as const;

export const SERVICE_TITLES: Messages<typeof en.SERVICE_TITLES> = { exporter: "Exportador", intake: "Recepción de registros del perímetro externo", reconciler: "Conciliador" };

export const CANARY_TEXT: Messages<typeof en.CANARY_TEXT> = {
  ok: "No se han encontrado registros canary fuera de la red",
  tripped: "Registro canary fuera de la red: exportación desactivada",
  unknown: "Aún no se han comprobado los registros canary",
};

export const TEXT: Messages<typeof en.TEXT> = {
  thereIsAReasonAnAdministratorMustResolve: "la administración debe resolver el problema",
  reason: (p0: string | number): string => `Motivo: ${p0}.`,
  theRecordRemainsOpenInternallyItWillStay: "El registro sigue abierto dentro de la red. Seguirá oculto fuera de ella hasta que decidas volver a mostrarlo.",
  sendingRecordsOutsideIsCurrentlyOff: "El envío de registros fuera de la red está desactivado.",
  s: (p0: string | number): string => `${p0} s`,
  min: (p0: string | number): string => `${p0} min`,
  h: (p0: string | number): string => `${p0} h`,
  d: (p0: string | number): string => `${p0} d`,
  thereIsAReasonRecordedInTheLog: "el motivo consta en el registro",
  unkillHint: "El historial de auditoría recogerá tu investigación y el motivo por el que se puede reanudar el envío de forma segura. La administración levanta la parada desde una sesión personal iniciada con una cuenta de la empresa. En modo advanced también se requiere una segunda firma. Para levantar la parada, la conciliación debe terminar sin incidencias y hay que volver a comprobar los registros canary.",
  automaticProtectionWasTriggered: "se activó la protección automática",
  shutDownAutomatically: "Parada automática",
  on: "Activada",
  off: "Desactivada",
  lastFreshnessMarkerSentToTheEdgeAgo: (p0: string | number): string => `Último marcador de vigencia enviado al perímetro externo hace ${p0}`,
  noFreshnessMarkerHasBeenSentYetWaiting: "Aún no se ha enviado ningún marcador de vigencia. Se está esperando la primera conciliación tras la exportación de todos los registros. Hasta entonces, el perímetro externo no responde a los agentes",
  noFreshnessMarkerHasBeenSentToThe: "Aún no se ha enviado ningún marcador de vigencia al perímetro externo",
  awaitingRevocationAwaitingPublication: (p0: string | number, p1: string | number, p2: string | number): string => `Pendientes de revocación: ${p0}${p1}. Pendientes de publicación: ${p2}`,
  oldest: (p0: string | number): string => ` (más antiguo: ${p0})`,
  exportOffConfirm: "¿Desactivar la exportación al perímetro externo? El perímetro externo dejará de recibir registros y pronto dejará de responder a los agentes fuera de la red de la empresa. Para volver a activarla, usa la configuración desde una sesión personal de administración (con una segunda firma en modo advanced).",
  canariesConfirm: "¿Volver a crear los registros canary? Los registros actuales se eliminarán y los nuevos aparecerán en un minuto como máximo.",
  reasonList: (reasons: readonly string[]): string => reasons.join("; "),
};
