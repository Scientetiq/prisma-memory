import { overlay } from "../../i18n-overlay.ts";
import type { SP_OIDC } from "../setting-problems-oidc.ts";

export default overlay<typeof SP_OIDC>()({
  theIssuerUrlMustBeHttps:
    "la URL del emisor debe ser https://server/realms/name, sin ? ni # (los secretos de cliente y los tokens exigen HTTPS)",
  clientIdMustUseLatinLetters:
    "el ID de cliente debe usar letras latinas, dígitos y símbolos sin espacios, de hasta 255 caracteres",
  theReturnUrlMustBeAt: "la dirección de retorno debe tener como máximo 500 caracteres",
  callbackUrlHttpSWorkspaceAddress:
    "dirección de redirección: http(s)://workspace-address{oidcCallbackPath}, sin ? ni #",
  callbackUrlPathHandledByThe:
    "ruta de la dirección de redirección: {oidcCallbackPath} (la atiende el portal)",
  openidIsRequiredInTheList:
    "openid es obligatorio en la lista; de lo contrario, el proveedor de identidad no emite un token de ID",
  atMost20Scopes: "como máximo 20 alcances",
  isNotAScopeNameSeparate:
    "“{s}” no es un nombre de alcance (separa los nombres con espacios: openid profile email)",
  theRootCertificateMustBeAt:
    "el certificado raíz debe tener como máximo 64000 caracteres, con como máximo 10 certificados en la cadena",
  couldNotParseTheRootCertificate: "no se pudo interpretar el certificado raíz: {message}",
  atMost20AccessGroups: "como máximo 20 grupos de acceso",
  eachGroupMustBeAName:
    "cada grupo debe ser un nombre o una ruta (/memory-users) en una sola línea, de hasta 255 caracteres",
  claimMustBeAClaimName:
    "claim {k}: “{v}” debe ser un nombre de claim (letras latinas, dígitos, _ . : -)",
  timeoutMustBe160Seconds: "el tiempo de espera debe ser de 1 a 60 segundos",
  atMost20PrivateNetworks: "como máximo 20 redes privadas",
  anIssuerUrlIsRequiredHttps:
    "se requiere la URL del emisor (https://auth.example.com/realms/example)",
  aClientIdIsRequiredThe:
    "se requiere un ID de cliente (el cliente en el proveedor de identidad, por ejemplo memory)",
  aClientSecretIsRequiredFor:
    "se requiere un secreto de cliente para el cliente confidencial en el proveedor de identidad",
  redirectUriRequiredHttpExampleCom:
    "se requiere la dirección de redirección (http://example.com{oidcCallbackPath}), igual a la del cliente en el proveedor de identidad",
  anAccessGroupMemoryUsersIs:
    "hace falta un grupo de acceso (memory-users); sin él nadie puede iniciar sesión",
  isNotAnIpAddressOr:
    "“{entry}” no es una dirección IP ni un bloque CIDR (por ejemplo, 10.0.0.5/32)",
  isNotAPrivateNetworkUse:
    "“{entry}” no es una red privada. Usa un rango dentro de 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 100.64.0.0/10, fc00::/7",
  metadataIssuerDoesNotMatchThe:
    "el emisor de los metadatos “{logText}” no coincide con el emisor configurado “{issuer}”",
  isNotAValidAddress: "{k} no es una dirección válida: {logText}",
  doesNotUseHttps: "{k} no usa HTTPS: {logText}",
  containsAUsernamePasswordOrIn:
    "{k} contiene un nombre de usuario, una contraseña o # en la dirección",
  isOnHostAndTheIssuer:
    "{k} está en el host “{logText}” y el emisor está en “{host}”. Las direcciones del proveedor deben estar en el host del emisor",
  providerDoesNotAdvertisePkceS256:
    "el proveedor no anuncia PKCE S256 (code_challenge_methods_supported)",
  providerDoesNotAcceptAClient:
    "el proveedor no acepta un secreto de cliente (token_endpoint_auth_methods_supported no incluye client_secret_basic ni client_secret_post)",
  noSupportedIdTokenSigningAlgorithm:
    "ningún algoritmo de firma del token de ID admitido (RS256, PS256, ES256…)",
  issuerSlash:
    "emisor “{issuer}”: indica \"{published}\"; solo se diferencia de los metadatos en la \"/\" final, y el emisor debe coincidir exactamente (OpenID Connect Discovery 1.0 §4.3)",
  missingEndpoint: "falta {k}",
});
