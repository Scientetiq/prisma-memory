import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-meetings.ts";

export default overlay<typeof M>()({
  consent_version:
    "Versión del texto de consentimiento de quienes participan en la reunión. Solo se acepta una reunión si consent.version coincide con este valor. Cambiar la versión junto con el texto: la versión anterior deja de aceptarse. v0 es un borrador hasta que las áreas jurídica y de personal de tu empresa aprueben el texto",
  consent_text:
    "Texto de consentimiento que se confirma al enviar una reunión (desde un servicio de transcripción, un agente o un script) mediante una casilla de verificación. Los agentes lo reciben en la respuesta 400 y en GET /api/v1/meetings/consent",
  upload_ticket_ttl_sec:
    "Tiempo en segundos durante el cual funciona un enlace de un solo uso para subir una reunión (POST /api/v1/meetings/uploads, herramienta memory_meeting_upload). Una vez transcurrido, el enlace no acepta el archivo (404) y el agente solicita otro",
  upload_max_mb:
    "Tamaño máximo de una transcripción que se sube mediante un enlace de un solo uso, en MB (1–50). Se aplica a los enlaces emitidos después de guardar el ajuste. Si se supera, se devuelve un 413 y el enlace sigue disponible",
  notify_participants:
    "Correo electrónico sobre una reunión para quienes participan. Si la reunión es nueva, se envía a las personas identificadas salvo a quien la organizó. Si quien la organizó añade a una persona, se envía solo a esa persona. Incluye título, fecha, quién la organizó y un enlace, sin el texto de la reunión. Solo se envía si el correo electrónico está activado (smtp.enabled)",
});
