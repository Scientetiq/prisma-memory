// German texts of the personal morning note e-mail (table ../morning-note.ts). The counting phrases and "Seit …" are the
// words of the workspace card (admin area ws-morning-note/de.ts): the mail and the card use the same phrases.
import { overlay } from "../../i18n-overlay.ts";
import type { MORNING_NOTE } from "../morning-note.ts";

export default overlay<typeof MORNING_NOTE>()({
  subjectMeetings: {
    one: "{product}: Ihre Morgennotiz — {count} Besprechung zusammengefasst",
    other: "{product}: Ihre Morgennotiz — {count} Besprechungen zusammengefasst",
  },
  subjectDocuments: {
    one: "{product}: Ihre Morgennotiz — {count} Dokument verarbeitet",
    other: "{product}: Ihre Morgennotiz — {count} Dokumente verarbeitet",
  },
  subjectFailed: {
    one: "{product}: Ihre Morgennotiz — {count} Dokument konnte nicht verarbeitet werden",
    other: "{product}: Ihre Morgennotiz — {count} Dokumente konnten nicht verarbeitet werden",
  },
  subjectWaiting: {
    one: "{product}: Ihre Morgennotiz — {count} Sache wartet auf Sie",
    other: "{product}: Ihre Morgennotiz — {count} Sachen warten auf Sie",
  },
  greetingName: "Guten Morgen, {name}.",
  greetingPlain: "Guten Morgen.",
  since: "Seit {weekday} {time} Uhr:",
  meetings: {
    one: "{count} Besprechung zusammengefasst",
    other: "{count} Besprechungen zusammengefasst",
  },
  eventsDecision: { one: "{count} Entscheidung", other: "{count} Entscheidungen" },
  eventsAction: { one: "{count} Aufgabe", other: "{count} Aufgaben" },
  eventsQuestionRisk: {
    one: "{count} offene Frage oder ein offenes Risiko",
    other: "{count} offene Fragen und Risiken",
  },
  eventsFact: { one: "{count} Fakt", other: "{count} Fakten" },
  documentsProcessed: { one: "{count} Dokument verarbeitet", other: "{count} Dokumente verarbeitet" },
  documentsFailed: {
    one: "{count} Dokument konnte nicht verarbeitet werden",
    other: "{count} Dokumente konnten nicht verarbeitet werden",
  },
  waiting: "Wartet auf Sie: {list}",
  waitingPlans: { one: "{count} Sammeländerung zum Anwenden", other: "{count} Sammeländerungen zum Anwenden" },
  waitingDeletion: {
    one: "{count} Antrag, Ihre Besprechung zu löschen",
    other: "{count} Anträge, Ihre Besprechungen zu löschen",
  },
  waitingHeld: {
    one: "{count} Eintrag, den die Prüfung auf Geheimnisse verborgen hält",
    other: "{count} Einträge, die die Prüfung auf Geheimnisse verborgen hält",
  },
  waitingKeys: {
    one: "{count} Agentenschlüssel läuft bald ab",
    other: "{count} Agentenschlüssel laufen bald ab",
  },
  lineLink: "- {text} — {url}",
  linePlain: "- {text}",
  footer: "Titel und Text sind in dieser E-Mail nicht enthalten.",
  offLink: "Notiz ausschalten: {url} (Karte „Morgennotiz“).",
  offPlain: "Notiz am Arbeitsplatz ausschalten: Karte „Morgennotiz“ in der Übersicht.",
  weekdaySince1: "Montag",
  weekdaySince2: "Dienstag",
  weekdaySince3: "Mittwoch",
  weekdaySince4: "Donnerstag",
  weekdaySince5: "Freitag",
  weekdaySince6: "Samstag",
  weekdaySince7: "Sonntag",
});
