// Spanish texts of ../health-checks.ts. Each text reads after the name of its check and a dash; placeholders ({label}, {ms}, {failed}, {calls}, {tpm}, {status}), setting keys (smtp.enabled, admin.alert_recipients), the address 0.0.0.0 and the name RRF stay as written.
import { overlay } from "../../i18n-overlay.ts";
import type { HEALTH_CHECK } from "../health-checks.ts";

export default overlay<typeof HEALTH_CHECK>()({
  alert_mail_off_both: "el correo electrónico está desactivado (smtp.enabled) y no hay destinatarios (admin.alert_recipients)",
  alert_mail_off_mail: "el correo está desactivado (smtp.enabled)",
  alert_mail_off_recipients: "no hay destinatarios (admin.alert_recipients)",
  reranker_off: "el modelo de reordenación está desactivado",
  reranker_calls: "modelo de reordenación: {failed}/{calls} llamadas fallidas en la última hora; límite de tokens compartido: {tpm} (este proceso)",
  reranker_calls_paused: "modelo de reordenación: {failed}/{calls} llamadas fallidas en la última hora; límite de tokens compartido: {tpm}; en pausa, la búsqueda usa RRF (este proceso)",
  no_response_within: "{label}: sin respuesta en {ms} ms",
  this_host_hint: "0.0.0.0 es una dirección de escucha (todas las interfaces), no un destino: aquí se usa como 127.0.0.1; escribe 127.0.0.1 o el nombre del servicio",
  gateway_responded: "la puerta de enlace respondió con {status}",
});
