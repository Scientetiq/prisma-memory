// The edge-status texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const EDGE_STATE_TEXT: Messages<typeof en.EDGE_STATE_TEXT> = {
  shown: "Außen: sichtbar",
  held: "Außen nicht sichtbar",
  close_confirmed: "Schließung angefordert und vom Edge-Server bestätigt",
  close_failed: "Außen nicht sichtbar: Schließung fehlgeschlagen",
  not_shown: "Außen nicht sichtbar",
  revoked: "Außen nicht mehr sichtbar",
};

export const EDGE_REASON_TEXT: Messages<typeof en.EDGE_REASON_TEXT> = {
  close_requested: "Sie oder die verantwortliche Person des Bereichs haben die Schließung des Eintrags beantragt",
  hidden: "der Eintrag wurde verborgen",
  deleted: "der Eintrag wurde in den Papierkorb verschoben",
  open_check: "die Prüfung hat Text gefunden, der nicht gezeigt werden darf",
  held: "die Datei hat die Prüfung vor dem Zeigen nicht bestanden",
  org_review: "die Kuration von Unternehmenswissen hat den Eintrag zurückgehalten",
  audience_people: "der Eintrag ist nur für ausgewählte Personen sichtbar",
  restore_tomb: "das Gedächtnis wurde aus einer Sicherung wiederhergestellt",
  manual: "die Administration hat den Eintrag zurückgehalten",

  canary_trip: "im Eintrag auf dem Edge-Server wurde eine Canary-Markierung gefunden",
};

export const EDGE_SHOW: Messages<typeof en.EDGE_SHOW> = {
  button: "Außen erneut zeigen",
  hint: "Der Eintrag wird vor dem Zeigen nach außen erneut geprüft, als wäre er neu. Er erscheint dort nur, wenn er die Prüfung besteht.",
  confirm: "Diesen Eintrag außen erneut zeigen? Von außen verbundene Agenten von Kolleginnen und Kollegen sehen ihn, wenn sie bereits internen Zugriff haben.",
  done: "Erledigt: Der Eintrag wird vor dem Zeigen nach außen erneut geprüft",
  nothing: "Nichts freizugeben: Der Eintrag ist nicht zurückgehalten",
  failed: "Die Aktion konnte nicht abgeschlossen werden",
} as const;

export const KILL_REASON_TEXT: Messages<typeof en.KILL_REASON_TEXT> = {
  canary: "auf dem Edge-Server wurde ein geschlossener Canary-Eintrag oder seine Markierung gefunden",
  reconcile_extra_twice: "der Abgleich hat zweimal hintereinander überzählige Daten außen gefunden",
  canary_pre_send: "ein Canary-Eintrag war in einem ausgehenden Stapel enthalten",
  restore: "die Datenbank wurde aus einer Sicherung wiederhergestellt – der Export ist angehalten, bis die Wiederherstellung geprüft ist",
};

export const UNKILL_REASON_TEXT: Messages<typeof en.UNKILL_REASON_TEXT> = {
  not_killed: "keine automatische Abschaltung – nichts aufzuheben",
  reconcile_none: "es wurde noch kein Abgleich ausgeführt",
  reconcile_before_kill: "seit der automatischen Abschaltung wurde kein Abgleich ausgeführt – er läuft automatisch; warten Sie bis zu 15 Minuten",
  reconcile_stale: "der letzte Abgleich ist zu alt – prüfen Sie, ob der Abgleichdienst läuft",
  reconcile_skipped: "der letzte Abgleich wurde übersprungen",
  reconcile_error: "der letzte Abgleich ist fehlgeschlagen",
  reconcile_extra: "der Abgleich hat überzählige Daten auf dem Edge-Server gefunden",
  reconcile_revoke: "überzählige Daten wurden noch nicht vom Edge-Server widerrufen",
  canary_found: "auf dem Edge-Server wurde ein Canary gefunden und der Fund wurde widerrufen. Das Aufheben ist nach dem nächsten sauberen Markierungsscan möglich (er läuft automatisch mit dem Abgleich). Geben Sie die Funde unten erst frei, nachdem Sie die Ursache untersucht und den Edge-Server neu aufgebaut haben",
  canary_unchecked: "Canaries wurden seit der automatischen Abschaltung nicht geprüft",
  canary_stale: "Canaries wurden längere Zeit nicht geprüft",
  canary_scan_missing: "auf dem Edge-Server wurde seit der automatischen Abschaltung kein Scan der Canary-Markierungen ausgeführt",
  canary_none: "es gibt keine Canaries – legen Sie sie neu an",

  restore_auth_unchecked: "die Datenbank wurde aus einer Sicherung wiederhergestellt, aber die externe Anmeldung wurde nicht geprüft: zweiter Faktor, Wiederherstellungscodes und Sitzungen – folgen Sie Schritt 4 des Verfahrens zur Wiederherstellung aus der Sicherung",
  kill_changed: "die automatische Abschaltung wurde erneut ausgelöst, während Sie die Seite angesehen haben – aktualisieren Sie die Seite",
};

