// Admin notices in Spanish. Same constants and keys as en.ts.
import { formatCount } from "../../i18n/format";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const ATTENTION_TEXT: Messages<typeof en.ATTENTION_TEXT> = {
  report: "informe",
  noLogin: "No hay ningún método de inicio de sesión configurado. No se puede acceder al portal",
  ldap: "Inicio de sesión y LDAP",
  sso: "Inicio de sesión único (SSO)",
  missing: (missing: readonly string[]): string => `Faltan ajustes obligatorios (${missing.length}): ${missing.join(", ")}`,
  groupBinds: "vinculaciones de grupos en el informe",
  groupSyncFailed: "No se pudieron sincronizar los grupos del directorio. El directorio no respondió y se mantuvo la pertenencia a los grupos",
  operator: (u: { login: string; person: string | null }): string => `${u.person ? `La cuenta de ${u.login} está vinculada a una persona inactiva` : `La cuenta de ${u.login} no está vinculada a ninguna persona`}: no se puede conceder acceso ampliado a toda la memoria (nivel 5)`,
  assign: "asignar",
  orgNoOwner: "«Conocimiento de la empresa» no tiene titular. No es posible eliminar ni mover sus registros",
  assignSpaces: "asignar en «Espacios»",
  leftoversFailed: "La limpieza de datos de prueba se detuvo por un error. La eliminación y el archivado quedan en pausa",
  deletion: (count: number): string => `Reuniones que las personas participantes han solicitado eliminar: ${formatCount(count)}`,
  deletionRequests: "solicitudes de eliminación",
  openNew: (openNew: number): string => `Nuevos espacios abiertos en las últimas 24 horas: ${formatCount(openNew)}. Los agentes en la nube de quienes participan pueden leer los registros de esos espacios`,
  orphans: (orphans: number): string => `Espacios sin titular en activo: ${formatCount(orphans)}. La persona titular dejó la empresa o se desactivó su cuenta. Asigna una nueva titularidad`,
  noHead: (noHead: number): string => `Departamentos sin jefatura activa ni titularidad asignada: ${formatCount(noHead)}. Por ahora, solo la administración de la memoria puede gestionar sus espacios. Indica las jefaturas en la lista de personal o asigna titulares a los espacios`,
  staleTest: (staleTest: number): string => `Cuentas de prueba activas desde hace más de un día: ${formatCount(staleTest)}. Una prueba terminó sin eliminar los datos que generó. Desactiva cada cuenta desde la página de la persona`,
  testPeople: "Personas: cuentas de prueba",
  keptTest: (keptTest: number): string => `Espacios de prueba que siguen activos: ${formatCount(keptTest)}. Hay colegas o algún servicio que los usan. Decide qué hacer con esos espacios`,
  markedStaff: (markedStaff: number): string => `Personas marcadas como cuentas de prueba con una dirección que no es de prueba: ${formatCount(markedStaff)}. Comprueba si esas personas forman parte de la empresa`,
  failedCheck: (title: string, detail: string): string => `No se superó la comprobación «${title}»${detail ? `: ${detail}` : ""}`,
};
