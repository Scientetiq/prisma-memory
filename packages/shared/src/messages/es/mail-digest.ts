import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-digest.ts";

export default overlay<typeof M>()({
  subject: "{product}: pendientes de revisión en «Conocimiento de la empresa» ({waiting})",
  waiting: "Pendientes de revisión en «Conocimiento de la empresa»: {waiting} (nuevos esta semana: {newWeek}).",
  held:
    "Con la valoración «Incorrecto / no es para todo el mundo» y ocultos para los agentes de IA hasta que tomes una decisión: {held}.",
  due: "Se devolverán automáticamente en los próximos 7 días si no se confirman: {dueWeek}.",
  oldest: "El registro más antiguo lleva pendiente desde {day}.",
  list: "Lista ({limit} por página, botones «Confirmar», «Devolver» y «Eliminar»): {url}",
  listPlace:
    "La lista está en el portal de {product}, en la sección «Revisión de Conocimiento de la empresa» ({limit} por página).",
  note:
    "Cualquier persona de la curaduría puede actuar en nombre de todo el equipo. Los títulos y textos de los registros están en el portal. Este mensaje no los incluye. No hace falta responder.",
});
