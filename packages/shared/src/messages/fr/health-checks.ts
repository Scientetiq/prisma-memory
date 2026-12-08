// French texts of ../health-checks.ts: why alert mail is not sent, the reranker's state, a check that got no answer in time, the advice for a model address on 0.0.0.0 and the legacy model gateway's answer. Setting keys, labels of checks and numbers stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { HEALTH_CHECK } from "../health-checks.ts";

export default overlay<typeof HEALTH_CHECK>()({
  alert_mail_off_both: "l’envoi de courriels est désactivé (smtp.enabled) et aucun destinataire n’est défini (admin.alert_recipients)",
  alert_mail_off_mail: "l’envoi de courriels est désactivé (smtp.enabled)",
  alert_mail_off_recipients: "aucun destinataire défini (admin.alert_recipients)",
  reranker_off: "le reclassement est désactivé",
  reranker_calls: "reclassement : {failed}/{calls} appels en échec depuis une heure ; limite de jetons partagée : {tpm} (ce processus)",
  reranker_calls_paused: "reclassement : {failed}/{calls} appels en échec depuis une heure ; limite de jetons partagée : {tpm} ; en pause, la recherche utilise RRF (ce processus)",
  no_response_within: "{label} : pas de réponse en {ms} ms",
  this_host_hint: "0.0.0.0 est une adresse d’écoute (toutes les interfaces), pas une destination : elle est utilisée ici comme 127.0.0.1 ; écrivez 127.0.0.1 ou le nom du service",
  gateway_responded: "la passerelle a répondu {status}",
});
