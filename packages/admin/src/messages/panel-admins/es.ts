// The administrators page in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const ROLE_TITLES: Messages<typeof en.ROLE_TITLES> = { memory_admin: "administración de la memoria", security_auditor: "auditoría de seguridad" };

export const METHOD_TITLES: Messages<typeof en.METHOD_TITLES> = {
    sso_webauthn: "inicio de sesión único (SSO) y llave de seguridad", sso: "inicio de sesión único (SSO)", sso_breakglass: "inicio de sesión único (SSO), acceso de emergencia", local: "admin@local", local_breakglass: "admin@local, acceso de emergencia",
    tool: "sesión de herramientas",
};

export const TEXT: Messages<typeof en.TEXT> = {
  since: "desde {date}",
  administrators: "Administración",
  neverSignedIn: "sin inicios de sesión",
  lastSignIn: "Último inicio de sesión",
  login: "Nombre de usuario",
  lastSignIn2: "Último inicio de sesión",
  login2: "Nombre de usuario",
  noLocalAccounts: "No hay cuentas locales.",
  adminLocalSignsInWithAPassword: "Con admin@local se inicia sesión con contraseña. En el modo «advanced», solo se puede iniciar sesión durante un periodo de acceso de emergencia.",
  localAccounts: "Cuentas locales",
  neverSignedIn2: "sin inicios de sesión",
  lastSignIn3: "Último inicio de sesión",
  noKeys: "sin llaves",
  boundToADevice: "vinculadas a un dispositivo: {value1}",
  keys: "Llaves",
  role: "Rol",
  person: "Persona",
  lastSignIn4: "Último inicio de sesión",
  keys2: "Llaves",
  role2: "Rol",
  person2: "Persona",
  noRoleAssignmentsThePanelIsAccessed: "No hay roles asignados. Se accede al panel de administración con admin@local.",
  assignOrRemoveARoleInRoles: "Asigna o quita roles en <link1>Roles</link1>. Gestiona las llaves en <link2>Llaves de seguridad WebAuthn</link2>.",
  byRoleAssignment: "Por rol asignado",
  listOfAdministrators: "lista de personas con acceso de administración",
  currentMemoryAdministratorsAndSecurityAuditorsTheir: "Personas con rol de administración de la memoria o de auditoría de seguridad, sus llaves de seguridad y su último inicio de sesión. El modo «advanced» requiere al menos dos personas con rol de administración de la memoria y llaves vinculadas a un dispositivo. De otro modo, no se pueden reunir las dos firmas necesarias para volver al modo «basic».",
  administrators2: "Administración",
};
