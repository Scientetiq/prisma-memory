import { overlay } from "@memory/shared/i18n-overlay";
import type { PLAN_ANSWER } from "../plan-answers.ts";

export default overlay<typeof PLAN_ANSWER>()({
  heading:
    "Plan «{label}»: {count} {noun} · plan_id {plan_id}. {how} Válido hasta {expires_at}.{shown}",
  how_mcp:
    "Muestra la lista a la persona. Usa memory_apply con este plan_id solo después de que la persona dé su acuerdo explícito. Los valores id al final de las filas son para exclude_ids y no se deben mostrar a la persona.",
  how_mcp_url: " Plan en el portal: {url}.",
  how_workplace:
    "Solo una persona puede aplicar este plan en el portal: {where}. No muestres a la persona los valores id al final de las filas.",
  bulk_changes_section: "la sección «Cambios masivos»",
  shown_first: "Se muestran los primeros {shown} de {count}.",
  untitled: "sin título",
  noun_record: "registro",
  noun_records: "registros",
  noun_events: "registros extraídos de reuniones",
  nothing_matches:
    "Con tus permisos no se puede cambiar ningún registro coincidente. No se cambió nada.",
  meeting_events_open:
    "Los registros extraídos de esta reunión están abiertos. Esta clave puede leer los registros cerrados de una persona, pero solo puede escribir en espacios abiertos si la administración de la memoria concede el permiso en la configuración de la clave. No se creó ningún plan y no se cambió nada. Una persona puede sustituir a la persona responsable desde el portal: {where}",
  no_meeting_events:
    "No hay registros extraídos de reuniones con esta persona responsable que puedas corregir. No se cambió nada.",
  applied:
    "Aplicado: {done}; omitidos: {skipped}; excluidos: {excluded}; pendientes: {remaining}.{trash}",
  applied_trash: " Papelera: {url}",
  assignee_effect: "Persona responsable «{was}» → «{now}»",
});
