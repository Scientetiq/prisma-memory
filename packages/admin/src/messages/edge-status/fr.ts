// The external perimeter (edge) status texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { EdgeExportStatus, RecordEdgeStatus } from "../../lib/edge-status";

export const EDGE_STATE_TEXT: Messages<typeof en.EDGE_STATE_TEXT> = {
  shown: "À l’extérieur : visible",
  held: "Non visible à l’extérieur",
  close_confirmed: "Fermeture demandée et confirmée par le périmètre externe",
  close_failed: "Non visible à l’extérieur : échec de la fermeture",
  not_shown: "Non visible à l’extérieur",
  revoked: "N’est plus visible à l’extérieur",
};

export const EDGE_REASON_TEXT: Messages<typeof en.EDGE_REASON_TEXT> = {
  close_requested: "vous ou la personne propriétaire de l’espace avez demandé la fermeture de la fiche",
  hidden: "la fiche a été masquée",
  deleted: "la fiche a été placée dans la corbeille",
  open_check: "le contrôle a détecté du texte qui ne peut pas être montré",
  held: "le fichier n’a pas passé le contrôle avant affichage",
  org_review: "les responsables des connaissances de l’entreprise ont retenu la fiche",
  audience_people: "la fiche n’est visible que par des personnes choisies",
  restore_tomb: "la mémoire a été restaurée depuis une sauvegarde",
  manual: "une personne de l’équipe d’administration a retenu la fiche",

  canary_trip: "un marqueur de canari a été trouvé dans la fiche sur le périmètre externe",
};

export const EDGE_SHOW: Messages<typeof en.EDGE_SHOW> = {
  button: "Montrer de nouveau à l’extérieur",
  hint: "La fiche sera contrôlée à nouveau avant d’être montrée à l’extérieur, comme si elle était nouvelle. Elle n’y apparaîtra que si elle passe le contrôle.",
  confirm: "Montrer de nouveau cette fiche à l’extérieur ? Les agents des collègues connectés de l’extérieur la verront s’ils y ont déjà accès en interne.",
  done: "Terminé : la fiche est contrôlée à nouveau avant d’être montrée à l’extérieur",
  nothing: "Rien à libérer : la fiche n’est pas retenue",
  failed: "L’action n’a pas pu aboutir",
} as const;

export const KILL_REASON_TEXT: Messages<typeof en.KILL_REASON_TEXT> = {
  canary: "une fiche canari fermée ou son marqueur a été trouvé sur le périmètre externe",
  reconcile_extra_twice: "la réconciliation a trouvé deux fois de suite des données en trop à l’extérieur",
  canary_pre_send: "une fiche canari figurait dans un lot sortant",
  restore: "la base de données a été restaurée depuis une sauvegarde : l’export est suspendu jusqu’à la vérification de la reprise",
};

export const UNKILL_REASON_TEXT: Messages<typeof en.UNKILL_REASON_TEXT> = {
  not_killed: "aucun arrêt automatique : rien à lever",
  reconcile_none: "aucune réconciliation n’a encore eu lieu",
  reconcile_before_kill: "aucune réconciliation depuis l’arrêt automatique : elle se lance automatiquement, patientez jusqu’à 15 minutes",
  reconcile_stale: "la dernière réconciliation est trop ancienne : vérifiez que le service de réconciliation fonctionne",
  reconcile_skipped: "la dernière réconciliation a été ignorée",
  reconcile_error: "la dernière réconciliation a échoué",
  reconcile_extra: "la réconciliation a trouvé des données en trop sur le périmètre externe",
  reconcile_revoke: "les données en trop n’ont pas encore été révoquées du périmètre externe",
  canary_found: "un canari a été trouvé sur le périmètre externe et la détection a été révoquée. La levée est possible après le prochain contrôle des marqueurs sans anomalie (il s’exécute automatiquement avec la réconciliation). Libérez les détections ci-dessous seulement après avoir enquêté et reconstruit le périmètre externe",
  canary_unchecked: "les canaris n’ont pas été vérifiés depuis l’arrêt automatique",
  canary_stale: "les canaris n’ont pas été vérifiés récemment",
  canary_scan_missing: "aucun contrôle des marqueurs de canaris n’a eu lieu sur le périmètre externe depuis l’arrêt automatique",
  canary_none: "aucun canari n’existe : recréez-en",

  restore_auth_unchecked: "la base de données a été restaurée depuis une sauvegarde, mais la connexion externe n’a pas été vérifiée : second facteur, codes de secours et sessions. Suivez l’étape 4 de la procédure de reprise après sauvegarde",
  kill_changed: "l’arrêt automatique s’est de nouveau déclenché pendant votre consultation : actualisez la page",
};

