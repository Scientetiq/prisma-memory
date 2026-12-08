// The "show anyway" finding texts in German. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  findingWhere: (record: number, extracted: number): string => [record ? `im Eintrag selbst: ${record}` : "", extracted ? `in daraus entnommenen Einträgen: ${extracted}` : ""].filter(Boolean).join(" · "),
  neverReasons: (findings: readonly { kind: string; reason: string }[]): string => [...new Set(findings.map(n => n.kind === "never_open" ? text.neverOpenRule(n.reason) : n.reason))].join(", ") || text.informationThatCannotBeShownTo,

  finding: (reason: string, count: number, more: boolean): string => `${reason} – ${more ? `an ${count} oder mehr Stellen` : pluralOf("de", count, { one: `an ${count} Stelle`, other: `an ${count} Stellen` })}`,
  audience: (names: readonly string[], other: number, people: number, total: number): string => {
    let who = names.length ? `Mitglieder ${pluralOf("de", names.length, { one: "des Bereichs", other: "der Bereiche" })} ${names.map(n => `„${n}“`).join(", ")}` : "";
    if (other > 0) who += who
      ? ` und ${pluralOf("de", other, { one: "eines weiteren Bereichs", other: `${other} weiterer Bereiche` })}`
      : `Mitglieder von ${pluralOf("de", other, { one: "einem weiteren Bereich", other: `${other} weiteren Bereichen` })}`;
    if (people > 0) who = `${who || "Sie"} und ${pluralOf("de", people, { one: `${people} weitere Person`, other: `${people} weitere Personen` })} mit gesondertem Zugriff`;
    const later = names.length + other > 0 ? ", dazu alle, die diesen Bereichen später beitreten." : "";
    return `Alle, die den Eintrag sehen können, und ihre KI-Agenten: ${who || "Sie"} – derzeit ${pluralOf("de", total, { one: `${total} Person`, other: `${total} Personen` })}${later}`;
  },

  neverOpenRule: (value0: string | number | null | undefined): string => `Regel „nie offen“: ${value0}`,
  informationThatCannotBeShownTo: "Informationen, die Agenten nicht gezeigt werden dürfen",
  changed: "geändert",
  audienceChanged: "Empfängerkreis geändert",
  noPermission: "keine Berechtigung",
  disabled: "ausgeschaltet",
  newFinding: "neuer Fund",
  neverOpen: "„nie offen“",
  other: "andere",
  onlyYou: "„nur Sie“",
  personalAlsoVisibleToOthers: "persönlich, auch für andere sichtbar",
  teams: "Teams",
  projects: "Projekte",
};
