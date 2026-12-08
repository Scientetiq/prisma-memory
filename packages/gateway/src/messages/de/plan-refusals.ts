// German refusals of change plans a person or an agent reads (table ../plan-refusals.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { PLAN_REFUSAL } from "../plan-refusals.ts";

export default overlay<typeof PLAN_REFUSAL>()({
  you_can_only_cancel_a: "Sie können einen Plan nur abbrechen, bevor seine Anwendung beginnt",
  these_changes_are_outside_the: "Diese Änderungen gehören nicht zum Plan",
  you_can_only_edit_the: "Sie können die Liste nur bearbeiten, bevor der Plan angewendet wird",
  the_plan_expired_create_a: "Der Plan ist abgelaufen. Erstellen Sie einen neuen",
  plan_cancelled: "Plan abgebrochen",
  you_can_only_exclude_pending: "In diesem Plan können Sie nur ausstehende Änderungen ausschließen",
  the_meeting_is_moving_between: "Die Besprechung wechselt gerade die Klasse. Versuchen Sie es in einer Minute erneut",
  the_meeting_has_more_than: "Die Besprechung hat mehr als {max} Ereignisse, das sind zu viele für einen Änderungsplan",
  to_replace_the_assignee_in: "Um die verantwortliche Person in allen Ereignissen zu ersetzen, geben Sie die Besprechung selbst an. An einem einzelnen Ereignis ist das nicht möglich",
  moves_already_wait_for_the: "{confirmation_pending_max} Wechsel warten bereits am Arbeitsplatz auf die Bestätigung der Person. Bitten Sie die Person, sie zuerst anzuwenden oder abzubrechen.",
  more_than_records_match_narrow: "Mehr als {max} Einträge passen. Schränken Sie die Kriterien ein",
  change_plans_do_not_support: "Änderungspläne unterstützen diese Operation nicht",
  trash_can_be_filtered_by: "Der Papierkorb kann nach Bereich und Eintragsart gefiltert werden",
  specify_a_space_entity_author: "Geben Sie einen Bereich, eine Entität, eine verfassende Person oder eine Suchanfrage an",
  only_a_person_can_apply: "Nur eine Person kann diesen Änderungsplan am Arbeitsplatz anwenden",
  only_a_person_and_their: "Nur eine Person und ihre Schlüssel haben Zugriff auf Änderungspläne",
});
