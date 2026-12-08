// The OIDC form in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { LdapField } from "../../lib/ldap-form";

export const OIDC_GROUPS: Messages<typeof en.OIDC_GROUPS> = [
    { title: "Proveedor", fields: [
            { key: "issuer", category: "oidc", kind: "text", label: "Emisor (issuer)", placeholder: "https://auth.example.com/realms/example",
                hint: "URL HTTPS del emisor (en Keycloak, la URL del ámbito). Los metadatos se leen desde …/.well-known/openid-configuration. El emisor indicado en los metadatos y en los tokens debe coincidir con esta URL." },
            { key: "ca_cert", category: "oidc", kind: "multiline", label: "Certificado raíz del proveedor de identidad (PEM)", placeholder: "-----BEGIN CERTIFICATE-----\n…\n-----END CERTIFICATE-----",
                hint: "Obligatorio si auth.example.com usa una autoridad de certificación interna. Si se deja vacío, se usa el almacén de certificados de confianza del sistema del servidor de la memoria. Cámbialo solo junto con el secreto del cliente." },
            { key: "timeout_sec", category: "oidc", kind: "number", label: "Tiempo de espera, s", hint: "1–60 para los metadatos, las claves y el intercambio de códigos." },
            { key: "private_networks", category: "oidc", kind: "hosts", label: "Redes privadas del proveedor", placeholder: "fd00::5/128",
                hint: "Direcciones IP o rangos CIDR separados por espacios o saltos de línea, por ejemplo, la dirección del proxy situado delante del proveedor de identidad. Se bloquean las direcciones privadas que no figuren en la lista. Si se deja vacía, se bloquean todas. Las direcciones de bucle local, de enlace local y de metadatos de la nube se bloquean siempre." },
        ] },
    { title: "Cliente del portal", hint: "Cliente confidencial en el proveedor de identidad con «Standard flow», PKCE S256 y «Client authentication» activados (paso 1, arriba).", fields: [
            { key: "client_id", category: "oidc", kind: "text", label: "ID del cliente", hint: "Tal como figura en el proveedor de identidad (en Keycloak: «Clients → workspace client → Client ID»)." },
            { key: "client_secret", category: "oidc", kind: "secret", label: "Secreto del cliente" },
            { key: "redirect_uri", category: "oidc", kind: "text", label: "URL de retorno",
                hint: "URL del portal + /auth/oidc/callback. Introduce esa misma URL entre las URI de redirección permitidas para el cliente en el proveedor de identidad (en Keycloak: «Valid redirect URIs»)." },
            { key: "scopes", category: "oidc", kind: "text", label: "Alcances", placeholder: "openid profile email", hint: "Separados por espacios. Es obligatorio incluir openid." },
        ] },
    { title: "Quién puede iniciar sesión", fields: [
            { key: "login_groups", category: "oidc", kind: "lines", label: "Grupos de acceso", placeholder: "memory-users",
                hint: "Uno por línea. Introduce un nombre de grupo de AD tal como lo devuelve el proveedor de identidad, por ejemplo, memory-users (también coincide con /memory-users), o una ruta completa de grupo. Se distinguen mayúsculas y minúsculas: Memory-Users es otro grupo. Un nombre sin ruta también coincide con grupos anidados que se llamen igual. Es más seguro usar una ruta completa (/memory-users) si el proveedor devuelve rutas completas (en Keycloak, mediante un mapeador de grupos con full.path). Solo pueden iniciar sesión quienes integren esos grupos." },
            { key: "claims", category: "oidc", kind: "json", label: "Nombres de declaraciones",
                hint: "guid corresponde a LDAP_ID (objectGUID de AD) e identifica a la persona en los distintos métodos de inicio de sesión del directorio. Se usa mail como nombre de usuario si el proveedor de identidad verifica la dirección de correo electrónico (mail_verified). El saludo del portal usa given_name. Si no se recibe, el nombre se toma del nombre completo." },
        ] },
];

