// The workspace home page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  aiAgent: "KI-Agent",
  isConnected: (value0: string | number | null | undefined): string => `${value0} ist verbunden`,
  andAreConnected: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0} und ${value1} sind verbunden`,
  andMoreAreConnected: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0} und ${value1} weitere sind verbunden`,
  text: "Text",
  images: "Bilder",
  csvTables: "CSV-Tabellen",
  upToMb: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0} · bis ${value1} MB`,
  materialsLead: (t: { name: string; personal: boolean; defaultClass: "open" | "closed"; org?: boolean } | null, show: string): string => { const head = "Laden Sie Dokumente hoch und schreiben Sie Notizen"; if (!t) return `${head}.`; if (t.personal) return t.defaultClass === "closed" ? `${head}. Neue Einträge sehen nur Sie; auf der Seite eines Eintrags können Sie ihn KI-Agenten zeigen: „${show}“.` : `${head}. Neue Einträge sehen Sie und Ihre KI-Agenten.`; const who = t.org ? "alle im Unternehmen" : `die Mitglieder von „${t.name}“`; return t.defaultClass === "closed" ? `${head} – ${who} können sie sehen, KI-Agenten nicht.` : `${head} – ${who} und deren KI-Agenten können sie sehen.`; },
};


export const HOME_TEXT: Messages<typeof en.HOME_TEXT> = {
  materialsTitle: "Meine Einträge",
  allMaterials: "Alle Einträge",
  spacesTitle: "Bereiche und Projekte",
  allSpaces: "Alle Bereiche und Projekte",
  emptyMine: "Hier erscheinen Ihre Dokumente und Notizen.",
  emptyMineSub: "Laden Sie eine Datei hoch oder schreiben Sie einen Gedanken auf – das Gedächtnis findet ihn, wenn Sie ihn brauchen.",

  transcripts: "Die Aufzeichnung einer Besprechung hochgeladen? Der Arbeitsplatz bietet an, sie als Besprechung zu speichern.",
  saveTo: "Speicherort:",
};
