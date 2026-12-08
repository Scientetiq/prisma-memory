// French (fr) texts of ../space-guide-texts.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { GUIDE_TEXT } from "../space-guide-texts.ts";

export default overlay<typeof GUIDE_TEXT>()({
  guide_kind_refusal: "Pour le guide « Notre façon de travailler », proposez le texte de remplacement complet avec kind wrong",
  guide_confirm_refusal: "Appliquez les corrections du guide sur la page « Notre façon de travailler », où vous pouvez voir ce qui va changer",
  guide_undo_refusal: "Les corrections appliquées à « Notre façon de travailler » ne peuvent pas être annulées. Modifiez le guide sur sa page pour créer une nouvelle version",
  guide_reader_refusal: "Les membres de l’espace peuvent proposer des corrections au guide « Notre façon de travailler »",
  guide_proposal_missing: "La proposition est introuvable ou appartient à un autre guide",
  guide_proposal_decided: "La proposition a déjà été traitée ou retirée",
  guide_personal: "Les guides « Notre façon de travailler » existent pour les équipes, les projets et « Connaissances de l’entreprise ». Les espaces personnels n’ont pas de guide",
  guide_restore: "Cet espace a déjà un guide « Notre façon de travailler », et chaque espace ne peut en avoir qu’un. Ce guide restera dans la corbeille. Déplacez le contenu dont vous avez besoin vers le guide actuel",
  guide_disabled: "L’équipe d’administration a désactivé le guide « Notre façon de travailler »",
  guide_org_curators: "Les responsables des connaissances de l’entreprise modifient le guide « Notre façon de travailler » dans « Connaissances de l’entreprise »",
  guide_owner_edits: "La personne propriétaire de l’espace {slug} modifie le guide « Notre façon de travailler »",
  guide_section_too_long: "La section « {title} » est trop longue",
  guide_too_large: "Le guide dépasse la limite de {max} jetons (il en compte environ {tokens}). Gardez dans le guide des lignes courtes et des liens, et enregistrez les connaissances sous forme de notes",
  guide_closing: "L’espace est désormais « personnes uniquement » : le guide « Notre façon de travailler » est donc aussi masqué aux agents IA. Le déplacement prendra quelques secondes. Enregistrez de nouveau dans une minute. Le guide n’a pas été modifié",
  section_title_tasks: "Où se trouvent les tâches",
  section_title_docs: "Où se trouvent les documents",
  section_title_sources: "Sources fiables",
  section_title_glossary: "Glossaire",
  section_title_people: "Qui fait quoi",
  section_title_rhythm: "Routine",
  guide_refused_in_section: "Dans la section « {title} », un contenu ressemblant à {reasons} a été trouvé. Les agents IA dans le cloud des membres de l’espace lisent le guide. Supprimez ce contenu et enregistrez de nouveau",
  guide_refused: "Dans le guide, un contenu ressemblant à {reasons} a été trouvé. Les agents IA dans le cloud des membres de l’espace lisent le guide. Supprimez ce contenu et enregistrez de nouveau",
  guide_refused_hint: "Le guide n’a pas été modifié. Supprimez ce contenu de la section et enregistrez de nouveau",
});
