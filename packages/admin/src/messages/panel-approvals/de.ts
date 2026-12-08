// The second signatures page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const DONE: Messages<typeof en.DONE> = {
    approve: "Antrag signiert: Die antragstellende Person kann ihn ausführen",
    reject: "Antrag abgelehnt",
    execute: "Antrag ausgeführt",
    cancel: "Antrag abgebrochen",
};

export const STATE_FILTERS: Messages<typeof en.STATE_FILTERS> = [
    { value: "pending", title: "Wartet auf Signatur" }, { value: "approved", title: "Signiert, wartet auf Ausführung" }, { value: "executed", title: "Ausgeführt" },
    { value: "rejected", title: "Abgelehnt" }, { value: "expired", title: "Abgelaufen" }, { value: "cancelled", title: "Abgebrochen" }, { value: "all", title: "Alle" },
];

export const STATE_BADGES: Messages<typeof en.STATE_BADGES> = {
    pending: { title: "wartet auf Signatur", tone: "info" },
    approved: { title: "signiert – die antragstellende Person kann ihn ausführen", tone: "warn" },
    executed: { title: "ausgeführt", tone: "ok" },
    rejected: { title: "abgelehnt", tone: "danger" },
    expired: { title: "abgelaufen", tone: "muted" },
    cancelled: { title: "abgebrochen", tone: "muted" },
};

export const APPROVAL_ERRORS: Messages<typeof en.APPROVAL_ERRORS> = {
    approval_self: "Sie können Ihren eigenen Antrag nicht signieren: Eine andere Person muss signieren",
    approval_role: "Diesen Antrag muss eine Person mit anderer Rolle signieren",
    approval_state: "Der Antrag ist bereits signiert, abgelehnt, abgebrochen oder ausgeführt – aktualisieren Sie die Seite",
    approval_expired: "Der Antrag ist abgelaufen – reichen Sie die Aktion erneut ein",
    approval_mismatch: "Der Antrag passt nicht zur Aktion: Die Ausführung wurde abgebrochen; reichen Sie die Aktion erneut ein",
    approval_not_found: "Antrag nicht gefunden",
    stepup_required: "Berühren Sie Ihren Sicherheitsschlüssel: Das Signieren erfordert eine kürzliche Berührung (melden Sie sich erneut mit Ihrem Schlüssel an)",
};

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  noRequestID: "Keine Antrags-ID",
  keySecret: "Geheimnis des Schlüssels",
  sessionToken: "Sitzungs-Token",
  actionReturnedValue1: (value1: string | number): string => `Aktion lieferte: ${value1}`,
  shownOnceCopyItNowNobodyCanViewIt: "Wird nur einmal angezeigt: Kopieren Sie es jetzt; später kann es niemand mehr einsehen",
  responseValue1: (value1: string | number): string => `Antwort ${value1}`,
  requestedActionFailedValue1: (value1: string | number): string => `Die beantragte Aktion ist fehlgeschlagen: ${value1}`,
  requestClosedSubmitTheActionAgainIfNeeded: "Antrag geschlossen – reichen Sie die Aktion bei Bedarf erneut ein",
  notCompletedResponseValue1: (value1: string | number): string => `Nicht abgeschlossen: Antwort ${value1}`,
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  lead: "Im gehärteten Sicherheitsmodus erfordern Aktionen, die den Zugriff erweitern, die Signatur einer anderen Person – aus der Administration oder dem Sicherheitsaudit. Die antragstellende Person führt den signierten Antrag aus. Signaturen laufen nach admin.second_signature_ttl_hours (24 Stunden) ab. Im Standardmodus laufen Aktionen sofort ohne Anträge; das Audit-Protokoll vermerkt, wann im gehärteten Modus eine Signatur nötig gewesen wäre.",
  secondSignatures: "Gegenzeichnungen",
  request: "Antrag",
  actionAdminAPIRoute: "Aktion (Route der Admin-API)",
  tag1Value2Tag1Tag3NoValue4Tag3: "<tag1>{value2}</tag1> · <tag3>Nr. {value4}</tag3>",
  status: "Status",
  rejectedBy: "abgelehnt von",
  signedBy: "signiert von",
  executedValue1: "ausgeführt {value1}",
  requestedBy: "Beantragt von",
  expiry: "Ablauf",
  actions: "Aktionen",
  sign: "Signieren",
  signThisRequest: "Diesen Antrag signieren?",
  value1SigningAllowsTheRequesterToExecuteTheAction: (value1: string | number): string => `${value1}. Mit der Signatur kann die antragstellende Person die Aktion ausführen.`,
  sign2: "Signieren",
  reject: "Ablehnen",
  execute: "Ausführen",
  executeTheSignedRequest: "Den signierten Antrag ausführen?",
  execute2: "Ausführen",
  cancel: "Abbrechen",
  request2: "Antrag",
  status2: "Status",
  requestedBy2: "Beantragt von",
  signBy: "Signieren bis",
  actions2: "Aktionen",
  secondSignatures2: "Gegenzeichnungen",
  linkedRequest: "Verknüpfter Antrag",
  request3: "Antrag",
  requestsByStatus: "Anträge nach Status",
  requests: "Anträge",
  requests2: "Anträge",
  noRequests: "Keine Anträge.",
};
