// Administration session messages in Spanish.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const adminSessions: Messages<typeof en.adminSessions> = {
  signOut: "Cerrar todas las sesiones", pending: "Cerrando sesiones…",
  question: "¿Cerrar sesión en este y en todos los demás dispositivos?",
  acknowledge: "Entiendo que se cerrarán todas mis sesiones del panel, incluida esta.",
  confirm: "Confirma el cierre de estas sesiones.",
  failed: "No se pudo confirmar el cierre de las sesiones. Inténtalo de nuevo.",
  cancel: "Cancelar", ended: "Sesión cerrada.", end: "Cerrar sesión", endQuestion: "¿Cerrar esta sesión de administración?",
  endAcknowledge: "Entiendo que se cerrarán esta sesión y sus sesiones de herramientas.",
  invalid: "Actualiza la lista y elige una sesión.", denied: "Solo la administración de la memoria puede cerrar otra sesión.",
  title: "Sesiones de administración", hint: "Sesiones activas en el panel. Al cerrar una sesión se cierran también sus sesiones de herramientas. Cerrar una sesión de otra persona de administración genera una alerta de gravedad alta.",
  empty: "No hay sesiones activas.", loadFailed: "No se pudieron cargar las sesiones de administración. Actualiza la página para reintentar.",
  listenerRequired: "La lista de sesiones requiere un punto de escucha de administración independiente.",
  truncated: "Hay más sesiones activas de las que caben en esta lista. Limita la lista a una sola persona de administración.",
  owner: "Persona de administración", started: "Inicio", seen: "Última actividad", expires: "Caducidad", address: "Dirección del cliente", method: "Método de inicio de sesión", action: "Acción",
  current: "Esta sesión", tool: "Sesión de herramientas", breakglass: "Acceso de emergencia", unknown: "Se desconoce",
  filter: "Filtrar", all: "Toda la administración",
  methods: { sso: "Inicio de sesión único (SSO)", sso_webauthn: "Inicio de sesión único y llave de seguridad", sso_breakglass: "Inicio de sesión único, acceso de emergencia", local: "Contraseña", local_breakglass: "Contraseña, acceso de emergencia", tool: "Sesión de herramientas" },
};
