// Readiness check labels in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const CHECK_LINKS: Messages<typeof en.CHECK_LINKS> = {settings: {label: "Einstellungen"}, origin_allowlist: {label: "Einstellungen"}, t1_gate: {label: "Einstellungen"}, platform: {label: "Einstellungen"}, models: {label: "Einstellungen"}, embedder: {label: "Einstellungen"}, storage: {label: "Einstellungen"}, test_hooks: {label: "Einstellungen"}, ldap: {label: "Anmeldung und LDAP"}, oidc: {label: "Single Sign-on"}, smtp: {label: "E-Mail"}, oauth: {label: "Einstellungen"}, group_sync: {label: "Gruppenzuordnungen im Bericht"}, open_check: {label: "Freigabeprüfung"}, llm: {label: "Verarbeitung"}, converter: {label: "Verarbeitung"}, edge_export: {label: "Edge-Export"}, class_consistency: {label: "Klassenwechsel"}, external_channel: {label: "Einstellungen"}, alert_channel: {label: "Warnmeldungen"},
  fts_index: {label: "Sprache der Stichwortsuche"}};

export const CHECK_EFFECTS: Messages<typeof en.CHECK_EFFECTS> = {
    platform: "Verarbeitungsschritte, die das Modell benötigen, warten auf einen neuen Versuch",
    models: "Verarbeitungsschritte, die ein Modell benötigen, warten auf eine Verbindung oder eine Freigabe",
    embedder: "neue Einträge werden nicht für die semantische Suche vorbereitet",
    storage: "Originaldateien werden nicht gespeichert und nicht ausgeliefert",
    llm: "Modellanfragen sind angehalten oder warten in der Warteschlange",
    converter: "Dokumente, die den externen Konverter brauchen, können sich verzögern",
    edge_export: "der Edge-Export hat sich automatisch gestoppt: Der Edge-Server erhält keine Einträge",
    ldap: "die Anmeldung mit dem Unternehmenskonto ist nicht verfügbar",
    oidc: "die Anmeldung über den Identitätsanbieter ist nicht verfügbar",
    smtp: "E-Mails werden nicht versendet",
    group_sync: "die Mitgliedschaft in Verzeichnisgruppen wird nicht mit den Bereichen abgeglichen",
    test_hooks: "Testhaken für die Abnahme sind eingeschaltet",
    open_check: "offene Einträge werden nicht geprüft",
    class_consistency: "es bleiben unvollständige Klassenwechsel",
    origin_allowlist: "der Schutz vor gefälschten Browser-Origin-Werten ist abgeschwächt",
    t1_gate: "einige Modelle können nicht aufgerufen werden",
};

export const text: Messages<typeof en.text> = {
  off: "ausgeschaltet",
  offDetail: (detail: string): string => `ausgeschaltet: ${detail}`,
  versionUnknown: "Version unbekannt",
  version: (value: string): string => `Version ${value}`,
  banner: (parts: readonly string[]): string => {
    if (!parts.length) return "Einige Prüfungen sind fehlgeschlagen – Details finden Sie in der Übersicht.";
    const text = parts.join("; ");
    return `${text[0]!.toUpperCase()}${text.slice(1)}. Alles andere funktioniert.`;
  },
};
