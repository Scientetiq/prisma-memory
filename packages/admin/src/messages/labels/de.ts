// The labels and titles of the admin panel and workspace in German. Same constants and keys as en.ts.
import type { DeactivationPolicy } from "../../lib/labels";
import { pluralOf } from "../../i18n/core";
import { formatCount } from "../../i18n/format";
const DEACTIVATION_EFFECTS_DELETE = "Mitgliedschaften in Bereichen werden entfernt. Alle Schlüssel der Person werden endgültig widerrufen: Eine Reaktivierung erfordert neue Schlüssel. Der persönliche Bereich der Person wird eingefroren, und seine Einträge werden nach der eingestellten Aufbewahrungsfrist gelöscht (access.dismissed_retention_days, standardmäßig 90 Tage). Einträge, die die Person in Projekte, Teams und Unternehmenswissen verschoben hat, bleiben dort. Eine Datei, die sowohl in den persönlichen Bereich als auch in ein Projekt oder Team hochgeladen wurde, geht an das Team oder Projekt über, in dem sie zuerst abgelegt wurde. Eine Datei, die nur in den persönlichen Bereich und in Unternehmenswissen hochgeladen wurde, geht zur Durchsicht durch die Kuration an Unternehmenswissen über, es sei denn, die Kuration hat sie dort zuvor entfernt (dann wird sie mit dem persönlichen Bereich gelöscht). Eine Reaktivierung vor Ablauf der Aufbewahrungsfrist taut den Bereich wieder auf. Bei Testkonten (Adressen bei corp.test oder in der Domäne .test) werden Einträge sofort aus dem unternehmensweiten Bereich und nach einer Stunde aus ihren anderen Bereichen gelöscht (access.test_leftovers_grace_minutes); access.test_leftovers_scope steuert, ob dies ausgeführt wird. Hat das Profil die Testmarkierung (die auch Prüfungen setzen), werden Einträge im unternehmensweiten Bereich unabhängig von der Adresse sofort gelöscht.";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { ClaimedKind, ClaimedSource, ClientKind, MemoryEffect, PersonalClassReason } from "../../lib/types";
export const CATEGORY_TITLES: Messages<typeof en.CATEGORY_TITLES> = {
    models: "Modelle und Gateway",
    retrieval: "Semantische Suche",
    storage: "Speicher",
    integrations: "Integrationen",
    processing: "Verarbeitung",
    limits: "Limits",
    search: "Suche",
    access: "Zugriff",
    meetings: "Besprechungen",
    open_check: "Freigabeprüfung",
    observability: "Überwachung",
    ldap: "Anmeldung und LDAP",
    oidc: "Single Sign-on (OpenID Connect)",
    oauth: "Agent-Anmeldung (OAuth)",
    agent_auth: "Agent-Anmeldung (integriert)",
    smtp: "E-Mail (SMTP)",
    onboarding: "Erste Schritte",
    topics: "Themen",
    approvals: "Freigabe von Aktionen",
    edge: "Externer Zugriff",
    admin: "Admin-Konten",
    security: "Sicherheit",
    locale: "Sprache",
};

export const CATEGORY_HINTS: Messages<typeof en.CATEGORY_HINTS> = {
    models: "Plattform-Gateway, Verarbeitungsmodell, Zeitlimits und Wiederholungen für Modelle.",
    retrieval: "Modell für semantische Suche und Reranker am Plattform-Gateway.",
    storage: "S3-kompatibler Speicher für Originaldateien: eigene Buckets und Zugangsdaten für jede Datenklasse.",
    integrations: "Anbindungen an externe Systeme (Abfrage von Unternehmen und Geschäften, Datenübernahme) und der Dokumentkonverter.",
    processing: "Nachtfenster, Aufteilung in Textabschnitte, Modellbudgets, Wiederholungen von Aufträgen und Versionen der Prompts.",
    limits: "Anfragelimits pro Schlüssel und Upload-Größen.",
    search: "Themenwörterbuch und Anpassungen des Suchrankings.",
    access: "Adressen des Gedächtnisses, vertrauenswürdige Anbieter, signierte Links, Rollen, Server des Arbeitsplatzes, Papierkorb, Durchsicht von Unternehmenswissen, Bereinigung von Testdaten und endgültiges Löschen. Sitzungsdauer und Leerlauf-Zeitlimit stehen unter „Anmeldung und LDAP“; die Adresse des Arbeitsplatzes steht unter „E-Mail“. Hier sind sie nur lesbar.",
    meetings: "Einwilligung der Teilnehmenden einer Besprechung: der Text, den die sendende Person mit einem Kontrollkästchen bestätigt, und seine Version. Eine neue Version gilt sofort; die vorherige wird nicht mehr akzeptiert.",
    oauth: "MCP-Agenten über den Identitätsanbieter Ihres Unternehmens (OpenID Connect) verbinden: Ressourcen-URL, erlaubte Programme und Verbindungsdauer. Ein Client-Geheimnis ist nicht nötig. Wenn eingeschaltet, öffnet „Agent verbinden“ die Anmeldung mit Unternehmenskonto; auch Übersicht und „Schlüssel und Agenten“ verweisen darauf. Ein persönlicher Schlüssel bleibt im Tab „Mit persönlichem Schlüssel“ verfügbar. Beim Ausschalten gibt es wieder nur Verbindungen per Schlüssel.",
    agent_auth: "Agent-Anmeldung ohne separaten Identitätsanbieter: Der Agent öffnet einen Browser, und Sie melden sich am Arbeitsplatz an und bestätigen die Verbindung. Verwenden Sie external für den Identitätsanbieter des Unternehmens („Agent-Anmeldung (OAuth)“), builtin für die eigene Anmeldung des Gedächtnisses oder off nur für persönliche Schlüssel. Dieser Abschnitt umfasst auch vorregistrierte Programme, Client ID Metadata Documents (CIMD) und Dynamic Client Registration (DCR).",
    observability: "OTLP-Collector, Protokollstufe und Suchergebnisse.",
    onboarding: "Erste Schritte für Personen und Teams: Beschreibungen von Bereichen, Übersicht, „Sie können hinzufügen“, Ordner-Uploads, Fortschrittsschritte und vergangene Besprechungen.",
    topics: "Themen von Bereichen und ihre Zuordnung. Vorerst leer.",
    approvals: "Freigabekarten für Aktionen von Agenten. Vorerst leer.",
    edge: "Zugriff auf das Gedächtnis über das Internet: externe Anmeldung und der externe Server (Edge), der veröffentlichte Einträge empfängt.",
    admin: "Anmeldung der Administration, Schlüssel und Sitzungen, Gegenzeichnungen, Notfallzugriff und Warnmeldungen.",
    locale: "Die Sprache, die Agenten in den Werkzeugen des Gedächtnisses sehen: Werkzeugnamen und -beschreibungen, Verbindungsanweisungen, MCP-Ressourcen und Prompts. Kennungen und Schemas der Werkzeuge bleiben gleich. Agenten erhalten den aktualisierten Text innerhalb von 5 Minuten oder nach einem Neustart der Sitzung.",
};

