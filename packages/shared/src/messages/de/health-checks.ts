// German texts of the shared health producers (table ../health-checks.ts): why alert mail is not sent, the reranker's state, a check without an answer, the advice for a model address on 0.0.0.0. Setting keys, labels of checks and numbers stay as written.
import { overlay } from "../../i18n-overlay.ts";
import type { HEALTH_CHECK } from "../health-checks.ts";
export default overlay<typeof HEALTH_CHECK>()({
  alert_mail_off_both: "E-Mail ist ausgeschaltet (smtp.enabled) und es sind keine Empfänger festgelegt (admin.alert_recipients)",
  alert_mail_off_mail: "E-Mail ist ausgeschaltet (smtp.enabled)",
  alert_mail_off_recipients: "keine Empfänger festgelegt (admin.alert_recipients)",
  reranker_off: "Reranker ist ausgeschaltet",
  reranker_calls: "Reranker: {failed}/{calls} Aufrufe in der letzten Stunde fehlgeschlagen; gemeinsames Token-Limit: {tpm} (dieser Prozess)",
  reranker_calls_paused: "Reranker: {failed}/{calls} Aufrufe in der letzten Stunde fehlgeschlagen; gemeinsames Token-Limit: {tpm}; pausiert, die Suche nutzt RRF (dieser Prozess)",
  no_response_within: "{label}: keine Antwort innerhalb von {ms} ms",
  this_host_hint: "0.0.0.0 ist eine Abhöradresse (alle Schnittstellen), kein Ziel: Hier wird sie wie 127.0.0.1 verwendet; schreiben Sie 127.0.0.1 oder den Dienstnamen",
  gateway_responded: "Gateway antwortete mit {status}",
});
