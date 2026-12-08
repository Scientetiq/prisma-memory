import { overlay } from "@memory/shared/i18n-overlay";
import type { OWNER_TEXT } from "../owner-texts.ts";

export default overlay<typeof OWNER_TEXT>()({
  gate_key:
    "memory_open solo está disponible para agentes en la nube que usan la clave personal de una persona",
  gate_workplace:
    "fuera de su espacio personal, solo quien creó el registro puede mostrarlo a los agentes desde el portal",
  gate_space:
    "tu confirmación solo puede abrir un registro tuyo en tu espacio personal, sin otras personas lectoras ni copias en otros espacios",
  gate_marker:
    "la confirmación solo funciona una vez y solo para un registro que la comprobación previa a la apertura guardó como cerrado. Tras «Ocultar a los agentes», solo una persona puede volver a mostrarlo",
  gate_notebook:
    "la persona desactivó la escritura de agentes en su espacio personal",
  gate_disabled: "la administración desactivó la comprobación previa a la apertura",
  where_url:
    "Una persona puede mostrarlo a los agentes desde el portal: {url}",
  where_path:
    "Pide a la persona que abra el registro {path} en el portal (la administración conoce la dirección del portal)",
  by_word_forbidden:
    "Este registro no se puede abrir con tu confirmación: {why}. {where}",
  by_word_forbidden_hint:
    "Envía a la persona el enlace al portal. No lo abras ni selecciones el botón en su nombre",
  being_hidden: "El registro se está ocultando a los agentes",
  appears_to_contain: "parece contener {reasons}",
  never_by_word_hint:
    "Quita esto y guarda el registro de nuevo. Los agentes no pueden hacer que estén disponibles secretos, clientes de la lista de NDA estricto, información bloqueada por las reglas propias de la administración ni documentos sin texto extraído",
  never_by_word:
    "Este registro no se puede abrir ni siquiera con tu confirmación: {why}",
  deleted_meeting_event:
    " Es un registro extraído de una reunión. Si se extrajo de forma incorrecta, corrígelo con memory_correct (incorrecto u obsoleto). Si no, volver a extraer la reunión lo recuperará.",
  deleted_held:
    "El registro se eliminó y ya no se puede encontrar. Registros afectados: {affected}. Situación: {held}. Una persona puede restaurarlo desde el portal: {where}",
  deleted_trash:
    "El registro se eliminó y ya no se puede encontrar. Registros afectados: {affected}. Permanece en la papelera hasta el {until} (plazo de conservación: {days} días); después, él y el original se eliminan definitivamente. Una persona puede restaurarlo o eliminarlo definitivamente desde el portal: {where}{reextract}",
  org_restore_author_only:
    "Solo quien creó un registro puede restaurar el que eliminó en «Conocimiento de la empresa». Este registro lo eliminó otra persona, por lo que no se puede restaurar allí. Quien lo creó puede guardarlo de nuevo para la revisión de la curaduría",
  directory_card_refusal:
    "El directorio de la empresa mantiene los perfiles de las personas colegas; no se pueden mover",
  work_profile_move_refusal:
    "No puedes mover un perfil profesional a otro espacio. Usa «Mostrar a colegas» para que lo vean las personas colegas",
  space_guide_move_refusal:
    "No puedes mover la guía «Cómo trabajamos» a otro espacio. Cada espacio tiene su propia guía, que su titular puede editar en la página de la guía",
  profile_one_by_one:
    "Para ocultar un perfil profesional a los agentes o eliminarlo, actúa sobre él individualmente en «Mi perfil»",
});