export const CHECK_TITLES: Messages<typeof en.CHECK_TITLES> = {
    origin_allowlist: "Liste erlaubter Origin-Werte",
    t1_gate: "T1-Schranke (T1-Anbieter)",
    settings: "Pflichteinstellungen",
    db_open: "Datenbank für offene Daten",
    db_closed: "Datenbank für geschlossene Daten",
    audit_append_only: "Audit-Protokoll nur zum Anfügen",
    embedder: "Dienst für semantische Suche",
    embedder_model: "Modell für semantische Suche",
    fts_index: "Sprache der Wortsuche",
    embedding_index: "Neuberechnung der semantischen Suche",
    platform: "Plattform-Gateway",
    models: "Modelle: Verbindungen und Zugriff auf Einträge",
    storage: "Objektspeicher",
    storage_isolation: "Trennung des Speichers nach Klasse",
    original_storage: "Speicher der Originaldateien",
    database: "Hauptdatenbank",
    schema: "Datenbankschema",
    ldap: "Anmeldung über das Verzeichnis (LDAP)",
    oidc: "Single Sign-on (OpenID Connect)",
    oauth: "Agent-Anmeldung mit Unternehmenskonto (OAuth)",
    smtp: "E-Mail (SMTP)",
    llm: "Modell: Pause, Auslastung und Wartezeit",
    converter: "Dokumentkonverter: Verbindung und Warteschlange",
    edge_export: "Edge-Export (externer Zugriff)",
    test_hooks: "Hooks für Abnahmetests",
    open_check: "Freigabeprüfung für Einträge",
    class_consistency: "Konsistenz der Datenklassen zwischen Datenbanken",
    group_sync: "Synchronisierung der Verzeichnisgruppen (Mitgliedschaft in Bereichen)",
    external_channel: "externe Adresse und Adressen der Agenten",
    external_login: "externe Anmeldung: Prüfdienst und Pause",
    calls_lane: "Aufrufe von außen: Socket des Ausführers",
    disk_guard: "Speicherplatz: Dateiannahme",
    audit_outbox: "Ausgangswarteschlange des Audit-Protokolls",
    alert_channel: "Warnmeldungen per E-Mail zur externen Anmeldung",
    tls_links: "Links ohne TLS (Verbindungsverschlüsselung)",
    secrets_source: "Dienstschlüssel: Quellen der Zugangsdaten",
    local_admin_factor: "zweiter Faktor des lokalen Admin-Kontos",
    workplace_local_factor: "Anmeldecode der lokalen Konten am Arbeitsplatz",
    deploy_profile: "Bereitstellungsprofil",
    proxy_trust: "nicht vertrauenswürdiger Proxy: Client-Adressen gehen verloren",
};

export const EFFECT_TITLES: Messages<typeof en.EFFECT_TITLES> = {
    base: "Basiszugriff",
    space_owner: "Verantwortlich für Bereiche im Geltungsbereich",
    space_reader: "Bereiche im Geltungsbereich lesen",
    admin: "Administration ohne Lesen von Inhalten",
    audit: "Audit-Protokoll lesen",
    none: "Keine Wirkung im Gedächtnis",
};

export const EFFECT_HINTS: Messages<typeof en.EFFECT_HINTS> = {
    base: "Aktive Mitarbeitende: ihre Einträge, Unternehmenswissen, ihre Teams und der Bereich ihrer Abteilung.",
    space_owner: "Eine Führungskraft ist für den Bereich der eigenen Abteilung verantwortlich; eine zugewiesene Kuration für Unternehmenswissen.",
    space_reader: "Bereiche im Geltungsbereich ohne Schreibrecht lesen; erfordert eine ausdrückliche Zuweisung.",
    admin: "Personen, Dienste, Schlüssel, Bereiche und Einstellungen – Inhalte von Einträgen sind nicht zugänglich.",
    audit: "Audit-Protokoll: Fakten zu Anfragen ohne Inhalte von Einträgen.",
    none: "Rollen, die andere Systeme Ihrer Organisation festlegen, und Rollen des Gedächtnisses mit zurückgestellter Wirkung. Zur Information geführt; sie erweitern den Zugriff auf Daten des Gedächtnisses NICHT.",
};

export const ORIGIN_TITLES: Messages<typeof en.ORIGIN_TITLES> = { memory: "Gedächtnis", hub: "Portal", service: "Dienst", source_system: "Quellsystem" };

export const SCOPE_TITLES: Messages<typeof en.SCOPE_TITLES> = {
    own: "eigene",
    org_unit: "Abteilung",
    org_branch: "Abteilungszweig",
    company: "Unternehmen",
    space: "Bereich",
    objects: "Objekte",
    catalog: "Verzeichnis",
};

export const SCOPE_REF_HINTS: Messages<typeof en.SCOPE_REF_HINTS> = {
    org_unit: "Abteilungscode",
    org_branch: "Code der Stammabteilung des Zweigs",
    space: "Kürzel des Bereichs",
    objects: "Objektkennungen",
};

export const BASIS_TITLES: Messages<typeof en.BASIS_TITLES> = {
    request: "Anfrage",
    manual: "manuelle Entscheidung",
    org_table: "Organisationstabelle",
    directory: "Verzeichnis (LDAP)",
    bitrix: "CRM-Anbindung",
    sap: "SAP",
};

/** Stored provenance codes of grants (approved_by) and keys (basis) written by the gateway itself. */
export const PROVENANCE_TITLES: Messages<typeof en.PROVENANCE_TITLES> = {
    installation_code: "Installationscode",
    self_service: "Selbstbedienung",
};

export const SERVICE_KIND_TITLES: Messages<typeof en.SERVICE_KIND_TITLES> = {
    transcriber: "Transkriptionsdienst",
    chat: "Chat",
    meeting_assistant: "Besprechungsassistent",
    converter: "Konverter",
    audio_agent: "Audio-Agent",
    pipeline: "Pipeline",
    other: "andere",
};

export const CLIENT_KIND_TITLES: Messages<typeof en.CLIENT_KIND_TITLES> = {
    claude_code: "Claude Code",
    codex: "Codex",
    cursor: "Cursor",
    cloud_other: "Anderer Cloud-Agent",
    script: "Skript oder lokales Programm",
};

