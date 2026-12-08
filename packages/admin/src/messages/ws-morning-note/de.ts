// German texts of the morning note card on the workspace Overview. Same constants and keys as en.ts.
import { pluralOf, type Messages } from "../../i18n/core";
import type * as en from "./en";

export const cardText: Messages<typeof en.cardText> = {
  title: "Morgennotiz",
  since: "Seit {weekday} {time} Uhr",

  meetings: (n: number): string => pluralOf("de", n, { one: "{n} Besprechung zusammengefasst", other: "{n} Besprechungen zusammengefasst" }),
  "events.decision": (n: number): string => pluralOf("de", n, { one: "{n} Entscheidung", other: "{n} Entscheidungen" }),
  "events.action": (n: number): string => pluralOf("de", n, { one: "{n} Aufgabe", other: "{n} Aufgaben" }),
  "events.question_risk": (n: number): string => pluralOf("de", n, { one: "{n} offene Frage oder ein offenes Risiko", other: "{n} offene Fragen und Risiken" }),
  "events.fact": (n: number): string => pluralOf("de", n, { one: "{n} Fakt", other: "{n} Fakten" }),
  "documents.processed": (n: number): string => pluralOf("de", n, { one: "{n} Dokument verarbeitet", other: "{n} Dokumente verarbeitet" }),
  "documents.failed": (n: number): string => pluralOf("de", n, { one: "{n} Dokument konnte nicht verarbeitet werden", other: "{n} Dokumente konnten nicht verarbeitet werden" }),
  waiting: "Wartet auf Sie:",
  nothing_new: "In dieser Notiz gibt es nichts Neues für Sie.",
  "waiting.plans": (n: number): string => pluralOf("de", n, { one: "{n} Sammeländerung zum Anwenden", other: "{n} Sammeländerungen zum Anwenden" }),
  "waiting.deletion": (n: number): string => pluralOf("de", n, { one: "{n} Antrag, Ihre Besprechung zu löschen", other: "{n} Anträge, Ihre Besprechungen zu löschen" }),
  "waiting.held": (n: number): string => pluralOf("de", n, { one: "{n} Eintrag, den die Prüfung auf Geheimnisse verborgen hält", other: "{n} Einträge, die die Prüfung auf Geheimnisse verborgen hält" }),
  "waiting.keys": (n: number): string => pluralOf("de", n, { one: "{n} Agentenschlüssel läuft bald ab", other: "{n} Agentenschlüssel laufen bald ab" }),

  email_on: "Diese Notiz bekommen Sie auch um {time} Uhr ({tz}), {days}, per E-Mail, wenn es etwas Neues gibt.",
  email_off: "Sie haben die E-Mail zu dieser Notiz ausgeschaltet.",
  email_turn_on: "Notiz per E-Mail senden",
  email_turn_off: "Notiz nicht per E-Mail senden",
  email_saving: "Wird gespeichert …",
  why_not_ready: "Diese Installation kann die Notiz noch nicht per E-Mail senden.",
  why_no_smtp: "Diese Installation sendet keine E-Mails, deshalb wird die Notiz nur hier gezeigt.",
  why_admin_off: "Die Administration hat die Morgen-E-Mails nicht eingeschaltet, deshalb wird die Notiz nur hier gezeigt.",
  why_no_days: "Die Administration hat keine Tage für die E-Mail festgelegt, deshalb wird die Notiz nur hier gezeigt.",
  why_no_address: "Ihr Benutzername ist keine E-Mail-Adresse, deshalb wird die Notiz nur hier gezeigt.",
  why_excluded: "Test- und Demokonten bekommen diese E-Mail nicht, deshalb wird die Notiz nur hier gezeigt.",
  days_every: "jeden Tag",
  days_weekdays: "Montag bis Freitag",
  days_list: "am {list}",

  saved_on: "Die E-Mail zur Morgennotiz ist eingeschaltet.",
  saved_on_line: "Sie kommt an den Morgen, an denen es etwas Neues gibt; gibt es nichts zu berichten, wird nichts gesendet. Wenn die E-Mail Sie gerade nicht erreichen kann, nennt die Karte den Grund.",
  saved_off: "Die Morgennotiz wird Ihnen nicht per E-Mail gesendet.",
  saved_off_line: "Die Karte in der Übersicht bleibt; die E-Mail können Sie hier wieder einschalten.",
  switch_invalid: "Wählen Sie, ob Ihnen diese Notiz per E-Mail gesendet werden soll.",
  not_saved: "Nicht gespeichert: {message}",
};

// The words of the days of the e-mail: "Seit Freitag 08:00 Uhr", "am Montag, Mittwoch und Freitag".
export const dayText: Messages<typeof en.dayText> = {
  weekdays: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
  weekdaysSince: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
  list: (head: string, last: string): string => `${head} und ${last}`,
};
