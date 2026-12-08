import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-agent_auth.ts";

export default overlay<typeof M>()({
  mode:
    "Quién autoriza el acceso de los agentes desde el navegador. external: un proveedor OAuth externo, como antes, en el apartado «Inicio de sesión de agentes (OAuth)». builtin: la propia memoria, con un servidor de inicio de sesión integrado en la dirección de los agentes y consentimiento en el portal. off: solo se admiten claves personales. Cambiar de modo revoca las conexiones del anterior. builtin solo se puede activar cuando está listo",
  clients:
    "Aplicaciones registradas de antemano (ID de cliente): client_id, tipo de aplicación, etiqueta en la pantalla de consentimiento, estado de activación y direcciones de redirección (como en las anclas de confianza del perímetro externo, con {\"uri\"} para el esquema propio de la aplicación). Desactivar o eliminar una aplicación revoca sus conexiones. Si se elimina una dirección de redirección, fallan los nuevos inicios de sesión que la usen y se mantienen las conexiones ya establecidas con ella. Para cerrar esas conexiones, la persona puede elegir «Desconectar». También se pueden cerrar desde su perfil en el panel o desactivando la aplicación",
  cimd_hosts:
    "De dónde obtiene la memoria el documento de identificación de una aplicación (CIMD): entradas con formato host/prefix/, por ejemplo claude.ai/oauth/. No se carga ningún documento de otro servidor ni de otra ruta. Al eliminar una entrada se revocan las conexiones de las aplicaciones de esa dirección",
  cimd_any_https:
    "Aceptar el documento de identificación de una aplicación desde cualquier dirección HTTPS, salvo direcciones IP y nombres IDN. En la pantalla de consentimiento se indica que la aplicación no figura en la lista de aplicaciones conocidas",
  dcr_enabled:
    "Registro automático de clientes (DCR): la aplicación obtiene su propio ID de cliente. Desactivado de forma predeterminada. En la pantalla de consentimiento se indica que la aplicación no figura en la lista de aplicaciones conocidas. Al desactivarlo se revocan todas las conexiones de este tipo",
  dcr_limits:
    "Límites del registro automático. per_day: registros diarios para toda la memoria (1–10 000). per_day_net: registros desde una misma red (1–1000). per_day_trusted: parte del cupo diario para el conjunto de redes de salida de las aplicaciones en la nube (agent_auth.dcr_trusted_egress), siempre inferior a per_day (0–9999). Las demás redes conservan per_day − per_day_trusted. El reparto predeterminado es a partes iguales. max_clients: aplicaciones activas (1–10 000). unused_hours: horas tras las que se elimina una aplicación que nunca ha iniciado sesión (1–2160)",
  dcr_trusted_egress:
    "Redes de salida de las aplicaciones en la nube para el registro automático (CIDR). Se indican aquí los rangos de salida que publican Anthropic (claude.ai) y OpenAI (ChatGPT), que registran una aplicación por persona desde unas pocas direcciones compartidas. Un registro desde estas redes cuenta para el cupo per_day_trusted de dcr_limits, común a todas estas redes e inferior al cupo diario per_day, en lugar de contar para per_day_net, el límite de una misma red. per_day, max_clients y el límite por minuto y dirección se aplican a todas las redes. Se compara la dirección de la conexión y solo se acepta X-Forwarded-For de un servidor intermediario de confianza de access.trusted_proxies. Se ignora la dirección que envía la aplicación. Hasta 256 redes, con prefijo mínimo /16 (IPv4) o /32 (IPv6). No se admiten rangos que abarquen todo internet, solapamientos ni rangos especiales (bucle local, redes privadas y de servicio, enlace local, multidifusión, documentación, 6to4, Teredo, NAT64 y otros rangos de transición). Si una red se solapa con la de un servidor intermediario de confianza, aparece un aviso en la página «Inicio de sesión de agentes». Si se deja vacío, el límite por red se aplica a todas las redes",
  connection_days:
    "Duración en días de una conexión de agente mediante el inicio de sesión integrado (1–90). Renovar el token no prolonga la conexión",
  idle_days: "Días sin uso tras los que caduca una conexión de agente (1–90)",
});