export const LABELS_TEXT: Messages<typeof en.LABELS_TEXT> = {
    clientKindNone: "nicht angegeben (Cloud)",
    clientKindHint: "Ein Cloud-Agent (Claude Code, Codex, Cursor und andere) schreibt Notizen und Dokumente als offene Einträge in Ihren persönlichen Bereich, solange Agenteneinträge im persönlichen Bereich offen sind (siehe „Agenteneinträge im persönlichen Bereich“ auf dieser Seite). Ihre Agenten können sie finden; Kolleginnen und Kollegen können sie nicht sehen. Ein Eintrag mit Funden der Freigabeprüfung (Telefonnummern, Passwörter, NDA …) wird als geschlossen gespeichert; Besprechungen dort sind immer geschlossen. Ein Skript oder lokales Programm lädt ohne das Modell hoch: Alles, was es in den persönlichen Bereich schreibt, ist geschlossen, und dieser Schalter wirkt sich darauf nicht aus. Einen Eintrag können Sie hier am Arbeitsplatz Agenten zeigen.",
    searchSliceOther: "andere",
    unknown: "unbekannt",
    conversionTextPartial: "der extrahierte Text kann unvollständig oder ungeprüft sein – prüfen Sie das Original",
    conversionOpenPartialKept: "das Dokument konnte nicht vollständig geprüft werden, daher ist die Datei selbst nicht verfügbar; der extrahierte Text steht auf dieser Seite",
    conversionTextNotFoundPdf: "aus der Datei wurde kein lesbarer Text gewonnen – der Eintrag kann nicht über Wörter im Dokument gefunden werden: Laden Sie ein PDF mit Text hoch, den Sie markieren und kopieren können. Wenn die Seiten der Datei Bilder sind, ist zum Lesen ein Dokumentkonverter nötig, der Text erkennen kann",
    conversionTextNotFound: "aus der Datei wurde kein lesbarer Text gewonnen – der Eintrag kann nicht über Wörter im Dokument gefunden werden: Laden Sie eine Datei hoch, die Text enthält",
    failedWhy: (why: string): string => `${why.charAt(0).toUpperCase()}${why.slice(1)}.`,
    conversionLine: (head: string, why: string): string => why ? `${head}: ${why}` : head,
    originalPartial: "Die Datei selbst ist nicht verfügbar: Das Dokument konnte nicht vollständig geprüft werden. Der extrahierte Text steht auf dieser Seite.",
    originalUnavailable: "Die Datei selbst ist nicht verfügbar: Es wurde kein lesbarer Text gewonnen, und das Dokument konnte nicht vollständig geprüft werden.",
    agentFileLine: (reasons: readonly string[]): string => `Der Text steht Agenten zur Verfügung. Die Datei selbst ist nur für Menschen bestimmt: ${reasons.length ? reasons.join("; ") : "sie enthält Material, das im Text fehlt und nicht geprüft wurde"}.`,
    queueLine: (lane: string | null | undefined, hint: string, minutes: number | null): string => `${lane ? `Warteschlange: ${lane}` : "Verarbeitungswarteschlange"}. ${lane ? hint : "Schritte werden automatisch aktualisiert."}${minutes !== null ? ` Geschätzte Wartezeit: ${pluralOf("de", minutes, { one: `${formatCount(minutes)} Minute`, other: `${formatCount(minutes)} Minuten` })}.` : ""}`.trim(),
    graceTitle: (minutes: number): string => {
      if (minutes === 60) return "eine Stunde";
      if (minutes > 0 && minutes % 1440 === 0) { const n = minutes / 1440; return pluralOf("de", n, { one: `${formatCount(n)} Tag`, other: `${formatCount(n)} Tage` }); }
      if (minutes > 0 && minutes % 60 === 0) { const n = minutes / 60; return pluralOf("de", n, { one: `${formatCount(n)} Stunde`, other: `${formatCount(n)} Stunden` }); }
      return pluralOf("de", minutes, { one: `${formatCount(minutes)} Minute`, other: `${formatCount(minutes)} Minuten` });
    },
    deactivationEffects: (p: DeactivationPolicy): string => {
      if (p.personal === "delete") return DEACTIVATION_EFFECTS_DELETE;
      const meetings = p.meetings === "wait"
        ? "Die Besprechungen der Person bleiben bei ihr: Teilnehmende können sie sehen, aber es gibt keine Besprechungsleitung."
        : `${p.after_days > 0 ? pluralOf("de", p.after_days, { one: `Nach ${formatCount(p.after_days)} Tag`, other: `Nach ${formatCount(p.after_days)} Tagen` }) : "Sofort nach dem Ausscheiden"} (access.dismissed_custody_after_days) gehen die Besprechungen der Person mit anderen Teilnehmenden an die verwahrende Person über. Die verwahrende Person wird zur Besprechungsleitung; Teilnehmende sehen die Besprechungen weiterhin.`;
      return "Mitgliedschaften in Bereichen werden entfernt. Alle Schlüssel der Person werden endgültig widerrufen: Eine Reaktivierung erfordert neue Schlüssel. "
        + "Der persönliche Bereich der Person wird eingefroren und unbegrenzt aufbewahrt: Nichts wird gelöscht, auch nicht der Papierkorb. "
        + "Verwahrende Person ist die Führungskraft der Person laut Organisationstabelle, danach die Abteilungsleitung, falls keine Führungskraft eingetragen ist, oder eine Person, die Sie im Profil bestimmen, wenn beides fehlt. "
        + "Die verwahrende Person kann den persönlichen Bereich am Arbeitsplatz lesen; ihre Agenten sehen diese Einträge nicht. "
        + `${meetings} Eine Reaktivierung taut den Bereich auf und gibt der Person ihre Besprechungen zurück. `
        + "Bei Testkonten (Adressen bei corp.test oder in der Domäne .test) werden Einträge sofort aus dem unternehmensweiten Bereich und nach einer Stunde aus ihren anderen Bereichen gelöscht (access.test_leftovers_grace_minutes); access.test_leftovers_scope steuert, ob dies ausgeführt wird. "
        + "Der persönliche Bereich von Testkonten wird nach der eingestellten Aufbewahrungsfrist gelöscht (access.dismissed_retention_days, standardmäßig 90 Tage). "
        + "Hat das Profil die Testmarkierung (die auch Prüfungen setzen), werden Einträge im unternehmensweiten Bereich unabhängig von der Adresse sofort gelöscht.";
    },

};

export const CLAIMED_KIND_TITLES: Messages<typeof en.CLAIMED_KIND_TITLES> = {
    script: "Skript",
    transport: "HTTP-Bibliothek (nicht erkannt)",
    internal: "Prüfungen und Arbeitsplatz des Gedächtnisses",
};

export const CLAIMED_SOURCE_TITLES: Messages<typeof en.CLAIMED_SOURCE_TITLES> = {
    meta: "clientInfo bei jeder Anfrage",
    initialize: "clientInfo beim Verbindungsaufbau (initialize)",
    user_agent: "User-Agent-Header",
};

export const CLIENT_MISMATCH_TITLES: Messages<typeof en.CLIENT_MISMATCH_TITLES> = { warn: "Abweichung", info: "zur Information" };

export const CLIENT_KIND_PANEL_HINTS: Messages<typeof en.CLIENT_KIND_PANEL_HINTS> = {
    personal: "client_kind: wo die Person den Schlüssel verwenden wird. Ein Cloud-Agent schreibt Notizen und Dokumente als offene Einträge in deren persönlichen Bereich, bis die Person Agenteneinträge schließt („Schlüssel und Agenten“ → „Agenteneinträge im persönlichen Bereich“). Einträge mit Funden der Freigabeprüfung werden geschlossen. Ein Skript oder lokales Programm schreibt geschlossene Einträge, weil es ohne das Modell hochlädt. Besprechungen im persönlichen Bereich sind unabhängig vom Programm immer geschlossen. Die Person sieht das Programm unter „Schlüssel und Agenten“.",
    extended: "client_kind: wo die Person den Schlüssel verwenden wird. Ein erweiterter Schlüssel kann geschlossene Einträge lesen, daher sind seine Einträge im persönlichen Bereich für jedes Programm geschlossen. Hier ist das Programm eine Bezeichnung für die Person und das Audit-Protokoll; es beeinflusst die Datenklasse nicht. Die Person sieht das Programm unter „Schlüssel und Agenten“.",
};

export const PERSONAL_CLASS_REASON_TITLES: Messages<typeof en.PERSONAL_CLASS_REASON_TITLES> = {
    notebook: "Agenteneinträge im persönlichen Bereich sind offen",
    notebook_off: "die Person hat Agenteneinträge im persönlichen Bereich geschlossen",
    script: "Schlüssel für Skript oder lokales Programm",
    reads_closed: "der Schlüssel kann geschlossene Einträge lesen",
    service: "Dienstschlüssel",
};

export const KEY_KIND_TITLES: Messages<typeof en.KEY_KIND_TITLES> = {
    personal: "persönlich",
    service: "Dienst",
    extended: "erweitert",
    system: "System",
    session: "Sitzung am Arbeitsplatz",
};

export const SESSION_SOURCE_TITLES: Messages<typeof en.SESSION_SOURCE_TITLES> = { ldap: "AD-Konto", oidc: "Single Sign-on", test: "Anmeldung für Abnahmetest" };

