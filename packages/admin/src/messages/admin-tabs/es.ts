// Admin tabs in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const PEOPLE_TABS: Messages<typeof en.PEOPLE_TABS> = [{title: "Personas"},
    {title: "Departamentos"},
    {title: "Importación de personal"},
    {title: "Cuentas locales"}];

export const SERVICES_TABS: Messages<typeof en.SERVICES_TABS> = [{title: "Servicios"},
    {title: "Claves"},
    {title: "Emitir clave"}];

export const ROLES_TABS: Messages<typeof en.ROLES_TABS> = [{title: "Asignaciones"},
    {title: "Roles especiales"},
    {title: "Catálogo de roles"}];

export const UNPROCESSED_TABS: Messages<typeof en.UNPROCESSED_TABS> = [{title: "Registros"},
    {title: "Cambios de clase de datos"},
    {title: "Reintentar etapas con error"}];

export const SPACE_TABS: Messages<typeof en.SPACE_TABS> = [{title: "Integrantes"},
    {title: "Configuración"},
    {title: "Archivo"}];

export const ADMIN_PLANE_PAGES: Messages<typeof en.ADMIN_PLANE_PAGES> = [{title: "Llaves de seguridad WebAuthn"},
    {title: "Segundas firmas"},
    {title: "Anclas de confianza"},
    {title: "Preparación"},
    {title: "Modo de seguridad"},
    {title: "Administración"},
    {title: "Acceso de emergencia"},
    {title: "Alertas"},
    {title: "Envío del historial de auditoría"},
    {title: "Consentimientos en nombre de otra persona"},
    {title: "Segundo factor"}];

export const EDGE_EXPORT_TABS: Messages<typeof en.EDGE_EXPORT_TABS> = [{title: "Exportación al perímetro externo"},
    {title: "Canaries y parada automática"}];
