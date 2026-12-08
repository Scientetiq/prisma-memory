import { overlay } from "@memory/shared/i18n-overlay";
import type { DESPITE_OPEN } from "../despite-open.ts";

export default overlay<typeof DESPITE_OPEN>()({
  stale_changed:
    "El registro cambió mientras esta página estaba abierta. Revisa de nuevo los resultados de la comprobación",
  stale_more_found:
    "La comprobación encontró algo nuevo en el registro. Revisa de nuevo los resultados",
  stale_audience:
    "Ha cambiado quién puede ver este registro. Revisa quién podrá verlo",
  stale_expired:
    "La página estuvo abierta demasiado tiempo. La memoria volvió a comprobar el registro. Revisa los resultados",
  stale_hint:
    "Actualiza la página del registro para que la memoria lo compruebe de nuevo y muestre lo que encuentre",
  stale_page: "Esta página está desactualizada. Actualízala y confirma de nuevo",
  no_write_in_space:
    "Ya no puedes editar registros en el espacio «{space}», por lo que no puedes mostrar este registro a los agentes.",
  no_write_here:
    "Ya no puedes editar registros en este espacio, por lo que no puedes mostrar este registro a los agentes.",
  anew:
    "como una nota nueva, o sube de nuevo un archivo corregido (editar este registro no sirve: la memoria también comprueba sus versiones anteriores)",
  meeting:
    "Las reuniones y los registros derivados de ellas no se pueden mostrar así. Tampoco los registros cuyo origen se eliminó o cuyo vínculo de origen está incompleto: la memoria no puede comprobar si proceden de una reunión.",
  org_space:
    "No puedes mostrar a los agentes un registro de «Conocimiento de la empresa» con esta detección. Guarda lo que necesites sin el contenido marcado {anew}.",
  org_placement:
    "Este registro está en «Conocimiento de la empresa», por lo que no se puede mostrar a los agentes con esta detección.",
  other_spaces:
    "Algunos registros extraídos de este registro están en otro espacio, por lo que no se pueden mostrar todos juntos.",
  disabled:
    "La administración desactivó «Hacer accesible a los agentes». Guarda lo que necesites sin el contenido marcado {anew}, o consulta a la administración.",
  projects_disabled:
    "La administración desactivó «Hacer accesible a los agentes» para los espacios de equipo y los proyectos. Guarda lo que necesites sin el contenido marcado {anew}, o consulta a la administración.",
  scans_disabled:
    "La administración desactivó la visualización de escaneos como texto. Solo las personas pueden ver el archivo.",
  never_refusal:
    "No puedes mostrar este registro a los agentes, ni siquiera con tu consentimiento. Parece contener {reasons}",
  never_hint:
    "Si los agentes necesitan la información, guarda lo que necesiten sin el contenido marcado {anew}",
});