export const SPACE_KIND_TITLES: Messages<typeof en.SPACE_KIND_TITLES> = { personal: "persönlicher Bereich", team: "Teambereich", org: "Unternehmenswissen", project: "Projekt" };

export const CREATED_VIA_TITLES: Messages<typeof en.CREATED_VIA_TITLES> = { workplace: "Arbeitsplatz", mcp: "Agent (MCP)", admin: "Admin-Konsole", org_table: "Organisationstabelle", unknown: "nicht erfasst" };

export const GROUP_STATUS_TITLES: Messages<typeof en.GROUP_STATUS_TITLES> = {
    pending: "noch nicht synchronisiert", ok: "synchronisiert", missing: "nicht im Verzeichnis – Mitgliedschaft unverändert", too_large: "über dem Limit – Mitgliedschaft eingefroren", error: "Verzeichnisfehler",
};

export const CLASS_TITLES: Messages<typeof en.CLASS_TITLES> = { open: "offen", closed: "geschlossen" };

export const AUDIT_EVENT_TITLES: Messages<typeof en.AUDIT_EVENT_TITLES> = {
    read: "Lesen",
    search: "Suche",
    list: "Liste",
    write: "Schreiben",
    promote: "Verschieben zwischen Bereichen",
    open: "Agenten zeigen",
    forget: "Löschen und Papierkorb",
    extended_key_use: "erweiterter Schlüssel",
    t1_fallback: "T1-Rückfall",
    confirmation: "Bestätigung",
    admin: "Administration",
    processing: "Verarbeitung",
    auth_failure: "Anmeldung abgelehnt",
    rate_limited: "Anfragelimit überschritten",
    class_move: "Zugriffsänderung (offen/geschlossen)",
    purge: "endgültige Entfernung",
    directory: "Verzeichnissuche",
    external: "externer Zugriff",
};

export const RECORD_TYPE_TITLES: Messages<typeof en.RECORD_TYPE_TITLES> = { document: "Dokument", transcript: "Besprechung", event: "Entscheidung oder Aufgabe", summary: "Zusammenfassung der Besprechung", profile: "Profil", note: "Notiz" };

export const SPACE_ROLE_TITLES: Messages<typeof en.SPACE_ROLE_TITLES> = { owner: "verantwortlich", member: "Mitglied", reader: "nur Lesen" };

export const SPACE_ROLE_YOU: Messages<typeof en.SPACE_ROLE_YOU> = { owner: "Sie sind verantwortlich", member: "Sie sind Mitglied", reader: "Sie haben nur Leserechte" };

export const SPACE_ROLE_HINTS: Messages<typeof en.SPACE_ROLE_HINTS> = {
    owner: "liest alles im Bereich, schreibt Einträge, verschiebt eigene Einträge, löscht Einträge des Bereichs und verwaltet manuelle Mitglieder",
    member: "liest alles im Bereich und schreibt hinein; kann eigene Einträge verschieben und löschen",
    reader: "liest nur Einträge des Bereichs",
};

export const VIA_TITLES: Messages<typeof en.VIA_TITLES> = { personal: "persönlicher Bereich", org_unit: "Organisationstabelle: Abteilung", grant: "Rollenzuweisung", manual: "manuell hinzugefügt", org: "alle im Unternehmen", group: "AD-Gruppe" };

export const EVENT_KIND_TITLES: Messages<typeof en.EVENT_KIND_TITLES> = { decision: "Entscheidung", action: "Aufgabe", question_risk: "Risiko oder Frage", fact: "Fakt", note: "Notiz" };

export const ORIGIN_RECORD_TITLES: Messages<typeof en.ORIGIN_RECORD_TITLES> = { document: "aus einem Dokument", human: "von einer Person gesagt", model: "automatisch erstellt", agent: "Agenteneintrag" };

export const SOURCE_KIND_TITLES: Messages<typeof en.SOURCE_KIND_TITLES> = {
    upload: "Datei-Upload", agent: "über MCP – Agent oder Arbeitsplatz", ingest: "aus einem Quellsystem empfangen",
    transcript: "Transkript der Besprechung", email: "E-Mail", promote: "aus einem anderen Bereich verschoben",
    correction: "Korrektur durch eine Person",
};

export const SEARCH_MODE_TITLES: Messages<typeof en.SEARCH_MODE_TITLES> = { hybrid: "Standard", keyword: "genaue Wörter", semantic: "nach Bedeutung", recent: "neueste" };

export const SEARCH_MODE_HINTS: Messages<typeof en.SEARCH_MODE_HINTS> = { hybrid: "in eigenen Worten fragen: sucht nach Wörtern und nach Bedeutung", keyword: "Codes, Abkürzungen und genaue Namen", semantic: "ähnliche Bedeutung, auch mit anderen Wörtern", recent: "neue Einträge, die den Filtern entsprechen, ohne Anfrage" };

export const CONVERSION_STATUS_TITLES: Messages<typeof en.CONVERSION_STATUS_TITLES> = { pending: "Umwandlung läuft", done: "Umwandlung abgeschlossen", failed: "Umwandlung fehlgeschlagen" };

export const CONVERSION_ERROR_TITLES: Messages<typeof en.CONVERSION_ERROR_TITLES> = {
    converter_too_large: "das Dokument konnte nicht im Rahmen der verfügbaren Ressourcen verarbeitet werden",
    converter_unsupported: "der Konverter unterstützt dieses Format nicht",
    converter_auth: "der Konverter hat die Zugangsdaten abgelehnt – wenden Sie sich an die Administration",
    converter_timeout: "der Konverter hat nicht rechtzeitig geantwortet",
    converter_rejected: "der Konverter hat die Verarbeitung der Datei verweigert",
    converter_no_text: "in der Datei wurde kein Text gefunden – laden Sie eine Datei hoch, die Text enthält",
    converter_run_gone: "der Umwandlungslauf ging verloren – laden Sie die Datei unter einem anderen Dateinamen erneut hoch: Sie wird ein neues Dokument, und dieser Eintrag bleibt bestehen",
    converter_http: "Umwandlung fehlgeschlagen: Bei der Verarbeitung ist ein Fehler aufgetreten – die Administration kann es erneut versuchen",
    converter_network: "der Konverter hat nicht geantwortet – die Administration kann es erneut versuchen",
    converter_fail_retryable: "der Konverter konnte die Datei nicht verarbeiten – Sie können auf „Jetzt verarbeiten“ klicken",
    converter_cancelled: "die Verarbeitung wurde vom Konverter abgebrochen – Sie können auf „Jetzt verarbeiten“ klicken",
    converter_stuck: "der Konverter hat die Verarbeitung des Dokuments nie begonnen – Sie können auf „Jetzt verarbeiten“ klicken",
    converter_deadline: "der Konverter hat die Frist überschritten – Sie können auf „Jetzt verarbeiten“ klicken",
    converter_result_missing: "der Konverter hat das fertige Ergebnis nicht zurückgegeben – die Administration geht der Ursache nach",
    converter_copies_limit: "der Konverter hat den Upload wiederholt verloren – die Administration kann es erneut versuchen",
    converter_doc_error: "der Konverter liefert das Ergebnis dieses Dokuments nicht zurück – die Administration geht der Ursache nach",
    converter_encrypted: "die Datei ist passwortgeschützt – entfernen Sie das Passwort und laden Sie sie erneut hoch",
    converter_malformed: "die Datei ist beschädigt – korrigieren Sie sie und laden Sie die korrigierte Datei hoch",
    converter_gave_up: "das Dokument konnte nicht verarbeitet werden",
    converter_unexpected: "die Verarbeitung ist fehlgeschlagen – die Administration geht der Ursache nach",
    converter_patience: "der Konverter hat lange nicht geantwortet – die Administration kann es erneut versuchen",
    converter_assurance_conflict: "der Konverter hat für diesen Lauf keinen Text geliefert – die Administration geht der Ursache nach",
    original_changed: "die Datei im Speicher hat sich geändert – laden Sie die Datei unter einem anderen Dateinamen erneut hoch: Sie wird ein neues Dokument, und dieser Eintrag bleibt bestehen",
    original_missing: "zu diesem Eintrag gibt es keine Datei – laden Sie die Datei unter einem anderen Dateinamen erneut hoch: Sie wird ein neues Dokument, und dieser Eintrag bleibt bestehen",
    open_check: "das Dokument hat die Prüfung für Daten, die Agenten offenstehen, nicht bestanden",
    open_check_later: "die Prüfung für Daten, die Agenten offenstehen, konnte nicht durchgeführt werden – laden Sie das Dokument später erneut hoch",
    open_check_partial: "das Dokument konnte nicht vollständig geprüft werden – laden Sie es in einen geschlossenen Bereich hoch, dessen Mitglieder es lesen dürfen",
    open_check_finding: "das Dokument hat die Prüfung für Daten, die Agenten offenstehen, nicht bestanden – laden Sie es in einen geschlossenen Bereich hoch, dessen Mitglieder es lesen dürfen",
    open_check_fallback_failed: "der Wechsel in den geschlossenen Zugriff nach einem Fund ist wiederholt fehlgeschlagen – das Dokument ist verborgen, und niemand kann die Datei herunterladen (das Original bleibt in einem Team oder Projekt erhalten); „Erneut versuchen“ unter „Klassenwechsel“ verschiebt es in den geschlossenen Zugriff, wo die Umwandlung automatisch fortgesetzt wird",
    version_refused: "die neue Version wurde dem Dokument nicht hinzugefügt",
};

