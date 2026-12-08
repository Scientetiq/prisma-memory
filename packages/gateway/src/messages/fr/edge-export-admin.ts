// French (fr) texts of ../edge-export-admin.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { EXPA } from "../edge-export-admin.ts";

export default overlay<typeof EXPA>()({
  reasonNotRecorded: "motif non enregistré",
  edgeExportWasShutOffAutomatically: "l’export vers le périmètre externe a été arrêté automatiquement ({value}). L’équipe d’administration doit lever l’arrêt",
  aCanaryWasFoundOnThe: "un canari a été trouvé sur le périmètre externe. Cherchez la cause avant d’activer l’export",
  edgeExportIsOff: "l’export vers le périmètre externe est désactivé",
  edgeExportIsOnButThe: "l’export vers le périmètre externe est activé, mais l’exportateur ne répond pas. Les révocations et le marqueur de fraîcheur ne sont pas envoyés",
  notYetChecked: "pas encore vérifié",
  watermarkLastSentSAgoBeyond: "marqueur de fraîcheur envoyé pour la dernière fois il y a {round} s, au-delà de la limite de {round2} s. Le périmètre externe s’est arrêté de lui-même (« interrupteur de sécurité automatique »)",
  watermarkNotYetSentWaitingFor: "marqueur de fraîcheur pas encore envoyé (en attente de la synchronisation complète et de la première réconciliation)",
  watermarkLastSentSAgo: "marqueur de fraîcheur envoyé pour la dernière fois il y a {round} s",
  signInLinksCannotReachTheEdge:
    "les liens de connexion n’atteignent pas le périmètre externe : les ancres n’autorisent pas l’appel login_links pour l’exportateur ({count} changements en attente). Installez des ancres qui l’autorisent, puis redémarrez l’exportateur",
  signInLinkChangesAreNotReaching:
    "les changements de liens de connexion n’atteignent pas le périmètre externe : les appels login_links échouent toujours ({count} en attente, le plus ancien depuis {round} s). Tant qu’ils ne sont pas arrivés, ni un gel ni une réémission ne s’y appliquent. Vérifiez le pont et le périmètre externe ; le journal de l’exportateur en donne la cause (links_failed)",
  theBridgeRefusedSignInLinks:
    "le pont a refusé {count} liens de connexion : ils ne sont pas sur le périmètre externe. Le journal de l’exportateur les nomme (login_link_refused)",
  edgeExportIsOnCanaries: "l’export vers le périmètre externe est activé ; {mark} ; canaris : {canary}",
  reasonWhyTheShutdownIsBeing: "reason : pourquoi l’arrêt est levé, de 1 à 500 caractères",
  killedAtAutomaticShutdownTimeShown: "killed_at : heure de l’arrêt automatique affichée dans la console d’administration (ISO 8601)",
  liftingTheAutomaticExportShutdownRequires: "Lever l’arrêt automatique de l’export exige le plan d’administration, qui n’est pas configuré",
  idRecordIdentifier: "id : identifiant de la fiche",
  releasingACanaryFindingRequiresThe: "Libérer une détection de canari exige le plan d’administration, qui n’est pas configuré",
  sinceAnIsoTimestampOrNull: "since : un horodatage ISO 8601, ou null pour libérer toutes les détections",
  releasingCanaryFindingsRequiresTheAdmin: "Libérer des détections de canari exige le plan d’administration, qui n’est pas configuré",
  unkill_not_ready: "L’arrêt automatique ne peut pas encore être levé. Une réconciliation propre ou une nouvelle vérification des canaris est encore attendue. Consultez les motifs pour le détail",
});
