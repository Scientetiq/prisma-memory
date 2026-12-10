// French texts of saving a document as a meeting in the workspace (table ../meeting-from-document.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { MEETING_FROM_DOCUMENT } from "../meeting-from-document.ts";

export default overlay<typeof MEETING_FROM_DOCUMENT>()({
  meeting_id_reserved: "meeting_id : les identifiants qui commencent par « document: » appartiennent aux réunions créées à partir d’un document dans l’espace de travail. Utilisez un autre identifiant",
  owner_only: "Seule la personne qui a déposé le document peut l’enregistrer comme réunion",
  not_a_document: "Seul un document déposé peut être enregistré comme réunion",
  not_current: "Ce n’est pas la version actuelle du document, ou sa nouvelle version est encore en traitement. Ouvrez la version actuelle et réessayez",
  text_not_ready: "Le texte du document n’est pas encore prêt. Réessayez quand son traitement sera terminé",
  text_empty: "Le document ne contient aucun texte à partir duquel créer une réunion",
  not_meeting_like: "Le document ne ressemble pas au compte rendu d’une réunion. Confirmez dans le formulaire qu’il en est un pour l’enregistrer quand même comme réunion",
  started_at_invalid: "started_at : la date et l’heure du début de la réunion",
  title_invalid: "title : le nom de la réunion, jusqu’à 300 caractères",
  participants_invalid: "participants : une liste d’au plus {max} identifiants ou noms des participants",
  body_not_object: "Le corps de la requête doit être un objet JSON",
  unknown_fields: "Champs inconnus : {fields}",
  force_invalid: "force : true ou false",
});