export const CONVERSION_PDF_TITLES: Messages<typeof en.CONVERSION_PDF_TITLES> = {
    converter_no_text: "in der Datei wurde kein Text gefunden – sie enthält offenbar Scans oder Fotos von Seiten; laden Sie ein PDF mit Text hoch, den Sie markieren und kopieren können. Wenn die Seiten der Datei Bilder sind, ist zum Lesen ein Dokumentkonverter nötig, der Text erkennen kann",
};

export const CONVERSION_OFFICE_TITLES: Messages<typeof en.CONVERSION_OFFICE_TITLES> = {
    converter_too_large: "die Tabelle ist zu groß, um vollständig gelesen zu werden. Der aufbereitete Text darf etwa 1 MB umfassen, und jeder Wert steht darin mit dem Namen seiner Spalte; schon eine Datei von einigen hundert Kilobyte kann diese Grenze erreichen. Außerdem darf eine CSV-Datei höchstens 4 MB, 100.000 Zeilen, 256 Spalten und 65.536 Zeichen je Zelle enthalten (manche, etwa viele Emojis, zählen mehrfach). Teilen Sie die Datei auf oder kürzen Sie die langen Zellen und laden Sie sie erneut hoch",
    converter_no_text: "in der Datei wurde kein Text gefunden: Die Tabelle ist leer – laden Sie eine korrigierte Datei hoch, deren Zellen Text enthalten",
};

export const CONVERSION_VERSION_TITLES: Messages<typeof en.CONVERSION_VERSION_TITLES> = {
    original_changed: "die Datei im Speicher hat sich geändert – laden Sie die Datei erneut als neue Version des Dokuments hoch",
    original_missing: "zu diesem Eintrag gibt es keine Datei – laden Sie die Datei erneut als neue Version des Dokuments hoch",
    converter_run_gone: "der Umwandlungslauf ging verloren – laden Sie die Datei erneut als neue Version des Dokuments hoch",
    open_check_later: "die Prüfung für Daten, die Agenten offenstehen, konnte nicht durchgeführt werden – laden Sie die Datei später erneut als neue Version des Dokuments hoch",
};

export const AGENT_FILE_WHY_TEXT: Messages<typeof en.AGENT_FILE_WHY_TEXT> = {
    images: "sie enthält Bilder, die nicht geprüft wurden",
    pictures_skipped: "sie enthält Bilder, die nicht geprüft wurden",
    pdf_hidden_parts: "sie enthält Kommentare, Anhänge oder Formularfelder, die im Text fehlen",
    office: "die Datei kann Material enthalten, das im Text fehlt: Bilder, Kommentare oder ausgeblendete Folien",
    table_truncated: "die Tabelle ist im Text gekürzt",
    active_content: "sie enthält Makros oder andere Inhalte, die nicht geprüft wurden",
    other_format: "Dateien in diesem Format werden Agenten nicht bereitgestellt",
};

export const QUEUE_LANE_TITLES: Messages<typeof en.QUEUE_LANE_TITLES> = { now: "jetzt", day: "Tageswarteschlange", night: "Nachtwarteschlange" };

export const QUEUE_LANE_HINTS: Messages<typeof en.QUEUE_LANE_HINTS> = {
    now: "Wird zuerst verarbeitet – meist innerhalb von Minuten.",
    day: "Wird tagsüber verarbeitet.",
    night: "Die Verarbeitung läuft nachts: Die Einträge sind bis zum Morgen durchsuchbar. Brauchen Sie sie früher? „Jetzt verarbeiten“ erhöht ihre Priorität.",
};

export const MY_AUDIT_TITLES: Messages<typeof en.MY_AUDIT_TITLES> = { admin: "Verwaltung" };

export const KEY_STATUS_TITLES: Messages<typeof en.KEY_STATUS_TITLES> = { current: "diese Sitzung", active: "aktiv", revoked: "widerrufen", expired: "abgelaufen" } as const;

export const SOURCE_TITLES: Messages<typeof en.SOURCE_TITLES> = { org_table: "Organisationstabelle", directory: "Verzeichnis", manual: "manuell", grant: "Zuweisung", org: "Organisationsstruktur", group: "AD-Gruppe" };

export const RELATION_TITLES: Messages<typeof en.RELATION_TITLES> = { head: "Führungskraft", deputy: "Vertretung", member: "Mitarbeitende" };

export const SPACE_STATUS_TITLES: Messages<typeof en.SPACE_STATUS_TITLES> = { active: "aktiv", archived: "archiviert", all: "alle" } as const;

export const PEOPLE_STATUS_TITLES: Messages<typeof en.PEOPLE_STATUS_TITLES> = { true: "aktiv", false: "deaktiviert (archiviert)", all: "alle" } as const;

export const LEFTOVERS_SCOPE_TITLES: Messages<typeof en.LEFTOVERS_SCOPE_TITLES> = { off: "aus", org: "nur unternehmensweiter Bereich", all: "alle ihre Bereiche" };

export const LEFTOVERS_SKIPPED_TITLES: Messages<typeof en.LEFTOVERS_SKIPPED_TITLES> = {
    read_by_staff: "Mitarbeitende haben den Eintrag gelesen",
    placed_by_staff: "eine mitarbeitende Person hat das Dokument abgelegt",
    staff_participants: "an der Besprechung nimmt eine mitarbeitende Person teil",
    pending_participants: "die Besprechung wartet darauf, dass sich Teilnehmende anmelden",
    unresolved_participants: "Teilnehmende der Besprechung wurden im Verzeichnis nicht gefunden",
    foreign_owner: "Materialien einer anderen Person sind mit dem Eintrag verknüpft",
};

