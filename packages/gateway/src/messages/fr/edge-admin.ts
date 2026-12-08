// French (fr) texts of ../edge-admin.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { EDGEA } from "../edge-admin.ts";

export default overlay<typeof EDGEA>()({
  thisRequiresTheAdminPlaneWhich: "Cela exige le plan d’administration, qui n’est pas configuré. Le rôle memory_admin_plane n’a pas de mot de passe dans le répertoire de clés de la passerelle",
  signInFromOutsideIsEnabled: "la connexion depuis l’extérieur est activée, mais le service de vérification de connexion est fermé : {closedReasonText}",
  signInFromOutsideWorksThe: "la connexion depuis l’extérieur fonctionne ; le dernier balayage de l’annuaire a échoué et le service le relancera automatiquement",
  signInFromOutsideWorksThe2: "la connexion depuis l’extérieur fonctionne : le service de vérification de connexion répond",
  signInFromOutsideIsEnabled2: "la connexion depuis l’extérieur est activée, mais le service de vérification ne répond pas. La connexion depuis l’extérieur est indisponible",
  sprayAlertOutOfReach:
    "l’alerte de pulvérisation de mots de passe ne peut pas se déclencher : il faut plus de {threshold} comptes en échec en 10 minutes, et le groupe d’accès compte {group} personnes. Abaissez edge.spray_alert_accounts_10min sous la taille du groupe",
  sprayPauseOutOfReach:
    "la pause automatique en cas de pulvérisation de mots de passe ne peut pas démarrer : il faut plus de {threshold} comptes en échec en 10 minutes, et le groupe d’accès compte {group} personnes. Abaissez edge.spray_pause_accounts_10min sous la taille du groupe",
  youCannotAllowYourOwnAccess:
    "Vous ne pouvez pas autoriser de nouveau votre propre accès externe ; une autre personne de l’administration doit le faire",
  anInactiveCardCannotBeAllowed:
    "La fiche de la personne est inactive : l’accès externe ne peut être autorisé de nouveau que lorsque la fiche est active",
  stateOnOffOrAll: "state : on, off ou all",
  idRequestIdentifier: "id : identifiant de la demande",
  youCannotConfirmYourOwnRequest: "Vous ne pouvez pas confirmer votre propre demande : un autre membre de l’assistance vérifie qui vous êtes",
  minutesAnIntegerFromTo: "minutes : un nombre entier de 1 à 1440",
  companyLinkNeedsReissue:
    "Un lien ne devient visible pour les employés qu’à sa création ou à sa réémission : son adresse n’est plus conservée. Réémettez le lien et choisissez que les employés l’utilisent",
  staffVisibleTrueOrFalse: "staff_visible : true ou false",
  defaultLinkCloudOther: "Autre agent cloud",
  defaultLinkLocalOther: "Autre agent local",
  mfaNeededForRootLinks:
    "Claude et ChatGPT se connectent par des adresses qui répondent à la racine du nom d’hôte ; elles ne sont proposées qu’avec un second facteur obligatoire. Bloquez ou supprimez d’abord ces adresses dans « Accès externe » → « Liens de l’entreprise » : {names}.",
  mfaNeededAnchorsUnreadable:
    "Les ancres de confiance de la partie externe ne peuvent pas être lues pour l’instant : on ne sait donc pas quelles adresses créées par le produit répondent à la racine du nom d’hôte ; ces adresses ne sont proposées qu’avec un second facteur obligatoire. Bloquez ou supprimez d’abord ces adresses dans « Accès externe » → « Liens de l’entreprise », ou enregistrez de nouveau quand les ancres pourront être lues : {names}.",
});
