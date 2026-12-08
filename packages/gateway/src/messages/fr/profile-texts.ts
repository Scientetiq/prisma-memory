// French (fr) texts of ../profile-texts.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { PROFILE_TEXT } from "../profile-texts.ts";

export default overlay<typeof PROFILE_TEXT>()({
  profile_guess: "N’écrivez que ce que la personne dit dans son profil. Dites-lui ce que vous avez déduit et n’enregistrez qu’avec sa confirmation (origin: human)",
  profile_hidden: "Le profil est masqué aux agents. Modifiez-le dans « Mon profil » dans le portail, ou sélectionnez d’abord « Montrer aux agents »",
  profile_workplace: "Vous ne pouvez pas modifier le profil professionnel via cette adresse. La personne peut le modifier dans « Mon profil » dans le portail",
  profile_script: "Une clé de script ne peut pas relayer les paroles d’une personne. La personne peut écrire dans son profil professionnel via « Mon profil » dans le portail, ou demander à son agent de l’écrire en conversation",
  extended: "Cette clé ne peut pas modifier le profil professionnel. Elle a un accès étendu et peut lire les fiches fermées d’une personne. Les agents qui utilisent ces clés ne peuvent pas écrire dans des espaces ouverts, sauf si l’équipe d’administration de la mémoire en donne l’autorisation dans les paramètres de la clé. La personne peut modifier son profil dans « Mon profil » dans le portail",
  profile_public_hidden: "Les collègues ne peuvent pas voir un profil tant qu’il est masqué aux agents. Pour montrer des sections aux collègues, sélectionnez d’abord « Montrer aux agents »",
  profile_public_agent: "« Pour l’agent » n’est visible que de vous et de vos agents. Les collègues ne peuvent pas le voir",
  profile_public_empty: "Le profil est vide. Remplissez au moins une section avant de choisir ce qu’il faut montrer aux collègues",
  profile_public_no_org: "Il n’y a pas d’espace « Connaissances de l’entreprise » dans la mémoire où montrer le profil aux collègues. Prévenez l’équipe d’administration de la mémoire",
  section_text_rejected: "Le texte de la section « {title} » a été refusé : {problem}",
  section_already_empty: "Le profil n’a pas été rempli. La section « {title} » est déjà vide. Indiquez dans text le texte à enregistrer",
  section_title_role: "Rôle et responsabilités",
  section_title_focus: "Travail en cours",
  section_title_expertise: "Domaines d’expertise",
  section_title_work_with_me: "Travailler avec moi",
  section_title_agent: "Pour l’agent",
  profile_disabled: "L’équipe d’administration a désactivé le profil professionnel",
  profile_service_only: "Seule la personne elle-même, ou son agent qui relaie ses paroles, peut écrire dans le profil",
  profile_preview: "Le profil professionnel ne peut pas être modifié en aperçu",
  section_too_long: "La section « {title} » est trop longue",
  open_refused_in_section: "Dans la section « {title} », un contenu ressemblant à {reasons} a été trouvé. Vos agents IA dans le cloud lisent votre profil. Supprimez ce contenu et enregistrez de nouveau",
  open_refused: "Dans le profil, un contenu ressemblant à {reasons} a été trouvé. Vos agents IA dans le cloud lisent votre profil. Supprimez ce contenu et enregistrez de nouveau",
  open_refused_hint: "Votre profil n’a pas été modifié. Supprimez ce contenu de la section et enregistrez de nouveau",
  copy_refused_in_section: "Dans la section « {title} » que vous montrez aux collègues, un contenu ressemblant à {reasons} a été trouvé. Les collègues et leurs agents IA la lisent dans « Connaissances de l’entreprise ». Supprimez ce contenu ou cessez de montrer la section aux collègues, puis enregistrez de nouveau",
  copy_refused: "Dans le contenu que vous montrez aux collègues, un contenu ressemblant à {reasons} a été trouvé. Les collègues et leurs agents IA le lisent dans « Connaissances de l’entreprise ». Supprimez ce contenu ou cessez de montrer la section aux collègues, puis enregistrez de nouveau",
  copy_refused_hint: "Votre profil n’a pas été modifié. Supprimez ce contenu de la section ou décochez « Montrer aux collègues »",
});
