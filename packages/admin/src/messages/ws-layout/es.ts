// Workspace layout in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const layoutText: Messages<typeof en.layoutText> = {
  manager: "jefatura",
  employee: "personal",
  leavePreview: "Salir de la vista previa",
  workspace: "Portal",
  yourAgentConnectionExpiresSoonCheck: "<tag0>La conexión de tu agente caduca pronto.</tag0> Consulta la fecha de caducidad y los pasos para iniciar sesión en <tag1>«Conectar un agente»</tag1>. ",
  yourAgentKeyExpiresSoon: "La clave de tu agente caduca pronto",
  yourAgentKeysExpireSoon: (value0: string | number | null | undefined): string => `Las claves de tus agentes caducan pronto (${value0})`,
  validThrough: "{value0}«{value1}» (caducidad: <tag0/>)",
  keysCannotBeExtendedIssueA: "Las claves no se pueden prorrogar. Emite una nueva en <tag0>«Claves y agentes»</tag0> y sustituye la anterior en el agente.",
  preview: "vista previa",
  signOutOfTheWorkspace: "Cerrar sesión en el portal",
  ifThisContinuesContactTheAdministrator: "<tag0>{value0}</tag0> Si el problema persiste, consulta con la administración. <tag1/><tag2/>",
};
