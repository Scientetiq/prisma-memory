// German texts of the answers to a request with a wrong value an employee or an agent can cause (table ../request-answers.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { REQUEST_ANSWER } from "../request-answers.ts";

export default overlay<typeof REQUEST_ANSWER>()({
  the_request_body_is_not: "Der Anfragetext ist kein JSON",
  the_request_body_did_not: "Der Anfragetext ist nicht vollständig angekommen, oder seine angegebene Länge ist ungültig oder passt nicht zum Text",
  deleted_0_for_live_records: "deleted: 0 für vorhandene Einträge, 1 für Einträge, die die Person gelöscht hat",
  use_as_the_request_body: "Verwenden Sie für einen geschlossenen Eintrag {\"confirm\": true} als Anfragetext oder lassen Sie den Text leer",
  ids_1_to_50_distinct: "ids: 1 bis 50 verschiedene Kennungen von Hinweisen",
  unseen_true_or_false: "unseen: true oder false",
  code_six_digits_from_the: "code: sechs Ziffern aus der App",
  pending_id_setup_identifier_from: "pending_id: Kennung der Einrichtung aus der Antwort von „Einrichten“",
  proof_code_a_code_from: "proof.code: ein Code aus der App (6 Ziffern) oder ein Wiederherstellungscode",
  label_a_phone_name_from: "label: ein Name des Telefons mit 1 bis 40 Zeichen",
  the_body_must_be_a: "Der Anfragetext muss ein JSON-Objekt {shape} sein",
  not_found: "Nicht gefunden",
});
