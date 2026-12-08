// French (fr) texts of ../custody.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { CUSTODY } from "../custody.ts";

export default overlay<typeof CUSTODY>()({
  personMissing: "Cette personne n’existe pas.",
  personActive: "Cette personne est en poste. Un dépositaire n’est attribué qu’aux personnes qui ont quitté l’entreprise.",
  personDemo: "Un personnage de démonstration de la vitrine ne peut pas avoir de dépositaire.",
  nothingToKeep: "Cette personne n’a ni fiches ni réunions à elle : aucun dépositaire n’est nécessaire.",
  custodianMissing: "Cette personne n’existe pas.",
  custodianInactive: "Le dépositaire doit être une personne en poste.",
  custodianSelf: "La personne qui a quitté l’entreprise ne peut pas être son propre dépositaire.",
  custodianOperator: "Vous ne pouvez pas vous attribuer vous-même comme dépositaire. L’équipe d’administration de la mémoire ne lit pas les fiches du personnel.",
  operatorUnlinked: "Identifiez-vous sous « Accès de l’équipe d’administration » pour que la mémoire puisse vérifier que vous attribuez une autre personne comme dépositaire.",
  custodianCircle: "Attribuez un compte de test comme dépositaire d’un compte de test, et un membre du personnel comme dépositaire d’un membre du personnel.",
  reasonNeeded: "Indiquez un motif, car vous attribuez une personne autre que celle qui est inscrite comme responsable dans le tableau de l’organisation.",
  reasonLateManager: "Indiquez un motif, par exemple « responsable ajouté après le départ ». L’adresse e-mail de cette personne responsable est apparue dans la mémoire après le départ : l’attribution est donc manuelle.",
  reasonLength: "Le motif doit comporter de 3 à 200 caractères.",
  held_refused: "Cette réunion ne peut pas être supprimée définitivement : elle vous a été transférée par une personne qui a quitté l’entreprise, et ses fiches sont conservées. Elle restera dans la corbeille et pourra être restaurée",
  held_restore_hint: "Vous pouvez restaurer la fiche depuis la corbeille",
  held_deleted: "dans la corbeille ; la suppression définitive est suspendue tant que les fiches de la personne qui organisait la réunion sont conservées",
  held_trash: "conservation maintenue tant que les fiches de la personne qui organisait la réunion sont conservées",
});
