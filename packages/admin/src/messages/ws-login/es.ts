// The workspace sign-in page in Spanish. Same constants and keys as en.ts.
import { productName } from "../../i18n/brand";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const LOGIN_PAGE_PLAIN: Messages<typeof en.LOGIN_PAGE_PLAIN> = {
    get lead() { return `Inicia sesión como lo haces en tu equipo o en el correo de la empresa. ${productName()} no guarda tu contraseña.`; },
    get down() { return `${productName()} no está disponible temporalmente. Inténtalo de nuevo en unos minutos.`; },
    off: "El inicio de sesión en el portal aún no está activado.",
    offAdmin: "La administración de la memoria puede activarlo desde «Inicio de sesión y LDAP» o «Inicio de sesión único (OpenID Connect)» en el panel. Hasta entonces, nadie podrá iniciar sesión en el portal. La opción «Ver como» del panel permite ver el portal tal como lo ven el personal y las jefaturas.",
    help: "¿Problemas para iniciar sesión?",
    get helpPassword() { return `Usa el mismo nombre de usuario y la misma contraseña que en tu equipo. ${productName()} no guarda ni cambia contraseñas. Si olvidaste la contraseña o el sistema no la acepta, ponte en contacto con el soporte técnico habitual de tu empresa para cambiarla.`; },
    helpAccess: "Si tu contraseña es correcta pero la memoria indica que no tienes acceso, tu cuenta no pertenece al grupo de acceso a la memoria.",
    get helpSso() { return `Usa el botón «Usar el inicio de sesión único de la empresa»: abre la página de inicio de sesión de tu empresa. ${productName()} no guarda ni cambia contraseñas. Si el inicio de sesión de tu empresa no funciona, ponte en contacto con el soporte técnico habitual de tu empresa.`; },
    helpAccessSso: "Si el inicio de sesión de tu empresa funciona pero la memoria indica que no tienes acceso, tu cuenta no pertenece al grupo de acceso a la memoria.",
    details: "Detalles para la administración",
    admin: "Administración: inicio de sesión en el panel",
    fresh: "Para activar el acceso externo, inicia sesión de nuevo. Se te pedirá la contraseña aunque ya tengas la sesión iniciada.",
} as const;

export const TEXT: Messages<typeof en.TEXT> = {
  enterYourLoginAndPassword: "Introduce tu nombre de usuario y tu contraseña",
  refreshPage: "Actualizar página",
  code: " (código {value1})",
  theSignInPageIsOutOf: "<strong1>La página de inicio de sesión está desactualizada o no se pudo abrir.</strong1> Es posible que el servicio se haya actualizado mientras la página estaba abierta. Recarga por completo (Ctrl+F5 o, en Mac, Cmd+Mayús+R) e inicia sesión de nuevo. Si vuelve a ocurrir, avisa a la administración de la memoria{value1}.",
  workspaceSignIn: "Inicio de sesión en el portal",
  signIn: "Iniciar sesión",
  signingIn: "Iniciando sesión…",
  detailsForAdministrators: "Detalles para la administración",
  password: "Contraseña",
  login: "Nombre de usuario",
  signIn2: "Inicio de sesión",
  or: "o",
  youHaveSignedOutYourAgentsKeys: "Has cerrado la sesión. Las claves de tus agentes siguen activas.{value1}",
  allYourWorkspaceSessionsHaveEndedHere: "Se han cerrado todas tus sesiones del portal, aquí y en otros dispositivos. Las claves de tus agentes siguen activas.{value1}",
  workspaceSignIn2: "Inicio de sesión en el portal",
  workspace: "portal",
  exampleCom: "example.com",
  orUser: (value1: string | number | null | undefined): string => ` o ${value1}\\user`,
  userUserAsYouSignInTo: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `user, user@${value1}${value2} (como al iniciar sesión en tu equipo)`,
};
