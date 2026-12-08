import { overlay } from "@memory/shared/i18n-overlay";
import type { GUIDE_TEXT } from "../space-guide-texts.ts";

export default overlay<typeof GUIDE_TEXT>()({
  guide_kind_refusal:
    "Para la guía «Cómo trabajamos», propón el texto de sustitución completo con kind wrong",
  guide_confirm_refusal:
    "Aplica las correcciones de la guía en la página «Cómo trabajamos», donde puedes ver qué va a cambiar",
  guide_undo_refusal:
    "Las correcciones aplicadas a «Cómo trabajamos» no se pueden deshacer. Edita la guía en su página para crear una versión nueva",
  guide_reader_refusal:
    "Las personas integrantes del espacio pueden proponer correcciones de la guía «Cómo trabajamos»",
  guide_proposal_missing:
    "No se encontró la propuesta o pertenece a otra guía",
  guide_proposal_decided: "La propuesta ya se resolvió o se retiró",
  guide_personal:
    "Las guías «Cómo trabajamos» son para equipos, proyectos y «Conocimiento de la empresa». Los espacios personales no tienen guía",
  guide_restore:
    "Este espacio ya tiene una guía «Cómo trabajamos» y cada espacio solo puede tener una. Esta guía seguirá en la papelera. Mueve a la guía actual el contenido que necesites",
  guide_disabled:
    "La administración ha desactivado la guía «Cómo trabajamos»",
  guide_org_curators:
    "La curaduría de «Conocimiento de la empresa» edita la guía «Cómo trabajamos» en «Conocimiento de la empresa»",
  guide_owner_edits:
    "La persona titular del espacio {slug} edita la guía «Cómo trabajamos»",
  guide_section_too_long:
    "La sección «{title}» es demasiado larga",
  guide_too_large:
    "La guía supera el límite de {max} tokens (tiene unos {tokens}). Mantén la guía en líneas cortas y enlaces, y guarda el conocimiento como notas",
  guide_closing:
    "El espacio ahora es «solo personas», por lo que la guía «Cómo trabajamos» también se está ocultando a los agentes de IA. El cambio tardará unos segundos. Vuelve a guardar en un minuto. La guía no se modificó",
  section_title_tasks:
    "Dónde están las tareas",
  section_title_docs:
    "Dónde están los documentos",
  section_title_sources:
    "Fuentes de confianza",
  section_title_glossary:
    "Glosario",
  section_title_people:
    "Quién hace qué",
  section_title_rhythm:
    "Rutina",
  guide_refused_in_section:
    "En la sección «{title}» se encontró contenido similar a {reasons}. Los agentes de IA en la nube de las personas integrantes del espacio leen la guía. Quita ese contenido y vuelve a guardar",
  guide_refused:
    "En la guía se encontró contenido similar a {reasons}. Los agentes de IA en la nube de las personas integrantes del espacio leen la guía. Quita ese contenido y vuelve a guardar",
  guide_refused_hint:
    "La guía no se modificó. Quita ese contenido de la sección y vuelve a guardar",
});
