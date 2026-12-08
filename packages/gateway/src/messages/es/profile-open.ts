import { overlay } from "@memory/shared/i18n-overlay";
import type { PROFILE_OPEN } from "../profile-open.ts";

export default overlay<typeof PROFILE_OPEN>()({
  profile_lead: "Perfil sin guardar",
  guide_lead: "Guía sin guardar",
  profile_hint_unchecked:
    "Inténtalo de nuevo en un minuto con el mismo texto. Tu perfil no cambió",
  profile_hint_rule:
    "Una regla de la administración de la memoria te impide mostrar este tipo de registro a los agentes. Tu perfil no cambió. Consulta a la administración de la memoria",
  copy_hint_rule:
    "Una regla de la administración de la memoria te impide mostrar este contenido a colegas en «Conocimiento de la empresa». Tu perfil no cambió. Desmarca «Mostrar a colegas» o consulta a la administración de la memoria",
  guide_hint_unchecked:
    "Inténtalo de nuevo en un minuto con el mismo texto. La guía no cambió",
  guide_hint_rule:
    "Una regla de la administración de la memoria te impide mostrar este tipo de registro a los agentes. La guía no cambió. Consulta a la administración de la memoria",
});
