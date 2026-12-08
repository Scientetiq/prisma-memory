// Activity feed texts in German. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  highlights: "Wichtiges",
  agents: "Agenten",
  me: "Ich",
  all: "Alle",
  records: "Einträge",
  search: "Suche",
  deletions: "Löschungen",
  errors: "Fehler",
  yourAgent: "Ihr Agent",
  you: "Sie",
  onYourBehalf: "in Ihrem Auftrag",
  administratorInViewAsMode: "Administration im Modus „Ansehen als“",
  actorService: "Dienst",
  actorMemory: "Gedächtnis",
  actorAdministrator: "Administration",
  actorOrgCurator: "Kuration von „Unternehmenswissen“",
  actorColleague: "Eine Person aus dem Kollegium",
  actorMeetingParticipant: "Eine teilnehmende Person",
  actorSpaceOwner: "Die verantwortliche Person des Bereichs",
  actorSpaceMember: "Ein Mitglied des Bereichs",
  actorColleagueProposal: "Eine Person (Vorschlag)",
  and: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0} und ${value1}`,
  fileSavedAgentsCannotSeeIt: (value0: string | number | null | undefined): string => `Datei gespeichert. Agenten sehen sie noch nicht: Fund der Freigabeprüfung – ${value0}`,
  record: "Eintrag",
  untitled: "ohne Titel",
  agentRequest: "Agentenanfrage",
  workspaceAction: "Aktion am Arbeitsplatz",
  serviceRequest: "Dienstanfrage",
  shown: (value0: string | number | null | undefined): string => `angezeigt: ${value0}`,
  actionsRows: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Aktionen: ${value0}, Zeilen: ${value1}`,
  inOneMinute: "innerhalb einer Minute",
  moreRecords: (n: number): string => pluralOf("de", n, { one: `und ${n} weiterer Eintrag`, other: `und ${n} weitere Einträge` }),
  goneRecords: (n: number): string => n === 1 ? "Eintrag nicht verfügbar oder gelöscht" : `${n} Einträge nicht verfügbar oder gelöscht`,
  minutesSpan: (n: number): string => pluralOf("de", n, { one: `innerhalb von ${n} Minute`, other: `innerhalb von ${n} Minuten` }),
  hoursSpan: (n: number): string => pluralOf("de", n, { one: `innerhalb von ${n} Stunde`, other: `innerhalb von ${n} Stunden` }),
  daysSpan: (n: number): string => pluralOf("de", n, { one: `innerhalb von ${n} Tag`, other: `innerhalb von ${n} Tagen` }),
  repeats: (n: number, span: string): string => `${n} Mal ${span}`,
};


export const FEED_EVENT: Messages<typeof en.FEED_EVENT> = {
  read: "gelesen", search: "gesucht", list: "Liste angesehen", write: "gespeichert", promote: "zwischen Bereichen verschoben",
  open: "Agenten gezeigt", forget: "gelöscht", extended_key_use: "geschlossener Eintrag von einem Agenten mit erweitertem Zugriff gelesen",
  t1_fallback: "beantwortet, einige Prüfungen ausgelassen", confirmation: "Bestätigung", admin: "Schlüssel- und Anmeldeverwaltung", processing: "Verarbeitung durch das Gedächtnis",
  auth_failure: "abgelehnt: Schlüssel nicht akzeptiert", rate_limited: "abgelehnt: zu häufig", class_move: "Zugriff geändert", purge: "Bereinigung", directory: "Personensuche",
  external: "externer Zugriff",
};

export const REFUSED_TOOL_PLAIN: Messages<typeof en.REFUSED_TOOL_PLAIN> = {
  memory_search: "Suche", memory_read: "Lesen eines Eintrags", memory_list: "Anzeigen einer Liste", memory_me: "Ihr Profil",
  memory_remember: "Speichern eines Eintrags", memory_upload: "Hochladen einer Datei", memory_meeting_upload: "Hochladen einer Besprechung",
  memory_process_now: "Verarbeiten eines Eintrags", memory_space_create: "Anlegen eines Projekts", memory_project_create: "Anlegen eines Projektbereichs", memory_space_add_member: "Einladen einer Person",
  memory_space_remove_member: "Entfernen einer Person", memory_promote: "Verschieben eines Eintrags", memory_open: "Zeigen eines Eintrags für Agenten",
  memory_close: "Verbergen eines Eintrags vor Agenten", memory_delete: "Löschen eines Eintrags", memory_correct: "Korrigieren eines Eintrags",
  memory_plan: "Sammeländerung", memory_apply: "Sammeländerung",
};
