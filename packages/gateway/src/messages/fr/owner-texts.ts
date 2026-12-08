// French (fr) texts of ../owner-texts.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { OWNER_TEXT } from "../owner-texts.ts";

export default overlay<typeof OWNER_TEXT>()({
  gate_key: "memory_open n’est disponible que pour les agents cloud qui utilisent la clé personnelle d’une personne",
  gate_workplace: "en dehors de votre espace personnel, seule la personne qui a créé la fiche peut la montrer aux agents dans le portail",
  gate_space: "votre confirmation ne peut rendre ouverte que votre propre fiche, dans votre espace personnel, sans autres lecteurs ni copies dans d’autres espaces",
  gate_marker: "la confirmation ne vaut qu’une seule fois, et seulement pour une fiche que le contrôle avant ouverture a enregistrée comme fermée. Après « Masquer aux agents », seule une personne peut la montrer de nouveau",
  gate_notebook: "la personne a désactivé l’écriture des agents dans son espace personnel",
  gate_disabled: "l’équipe d’administration a désactivé le contrôle avant ouverture",
  where_url: "Une personne peut la montrer aux agents dans le portail : {url}",
  where_path: "Demandez à la personne d’ouvrir la fiche {path} dans le portail (l’équipe d’administration connaît l’adresse du portail)",
  by_word_forbidden: "Cette fiche ne peut pas être rendue ouverte avec votre confirmation : {why}. {where}",
  by_word_forbidden_hint: "Envoyez à la personne le lien du portail. Ne l’ouvrez pas et ne sélectionnez pas le bouton à sa place",
  being_hidden: "La fiche est en cours de masquage pour les agents",
  appears_to_contain: "semble contenir {reasons}",
  never_by_word_hint: "Retirez cet élément et enregistrez de nouveau la fiche. Les agents ne peuvent pas rendre accessibles des secrets, des clients de la liste stricte des NDA, des informations bloquées par les règles personnalisées de l’équipe d’administration, ni un document dont le texte n’a pas été extrait",
  never_by_word: "Cette fiche ne peut pas être rendue ouverte, même avec votre confirmation : {why}",
  deleted_meeting_event: " Il s’agit d’un événement de réunion. S’il a été extrait de façon incorrecte, corrigez-le avec memory_correct (inexact ou périmé). Sinon, une nouvelle extraction de la réunion le fera revenir.",
  deleted_held: "La fiche a été supprimée et ne peut plus être retrouvée. Fiches concernées : {affected}. Elle est {held}. Une personne peut la restaurer dans le portail : {where}",
  deleted_trash: "La fiche a été supprimée et ne peut plus être retrouvée. Fiches concernées : {affected}. Elle reste dans la corbeille jusqu’au {until} (durée de conservation : {days} jours), puis elle et l’original sont supprimés définitivement. Une personne peut la restaurer ou la supprimer définitivement dans le portail : {where}{reextract}",
  org_restore_author_only: "Seule la personne qui a créé une fiche peut la restaurer dans « Connaissances de l’entreprise » après l’avoir supprimée. Cette fiche a été supprimée par quelqu’un d’autre : elle ne peut donc pas y être restaurée. La personne qui l’a créée peut l’enregistrer de nouveau pour qu’elle soit examinée par le responsable des connaissances",
  directory_card_refusal: "L’annuaire de l’entreprise tient à jour les profils des collègues ; ils ne peuvent pas être déplacés",
  work_profile_move_refusal: "Vous ne pouvez pas déplacer un profil professionnel vers un autre espace. Utilisez « Montrer aux collègues » pour le rendre visible à vos collègues",
  space_guide_move_refusal: "Vous ne pouvez pas déplacer le guide « Notre façon de travailler » vers un autre espace. Chaque espace a son propre guide, que sa personne propriétaire peut modifier sur la page du guide",
  profile_one_by_one: "Pour masquer un profil professionnel aux agents ou le supprimer, agissez sur lui individuellement dans « Mon profil »",
});