export const LEFTOVERS_KEPT_TITLES: Messages<typeof en.LEFTOVERS_KEPT_TITLES> = {
    staff_records: "enthält Einträge von Mitarbeitenden",
    staff_members: "hat Mitarbeitende als Mitglieder",
    skipped_records: "enthält Einträge, die nicht gelöscht werden können",
    service_space: "ein Dienst schreibt hier",
    unit_active: "die Abteilung ist aktiv",
};

export const TEST_PURGE_MODE_TITLES: Messages<typeof en.TEST_PURGE_MODE_TITLES> = { off: "aus", auto: "automatisch, stündlich" };

export const TEST_PURGE_STOP_TITLES: Messages<typeof en.TEST_PURGE_STOP_TITLES> = {
    S1: "der Plan enthält Daten, die nie gelöscht werden dürfen",
    S2: "Einträge haben die Regelprüfung nicht bestanden",
    S3: "das Limit pro Lauf wurde überschritten",
    S4: "Einträge werden noch verarbeitet",
    S5: "keine geprüfte Sicherung",
    S6: "die unabhängige Planprüfung stimmte nicht überein",
    S7: "der Plan ist veraltet oder beschädigt",
    S8: "die Zahl der Mitarbeitenden oder aktiven Bereiche entsprach nicht der Erwartung",
    S9: "das Audit-Protokoll hat das Ereignis abgelehnt",
    S10: "ausgeschaltet – Bereinigungsmodus oder Bereinigung von Testdaten",
    S11: "die Bereinigung der Einträge kommt nicht voran",
    S12: "die Liste der Besprechungen stimmt nicht mit der freigegebenen Liste überein",
    S13: "die Datenbank hat Daten abgelehnt, die der Plan zum Löschen vorsah",
    S14: "Nicht-Testdaten waren betroffen",
    S15: "eine freigegebene Besprechung scheint echt zu sein",
    S16: "während des Wartungsfensters sind andere Verbindungen aktiv",
    S17: "eine Freigabe der Abteilung ist erforderlich",
    S18: "die Bereinigung der Einträge ist seit über 5 Minuten ausgelastet",
};

export const TEST_PURGE_BACKLOG_TITLES: Messages<typeof en.TEST_PURGE_BACKLOG_TITLES> = {
    people: "Konten", spaces: "Bereiche", keys: "Schlüssel", sessions: "Sitzungen", org_units: "Abteilungen", services: "Dienste", entities: "Entitäten",
};

export const LEFTOVERS_KIND_TITLES: Messages<typeof en.LEFTOVERS_KIND_TITLES> = { org: "unternehmensweit", personal: "persönliche", team: "Teams", project: "Projekte", dep: "Abteilungen" };

export const OBO_DENIAL_TITLES: Messages<typeof en.OBO_DENIAL_TITLES> = {
    obo_not_allowed: "der Dienst darf nicht im Auftrag von Personen handeln",
    obo_unknown_person: "die Person ist unbekannt oder inaktiv",
    obo_demo_person: "Demo-Person in der Musterumgebung",
    obo_key_paused: "der Schlüssel ist pausiert",
};

export const OPEN_CHECK_KIND_TITLES: Messages<typeof en.OPEN_CHECK_KIND_TITLES> = { secret: "Geheimnisse", pii: "personenbezogene Daten", money: "Beträge", contract: "Verträge", nda: "NDA", custom: "eigene", unchecked: "ungeprüft", never_open: "„nie offen“" };

export const MOVE_VIA_TITLES: Messages<typeof en.MOVE_VIA_TITLES> = {
    person: "Person oder Administration", open_check_fallback: "Gedächtnis: Fund der Freigabeprüfung (persönlicher Bereich oder Datei in einem Team oder Projekt)",
    agent_relayed: "Agent auf Anweisung der Person", human_workplace: "Person: für Agenten freigeben",
    despite_rollback: "Administration: Freigabe in Teams und Projekten rückgängig gemacht",
    resume_refused: "Gedächtnis: in den geschlossenen Zugriff zurückgesetzt – die Freigabe hat die erneute Prüfung nicht bestanden",
    nda_recheck: "Gedächtnis: erneute Prüfung gegen die NDA-Liste",
};

export const MOVE_CONFIRMATION_TITLES: Messages<typeof en.MOVE_CONFIRMATION_TITLES> = { agent_relayed: "Anweisung der Person über einen Agenten", human_workplace: "Person am Arbeitsplatz" };

export const OPEN_CHECK_VIA_TITLES: Messages<typeof en.OPEN_CHECK_VIA_TITLES> = {
    remember: "Merken", upload: "Upload", promote: "Verschieben", open: "Agenten zeigen", convert: "Prüfung nach der Textextraktion", move: "Klassenwechsel", derive: "vom Modell erzeugt",
    space: "Name des Bereichs",
    open_word: "auf Anweisung einer Person geöffnet",
    link: "Link zum Eintrag",
    correct: "Korrektur",
    handover: "Entscheidung einer Besprechung an ein Projekt übergeben",
    nda_recheck: "erneute Prüfung gegen die NDA-Liste",
};

export const OPEN_CHECK_FIELD_TITLES: Messages<typeof en.OPEN_CHECK_FIELD_TITLES> = {
    text: "Text", title: "Titel", filename: "Dateiname", source: "Quelle", summary: "Zusammenfassung", entities: "Entitäten", original: "Original", derived: "abgeleiteter Eintrag",
    participants: "Teilnehmende der Besprechung",
    name: "Name des Bereichs", description: "Beschreibung des Bereichs", readme: "„Mehr zu diesem Bereich“", slug: "Kennung des Bereichs",
    quote: "Zitat", rationale: "Begründung",
};

export const OPEN_CHECK_UNCHECKED_TITLES: Messages<typeof en.OPEN_CHECK_UNCHECKED_TITLES> = {
    timeout: "Zeitüberschreitung", conversion_pending: "wird noch umgewandelt", conversion_failed: "Umwandlung fehlgeschlagen", empty_text: "kein Text",
    partial_text: "nicht vollständig geprüft",
    original_unavailable: "Original nicht gelesen", original_too_large: "Original zu groß", check_failed: "Prüfung fehlgeschlagen",
    busy: "Prüfserver ausgelastet",
    tree_too_large: "Bearbeitungsverlauf zu lang",
};

export const OPEN_REFUSED_TITLES: Messages<typeof en.OPEN_REFUSED_TITLES> = {
    changed: "Agenten nicht gezeigt: Der Eintrag hat sich nach Ihrer Einwilligung geändert – öffnen Sie ihn und prüfen Sie ihn erneut",
    audience: "Agenten nicht gezeigt: Wer den Eintrag sehen kann, hat sich geändert – öffnen Sie ihn und prüfen Sie ihn erneut",
    no_write: "Agenten nicht gezeigt: Sie können in diesem Bereich keine Einträge mehr bearbeiten",
    disabled: "Agenten nicht gezeigt: Die Administration hat die Freigabe ausgeschaltet",
    found: "Agenten nicht gezeigt: Die Prüfung hat etwas Neues gefunden – öffnen Sie den Eintrag und prüfen Sie ihn erneut",
    never_open: "Agenten nicht gezeigt: Die Administration verbietet es, diese Einträge Agenten zu zeigen",
    unchecked: "Agenten nicht gezeigt: Das Gedächtnis konnte den Eintrag nicht rechtzeitig prüfen – versuchen Sie es in einigen Minuten erneut",
    consent_needed: "Agenten nicht gezeigt: Ihre Einwilligung stammt von vor einer Aktualisierung des Gedächtnisses – öffnen Sie den Eintrag und bestätigen Sie die Freigabe erneut",
};

