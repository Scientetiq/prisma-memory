// Initial setup in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const TEXT: Messages<typeof en.TEXT> = {
  thisKeyIsShownOnceAndIs: "Esta clave se muestra una sola vez y no se guarda en ningún sitio. Cópiala ahora a tu almacén de secretos. Cuando salgas de esta página, solo podrás revocarla y emitir otra.",
  instanceSystemKey: "Clave de sistema de la instancia",
  administratorCreated: (value1: string | number | null | undefined): string => `Cuenta de administración creada: ${value1}`,
  theAdministratorWasCreatedButTheGateway: "Se creó la cuenta de administración, pero la puerta de enlace no devolvió una clave de sistema. Emite una nueva en «Servicios y claves».",
  theGatewayIsNotResponding: "La puerta de enlace no responde",
  thePasswordsDoNotMatch: "Las contraseñas no coinciden",
  thePasswordMustBeAtLeastCharacters: (value1: string | number | null | undefined): string => `Longitud mínima de la contraseña en caracteres: ${value1}`,
  enterTheAdministratorSLogin: "Introduce el nombre de usuario de la cuenta de administración",
  javascriptMustBeEnabledForInitialSetup: "JavaScript debe estar activado para la configuración inicial.",
  createAdministrator: "Crear cuenta de administración",
  creating: "Creando…",
  thePasswordsDoNotMatch2: "Las contraseñas no coinciden",
  repeatPassword: "Repetir contraseña",
  atLeastCharacters: (value1: string | number | null | undefined): string => `Longitud mínima en caracteres: ${value1}.`,
  password: "Contraseña",
  forExampleYourWorkEmailNotCase: "Por ejemplo, tu correo de trabajo. No se distinguen mayúsculas y minúsculas.",
  administratorLogin: "Nombre de usuario de administración",
  setupCode: "Código de configuración",
  keySavedGoToSignIn: "Clave guardada. Ir al inicio de sesión",
  theSystemKeyAutomatesTheAdminAPI: "La clave de sistema automatiza la API de administración, incluida la carga de la tabla organizativa y la emisión de claves de servicio. Inicia sesión en el panel de administración con un nombre de usuario y una contraseña.",
  saveTheSystemKeyToFinish: "<strong1>{value1}.</strong1> Guarda la clave de sistema para terminar.",
  firstRun: "Configuración inicial",
  thisInstanceHasNoAdministratorYetCreate: "Esta instancia aún no tiene ninguna cuenta de administración. Crea aquí la primera cuenta local de administración. Las credenciales no se guardan en los archivos del proyecto ni en variables de entorno. Una vez creada la cuenta, la puerta de enlace muestra la clave de sistema de la instancia una sola vez.",
  firstRun2: "Configuración inicial",
  adminPanel: "panel de administración",
};