export const CANARY_HOLD_RELEASE_CONFIRM: Messages<typeof en.CANARY_HOLD_RELEASE_CONFIRM> = {
  question: "Diesen Fund freigeben?",
  change: "Der Eintrag wird erneut eingereiht und nur dann an den Edge-Server gesendet, wenn er die Prüfung vor der Veröffentlichung und die Prüfung der Canary-Markierungen besteht. Geben Sie ihn erst frei, nachdem Sie die Ursache untersucht und den Edge-Server neu aufgebaut haben.",
  verb: "Freigeben",
} as const;

export const CANARY_HOLDS_RELEASE_ALL_CONFIRM: Messages<typeof en.CANARY_HOLDS_RELEASE_ALL_CONFIRM> = {
  question: "Alle Canary-Funde freigeben?",
  change: "Alle zurückgehaltenen Einträge werden erneut eingereiht und nur dann an den Edge-Server gesendet, wenn sie die Prüfungen vor der Veröffentlichung und der Markierungen bestehen. Tun Sie dies erst, nachdem Sie die Ursache untersucht und den Edge-Server neu aufgebaut haben.",
  verb: "Alle freigeben",
  danger: true,
} as const;

export const SERVICE_TITLES: Messages<typeof en.SERVICE_TITLES> = { exporter: "Exporter", intake: "Protokollempfang des Edge-Servers", reconciler: "Abgleich" };

export const CANARY_TEXT: Messages<typeof en.CANARY_TEXT> = {
  ok: "Keine Canaries außen gefunden",
  tripped: "Canary außen gefunden – Export ist ausgeschaltet",
  unknown: "Canaries wurden noch nicht geprüft",
};

export const TEXT: Messages<typeof en.TEXT> = {
  thereIsAReasonAnAdministratorMustResolve: "es gibt einen Grund, den die Administration klären muss",
  reason: (p0: string | number): string => `Grund: ${p0}.`,
  theRecordRemainsOpenInternallyItWillStay: "Der Eintrag bleibt intern offen. Er bleibt außen verborgen, bis Sie sich entscheiden, ihn erneut zu zeigen.",
  sendingRecordsOutsideIsCurrentlyOff: "Das Senden von Einträgen nach außen ist derzeit ausgeschaltet.",
  s: (p0: string | number): string => `${p0} s`,
  min: (p0: string | number): string => `${p0} min`,
  h: (p0: string | number): string => `${p0} h`,
  d: (p0: string | number): string => `${p0} d`,
  thereIsAReasonRecordedInTheLog: "es gibt einen Grund, der im Protokoll festgehalten ist",
  unkillHint: "Ihre Untersuchung und die Begründung, warum das Senden gefahrlos fortgesetzt werden kann, werden im Audit-Protokoll festgehalten. Das Aufheben übernimmt die Administration in einer persönlichen Sitzung (Anmeldung mit Unternehmenskonto); im Modus „Gehärtet“ ist zusätzlich eine Gegenzeichnung nötig. Voraussetzung sind ein sauberer Abgleich und eine aktuelle Canary-Prüfung.",
  automaticProtectionWasTriggered: "automatischer Schutz wurde ausgelöst",
  shutDownAutomatically: "Automatisch abgeschaltet",
  on: "Ein",
  off: "Aus",
  lastFreshnessMarkerSentToTheEdgeAgo: (p0: string | number): string => `Letzte Aktualitätsmarkierung vor ${p0} an den Edge-Server gesendet`,
  noFreshnessMarkerHasBeenSentYetWaiting: "Es wurde noch keine Aktualitätsmarkierung gesendet: Es wird auf den ersten Abgleich gewartet, nachdem alle Einträge exportiert sind. Bis dahin antwortet der Edge-Server Agenten nicht",
  noFreshnessMarkerHasBeenSentToThe: "Es wurde noch keine Aktualitätsmarkierung an den Edge-Server gesendet",
  awaitingRevocationAwaitingPublication: (p0: string | number, p1: string | number, p2: string | number): string => `Warten auf Widerruf: ${p0}${p1}; warten auf Veröffentlichung: ${p2}`,
  oldest: (p0: string | number): string => ` (ältester: ${p0})`,
  exportOffConfirm: "Edge-Export ausschalten? Der Edge-Server erhält dann keine Einträge mehr und antwortet bald nicht mehr auf Agenten außerhalb des Unternehmensnetzwerks. Schalten Sie ihn in den Einstellungen wieder ein, über die persönliche Sitzung einer Administration (im Modus „Gehärtet“ mit Gegenzeichnung).",
  canariesConfirm: "Canary-Einträge neu anlegen? Vorhandene werden entfernt, neue erscheinen innerhalb einer Minute.",
  reasonList: (reasons: readonly string[]): string => reasons.join("; "),
};