export const AUDIT_ACTION_TITLES: Messages<typeof en.AUDIT_ACTION_TITLES> = {
    plan: "Plan für Sammeländerung erstellt",
    plan_apply: "Änderungsplan angewendet",
    plan_cancel: "Änderungsplan abgebrochen",
    plan_view: "Änderungsplan angesehen",
    // space export in the workplace: the download started and ended — the archive itself is not kept
    export: "Export des Bereichs gestartet",
    export_done: "Export des Bereichs beendet",
    correct: "im Gedächtnis korrigiert",
    correct_proposed: "Korrektur vorgeschlagen",
    correct_confirm: "Korrektur bestätigt",
    correct_reject: "Korrektur abgelehnt",
    correct_withdraw: "Korrektur zurückgezogen",
    link_confirm: "bestätigt: ersetzt oder korrigiert",
    corrections_view: "Korrekturen angesehen",
    suppressed_by_correction: "Entscheidung oder Aufgabe nicht durch erneute Auswertung wiederhergestellt: Eine Person hat sie korrigiert",
    move_space: "zwischen Bereichen verschoben",
    return: "in den persönlichen Bereich zurückgegeben",
    delete: "in den Papierkorb verschoben",
    restore: "aus dem Papierkorb wiederhergestellt",
    trash_purge: "endgültig aus dem Papierkorb gelöscht",
    purge_now: "endgültig gelöscht",
    close: "vor Agenten verborgen",
    close_failed: "nicht verborgen: Die Verschiebung ist fehlgeschlagen – Agenten können den Eintrag wieder finden; klicken Sie erneut auf „Vor Agenten verbergen“",
    open: "Agenten gezeigt",
    key_issue_self: "persönlicher Schlüssel ausgestellt",
    key_revoke_self: "persönlicher Schlüssel widerrufen",
    key_client_kind_set: "persönlicher Schlüssel als Skriptschlüssel markiert",
    session_end: "Sitzung am Arbeitsplatz beendet",
    sessions_end_all: "alle Sitzungen am Arbeitsplatz beendet",
    login: "am Arbeitsplatz angemeldet",
    person_created: "Profil bei der ersten Anmeldung angelegt",
    person_login_changed: "Benutzername geändert (E-Mail im Verzeichnis)",
    person_name_changed: "Name oder Abteilung aus dem Verzeichnis übernommen",
    oidc_check: "Prüfung des Identitätsanbieters",
    smtp_test: "Test-E-Mail",
    operator_linked: "Admin-Konto mit einer Person verknüpft",
    mail_retry: "E-Mail erneut gesendet",
    mail_cancel: "E-Mail abgebrochen",
    hidden_locator: "Kennung eines geschlossenen Eintrags",
    section_candidates: "Abschnittstitel einem Agenten gezeigt: Mehrere Abschnitte passen; es wurde kein Text geliefert",
    placement: "Ablage",
    open_check_refused: "von der Freigabeprüfung abgelehnt",
    open_check_fallback: "von der Freigabeprüfung als geschlossen gespeichert",
    open_check_fallback_failed: "Wechsel in den geschlossenen Zugriff nach der Freigabeprüfung fehlgeschlagen",
    open_relayed: "auf Ihre Anweisung über einen Agenten Agenten gezeigt",
    open_despite: "von Ihnen trotz eines Funds Agenten gezeigt",
    open_refused: "Agenten nicht gezeigt: Der Eintrag oder der Kreis der Lesenden hat sich geändert, die Freigabe wurde ausgeschaltet oder die Prüfung hat etwas Neues gefunden – öffnen Sie den Eintrag und prüfen Sie ihn erneut",
    open_failed: "Agenten nicht gezeigt: Die Verschiebung ist fehlgeschlagen – bitten Sie erneut um die Freigabe",
    open_done: "auf Ihre Anweisung Agenten gezeigt: Das Gedächtnis hat erneut geprüft und den Eintrag in den offenen Zugriff verschoben",
    open_word_denied: "ein Agent hat darum gebeten, einen Eintrag Agenten zu zeigen – das können nur Sie am Arbeitsplatz tun",
    close_rollback: "von der Administration vor Agenten verborgen: Die Freigabe trotz Funden in Teams und Projekten wurde rückgängig gemacht",
    convert_refused: "Datei nicht neu verarbeitet: Agenten sehen nur ihren Text – verbergen Sie den Eintrag zuerst",
    space_archive: "Bereich archiviert",
    space_unarchive: "Bereich aus dem Archiv wiederhergestellt",
    extended_open_denied: "einem Agenten mit erweitertem Zugriff wurde das Anlegen eines offenen Eintrags nicht erlaubt",
    derived_refused: "Agent hat die Nacherzählung nicht gespeichert: Sie wäre für Personen sichtbar, die die Quelle nicht sehen können",
    handover: "Entscheidung einer Besprechung an ein Projekt übergeben",
    handover_form: "Formular „An Projekt übergeben“ geöffnet",
    meeting_participant_left: "sich selbst aus den Teilnehmenden der Besprechung entfernt",
    obo_consent_grant: "Sie haben dem Dienst erlaubt, das Gedächtnis in Ihrem Auftrag zu durchsuchen und zu lesen",
    obo_consent_revoke: "Erlaubnis für den Dienst, in Ihrem Auftrag zu lesen, beendet",
    obo_read_no_consent: "ein Dienst hat ohne Einwilligung Zugriff in Ihrem Auftrag angefordert – das Lesen wurde abgelehnt",
    key_open_write_on: "Administration hat dem Schlüssel erlaubt, offene Einträge anzulegen",
    key_open_write_off: "der Schlüssel kann keine offenen Einträge anlegen",
    key_issue: "Administration hat einen Schlüssel ausgestellt",
    key_update: "Administration hat einen Schlüssel geändert",
    org_useful: "in Unternehmenswissen als „Hilfreich“ markiert",
    org_unuseful: "Markierung „Hilfreich“ entfernt",
    org_wrong: "als „Falsch“ oder „Nicht für alle“ markiert – Agenten können den Eintrag nicht finden, bis die Kuration entscheidet",
    org_unwrong: "Markierung „Falsch“ oder „Nicht für alle“ entfernt",
    org_confirm: "von der Kuration von Unternehmenswissen bestätigt",
    org_return: "aus Unternehmenswissen zurückgegeben",
    org_return_auto: "automatisch aus Unternehmenswissen zurückgegeben: keine Bestätigung der Kuration innerhalb der Frist",
    org_delete: "von der Kuration von Unternehmenswissen gelöscht (zurückgegeben, dann in den Papierkorb verschoben)",
    org_digest: "E-Mail an die Kuration von Unternehmenswissen",
    org_review_now: "Auftrag zur Durchsicht von Unternehmenswissen gestartet",
    org_review_expire: "Frist der Durchsicht des Eintrags verschoben (Testhook)",
    my_meetings: "Liste „Besprechungen mit mir“ angezeigt",
    trash: "Papierkorb angezeigt",
    deletion_requests: "Löschanträge angezeigt",
    participants: "Teilnehmende der Besprechung angezeigt",
    status_derived: "aus dem Eintrag extrahierte Informationen angezeigt",
    derivation_sources: "Quellen der Nacherzählung angezeigt",
    deletion_requested: "teilnehmende Person hat die Löschung der Besprechung beantragt",
    deletion_declined: "verantwortliche Person hat die Besprechung behalten",
    deletion_kept: "Administration hat die Besprechung behalten",
    deletion_request_keep: "Administration hat die Besprechung nach einem Löschantrag behalten",
    deletion_request_delete: "Administration hat die Besprechung auf Antrag gelöscht",
    organizer_transfer: "Besprechung an Sie übergeben: Die bisherige Besprechungsleitung hat das Unternehmen verlassen",
    organizer_return: "Besprechung an die bisherige Besprechungsleitung zurückgegeben",
    organizer_return_reactivated: "Besprechung an die bisherige Besprechungsleitung zurückgegeben: Die Person ist ins Unternehmen zurückgekehrt",
    organizer_return_wait: "Besprechung an die bisherige Besprechungsleitung zurückgegeben: von der Administration so eingestellt",
    close_organizer_transfer: "vor Agenten verborgen: Die Besprechung hat eine neue Besprechungsleitung",
    organizer_return_trashed: "Besprechung aus dem Papierkorb an die bisherige Besprechungsleitung zurückgegeben: in deren Papierkorb mit neuer Aufbewahrungsfrist abgelegt",
    close_nda_recheck: "vor Agenten verborgen: Ein Kundenname aus der aktualisierten NDA-Liste wurde gefunden",
    open_nda_recheck: "für Agenten wieder verfügbar: Die erneute Prüfung hat nichts gefunden",
    open_recheck_held: "durch eine erneute Prüfung vor Agenten verborgen: Ein Kundenname aus der NDA-Liste wurde gefunden",
    open_recheck_on_restore: "Eintrag liegt im Papierkorb: Bei der Wiederherstellung bleibt er vor Agenten verborgen",
    close_nda_recheck_rules: "vor Agenten verborgen: Die erneute Prüfung hat Inhalt gefunden, der nicht offen sein darf",
    close_nda_recheck_unchecked: "vor Agenten verborgen: Die erneute Prüfung ist dreimal fehlgeschlagen",
    open_recheck_held_rules: "durch eine erneute Prüfung vor Agenten verborgen: Inhalt gefunden, der nicht offen sein darf",
    open_recheck_held_unchecked: "vor Agenten verborgen: Die erneute Prüfung ist dreimal fehlgeschlagen",
    open_recheck_on_restore_rules: "Eintrag liegt im Papierkorb: Die erneute Prüfung hat Inhalt gefunden, der nicht offen sein darf – bei der Wiederherstellung bleibt er vor Agenten verborgen",
    open_recheck_on_restore_unchecked: "Eintrag liegt im Papierkorb: Die erneute Prüfung ist fehlgeschlagen – bei der Wiederherstellung bleibt er vor Agenten verborgen",
    open_recheck_kept: "weiterhin vor Agenten verborgen",
    open_recheck_start: "erneute Prüfung offener Einträge gegen die NDA-Liste gestartet",
    open_recheck_done: "erneute Prüfung offener Einträge gegen die NDA-Liste beendet",
    custody_assign: "verwahrende Person für den persönlichen Bereich einer ausgeschiedenen Person bestimmt",
    custody_change: "verwahrende Person für den persönlichen Bereich einer ausgeschiedenen Person geändert",
    custody_end: "Verwahrung des persönlichen Bereichs beendet",
    custody_set: "Administration hat eine verwahrende Person bestimmt",
    custody_manager_detached: "Verknüpfung mit der Führungskraft einer ausgeschiedenen Person ignoriert: Ihre E-Mail-Adresse gehört jetzt einer anderen Person",
    custody_read: "Eintrag einer ausgeschiedenen Person gelesen",
    custody_read_closed: "geschlossener Eintrag einer ausgeschiedenen Person gelesen",
    custody: "Eintragsliste einer ausgeschiedenen Person angezeigt",
    custody_copy: "Eintrag einer ausgeschiedenen Person in Ihren persönlichen Bereich kopiert",
    profile: "Arbeitsprofil geändert",
    profile_refused: "Arbeitsprofil nicht gespeichert: Im Text wurden Angaben zum Privatleben gefunden",
    profile_view: "vor Agenten verborgenes Arbeitsprofil geöffnet",
    profile_public: "geändert, was Kolleginnen und Kollegen im Profil sehen",
    profile_public_off: "Profil aus Unternehmenswissen entfernt",
    space_guide: "Leitfaden „So arbeiten wir“ geändert",
    space_guide_view: "Leitfaden „So arbeiten wir“ geöffnet",
    optin_enabled: "externer Zugriff eingeschaltet",
    optin_disabled: "externer Zugriff ausgeschaltet",
    revoke_all: "alle externen Verbindungen ausgeschaltet",
    optin_confirm_requested: "Support-Anfrage zum erstmaligen Einschalten des externen Zugriffs gesendet"
};

