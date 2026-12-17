// The emergency access panel in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const REASONS: Messages<typeof en.REASONS> = {
    keys_lost: "pérdida de llaves de seguridad", sso_down: "proveedor de identidad no disponible", directory_down: "directorio no disponible", incident: "incidente", drill: "simulacro",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  emergencyAccess: "Acceso de emergencia",
  emergencyAccess2: "Acceso de emergencia",
  openAnEmergencyAccessWindowOnTheVMFrom: "El acceso de emergencia requiere una instalación configurada para ello. El script deploy/bin/memory-admin no puede abrir un periodo de acceso de emergencia si admin.bastion_cidrs está definido o las anclas están en vigor. Si el acceso de emergencia está configurado y la llamada supera la comprobación de la dirección de origen, la sintaxis es memory-admin breakglass open --reason <reason>; <reason> es uno de los valores keys_lost, sso_down, directory_down, incident, drill. Cada persona depositaria introduce por turno su mitad de la clave. Mientras dure el acceso de emergencia, solo se permite iniciar sesión sin una llave de seguridad para leer y realizar acciones que restrinjan el acceso. Estas sesiones no pueden aportar una segunda firma. La duración máxima la define admin.breakglass_max_hours (hasta 2 horas). Al cerrar el acceso de emergencia se revocan todas sus sesiones.",
  emergencyAccessStatus: "estado del acceso de emergencia",
  window: "Periodo",
  tag1WindowOpenTag1Value2: "<tag1>Acceso de emergencia abierto</tag1>{value2}.",
  closesAutomaticallyValue1ToCloseItEarlierRunMemory: "Cierre automático: {value1}. Para cerrar el acceso antes, ejecuta memory-admin breakglass close en el servidor.",
  windowClosed: "Acceso de emergencia cerrado.",
};
