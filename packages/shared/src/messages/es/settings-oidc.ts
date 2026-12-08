import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-oidc.ts";

export default overlay<typeof M>()({
  enabled:
    "Inicio de sesión en el portal mediante el proveedor de identidad (OpenID Connect), la segunda opción tras el directorio. Activar tras configurar el emisor, el cliente, el secreto, la dirección de redirección y el grupo de acceso. Usar primero «Comprobar proveedor»",
  issuer:
    "Emisor: dirección HTTPS del proveedor (en Keycloak, la del dominio de autenticación): https://auth.example.com/realms/main. Los metadatos se leen de …/.well-known/openid-configuration. El emisor de los metadatos y los tokens debe coincidir con esta dirección",
  client_id:
    "ID del cliente confidencial del portal en el proveedor. Por defecto está vacío para evitar que un nombre de ejemplo se use como valor real",
  client_secret:
    "Secreto del cliente. Se guarda cifrado, nunca se devuelve al panel de administración y solo se envía al proveedor al intercambiar el código",
  redirect_uri:
    "Dirección de redirección: http(s)://workspace-address/auth/oidc/callback, por ejemplo https://memory.example.com/auth/oidc/callback. Usar la misma dirección entre las URI de redirección válidas del cliente",
  scopes: "Alcances separados por espacios. openid es obligatorio",
  ca_cert:
    "Certificado raíz del proveedor (PEM, admite una cadena de certificados) cuando una CA interna emite su certificado. Si se deja vacío, se usa la lista de certificados raíz de Node.js",
  login_groups:
    "Grupos de acceso en el atributo groups (mapeador «Group Membership» en Keycloak): nombre de grupo que distingue entre mayúsculas y minúsculas (Memory-Users también coincide con /Memory-Users) o ruta completa. Pertenecer a uno de estos grupos solo permite iniciar sesión. Sin grupo no hay acceso. La administración asigna los roles",
  claims:
    "Nombres de los atributos del token: identificador estable (LDAP_ID, el objectGUID del directorio, que vincula con el perfil de la persona y con el inicio de sesión del directorio), correo electrónico (el nombre de usuario en la memoria), verificación del correo electrónico, nombre completo, departamento, número de identificación del personal, grupos, nombre de inicio de sesión y nombre de pila (el que usa el portal para dirigirse a la persona, actualizado en cada inicio de sesión)",
  timeout_sec:
    "Tiempo de espera de una petición al proveedor, en segundos (1–60), para metadatos, claves e intercambio de código",
  private_networks:
    "Redes privadas del proveedor: direcciones IP o bloques CIDR separados por espacios o saltos de línea. Se bloquea toda dirección privada fuera de la lista. Si se deja vacío, se bloquean todas las direcciones privadas. Las direcciones de bucle local, de enlace local y de metadatos de la nube están siempre prohibidas. La regla se aplica al inicio de sesión en el portal y a MCP OAuth",
});
