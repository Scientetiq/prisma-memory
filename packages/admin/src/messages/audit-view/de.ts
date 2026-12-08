// Audit-log view texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const auditText: Messages<typeof en.auditText> = {
  workspace: "Arbeitsplatz",
  adminPanel: "Admin-Konsole",
  yes: "ja",
  no: "nein",
  theMemoryAdministratorBecameTheCustodian: (value1: string | number): string => `${value1} – die Administration wurde zur verwahrenden Person`,
  overS: (value1: string | number): string => `in ${value1} s`,
  overMin: (value1: string | number): string => `in ${value1} min`,
  overH: (value1: string | number): string => `in ${value1} h`,
};

export const AUDIT_TIER_TITLES: Messages<typeof en.AUDIT_TIER_TITLES> = { T0: "Dienstschlüssel", T1: "vertrauenswürdiger externer Schlüssel", T2: "persönlicher Schlüssel" };

export const DETAIL_LABELS: Messages<typeof en.DETAIL_LABELS> = {
  tool: "Werkzeug", reason: "Grund", result: "Ergebnis", method: "Anfrage", session: "Sitzung am Arbeitsplatz", session_id: "Sitzung",
  limit: "angeforderte Anzahl", excluded: "ausgeschlossen", rerank: "Reranker", rerank_failed: "Reranker fehlgeschlagen", archive: "Archiv",
  search_id: "Suche", rank: "Rang in der Suche", request_id: "Anfrage", author: "verfasst von", source: "Quelle", server: "Verzeichnisserver",
  matched_by: "gefunden über", keys: "Einstellungen", ok: "erfolgreich", failed: "fehlgeschlagen", failed_steps: "fehlgeschlagene Schritte", via: "über",
  to: "Empfänger", code: "Code", stage: "Schritt", login: "Benutzername", person: "Person", records: "Einträge", affected: "betroffen",
  batch: "Sammelauftrag", action: "Aktion", filter: "Filter", reset: "zurückgesetzt", waiting: "wartet auf das Modell", kicked: "eingereiht",
  queued: "eingereiht", mail_id: "E-Mail", host: "Server", port: "Port", security: "Verschlüsselung", latency_ms: "Antwortzeit, ms",
  closed: "geschlossen", record_id: "Eintrag", move_id: "Übertragung", new_move_id: "neue Übertragung", reason_code: "Grund der Anfrage",
  by_operator: "verwahrende Person ist die Administration", manager_login: "Leitung aus der Organisationstabelle", renamed: "E-Mail zugewiesen an",
};

/** Reasons for ending custody, changing custodians and returning meetings. */
export const OP_REASON_TITLES: Messages<typeof en.OP_REASON_TITLES> = {
  custody_end: { reactivated: "Person wieder aktiviert", deleted: "persönliche Einträge nach Fristablauf gelöscht", policy: "laut Einstellungen", orphan: "laut Einstellungen" },

  // A corrected department head is distinct from a policy recalculation.
  custody_change: { correction: "Leitung in der Organisationstabelle korrigiert", custodian_dismissed: "bisherige verwahrende Person ausgeschieden" },
  organizer_return: { reactivated: "Besprechungsleitung ins Unternehmen zurückgekehrt", wait: "von der Administration so eingestellt" },
};
