// The selection page texts in German. Same constants and keys as en.ts.
import { formatCount } from "../../i18n/format";

import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const SELECTION_TEXT: Messages<typeof en.SELECTION_TEXT> = {
selectionHint: "Das Gedächtnis erkennt Personen, Unternehmen und Projekte in Einträgen automatisch und übersieht möglicherweise etwas – suchen Sie im gesamten Gedächtnis nach dem Namen.",
meetingsHint: "Das sind Besprechungen, an denen die Person teilgenommen hat, ohne in den Einträgen der Besprechung erwähnt zu sein: Keine Aufgabe und keine Entscheidung nennt sie. Einträge, die sie erwähnen, finden Sie auf der Seite der Person.",
personRecordsLink: "Zu den Einträgen der Person",
 kinds: { meetings: "Besuchte Besprechungen", person: "Person", company: "Unternehmen", deal: "Geschäft", contact: "Kontakt", task: "Aufgabe", project: "Projekt", selection: "Auswahl" },
 count: (name: string, count: number, more: boolean, meetings: boolean): string => `${meetings ? `Besprechungen mit Teilnahme von „${name}“ ohne Erwähnung in den Einträgen` : `Einträge, in denen das Gedächtnis „${name}“ erkannt hat`}: ${more ? `mehr als ${formatCount(count)}` : formatCount(count)}`,
 meetingTitle: "Besuchte Besprechungen",
 meetingLine: (name: string, count: number): string => `Besprechungen mit Teilnahme von „${name}“ ohne Erwähnung in den Einträgen der Besprechung: ${formatCount(count)}.`,
 meetingLink: "Liste der Besprechungen öffnen",
 search: (name: string): string => `„${name}“ im gesamten Gedächtnis finden`,
};
