// German texts of change plans a person reads: the label of an operation and the effect line of an item (table ../plans.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { PLAN_TEXT } from "../plans.ts";

export default overlay<typeof PLAN_TEXT>()({
  label_delete: "In den Papierkorb verschieben",
  label_close: "Vor Agenten verbergen",
  label_promote: "Verschieben",
  label_move_space: "Zwischen Bereichen verschieben",
  label_purge: "Endgültig löschen",
  label_correct_bulk: "Verantwortliche Person in Ereignissen der Besprechung korrigieren",
  effect_return: "In den persönlichen Bereich zurückholen",
  effect_to: "{label}: {target}",
  effect_derived: "{effect}, samt abgeleiteten Einträgen ({count})",
  effect_trash: "{effect}; {days} Tage im Papierkorb.",
  effect_purge: "{effect}; Wiederherstellung nicht möglich",
  effect_close: "{effect}; Agenten mit persönlichem Schlüssel sehen den Eintrag dann nicht mehr",
  correct_sent: "Zur Bestätigung gesendet",
  correct_done: "Verantwortliche Person korrigiert",
  correct_pending: "Verantwortliche Person korrigieren",
  correct_change: "Verantwortlich „{was}“ → „{now}“",
  space_title: "„{name}“",
});
