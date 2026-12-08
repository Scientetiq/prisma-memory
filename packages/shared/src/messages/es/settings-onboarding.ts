import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-onboarding.ts";

export default overlay<typeof M>()({
  readme_templates_enabled:
    "Descripción del espacio a partir de una plantilla. Al crear un proyecto y en su configuración, aparece el campo «Sobre este espacio» con secciones preparadas: qué es el equipo o proyecto, qué se debe registrar aquí y qué se debe omitir, y dónde están las tareas y los documentos. Si la descripción está vacía, aparece resaltada para la persona titular. La curaduría mantiene la descripción de «Conocimiento de la empresa». Los agentes de quienes integran el espacio leen primero esta descripción al trabajar con él. Si se desactiva, el campo deja de aparecer en todas partes. Los agentes siguen viendo las descripciones ya escritas",
  space_overview_enabled:
    "Vista del espacio en la pestaña «Visión general» de un proyecto o equipo: últimas decisiones, preguntas pendientes, riesgos, plazos de esta semana, líneas de trabajo y oportunidades comerciales con sus recuentos de registros, y novedades de la semana. Cada persona solo ve líneas y cifras de los registros que puede leer. Cada línea incluye un enlace al registro y una fecha. La vista no cuenta como una búsqueda. Si se desactiva, la vista deja de aparecer",
  addable_enabled:
    "Reuniones que se pueden añadir: en la pestaña «Visión general» de un proyecto o equipo, cada persona ve las reuniones que organizó en los últimos 90 días en las que más de la mitad de las personas participantes pertenecen al proyecto o equipo. Puede marcar las reuniones que necesita y moverlas. Antes de hacerlo, la memoria muestra la lista exacta y solo mueve esas reuniones. Solo se muestran las reuniones que organizó la persona. Se excluyen las reuniones cuyo acceso de lectura limitó el servicio de reuniones. Quienes participaron conservan el acceso y la reunión mantiene su clase. La lista no cuenta como una búsqueda. Si se desactiva, el bloque deja de aparecer",
});
