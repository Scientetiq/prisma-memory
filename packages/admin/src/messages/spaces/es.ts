// Space labels in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const spaces: Messages<typeof en.spaces> = {
  personalAndCompanyWide: "Espacios personales y de la empresa",
  departmentAndTeams: "Departamento y equipos",
  projects: "Proyectos",
  myTeam: "Mi equipo",
  myTeams: "Mis equipos",
};

export const MONTHS: Messages<typeof en.MONTHS> = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"] as const;

export const PROJECT_TAB_TITLES: Messages<typeof en.PROJECT_TAB_TITLES> = { overview: "Visión general", records: "Registros", members: "Integrantes", repo: "Para desarrollo", settings: "Configuración" };
