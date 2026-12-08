// Report contents in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const tocText: Messages<typeof en.tocText> = {
  processing: "Procesamiento",
  byRecordType: "Por tipo de registro",
  nightProcessing: "Procesamiento nocturno",
  quoteVerifier: "Verificación de citas",
  projectLinks: "Enlaces de proyectos",
  occurredAtTimesSavedBeforeTheFix: "Horas guardadas en «Cuándo ocurrió» antes de la corrección",
  searchAndAdoption: "Búsqueda y adopción",
  weeklySearchQuality: "Calidad semanal de la búsqueda",
  adoption: "Adopción",
  accessAndRoles: "Acceso y roles",
  broadRoleAssignments: "Asignaciones de roles de amplio alcance",
  accessOnBehalfOfPeople: "Acceso en nombre de personas",
  extendedAccessAndOpenRecords: "Acceso ampliado y registros abiertos",
  keyProgramAndReportedClient: "Aplicación de la clave y cliente declarado",
  aDGroupBindings: "Vinculaciones con grupos de AD",
  aDGroupSync: "Sincronización de grupos de AD",
  openCheck: "Comprobación previa a la apertura",
  openCheck2: "Comprobación previa a la apertura",
  companyKnowledgeCuratorReview: "Revisión de Conocimiento de la empresa",
  spaceNamesWithFindings: "Nombres de espacios con detecciones",
  spaces: "Espacios",
  newSpaces: "Espacios nuevos",
  spacesWithoutAnActiveOwner: "Espacios sin titular en activo",
  departmentsWithoutAnActiveHead: "Departamentos sin jefatura en activo",
  departedEmployees: "Personas que dejaron la empresa",
  departedEmployeesWithoutACustodian: "Personas que dejaron la empresa y cuyos registros carecen de persona depositaria",
  custodiansAssignedOutsideTheOrgTable: "Personas depositarias asignadas fuera de la tabla organizativa",
  meetingsNotTransferringToTheCustodian: "Reuniones que no se transfieren a la persona depositaria",
  custodianIsTheMemoryAdministrator: "Custodia a cargo de la administración de la memoria",
  backups: "Copias de seguridad",
  serverBackups: "Copias de seguridad del servidor",
  testData: "Datos de prueba",
  testLeftovers: "Restos de pruebas",
  permanentTestCleanup: "Eliminación definitiva de datos de prueba",
  needsAction: (value1: string | number): string => `requiere intervención (${value1})`,
  allClear: "sin incidencias",
  countsAllAccountsIncludingTestAccounts: "El recuento incluye todas las cuentas, incluidas las de prueba.",
  countsAllAccountsIncludingTestAccountsAs: "El recuento incluye todas las cuentas, incluidas las de prueba, según lo indicado en la URL de la página.",
  countsEmployeesExcludingTestAccountsAndRole: "El recuento del personal excluye las cuentas de prueba y las vistas previas de roles.",
};

export const REPORT_TOC_TEXT: Messages<typeof en.REPORT_TOC_TEXT> = {
  funnelEmptyCatalog: "Aún no se ha cargado el directorio del personal. Las etapas de adopción se calcularán después de cargar la tabla organizativa o de que el personal inicie sesión por primera vez.",
};
