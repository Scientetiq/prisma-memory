// The single sign-on settings form of the admin panel in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { LdapField } from "../../lib/ldap-form";

export const OIDC_GROUPS: Messages<typeof en.OIDC_GROUPS> = [
    { title: "Fournisseur", fields: [
            { key: "issuer", category: "oidc", kind: "text", label: "Émetteur (issuer)", placeholder: "https://auth.example.com/realms/example",
                hint: "Adresse de l’émetteur en HTTPS (dans Keycloak : l’adresse du realm). Les métadonnées sont lues à l’adresse …/.well-known/openid-configuration. L’émetteur indiqué dans les métadonnées et les jetons doit correspondre à cette adresse." },
            { key: "ca_cert", category: "oidc", kind: "multiline", label: "Certificat racine du fournisseur d’identité (PEM)", placeholder: "-----BEGIN CERTIFICATE-----\n…\n-----END CERTIFICATE-----",
                hint: "Obligatoire si auth.example.com utilise une autorité interne. Vide, le magasin de confiance système du serveur de la mémoire est utilisé. À modifier uniquement avec le secret du client." },
            { key: "timeout_sec", category: "oidc", kind: "number", label: "Délai d’attente, s", hint: "1 à 60 : métadonnées, clés et échange du code." },
            { key: "private_networks", category: "oidc", kind: "hosts", label: "Réseaux privés du fournisseur", placeholder: "fd00::5/128",
                hint: "Adresses IP ou CIDR séparés par des espaces ou des retours à la ligne, par exemple le proxy placé devant le fournisseur d’identité. Les adresses privées hors de cette liste sont bloquées ; vide, toutes les adresses privées sont bloquées. Les adresses de bouclage, de lien local et de métadonnées cloud sont toujours bloquées." },
        ] },
    { title: "Client du portail", hint: "Client confidentiel chez le fournisseur d’identité : « Standard flow », PKCE S256 et « Client authentication » activés (étape 1 ci-dessus).", fields: [
            { key: "client_id", category: "oidc", kind: "text", label: "Client ID", hint: "Tel qu’il est enregistré chez le fournisseur d’identité (dans Keycloak : Clients → client du portail → Client ID)." },
            { key: "client_secret", category: "oidc", kind: "secret", label: "Secret du client" },
            { key: "redirect_uri", category: "oidc", kind: "text", label: "Adresse de retour",
                hint: "Adresse du portail + /auth/oidc/callback. Saisissez la même adresse comme URI de redirection autorisée du client chez le fournisseur d’identité (dans Keycloak : Valid redirect URIs)." },
            { key: "scopes", category: "oidc", kind: "text", label: "Scopes", placeholder: "openid profile email", hint: "Séparés par des espaces ; openid est obligatoire." },
        ] },
    { title: "Qui peut se connecter", fields: [
            { key: "login_groups", category: "oidc", kind: "lines", label: "Groupes d’accès", placeholder: "memory-users",
                hint: "Un par ligne : le nom d’un groupe AD tel que le renvoie le fournisseur d’identité, par exemple memory-users (correspond aussi à /memory-users), ou un chemin de groupe complet. Sensible à la casse : Memory-Users est un autre groupe. Un nom seul correspond aussi aux groupes imbriqués portant ce nom ; un chemin complet (/memory-users) est plus sûr lorsque le fournisseur envoie les chemins complets des groupes (dans Keycloak : un mappeur de groupes avec full.path). Seuls les membres de ces groupes peuvent se connecter." },
            { key: "claims", category: "oidc", kind: "json", label: "Noms des claims",
                hint: "guid correspond à LDAP_ID (objectGUID dans AD) et identifie la personne d’une méthode de connexion à l’annuaire à l’autre. mail devient l’identifiant si le fournisseur d’identité vérifie l’adresse e-mail (mail_verified). given_name sert à saluer la personne dans le portail ; s’il est absent, il est déduit du nom complet." },
        ] },
];

