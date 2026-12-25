// System checks in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const CHECK_LINKS: Messages<typeof en.CHECK_LINKS> = {
  settings: {label: "Configuración"},
  origin_allowlist: {label: "Configuración"},
  t1_gate: {label: "Configuración"},
  platform: {label: "Configuración"},
  models: {label: "Configuración"},
  embedder: {label: "Configuración"},
  storage: {label: "Configuración"},
  test_hooks: {label: "Configuración"},
  ldap: {label: "Inicio de sesión y LDAP"},
  oidc: {label: "Inicio de sesión único (SSO)"},
  smtp: {label: "Correo"},
  oauth: {label: "Configuración"},
  group_sync: {label: "vinculaciones de grupos en el informe"},
  open_check: {label: "comprobación previa a la apertura"},
  llm: {label: "Procesamiento"},
  converter: {label: "Procesamiento"},
  edge_export: {label: "Exportación al perímetro externo"},
  class_consistency: {label: "cambios de clase de datos"},
  external_channel: {label: "Configuración"},
  alert_channel: {label: "Alertas"},
  fts_index: {label: "Idioma de la búsqueda por palabras clave"}
};

export const CHECK_EFFECTS: Messages<typeof en.CHECK_EFFECTS> = {
    platform: "las etapas de procesamiento que necesitan el modelo esperan el próximo intento",
    models: "las etapas de procesamiento que necesitan un modelo esperan a que haya conexión o cuota disponible",
    embedder: "los registros nuevos no se preparan para la búsqueda semántica",
    storage: "los archivos originales no se guardan ni están disponibles para su descarga",
    llm: "las peticiones a los modelos están en pausa o en cola",
    converter: "los documentos que necesitan el conversor externo pueden retrasarse",
    edge_export: "la exportación al perímetro externo se detuvo automáticamente: el perímetro externo no recibe registros",
    ldap: "el inicio de sesión con la cuenta de la empresa no está disponible",
    oidc: "el inicio de sesión mediante el proveedor de identidad no está disponible",
    smtp: "no se envían correos electrónicos",
    group_sync: "la pertenencia a grupos del directorio no se sincroniza con los espacios",
    test_hooks: "los mecanismos para pruebas de aceptación están activados",
    open_check: "no se comprueban los registros abiertos",
    class_consistency: "quedan cambios de clase de datos sin completar",
    origin_allowlist: "la protección contra la suplantación del origen del navegador se ha debilitado",
    t1_gate: "no se pueden usar algunos modelos",
};

export const text: Messages<typeof en.text> = {
  off: "sin activar",
  offDetail: (detail: string): string => `sin activar: ${detail}`,
  versionUnknown: "versión desconocida",
  version: (value: string): string => `versión ${value}`,
  banner: (parts: readonly string[]): string => {
    if (!parts.length) return "Algunas comprobaciones fallaron. Consulta los detalles en «Visión general».";
    const text = parts.join("; ");
    return `${text[0]!.toUpperCase()}${text.slice(1)}. Todo lo demás funciona.`;
  },
};
