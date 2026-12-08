import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-oauth.ts";

export default overlay<typeof M>()({
  enabled:
    "Inicio de sesión de agentes MCP en el navegador con un proveedor de identidad externo (OpenID Connect). Activar después de configurar los clientes públicos del proveedor y la dirección HTTPS del recurso",
  issuer:
    "Emisor del proveedor por HTTPS. Debe coincidir exactamente con iss del token de acceso. Es independiente del cliente confidencial del portal",
  resource_url:
    "URL canónica HTTPS del recurso con la ruta /mcp, igual a aud del token. Solo se admite HTTP en una dirección de bucle local para pruebas. Si se ha configurado access.cloud_agent_base_url, usar exactamente <that address>/mcp (esa dirección seguida de /mcp). Al cambiarla se revocan todas las conexiones y hay que iniciar sesión de nuevo",
  ca_cert:
    "CA raíz del proveedor en formato PEM. Si se deja vacío, se usan los certificados raíz del sistema. El certificado no es secreto",
  allowed_clients:
    "Valores permitidos de azp para las aplicaciones: codex, claude_code, cursor, cloud_other. Se rechazan los clientes desconocidos y script",
  scope: "Alcance obligatorio del token de acceso: mcp:memory. offline_access no se publica en los metadatos del recurso",
  timeout_sec: "Tiempo de espera para cargar los metadatos del proveedor y el JWKS, de 1 a 60 segundos. No se siguen redirecciones",
  connection_days:
    "Duración de la conexión desde el primer inicio de sesión, de 1 a 90 días. La renovación del token no la prorroga. Se envía un aviso 14 días antes de que caduque",
});
