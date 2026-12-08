// French (fr) texts of ../despite-open.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { DESPITE_OPEN } from "../despite-open.ts";

export default overlay<typeof DESPITE_OPEN>()({
  stale_changed: "La fiche a changé pendant que cette page était ouverte. Examinez de nouveau les résultats du contrôle",
  stale_more_found: "Le contrôle a trouvé quelque chose de nouveau dans la fiche. Examinez de nouveau les résultats",
  stale_audience: "Les personnes qui peuvent voir cette fiche ont changé. Vérifiez qui pourra la voir",
  stale_expired: "La page est restée ouverte trop longtemps. La mémoire a de nouveau contrôlé la fiche. Examinez les résultats",
  stale_hint: "Actualisez la page de la fiche pour que la mémoire la contrôle de nouveau et affiche ce qu’elle trouve",
  stale_page: "Cette page n’est plus à jour. Actualisez-la et confirmez de nouveau",
  no_write_in_space: "Vous ne pouvez plus modifier les fiches de l’espace « {space} » : vous ne pouvez donc pas montrer cette fiche aux agents.",
  no_write_here: "Vous ne pouvez plus modifier les fiches de cet espace : vous ne pouvez donc pas montrer cette fiche aux agents.",
  anew: "comme une nouvelle note, ou importez de nouveau un fichier corrigé (modifier cette fiche n’aidera pas : la mémoire contrôle aussi ses versions précédentes)",
  meeting: "Les réunions et les fiches qui en sont dérivées ne peuvent pas être montrées ainsi. Il en va de même des fiches dont la source a été supprimée ou dont le lien vers la source est incomplet : la mémoire ne peut pas vérifier si elles proviennent d’une réunion.",
  org_space: "Vous ne pouvez pas montrer aux agents une fiche de « Connaissances de l’entreprise » avec cette détection. Enregistrez ce dont vous avez besoin sans le contenu signalé {anew}.",
  org_placement: "Cette fiche se trouve dans « Connaissances de l’entreprise » : elle ne peut donc pas être montrée aux agents avec cette détection.",
  other_spaces: "Certaines fiches extraites de cette fiche se trouvent dans un autre espace : elles ne peuvent donc pas toutes être montrées ensemble.",
  disabled: "L’équipe d’administration a désactivé « Rendre accessible aux agents ». Enregistrez ce dont vous avez besoin sans le contenu signalé {anew}, ou adressez-vous à l’équipe d’administration.",
  projects_disabled: "L’équipe d’administration a désactivé « Rendre accessible aux agents » pour les espaces d’équipe et les projets. Enregistrez ce dont vous avez besoin sans le contenu signalé {anew}, ou adressez-vous à l’équipe d’administration.",
  scans_disabled: "L’équipe d’administration a désactivé l’affichage des scans sous forme de texte. Seules les personnes peuvent voir le fichier.",
  never_refusal: "Vous ne pouvez pas montrer cette fiche aux agents, même avec votre accord. Elle semble contenir {reasons}",
  never_hint: "Si les agents ont besoin de cette information, enregistrez ce dont ils ont besoin sans le contenu signalé {anew}",
});
