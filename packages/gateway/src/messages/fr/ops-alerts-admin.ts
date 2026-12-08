// French (fr) texts of ../ops-alerts-admin.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { OPSA } from "../ops-alerts-admin.ts";

export default overlay<typeof OPSA>()({
  signInFromOutsideIsOn: "La connexion depuis l’extérieur est activée, mais les e-mails d’alerte n’ont pas de destinataires : {off}. Définissez les destinataires dans « Alertes »",
  alertRecipients: "destinataires des alertes : {value}",
  levelPageHighOrMedium: "level : page, high ou medium",
  theTestAlertCodeWasNot: "Le code de l’alerte de test est introuvable dans contracts/edge/audit-codes.json",
  alertEMailsAreNotBeing: "Les e-mails d’alerte ne sont pas envoyés : {off}",
  theJobQueueIsUnavailableTry: "La file des tâches est indisponible. Réessayez plus tard",
  cursorTheOpaqueStringFromThe: "cursor : la chaîne opaque de la réponse précédente (next_cursor)",
  noProfile: "aucun profil",
});
