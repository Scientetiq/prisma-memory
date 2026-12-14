// French (fr) texts of ../request-answers.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { REQUEST_ANSWER } from "../request-answers.ts";

export default overlay<typeof REQUEST_ANSWER>()({
  the_request_body_is_not: "Le corps de la requête n’est pas du JSON",
  the_request_body_did_not: "Le corps de la requête n’est pas arrivé en entier, ou sa longueur déclarée n’est pas valide ou ne correspond pas au corps",
  deleted_0_for_live_records: "deleted : 0 pour les fiches actives, 1 pour les fiches supprimées par la personne",
  use_as_the_request_body: "Utilisez {\"confirm\": true} comme corps de la requête pour une fiche fermée, ou laissez le corps vide",
  ids_1_to_50_distinct: "ids : de 1 à 50 identifiants de notifications distincts",
  unseen_true_or_false: "unseen : true ou false",
  code_six_digits_from_the: "code : six chiffres de l’application",
  pending_id_setup_identifier_from: "pending_id : identifiant de configuration issu de la réponse « Configurer »",
  proof_code_a_code_from: "proof.code : un code de l’application (6 chiffres) ou un code de secours",
  label_a_phone_name_from: "label : un nom de téléphone de 1 à 40 caractères",
  the_body_must_be_a: "Le corps doit être un objet JSON {shape}",
  not_found: "Introuvable",
});
