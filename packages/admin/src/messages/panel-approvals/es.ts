// Second signatures in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const DONE: Messages<typeof en.DONE> = {
    approve: "Solicitud firmada. Quien la solicitó puede ejecutarla",
    reject: "Solicitud rechazada",
    execute: "Solicitud ejecutada",
    cancel: "Solicitud cancelada",
};

export const STATE_FILTERS: Messages<typeof en.STATE_FILTERS> = [
    { value: "pending", title: "Pendiente de firma" }, { value: "approved", title: "Firmada, pendiente de ejecución" }, { value: "executed", title: "Ejecutada" },
    { value: "rejected", title: "Rechazada" }, { value: "expired", title: "Caducada" }, { value: "cancelled", title: "Cancelada" }, { value: "all", title: "Todas" },
];

export const STATE_BADGES: Messages<typeof en.STATE_BADGES> = {
    pending: { title: "pendiente de firma", tone: "info" },
    approved: { title: "firmada. Quien la solicitó puede ejecutarla", tone: "warn" },
    executed: { title: "ejecutada", tone: "ok" },
    rejected: { title: "rechazada", tone: "danger" },
    expired: { title: "caducada", tone: "muted" },
    cancelled: { title: "cancelada", tone: "muted" },
};

export const APPROVAL_ERRORS: Messages<typeof en.APPROVAL_ERRORS> = {
    approval_self: "No puedes firmar tu propia solicitud: debe firmarla otra persona",
    approval_role: "Esta solicitud debe firmarla alguien con un rol distinto",
    approval_state: "La solicitud ya se ha firmado, rechazado, cancelado o ejecutado. Actualiza la página",
    approval_expired: "La solicitud ha caducado. Vuelve a enviar la acción",
    approval_mismatch: "La solicitud no corresponde a la acción y se ha cancelado la ejecución. Vuelve a enviar la acción",
    approval_not_found: "Solicitud no encontrada",
    stepup_required: "Toca tu llave de seguridad. Para firmar es necesario haberla tocado hace poco (inicia sesión de nuevo con tu llave)",
};

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  noRequestID: "Falta el ID de la solicitud",
  keySecret: "Secreto de la clave",
  sessionToken: "Token de sesión",
  actionReturnedValue1: (value1: string | number): string => `Respuesta de la acción: ${value1}`,
  shownOnceCopyItNowNobodyCanViewIt: "Se muestra una sola vez. Cópialo ahora porque nadie podrá verlo después",
  responseValue1: (value1: string | number): string => `respuesta ${value1}`,
  requestedActionFailedValue1: (value1: string | number): string => `Error en la acción solicitada: ${value1}`,
  requestClosedSubmitTheActionAgainIfNeeded: "Se ha cerrado la solicitud. Vuelve a enviar la acción si hace falta",
  notCompletedResponseValue1: (value1: string | number): string => `No se ha completado (respuesta ${value1})`,
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  lead: "En el modo de seguridad «advanced», las acciones que amplían el acceso requieren la firma de otra persona de la administración o de la auditoría de seguridad. Quien hace la solicitud la ejecuta una vez firmada. El plazo de caducidad lo define admin.second_signature_ttl_hours (24 horas). En el modo «basic», las acciones se ejecutan de inmediato sin solicitud. El historial de auditoría indica cuándo habría hecho falta una firma en el modo «advanced».",
  secondSignatures: "Segundas firmas",
  request: "Solicitud",
  actionAdminAPIRoute: "Acción (ruta de la API de administración)",
  tag1Value2Tag1Tag3NoValue4Tag3: "<tag1>{value2}</tag1> · <tag3>n.º {value4}</tag3>",
  status: "Estado",
  rejectedBy: "rechazada por",
  signedBy: "firmada por",
  executedValue1: "ejecutada {value1}",
  requestedBy: "Solicitada por",
  expiry: "Caducidad",
  actions: "Acciones",
  sign: "Firmar",
  signThisRequest: "¿Firmar esta solicitud?",
  value1SigningAllowsTheRequesterToExecuteTheAction: (value1: string | number): string => `${value1}. La firma permite que quien hizo la solicitud ejecute la acción.`,
  sign2: "Firmar",
  reject: "Rechazar",
  execute: "Ejecutar",
  executeTheSignedRequest: "¿Ejecutar la solicitud firmada?",
  execute2: "Ejecutar",
  cancel: "Cancelar",
  request2: "Solicitud",
  status2: "Estado",
  requestedBy2: "Solicitada por",
  signBy: "Firmar antes de",
  actions2: "Acciones",
  secondSignatures2: "Segundas firmas",
  linkedRequest: "Solicitud vinculada",
  request3: "solicitud",
  requestsByStatus: "Solicitudes por estado",
  requests: "Solicitudes",
  requests2: "solicitudes",
  noRequests: "No hay solicitudes.",
};