export const OIDC_ENABLED: Messages<typeof en.OIDC_ENABLED> = { key: "enabled", category: "oidc", kind: "bool", label: "Inicio de sesión en el portal con el proveedor de identidad activado",
    hint: "Actívalo una vez configurados el emisor, el cliente, el secreto, la URL de retorno y el grupo de acceso. Si falta alguno de estos datos, la puerta de enlace no guardará la configuración." };

export const OIDC_STEP_TITLES: Messages<typeof en.OIDC_STEP_TITLES> = {
    config: "configuración",
    discovery: "metadatos",
    issuer: "emisor",
    endpoints: "URL y PKCE",
    jwks: "claves de firma",
    redirect_uri: "URL de retorno",
    client: "cliente",
    groups: "grupos de acceso",
};

export const TEXT: Messages<typeof en.TEXT> = {
  isNotAPrivateNetworkItMust: (value1: string | number | null | undefined): string => `«${value1}» no es una red privada: debe estar dentro de los rangos IPv4 de RFC 1918, 100.64.0.0/10 o fc00::/7`,
  isNotAnIPAddressOrCIDR: (value1: string | number | null | undefined): string => `«${value1}» no es una dirección IP ni un rango CIDR (por ejemplo, fd00::5/128)`,
  anAccessGroupMemoryUsersIsRequired: "se requiere un grupo de acceso (memory-users). Sin este grupo, no se puede iniciar sesión",
  aReturnURLIsRequiredHttpWorkspace: (value1: string | number | null | undefined): string => `se requiere una URL de retorno (http://workspace-host${value1}) que coincida con la configurada para el cliente en el proveedor de identidad`,
  aClientSecretIsRequiredForThe: "se requiere un secreto para el cliente confidencial en el proveedor de identidad",
  aClientIDIsRequiredTheCompany: "se requiere el ID del cliente de la empresa en el proveedor de identidad, por ejemplo, memory",
  anIssuerURLIsRequiredHttpsAuth: "se requiere la URL del emisor (https://auth.example.com/realms/example)",
  atMostPrivateNetworks: "máximo de 20 redes privadas",
  timeoutMustBeSeconds: "el tiempo de espera debe ser de 1 a 60 segundos",
  claimMustBeAClaimNameLatin: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `declaración ${value1}: «${value2}» debe ser un nombre de declaración (letras latinas, dígitos, _ . : -)`,
  eachGroupMustBeANameOr: "cada grupo debe ser un nombre o una ruta (/memory-users) en una sola línea de hasta 255 caracteres",
  atMostAccessGroups: "máximo de 20 grupos de acceso",
  theRootCertificateCouldNotBeParsed: "no se pudo interpretar el certificado raíz: falta el bloque -----BEGIN CERTIFICATE-----",
  theRootCertificateMustBeAtMost: "el certificado raíz admite hasta 64 000 caracteres y la cadena, hasta 10 certificados",
  isNotAScopeNameSpaceSeparated: (value1: string | number | null | undefined): string => `«${value1}» no es un nombre de alcance (separa los nombres con espacios: openid profile email)`,
  atMostScopes: "máximo de 20 alcances",
  openidIsRequiredInTheListOtherwise: "la lista debe incluir openid para que el proveedor de identidad emita un token de ID",
  theReturnURLPathMustBeHandled: (value1: string | number | null | undefined): string => `la ruta de la URL de retorno debe ser ${value1} (la gestiona el portal)`,
  theReturnURLMustBeHttpS: (value1: string | number | null | undefined): string => `la URL de retorno debe ser http(s)://workspace-host${value1}, sin ? ni #`,
  theReturnURLMustBeAtMost: "la URL de retorno admite hasta 500 caracteres",
  clientIDMustUseLatinLettersDigits: "el ID del cliente debe usar letras latinas, dígitos y símbolos, sin espacios, con un máximo de 255 caracteres",
  theIssuerURLMustBeHttpsServer: "la URL del emisor debe empezar por https:// y no puede incluir ? ni #. Los secretos de los clientes y los tokens requieren HTTPS",
};