export const CANARY_HOLD_RELEASE_CONFIRM: Messages<typeof en.CANARY_HOLD_RELEASE_CONFIRM> = {
  question: "Libérer cette détection ?",
  change: "La fiche sera remise en file d’attente et envoyée au périmètre externe seulement si elle passe le contrôle avant publication et le contrôle des marqueurs de canaris. Libérez-la après avoir enquêté et reconstruit le périmètre externe.",
  verb: "Libérer",
} as const;

export const CANARY_HOLDS_RELEASE_ALL_CONFIRM: Messages<typeof en.CANARY_HOLDS_RELEASE_ALL_CONFIRM> = {
  question: "Libérer toutes les détections de canaris ?",
  change: "Toutes les fiches retenues seront remises en file d’attente et envoyées au périmètre externe seulement si elles passent les contrôles avant publication et des marqueurs. À faire après avoir enquêté et reconstruit le périmètre externe.",
  verb: "Tout libérer",
  danger: true,
} as const;

export const SERVICE_TITLES: Messages<typeof en.SERVICE_TITLES> = { exporter: "Exportateur", intake: "Réception des journaux du périmètre externe", reconciler: "Réconciliateur" };

export const CANARY_TEXT: Messages<typeof en.CANARY_TEXT> = {
  ok: "Aucun canari trouvé à l’extérieur",
  tripped: "Leurre trouvé à l’extérieur : l’export est désactivé",
  unknown: "Les canaris n’ont pas encore été vérifiés",
};

export const TEXT: Messages<typeof en.TEXT> = {
  thereIsAReasonAnAdministratorMustResolve: "il existe une cause que l’équipe d’administration doit résoudre",
  reason: (p0: string | number): string => `Cause : ${p0}.`,
  theRecordRemainsOpenInternallyItWillStay: "La fiche reste ouverte en interne. Elle restera masquée à l’extérieur tant que vous ne choisirez pas de la montrer à nouveau.",
  sendingRecordsOutsideIsCurrentlyOff: "L’envoi des fiches vers l’extérieur est actuellement désactivé.",
  s: (p0: string | number): string => `${p0} s`,
  min: (p0: string | number): string => `${p0} min`,
  h: (p0: string | number): string => `${p0} h`,
  d: (p0: string | number): string => `${p0} j`,
  thereIsAReasonRecordedInTheLog: "une cause est consignée dans le journal",
  unkillHint: "Votre enquête et la raison pour laquelle l’envoi peut reprendre sans risque seront consignées dans le journal d’audit. Une personne de l’équipe d’administration en session personnelle (connexion avec le compte professionnel) effectue la levée ; en mode advanced, une seconde signature est aussi requise. La levée exige une réconciliation sans anomalie et un contrôle récent des canaris.",
  automaticProtectionWasTriggered: "la protection automatique s’est déclenchée",
  shutDownAutomatically: "Arrêté automatiquement",
  on: "Activé",
  off: "Désactivé",
  lastFreshnessMarkerSentToTheEdgeAgo: (p0: string | number): string => `Dernier marqueur de fraîcheur envoyé au périmètre externe il y a ${p0}`,
  noFreshnessMarkerHasBeenSentYetWaiting: "Aucun marqueur de fraîcheur n’a encore été envoyé : en attente de la première réconciliation après l’export de toutes les fiches. D’ici là, le périmètre externe ne répond pas aux agents",
  noFreshnessMarkerHasBeenSentToThe: "Aucun marqueur de fraîcheur n’a encore été envoyé au périmètre externe",
  awaitingRevocationAwaitingPublication: (p0: string | number, p1: string | number, p2: string | number): string => `En attente de révocation : ${p0}${p1} ; en attente de publication : ${p2}`,
  oldest: (p0: string | number): string => ` (attente la plus longue : ${p0})`,
  exportOffConfirm: "Désactiver l’export vers le périmètre externe ? Il cessera de recevoir des fiches et cessera bientôt de répondre aux agents situés hors du réseau de l’entreprise. Réactivez-le dans les paramètres, par la session personnelle d’une personne de l’équipe d’administration (avec une seconde signature en mode advanced).",
  canariesConfirm: "Recréer les fiches canaris ? Les fiches existantes seront supprimées et de nouvelles apparaîtront d’ici une minute.",
  reasonList: (reasons: readonly string[]): string => reasons.join(" ; "),
};
