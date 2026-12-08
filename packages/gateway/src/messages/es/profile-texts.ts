import { overlay } from "@memory/shared/i18n-overlay";
import type { PROFILE_TEXT } from "../profile-texts.ts";

export default overlay<typeof PROFILE_TEXT>()({
  profile_guess:
    "Escribe solo lo que la persona dice en su perfil. Cuéntale lo que has deducido y guárdalo solo si lo confirma (origin: human)",
  profile_hidden:
    "El perfil está oculto a los agentes. Edítalo en «Mi perfil», en el portal, o selecciona antes «Mostrar a los agentes»",
  profile_workplace:
    "No puedes editar el perfil profesional mediante esta dirección. La persona puede editarlo en «Mi perfil», en el portal",
  profile_script:
    "Una clave de script no puede transmitir las palabras de una persona. La persona puede escribir en su perfil profesional en «Mi perfil», en el portal, o pedir a su agente que lo escriba durante una conversación",
  extended:
    "Esta clave no puede editar el perfil profesional. Tiene acceso ampliado y puede leer los registros cerrados de una persona. Los agentes que usan estas claves no pueden escribir en espacios abiertos, salvo que la administración de la memoria conceda el permiso en la configuración de la clave. La persona puede editar su perfil en «Mi perfil», en el portal",
  profile_public_hidden:
    "Las personas colegas no pueden ver un perfil mientras esté oculto a los agentes. Para mostrar secciones a colegas, selecciona antes «Mostrar a los agentes»",
  profile_public_agent:
    "Solo tú y tus agentes pueden ver «Para el agente». Las personas colegas no pueden verlo",
  profile_public_empty:
    "El perfil está vacío. Completa al menos una sección antes de elegir qué mostrar a colegas",
  profile_public_no_org:
    "No hay ningún espacio «Conocimiento de la empresa» en la memoria para mostrar el perfil a colegas. Díselo a la administración de la memoria",
  section_text_rejected:
    "Se rechazó el texto de la sección «{title}»: {problem}",
  section_already_empty:
    "El perfil no se ha rellenado. La sección «{title}» ya está vacía. Pasa en text el texto que quieres guardar",
  section_title_role:
    "Rol y responsabilidades",
  section_title_focus:
    "Trabajo actual",
  section_title_expertise:
    "Experiencia",
  section_title_work_with_me:
    "Cómo trabajar conmigo",
  section_title_agent:
    "Para el agente",
  profile_disabled:
    "La administración ha desactivado el perfil de trabajo",
  profile_service_only:
    "Solo la propia persona o su agente, que transmite sus palabras, puede escribir en el perfil",
  profile_preview:
    "El perfil de trabajo no se puede cambiar en la vista previa",
  section_too_long:
    "La sección «{title}» es demasiado larga",
  open_refused_in_section:
    "En la sección «{title}» se encontró contenido similar a {reasons}. Tus agentes de IA en la nube leen tu perfil. Quita ese contenido y vuelve a guardar",
  open_refused:
    "En el perfil se encontró contenido similar a {reasons}. Tus agentes de IA en la nube leen tu perfil. Quita ese contenido y vuelve a guardar",
  open_refused_hint:
    "Tu perfil no se modificó. Quita ese contenido de la sección y vuelve a guardar",
  copy_refused_in_section:
    "En la sección «{title}», que muestras a colegas, se encontró contenido similar a {reasons}. Tus colegas y sus agentes de IA la leen en «Conocimiento de la empresa». Quita ese contenido o deja de mostrar la sección a colegas y vuelve a guardar",
  copy_refused:
    "En lo que muestras a colegas se encontró contenido similar a {reasons}. Tus colegas y sus agentes de IA lo leen en «Conocimiento de la empresa». Quita ese contenido o deja de mostrar la sección a colegas y vuelve a guardar",
  copy_refused_hint:
    "Tu perfil no se modificó. Quita ese contenido de la sección o desmarca «Mostrar a colegas»",
});
