import { overlay } from "@memory/shared/i18n-overlay";
import type { REQUEST_ANSWER } from "../request-answers.ts";

export default overlay<typeof REQUEST_ANSWER>()({
  the_request_body_is_not: "El cuerpo de la petición no es JSON",
  the_request_body_did_not: "El cuerpo de la petición no llegó completo, o su longitud declarada no es válida o no coincide con el cuerpo",
  deleted_0_for_live_records:
    "deleted: 0 para registros activos, 1 para registros eliminados por la persona",
  use_as_the_request_body:
    "Usa {\"confirm\": true} como cuerpo de la petición para un registro cerrado, o deja el cuerpo vacío",
  ids_1_to_50_distinct: "ids: de 1 a 50 identificadores de aviso distintos",
  unseen_true_or_false: "unseen: true o false",
  code_six_digits_from_the: "code: seis dígitos de la aplicación",
  pending_id_setup_identifier_from:
    "pending_id: identificador de configuración de la respuesta de «Configurar»",
  proof_code_a_code_from:
    "proof.code: un código de la aplicación (6 dígitos) o un código de recuperación",
  label_a_phone_name_from: "label: el nombre de un teléfono, de 1 a 40 caracteres",
  the_body_must_be_a: "El cuerpo debe ser un objeto JSON {shape}",
  not_found: "No encontrado",
});
