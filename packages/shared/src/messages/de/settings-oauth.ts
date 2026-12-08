// German descriptions of the oauth.* settings (table ../settings-oauth.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-oauth.ts";

export default overlay<typeof M>()({
  enabled:
    "Anmeldung von MCP-Agenten über den Browser bei einem externen Identitätsanbieter (OpenID Connect); schalten Sie sie ein, nachdem die öffentlichen Clients des Anbieters und die HTTPS-Ressourcenadresse eingerichtet sind",
  issuer:
    "Aussteller (Issuer) des Anbieters über HTTPS, exakte Übereinstimmung mit iss des Zugriffstokens; getrennt vom vertraulichen Client des Arbeitsplatzes",
  resource_url:
    "Kanonische HTTPS-URL der Ressource mit dem Pfad /mcp, gleich aud des Tokens; HTTP ist nur auf Loopback für Tests erlaubt. Ist access.cloud_agent_base_url gesetzt – genau <diese Adresse>/mcp. Eine Änderung widerruft alle Verbindungen: Personen melden sich erneut an",
  ca_cert: "PEM der Root-CA des Anbieters; leer – die System-Stammzertifikate. Das ist ein Zertifikat, kein Geheimnis",
  allowed_clients:
    "Erlaubtes azp → Programm: codex, claude_code, cursor, cloud_other. Unbekannte Clients und script werden abgelehnt",
  scope:
    "Erforderlicher Scope des Zugriffstokens: mcp:memory; offline_access wird in den Ressourcen-Metadaten nicht veröffentlicht",
  timeout_sec:
    "Zeitlimit für das Laden der Metadaten und des JWKS des Anbieters, 1–60 Sekunden; Weiterleitungen werden nicht verfolgt",
  connection_days:
    "Gültigkeitsdauer einer Verbindung ab der ersten Anmeldung, 1–90 Tage; eine Erneuerung verlängert sie nicht, 14 Tage vor dem Ende kommt eine Warnung",
});
