// Spanish texts of ../profile-check.ts. Placeholders ({title}, {word}, {topic}, {chars}, {max}) stay as in the table; the section names are the labels of the profile page.
import { overlay } from "../../i18n-overlay.ts";
import type { PROFILE_CHECK } from "../profile-check.ts";

export default overlay<typeof PROFILE_CHECK>()({
  section_over_limit: {
    one: "La sección «{title}» supera el límite: tiene {chars} carácter y el límite es de unos {max}. Acórtala y vuelve a guardar",
    other: "La sección «{title}» supera el límite: tiene {chars} caracteres y el límite es de unos {max}. Acórtala y vuelve a guardar",
  },
  profile_over_limit: {
    one: "El perfil supera el límite: tiene {chars} carácter y el límite para todo el perfil es de unos {max}. Acorta las secciones y vuelve a guardar",
    other: "El perfil supera el límite: tiene {chars} caracteres y el límite para todo el perfil es de unos {max}. Acorta las secciones y vuelve a guardar",
  },
  private_word: "La sección «{title}» contiene la palabra «{word}», que sugiere {topic}. El perfil no puede incluir información sobre salud o familia, salarios ni valoraciones de personas. Elimina esa información y vuelve a guardar",
  section_role: "Rol y responsabilidades",
  section_focus: "Trabajo actual",
  section_expertise: "Experiencia",
  section_work_with_me: "Cómo trabajar conmigo",
  section_agent: "Para el agente",
  topic_health: "información sobre la salud",
  topic_family: "información sobre la familia",
  topic_money: "el salario o los ingresos de una persona",
  topic_people_rating: "una valoración de personas",
});
