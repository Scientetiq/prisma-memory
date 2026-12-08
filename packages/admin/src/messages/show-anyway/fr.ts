// The "show anyway" confirmation texts in French. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  findingWhere: (record: number, extracted: number): string => [record ? `dans la fiche elle-même : ${record}` : "", extracted ? `dans les fiches qui en sont extraites : ${extracted}` : ""].filter(Boolean).join(" · "),
  neverReasons: (findings: readonly { kind: string; reason: string }[]): string => [...new Set(findings.map(n => n.kind === "never_open" ? text.neverOpenRule(n.reason) : n.reason))].join(", ") || text.informationThatCannotBeShownTo,

  finding: (reason: string, count: number, more: boolean): string => `${reason} : dans ${count} ${more ? "endroits ou plus" : pluralOf("fr", count, { one: "endroit", other: "endroits" })}`,
  audience: (names: readonly string[], other: number, people: number, total: number): string => {
    let who = names.length ? `membres ${names.length === 1 ? "de l’espace" : "des espaces"} ${names.map(n => `« ${n} »`).join(", ")}` : "";
    if (other > 0) who += `${who ? " et" : "membres de"} ${other} ${pluralOf("fr", other, { one: "autre espace", other: "autres espaces" })}`;
    if (people > 0) who = `${who || "vous"} et ${people} ${pluralOf("fr", people, { one: "autre personne", other: "autres personnes" })} avec un accès distinct`;
    const later = names.length + other > 0 ? ", et toute personne qui rejoindra ces espaces plus tard." : "";
    return `Toutes les personnes qui peuvent voir la fiche, et leurs agents IA : ${who || "vous"}, soit ${total} ${pluralOf("fr", total, { one: "personne", other: "personnes" })} actuellement${later}`;
  },

  neverOpenRule: (value0: string | number | null | undefined): string => `règle « ne jamais ouvrir » : ${value0}`,
  informationThatCannotBeShownTo: "informations qui ne peuvent pas être montrées aux agents",
  changed: "modifié",
  audienceChanged: "public modifié",
  noPermission: "aucun droit",
  disabled: "désactivé",
  newFinding: "nouvelle détection",
  neverOpen: "« ne jamais ouvrir »",
  other: "autre",
  onlyYou: "« vous seul »",
  personalAlsoVisibleToOthers: "personnel, visible aussi par d’autres",
  teams: "équipes",
  projects: "projets",
};
