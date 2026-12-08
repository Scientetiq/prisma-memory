// French (fr) texts of ../corrections.ts. Placeholders ({reasons}) stay as in the table; the quoted names are the labels of the web app.
import { overlay } from "@memory/shared/i18n-overlay";
import type { CORRECTIONS_TEXT } from "../corrections.ts";

export default overlay<typeof CORRECTIONS_TEXT>()({
  moved: "La fiche est en cours de déplacement ou a été modifiée. Réessayez dans une minute",
  moving_classes: "La fiche passe d’une classe à une autre. Réessayez dans une minute",
  being_moved: "La fiche est en cours de déplacement. Réessayez dans une minute",
  being_edited: "La fiche est en cours de modification. Réessayez",
  replaced_link_busy: "Impossible d’enregistrer le lien « remplacée », car la fiche est en cours de modification. Rien n’a changé. Réessayez dans une minute",
  link_busy: "Impossible d’enregistrer le lien. Réessayez dans une minute",
  shown_edit_refused: "La correction n’a pas été enregistrée : son texte contient {reasons} et la fiche est visible par les agents. Masquez la fiche aux agents, modifiez-la, puis montrez-la de nouveau aux agents.",
  shown_mark_refused: "Le signalement n’a pas été enregistré : le titre de la fiche contient {reasons} et les agents peuvent voir la fiche et ses signalements. Le signalement reprend le titre de la fiche. Demandez à l’auteur de modifier le titre ou de masquer la fiche aux agents.",
  shown_refused_hint: "Rien n’a été écrit. La correction aurait été conservée avec la fiche, dans sa classe ouverte",
  guide_correct_refusal: "Seul le propriétaire de l’espace peut modifier le guide « Notre façon de travailler » dans l’espace de travail. Une correction ne peut pas le mettre à jour. Indiquez au propriétaire de l’espace ce qu’il faut changer",
});
