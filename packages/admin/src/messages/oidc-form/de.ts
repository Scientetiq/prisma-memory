// The workspace sign-in (OIDC) settings form in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { LdapField } from "../../lib/ldap-form";

export const OIDC_GROUPS: Messages<typeof en.OIDC_GROUPS> = [
    { title: "Anbieter", fields: [
            { key: "issuer", category: "oidc", kind: "text", label: "Aussteller (issuer)", placeholder: "https://auth.example.com/realms/example",
                hint: "URL des Ausstellers über HTTPS (in Keycloak: die URL des Realms). Die Metadaten werden aus …/.well-known/openid-configuration gelesen. Der Aussteller in Metadaten und Tokens muss dieser URL entsprechen." },
            { key: "ca_cert", category: "oidc", kind: "multiline", label: "Stammzertifikat des Identitätsanbieters (PEM)", placeholder: "-----BEGIN CERTIFICATE-----\n…\n-----END CERTIFICATE-----",
                hint: "Erforderlich, wenn auth.example.com eine interne CA verwendet. Leer verwendet den System-Vertrauensspeicher des Servers des Gedächtnisses. Nur zusammen mit dem Client-Geheimnis ändern." },
            { key: "timeout_sec", category: "oidc", kind: "number", label: "Zeitlimit, s", hint: "1–60: Metadaten, Schlüssel und Code-Austausch." },
            { key: "private_networks", category: "oidc", kind: "hosts", label: "Private Netze des Anbieters", placeholder: "fd00::5/128",
                hint: "IP-Adressen oder CIDRs, getrennt durch Leerzeichen oder Zeilenumbrüche, zum Beispiel der Proxy vor dem Identitätsanbieter. Private Adressen außerhalb dieser Liste sind gesperrt; leer sperrt alle privaten Adressen. Loopback-, Link-Local- und Cloud-Metadaten-Adressen sind immer gesperrt." },
        ] },
    { title: "Client des Arbeitsplatzes", hint: "Vertraulicher Client beim Identitätsanbieter: Standard flow, PKCE S256 und Client authentication eingeschaltet (Schritt 1 oben).", fields: [
            { key: "client_id", category: "oidc", kind: "text", label: "Client-ID", hint: "Wie beim Identitätsanbieter eingetragen (in Keycloak: Clients → Client des Arbeitsplatzes → Client ID)." },
            { key: "client_secret", category: "oidc", kind: "secret", label: "Client-Geheimnis" },
            { key: "redirect_uri", category: "oidc", kind: "text", label: "Rücksprung-URL",
                hint: "Adresse des Arbeitsplatzes + /auth/oidc/callback. Tragen Sie dieselbe URL beim Identitätsanbieter als erlaubte Redirect-URI des Clients ein (in Keycloak: Valid redirect URIs)." },
            { key: "scopes", category: "oidc", kind: "text", label: "Scopes", placeholder: "openid profile email", hint: "Durch Leerzeichen getrennt; openid ist erforderlich." },
        ] },
    { title: "Wer sich anmelden darf", fields: [
            { key: "login_groups", category: "oidc", kind: "lines", label: "Zugriffsgruppen", placeholder: "memory-users",
                hint: "Eine pro Zeile: ein AD-Gruppenname, wie ihn der Identitätsanbieter liefert, zum Beispiel memory-users (passt auch auf /memory-users), oder ein vollständiger Gruppenpfad. Groß- und Kleinschreibung zählt: Memory-Users ist eine andere Gruppe. Ein bloßer Name passt auch auf verschachtelte Gruppen mit diesem Namen; ein vollständiger Pfad (/memory-users) ist sicherer, wenn der Anbieter vollständige Gruppenpfade sendet (in Keycloak: ein Group Mapper mit full.path). Nur Gruppenmitglieder können sich anmelden." },
            { key: "claims", category: "oidc", kind: "json", label: "Claim-Namen",
                hint: "guid ist LDAP_ID (objectGUID in AD) und identifiziert die Person über alle Anmeldewege des Verzeichnisses hinweg. mail wird zum Benutzernamen, wenn der Identitätsanbieter die E-Mail-Adresse bestätigt (mail_verified). given_name wird in der Begrüßung am Arbeitsplatz verwendet; fehlt er, wird er aus dem vollständigen Namen abgeleitet." },
        ] },
];

