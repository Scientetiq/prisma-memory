// French (fr) texts of ../plan-refusals.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { PLAN_REFUSAL } from "../plan-refusals.ts";

export default overlay<typeof PLAN_REFUSAL>()({
  you_can_only_cancel_a: "Vous ne pouvez annuler un plan qu’avant le début de son application",
  these_changes_are_outside_the: "Ces modifications ne font pas partie du plan",
  you_can_only_edit_the: "Vous ne pouvez modifier la liste qu’avant d’appliquer le plan",
  the_plan_expired_create_a: "Le plan a expiré. Créez-en un nouveau",
  plan_cancelled: "Plan annulé",
  you_can_only_exclude_pending: "Vous ne pouvez exclure que les modifications en attente de ce plan",
  the_meeting_is_moving_between: "La réunion change de classe. Réessayez dans une minute",
  the_meeting_has_more_than: "La réunion compte plus de {max} événements, ce qui est trop pour un plan de modifications",
  to_replace_the_assignee_in: "Pour remplacer la personne chargée dans tous les événements, indiquez la réunion elle-même. Vous ne pouvez pas le faire sur un événement isolé",
  moves_already_wait_for_the: "{confirmation_pending_max} déplacements attendent déjà la confirmation de la personne dans le portail. Demandez-lui d’abord de les appliquer ou de les annuler.",
  more_than_records_match_narrow: "Plus de {max} fiches correspondent. Affinez les critères",
  change_plans_do_not_support: "Les plans de modifications ne prennent pas en charge cette opération",
  trash_can_be_filtered_by: "La corbeille peut être filtrée par espace et par type de fiche",
  specify_a_space_entity_author: "Indiquez un espace, une entité, la personne qui a créé la fiche ou une requête",
  only_a_person_can_apply: "Seule une personne peut appliquer ce plan de modifications dans le portail",
  only_a_person_and_their: "Seules une personne et ses clés peuvent accéder aux plans de modifications",
});