export const OIDC_ENABLED: Messages<typeof en.OIDC_ENABLED> = { key: "enabled", category: "oidc", kind: "bool", label: "Connexion au portail via le fournisseur d’identité activée",
    hint: "Activez-la une fois l’émetteur, le client, le secret, l’adresse de retour et le groupe d’accès définis ; sinon, la passerelle refuse l’enregistrement." };

export const OIDC_STEP_TITLES: Messages<typeof en.OIDC_STEP_TITLES> = {
    config: "paramètres",
    discovery: "métadonnées",
    issuer: "émetteur",
    endpoints: "adresses et PKCE",
    jwks: "clés de signature",
    redirect_uri: "adresse de retour",
    client: "client",
    groups: "groupes d’accès",
};

export const TEXT: Messages<typeof en.TEXT> = {
  isNotAPrivateNetworkItMust: (value1: string | number | null | undefined): string => `« ${value1} » n’est pas un réseau privé : il doit appartenir aux plages IPv4 de la RFC 1918, à 100.64.0.0/10 ou à fc00::/7`,
  isNotAnIPAddressOrCIDR: (value1: string | number | null | undefined): string => `« ${value1} » n’est ni une adresse IP ni un CIDR (par exemple fd00::5/128)`,
  anAccessGroupMemoryUsersIsRequired: "un groupe d’accès (memory-users) est obligatoire ; sans lui, personne ne peut se connecter",
  aReturnURLIsRequiredHttpWorkspace: (value1: string | number | null | undefined): string => `une adresse de retour est obligatoire (http://hote-du-portail${value1}), identique à celle du client chez le fournisseur d’identité`,
  aClientSecretIsRequiredForThe: "un secret du client est obligatoire pour le client confidentiel chez le fournisseur d’identité",
  aClientIDIsRequiredTheCompany: "un identifiant du client est obligatoire (le client de l’entreprise chez le fournisseur d’identité, par exemple memory)",
  anIssuerURLIsRequiredHttpsAuth: "une adresse d’émetteur est obligatoire (https://auth.example.com/realms/example)",
  atMostPrivateNetworks: "20 réseaux privés au maximum",
  timeoutMustBeSeconds: "le délai d’attente doit être compris entre 1 et 60 secondes",
  claimMustBeAClaimNameLatin: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `claim ${value1} : « ${value2} » doit être un nom de claim (lettres latines, chiffres, _ . : -)`,
  eachGroupMustBeANameOr: "chaque groupe doit être un nom ou un chemin (/memory-users) sur une seule ligne, 255 caractères au maximum",
  atMostAccessGroups: "20 groupes d’accès au maximum",
  theRootCertificateCouldNotBeParsed: "le certificat racine n’a pas pu être lu : aucun bloc -----BEGIN CERTIFICATE-----",
  theRootCertificateMustBeAtMost: "le certificat racine ne doit pas dépasser 64 000 caractères, avec 10 certificats au maximum dans la chaîne",
  isNotAScopeNameSpaceSeparated: (value1: string | number | null | undefined): string => `« ${value1} » n’est pas un nom de scope (séparés par des espaces : openid profile email)`,
  atMostScopes: "20 scopes au maximum",
  openidIsRequiredInTheListOtherwise: "openid est obligatoire dans la liste ; sinon, le fournisseur d’identité n’émet aucun jeton d’identité",
  theReturnURLPathMustBeHandled: (value1: string | number | null | undefined): string => `le chemin de l’adresse de retour doit être ${value1} (traité par le portail)`,
  theReturnURLMustBeHttpS: (value1: string | number | null | undefined): string => `l’adresse de retour doit être http(s)://hote-du-portail${value1}, sans ? ni #`,
  theReturnURLMustBeAtMost: "l’adresse de retour ne doit pas dépasser 500 caractères",
  clientIDMustUseLatinLettersDigits: "l’identifiant du client doit utiliser des lettres latines, des chiffres et des symboles sans espaces, 255 caractères au maximum",
  theIssuerURLMustBeHttpsServer: "l’adresse de l’émetteur doit être une adresse https:// sans ? ni # (les secrets de client et les jetons exigent HTTPS)",
};
