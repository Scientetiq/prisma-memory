// Consent to show records to agents in Spanish. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  findingWhere: (record: number, extracted: number): string => [record ? `en el propio registro: ${record}` : "", extracted ? `en registros extraídos de él: ${extracted}` : ""].filter(Boolean).join(" · "),
  neverReasons: (findings: readonly { kind: string; reason: string }[]): string => [...new Set(findings.map(n => n.kind === "never_open" ? text.neverOpenRule(n.reason) : n.reason))].join(", ") || text.informationThatCannotBeShownTo,

  finding: (reason: string, count: number, more: boolean): string => `${reason}: en ${count} ${more ? "o más lugares" : pluralOf("es", count, { one: "lugar", other: "lugares" })}`,
  audience: (names: readonly string[], other: number, people: number, total: number): string => {
    let who = names.length ? `integrantes ${pluralOf("es", names.length, { one: "del espacio", other: "de los espacios" })} ${names.map(n => `«${n}»`).join(", ")}` : "";
    if (other > 0) who += `${who ? " y" : "integrantes de"} ${other} ${pluralOf("es", other, { one: "espacio más", other: "espacios más" })}`;
    if (people > 0) who = `${who || "tú"} y ${people} ${pluralOf("es", people, { one: "persona más con acceso independiente", other: "personas más con acceso independiente" })}`;
    const later = names.length + other > 0 ? ". También se incluirá a quienes se incorporen más adelante a esos espacios." : "";
    return `Podrán ver el registro las personas con acceso y sus agentes de IA: ${who || "tú"} (actualmente ${total} ${pluralOf("es", total, { one: "persona", other: "personas" })})${later}`;
  },

  neverOpenRule: (value0: string | number | null | undefined): string => `Regla «No abrir nunca»: ${value0}`,
  informationThatCannotBeShownTo: "información que no se puede mostrar a los agentes",
  changed: "hubo cambios",
  audienceChanged: "cambió el público",
  noPermission: "sin permiso",
  disabled: "función desactivada",
  newFinding: "nueva detección",
  neverOpen: "«No abrir nunca»",
  other: "otro tipo",
  onlyYou: "«Solo tú»",
  personalAlsoVisibleToOthers: "personal y también visible para otras personas",
  teams: "equipos",
  projects: "proyectos",
};
