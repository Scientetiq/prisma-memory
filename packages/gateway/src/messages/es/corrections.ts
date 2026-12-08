// Spanish texts of ../corrections.ts. {reasons} stays as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { CORRECTIONS_TEXT } from "../corrections.ts";

export default overlay<typeof CORRECTIONS_TEXT>()({
  moved: "El registro se está moviendo o ha cambiado. Inténtalo de nuevo en un minuto",
  moving_classes: "El registro se está moviendo entre clases. Inténtalo de nuevo en un minuto",
  being_moved: "El registro se está moviendo. Inténtalo de nuevo en un minuto",
  being_edited: "El registro se está editando. Inténtalo de nuevo",
  replaced_link_busy: "No se pudo guardar el enlace «sustituido» porque el registro se está editando. No se cambió nada. Inténtalo de nuevo en un minuto",
  link_busy: "No se pudo guardar el enlace. Inténtalo de nuevo en un minuto",
  shown_edit_refused: "La corrección no se guardó porque su texto contiene {reasons} y el registro es visible para los agentes. Oculta el registro a los agentes, edítalo y vuelve a mostrarlo a los agentes.",
  shown_mark_refused: "La marca no se guardó porque el título del registro contiene {reasons} y los agentes pueden ver el registro y sus marcas. La marca usa el título del registro. Pide a quien lo creó que edite el título o que oculte el registro a los agentes.",
  shown_refused_hint: "No se escribió nada. La corrección se habría guardado junto al registro, en su clase abierta",
  guide_correct_refusal: "Solo quien es propietario del espacio puede cambiar la guía «Cómo trabajamos» en el espacio de trabajo. Una corrección no la puede actualizar. Indica a quien es propietario del espacio qué debe cambiar",
});