export const ROLE_TITLES: Messages<typeof en.ROLE_TITLES> = {
    employee: "Mitarbeitende", unit_head: "Abteilungsleitung", unit_deputy: "Stellvertretende Abteilungsleitung", company_management: "Unternehmensleitung",
    branch_reader: "Lesezugriff auf Abteilungszweig", memory_admin: "Administration", security_auditor: "Sicherheitsaudit", org_curator: "Kuration von Unternehmenswissen",
    domain_owner: "Fachverantwortung",
};

export const KEY_OPEN_WRITE_TITLES: Messages<typeof en.KEY_OPEN_WRITE_TITLES> = {
    allowed: "wie üblich",
    denied: "kann keine offenen Einträge anlegen",
    marked: "offene Einträge werden markiert",
};

export const EXTENDED_ATTEMPT_TITLES: Messages<typeof en.EXTENDED_ATTEMPT_TITLES> = {
    remember: "Merken", upload: "Upload", placement: "Dateiablage", promote: "Verschieben", correct: "Korrektur", link: "Link „ersetzt“", space_meta: "Beschreibung des Bereichs",
};

export const ENTITY_ROLE_TITLES: Messages<typeof en.ENTITY_ROLE_TITLES> = {
    mentioned: "Erwähnung", participant: "Teilnehmende", customer: "Kundschaft", deal: "Geschäft", owner: "Verantwortlich", author: "Verfasst von", space: "Projektbereich",
};

export const SEARCH_SLICE_TITLES: Messages<typeof en.SEARCH_SLICE_TITLES> = {
    channel: { agent: "KI-Agenten", workplace: "Personen am Arbeitsplatz" },
    key_kind: { personal: "persönlicher Agentenschlüssel", extended: "erweiterter Zugriff", connection: "Anmeldung mit Unternehmenskonto", obo: "Dienst im Auftrag von Mitarbeitenden",
        service: "Dienst", session: "Arbeitsplatz", unknown: "unbekannt" },
    closed_seen: { open: "nur offene", closed: "einschließlich geschlossener Einträge" },
};

export const SEARCH_SLICE_DIMS: Messages<typeof en.SEARCH_SLICE_DIMS> = [{title: "Wer gesucht hat"},
    {title: "Suchmodus"},
    {title: "Verbindungsart"},
    {title: "Programm"},
    {title: "Angezeigte Ergebnisse"}];

export const ROLLOUT_STEP_TITLES: Messages<typeof en.ROLLOUT_STEP_TITLES> = {
    1: "Arbeitsplatz besucht", 2: "KI-Agent verbunden", 3: "Agent hat etwas im Gedächtnis gefunden", 4: "Agent hat ein Ergebnis geöffnet",
    5: "Eigene Notiz vorhanden", 6: "Besprechung im Gedächtnis vorhanden", 7: "Mitglied eines Projektbereichs",
};