export const OIDC_ENABLED: Messages<typeof en.OIDC_ENABLED> = { key: "enabled", category: "oidc", kind: "bool", label: "Anmeldung am Arbeitsplatz über den Identitätsanbieter ist eingeschaltet",
    hint: "Schalten Sie sie ein, sobald Aussteller, Client, Geheimnis, Rücksprung-URL und Zugriffsgruppe gesetzt sind; sonst verweigert das Gateway das Speichern." };

export const OIDC_STEP_TITLES: Messages<typeof en.OIDC_STEP_TITLES> = {
    config: "Einstellungen",
    discovery: "Metadaten",
    issuer: "Aussteller",
    endpoints: "URLs und PKCE",
    jwks: "Signaturschlüssel",
    redirect_uri: "Rücksprung-URL",
    client: "Client",
    groups: "Zugriffsgruppen",
};

export const TEXT: Messages<typeof en.TEXT> = {
  isNotAPrivateNetworkItMust: (value1: string | number | null | undefined): string => `„${value1}“ ist kein privates Netz: Es muss in den IPv4-Bereichen nach RFC 1918, in 100.64.0.0/10 oder in fc00::/7 liegen`,
  isNotAnIPAddressOrCIDR: (value1: string | number | null | undefined): string => `„${value1}“ ist keine IP-Adresse und kein CIDR (zum Beispiel fd00::5/128)`,
  anAccessGroupMemoryUsersIsRequired: "Eine Zugriffsgruppe (memory-users) ist erforderlich; ohne sie kann sich niemand anmelden",
  aReturnURLIsRequiredHttpWorkspace: (value1: string | number | null | undefined): string => `Eine Rücksprung-URL ist erforderlich (http://arbeitsplatz-host${value1}) und muss zum Client beim Identitätsanbieter passen`,
  aClientSecretIsRequiredForThe: "Ein Client-Geheimnis ist für den vertraulichen Client beim Identitätsanbieter erforderlich",
  aClientIDIsRequiredTheCompany: "Eine Client-ID ist erforderlich (der Client des Unternehmens beim Identitätsanbieter, zum Beispiel memory)",
  anIssuerURLIsRequiredHttpsAuth: "Eine URL des Ausstellers ist erforderlich (https://auth.example.com/realms/example)",
  atMostPrivateNetworks: "Höchstens 20 private Netze",
  timeoutMustBeSeconds: "Das Zeitlimit muss 1–60 Sekunden betragen",
  claimMustBeAClaimNameLatin: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `Claim ${value1}: „${value2}“ muss ein Claim-Name sein (lateinische Buchstaben, Ziffern, _ . : -)`,
  eachGroupMustBeANameOr: "Jede Gruppe muss ein Name oder Pfad (/memory-users) in einer Zeile sein, höchstens 255 Zeichen",
  atMostAccessGroups: "Höchstens 20 Zugriffsgruppen",
  theRootCertificateCouldNotBeParsed: "Das Stammzertifikat konnte nicht gelesen werden: kein Block -----BEGIN CERTIFICATE-----",
  theRootCertificateMustBeAtMost: "Das Stammzertifikat darf höchstens 64000 Zeichen lang sein, mit höchstens 10 Zertifikaten in der Kette",
  isNotAScopeNameSpaceSeparated: (value1: string | number | null | undefined): string => `„${value1}“ ist kein Scope-Name (durch Leerzeichen getrennt: openid profile email)`,
  atMostScopes: "Höchstens 20 Scopes",
  openidIsRequiredInTheListOtherwise: "openid ist in der Liste erforderlich; sonst stellt der Identitätsanbieter kein ID-Token aus",
  theReturnURLPathMustBeHandled: (value1: string | number | null | undefined): string => `Der Pfad der Rücksprung-URL muss ${value1} sein (vom Arbeitsplatz verarbeitet)`,
  theReturnURLMustBeHttpS: (value1: string | number | null | undefined): string => `Die Rücksprung-URL muss http(s)://arbeitsplatz-host${value1} lauten, ohne ? oder #`,
  theReturnURLMustBeAtMost: "Die Rücksprung-URL darf höchstens 500 Zeichen lang sein",
  clientIDMustUseLatinLettersDigits: "Die Client-ID darf nur lateinische Buchstaben, Ziffern und Symbole ohne Leerzeichen enthalten, höchstens 255 Zeichen",
  theIssuerURLMustBeHttpsServer: "Die URL des Ausstellers muss eine https://-URL ohne ? oder # sein (Client-Geheimnisse und Tokens erfordern HTTPS)",
};
