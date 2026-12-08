// German descriptions of the oidc.* settings (table ../settings-oidc.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-oidc.ts";

export default overlay<typeof M>()({
  enabled:
    "Anmeldung am Arbeitsplatz über den Identitätsanbieter (OpenID Connect), der zweite Weg neben dem Verzeichnis. Schalten Sie sie ein, wenn der Issuer, der Client, das Geheimnis, die Weiterleitungsadresse und die Zugriffsgruppe gesetzt sind; führen Sie zuerst „Anbieter prüfen“ aus",
  issuer:
    "Issuer – die HTTPS-Adresse des Anbieters (bei Keycloak die Adresse des Realms): https://auth.example.com/realms/main. Die Metadaten werden von …/.well-known/openid-configuration gelesen; der Issuer darin und in den Tokens muss dieser Adresse entsprechen",
  client_id:
    "Client-ID des vertraulichen Clients des Arbeitsplatzes beim Anbieter. Standardmäßig leer: Ein Beispielname wird nicht zu einem funktionierenden Wert",
  client_secret:
    "Client-Geheimnis: verschlüsselt gespeichert, wird nie an die Admin-Konsole zurückgegeben und nur beim Austausch des Codes an den Anbieter gesendet",
  redirect_uri:
    "Weiterleitungsadresse – http(s)://workspace-address/auth/oidc/callback, zum Beispiel https://memory.example.com/auth/oidc/callback. Dieselbe Adresse kommt in die gültigen Redirect-URIs des Clients",
  scopes: "Scopes, durch Leerzeichen getrennt; openid ist erforderlich",
  ca_cert:
    "Stammzertifikat des Anbieters (PEM, eine Kette ist in Ordnung), wenn sein Zertifikat von einer internen CA ausgestellt ist. Leer – die eingebaute Liste von Stammzertifikaten von Node.js",
  login_groups:
    "Zugriffsgruppen im Claim groups (der Mapper „Group Membership“ in Keycloak): ein Gruppenname, mit Beachtung der Groß- und Kleinschreibung (Memory-Users passt auch auf /Memory-Users), oder ein vollständiger Pfad. Ohne Gruppe meldet sich niemand an; eine Gruppe gibt nur die Anmeldung – Rollen vergibt die Administration",
  claims:
    "Namen der Claims: stabile Kennung (LDAP_ID – objectGUID aus dem Verzeichnis, die Verknüpfung mit der Personenkarte und mit der Verzeichnisanmeldung), E-Mail-Adresse (der Benutzername im Gedächtnis), E-Mail-Bestätigung, vollständiger Name, Abteilung, Personalnummer, Gruppen, Anmeldename, Vorname (wie der Arbeitsplatz die Person anspricht; wird bei jeder Anmeldung aktualisiert)",
  timeout_sec: "Zeitlimit einer Anfrage an den Anbieter, in Sekunden (1–60): Metadaten, Schlüssel, der Austausch des Codes",
  private_networks:
    "Private Netze des Anbieters: IPs oder CIDRs, durch Leerzeichen oder Zeilenumbrüche getrennt. Eine private Adresse außerhalb der Liste wird blockiert; leer – alle privaten Adressen werden blockiert. Loopback, Link-Local und Cloud-Metadaten-Adressen sind immer verboten. Eine Regel für die Anmeldung am Arbeitsplatz und für MCP-OAuth",
});
