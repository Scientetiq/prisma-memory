import { overlay } from "@memory/shared/i18n-overlay";
import type { PLAN_REFUSAL } from "../plan-refusals.ts";

export default overlay<typeof PLAN_REFUSAL>()({
  you_can_only_cancel_a: "Solo puedes cancelar un plan antes de que empiece a aplicarse",
  these_changes_are_outside_the: "Estos cambios están fuera del plan",
  you_can_only_edit_the: "Solo puedes editar la lista antes de aplicar el plan",
  the_plan_expired_create_a: "El plan caducó. Crea uno nuevo",
  plan_cancelled: "Plan cancelado",
  you_can_only_exclude_pending:
    "Solo puedes excluir cambios pendientes de este plan",
  the_meeting_is_moving_between:
    "La reunión se está moviendo entre clases de datos. Inténtalo de nuevo en un minuto",
  the_meeting_has_more_than:
    "La reunión tiene más de {max} registros extraídos, demasiados para un solo plan de cambios",
  to_replace_the_assignee_in:
    "Para sustituir a la persona responsable en todos los registros, indica la propia reunión. No se puede hacer en un registro individual",
  moves_already_wait_for_the:
    "Ya hay {confirmation_pending_max} traslados esperando la confirmación de la persona en el portal. Pide a la persona que los aplique o los cancele antes.",
  more_than_records_match_narrow:
    "Coinciden más de {max} registros. Acota los criterios",
  change_plans_do_not_support:
    "Los planes de cambios no admiten esta operación",
  trash_can_be_filtered_by:
    "La papelera se puede filtrar por espacio y por tipo de registro",
  specify_a_space_entity_author:
    "Indica un espacio, una entidad, quien creó el registro o una consulta",
  only_a_person_can_apply:
    "Solo una persona puede aplicar este plan de cambios en el portal",
  only_a_person_and_their:
    "Solo una persona y sus claves pueden acceder a los planes de cambios",
});
