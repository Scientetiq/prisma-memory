import { overlay } from "@memory/shared/i18n-overlay";
import type { EXPA } from "../edge-export-admin.ts";

export default overlay<typeof EXPA>()({
  reasonNotRecorded: "motivo no registrado",
  edgeExportWasShutOffAutomatically:
    "la exportación al perímetro externo se detuvo automáticamente ({value}). La administración debe levantar la parada",
  aCanaryWasFoundOnThe: "se detectó un canary en el perímetro externo. Investiga antes de activar la exportación",
  edgeExportIsOff: "la exportación al perímetro externo está desactivada",
  edgeExportIsOnButThe:
    "la exportación al perímetro externo está activada, pero el exportador no responde. No se envían las revocaciones ni el marcador de vigencia",
  notYetChecked: "aún no se ha comprobado",
  watermarkLastSentSAgoBeyond:
    "último marcador de vigencia enviado hace {round} s, por encima del límite de {round2} s. El perímetro externo se detuvo por sí solo («parada por falta de contacto»)",
  watermarkNotYetSentWaitingFor:
    "marcador de vigencia aún sin enviar (a la espera de la sincronización completa y de la primera conciliación)",
  watermarkLastSentSAgo: "último marcador de vigencia enviado hace {round} s",
  signInLinksCannotReachTheEdge:
    "los enlaces de inicio de sesión no llegan al perímetro externo: los anclajes no permiten al exportador la llamada login_links ({count} cambios en espera). Instala anclajes que la permitan y reinicia el exportador",
  signInLinkChangesAreNotReaching:
    "los cambios de enlaces de inicio de sesión no llegan al perímetro externo: las llamadas login_links siguen fallando ({count} en espera, el más antiguo desde hace {round} s). Hasta que lleguen, ni una congelación ni una reemisión rigen allí. Comprueba el puente y el perímetro externo; el registro del exportador indica la causa (links_failed)",
  theBridgeRefusedSignInLinks:
    "el puente rechazó {count} enlaces de inicio de sesión: no están en el perímetro externo. El registro del exportador los nombra (login_link_refused)",
  edgeExportIsOnCanaries: "la exportación al perímetro externo está activada; {mark}; canaries {canary}",
  reasonWhyTheShutdownIsBeing: "reason: por qué se levanta la parada, de 1 a 500 caracteres",
  killedAtAutomaticShutdownTimeShown:
    "killed_at: hora de la parada automática que muestra el panel de administración (ISO 8601)",
  liftingTheAutomaticExportShutdownRequires:
    "Para levantar la parada automática de la exportación se requiere el plano de administración, que está sin configurar",
  idRecordIdentifier: "id: identificador del registro",
  releasingACanaryFindingRequiresThe:
    "Para liberar una detección de canary se requiere el plano de administración, que está sin configurar",
  sinceAnIsoTimestampOrNull:
    "since: una marca de tiempo ISO 8601 o null para liberar todas las detecciones",
  releasingCanaryFindingsRequiresTheAdmin:
    "Para liberar detecciones de canaries se requiere el plano de administración, que está sin configurar",
  unkill_not_ready:
    "Todavía no se puede levantar la parada automática. Falta una conciliación limpia o una comprobación canary reciente. Consulta los motivos para ver los detalles",
});
