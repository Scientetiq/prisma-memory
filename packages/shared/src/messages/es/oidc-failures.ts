import { overlay } from "../../i18n-overlay.ts";
import type { OIDC_FAILURES } from "../oidc-failures.ts";

export default overlay<typeof OIDC_FAILURES>()({
  oidc_disabled:
    "El inicio de sesión mediante el proveedor de identidad está desactivado. La administración de la memoria puede activarlo en «Inicio de sesión único (SSO)» del panel de administración",
  oidc_not_configured:
    "La configuración del inicio de sesión mediante el proveedor de identidad está incompleta. La administración puede terminarla en «Inicio de sesión único (SSO)» del panel de administración",
  oidc_dns_failed:
    "El servidor de la memoria no puede resolver el nombre del servidor del proveedor de identidad. Revisa la dirección del emisor y el DNS del servidor de la memoria",
  oidc_unreachable:
    "El servidor de la memoria no puede conectarse con el proveedor de identidad. Revisa la dirección del emisor y el acceso de red desde el servidor de la memoria (puerto 443)",
  oidc_tls_failed:
    "No se pudo establecer una conexión segura con el proveedor de identidad. Revisa el certificado raíz en «Inicio de sesión único (SSO)»",
  oidc_timeout:
    "El proveedor de identidad no respondió a tiempo. Revisa su disponibilidad y el tiempo de espera en «Inicio de sesión único (SSO)»",
  oidc_bad_response:
    "El proveedor de identidad no devolvió una respuesta OpenID Connect válida. Revisa la dirección del emisor (en Keycloak: …/realms/ seguido del nombre del realm)",
  oidc_address_blocked:
    "Una regla de red del servidor de la memoria bloquea la dirección del proveedor de identidad. Revisa «Redes privadas del proveedor» en «Inicio de sesión único (SSO)»",
  oidc_discovery_invalid:
    "Los metadatos del proveedor de identidad no son válidos para iniciar sesión. Consulta «Comprobar proveedor» en «Inicio de sesión único (SSO)»",
  oidc_client_rejected:
    "El proveedor de identidad rechazó el cliente de la memoria. Revisa el ID de cliente y el secreto de cliente en «Inicio de sesión único (SSO)»",
  oidc_code_invalid:
    "El inicio de sesión no se completó. El código de inicio de sesión caducó o ya se había usado. Empieza de nuevo",
  oidc_token_invalid:
    "El proveedor de identidad devolvió un token que no superó la validación. Se denegó el inicio de sesión",
  oidc_claim_missing:
    "Al token del proveedor de identidad le falta un claim obligatorio. Revisa los claims que emite el cliente (LDAP_ID, email, groups) y los nombres de los claims en «Inicio de sesión único (SSO)»",
  oidc_claim_invalid:
    "Los datos de la cuenta del proveedor de identidad contienen caracteres no válidos. Ponte en contacto con la administración de la memoria",
  oidc_state_invalid:
    "El intento de inicio de sesión caducó o ya se había completado. Empieza de nuevo",
  oidc_provider_error: "El proveedor de identidad no pudo completar el inicio de sesión",
  oidc_rate_limited:
    "Demasiados intentos de inicio de sesión mediante el proveedor de identidad. Espera un minuto",
  oidc_request_invalid:
    "La respuesta de inicio de sesión del proveedor de identidad tiene un formato no válido. Empieza de nuevo",
  oidc_internal:
    "El inicio de sesión mediante el proveedor de identidad falló por un error interno de la memoria. Inténtalo de nuevo o inicia sesión con tu nombre de usuario y tu contraseña",
});
