import { overlay } from "@memory/shared/i18n-overlay";
import type { PLAN_TEXT } from "../plans.ts";

export default overlay<typeof PLAN_TEXT>()({
  label_delete: "Mover a la papelera",
  label_close: "Ocultar a los agentes",
  label_promote: "Mover",
  label_move_space: "Mover entre espacios",
  label_purge: "Eliminar definitivamente",
  label_correct_bulk: "Corregir la asignación en los registros extraídos de reuniones",
  effect_return: "Volver al espacio personal",
  effect_to: "{label} a {target}",
  effect_derived: "{effect} con los registros derivados ({count})",
  effect_trash: "{effect}; en la papelera durante {days} días.",
  effect_purge: "{effect}; no se podrá restaurar",
  effect_close: "{effect}; los agentes con una clave personal dejarán de ver el registro",
  correct_sent: "Enviado para confirmación",
  correct_done: "Asignación corregida",
  correct_pending: "Corregir la asignación",
  correct_change: "Asignación «{was}» → «{now}»",
  space_title: "«{name}»",
});
