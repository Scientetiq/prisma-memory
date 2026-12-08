// Administrator account identity messages in Spanish.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  noAdministratorLogin: "Falta el nombre de usuario de la cuenta de administración",
  noChangesThisLinkIsAlreadyInPlace: "Sin cambios: la vinculación ya existe",
  linkRemovedNobodyIsIdentifiedBehindValue1ExtendedAccess: (value1: string | number): string => `Vinculación eliminada: se desconoce quién usa la cuenta ${value1}. No se puede conceder acceso ampliado a toda la memoria`,
  value2OperatesValue1: (value1: string | number, value2: string | number): string => `${value2} usa la cuenta ${value1}`,
  profileLinkedToTheCompanyDirectory: "Perfil vinculado al directorio de la empresa",
  profileNotLinkedToTheDirectoryYetThisPerson: "El perfil aún no está vinculado al directorio: esta persona no ha iniciado sesión mediante AD ni mediante el proveedor de identidad",
  changeRecordedInTheAuditLog: "Cambio registrado en el historial de auditoría",
  notSavedValue1: (value1: string | number): string => `No se pudo guardar: ${value1}`,
  selectAPerson: "Selecciona una persona",
  startTypingASurnameOrEmailAndSelectA: "empieza a escribir un apellido o correo y selecciona una persona de la lista de sugerencias",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  extendedHelp: "El nivel 5 da acceso a toda la memoria de la empresa para hacer investigaciones. Debe confirmarlo alguien de la alta dirección. La persona que lo confirme debe ser distinta de quien usa la cuenta de administración.",
  administratorIdentity: "Acceso de administración",
  administratorIdentity2: "Acceso de administración",
  operatorLead: "La cuenta de administración local es una cuenta del panel. Identifica aquí a la persona que la usa. Para conceder acceso ampliado a toda la memoria (nivel 5), primero hay que identificar a esa persona.",
  whatIsLevel5: "¿Qué es el nivel 5?",
  administrators: "cuentas de administración",
  noActiveLocalAdministrators: "No hay cuentas de administración locales activas.",
  lastPanelSignInValue1: "Último inicio de sesión en el panel: {value1}",
  noPanelSignInsYet: "Aún no hay inicios de sesión en el panel",
  unlinkedNotice: "Se desconoce quién usa la cuenta <tag1>{value2}</tag1>: no se puede conceder acceso ampliado a toda la memoria (nivel 5). Selecciona tu perfil abajo. Si no aparece entre las sugerencias, aún no se ha creado. Se crea al iniciar sesión por primera vez en el portal (<tag4>configurar el inicio de sesión con el directorio</tag4> o <tag5>inicio de sesión único (SSO)</tag5>) o al hacer una <tag6>importación de la tabla organizativa</tag6>.",
  person: "Persona",
  department: "Departamento",
  status: "Estado",
  active: "activa",
  inactive: "inactiva",
  fromTheCompanyDirectory: "del directorio de la empresa",
  notLinkedToTheDirectory: "sin vinculación con el directorio",
  level5CanBeGranted: "se puede conceder el nivel 5",
  level5Unavailable: "nivel 5 no disponible",
  thePersonOperatingThisAdministratorAccountIsInactiveDismissed: "La persona que usa esta cuenta de administración está inactiva (por despido o por desactivación al importar la tabla organizativa). Selecciona una persona activa.",
  changePerson: "Cambiar persona",
  link: "Vincular",
  saving: "Guardando…",
  person2: "Persona",
  surnameFirstNameOrEmail: "apellido, nombre o correo",
  tag1PersonTag1Value2Tag3StartTypingASurname: "<tag1>Persona</tag1>{value2}<tag3>Empieza a escribir un apellido o correo, por ejemplo person@example.com, y selecciona una persona de la lista de sugerencias. Solo se pueden seleccionar personas activas y con un perfil real. Cada persona puede usar una sola cuenta de administración.</tag3>",
  unlink: "Desvincular",
  unlinkConfirm: (administrator: string, person: string): string => `¿Desvincular la cuenta ${administrator} de ${person}? El acceso ampliado a toda la memoria (nivel 5) dejará de estar disponible.`,
};
