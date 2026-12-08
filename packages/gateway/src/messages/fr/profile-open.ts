// French (fr) texts of ../profile-open.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { PROFILE_OPEN } from "../profile-open.ts";

export default overlay<typeof PROFILE_OPEN>()({
  profile_lead: "Profil non enregistré",
  guide_lead: "Guide non enregistré",
  profile_hint_unchecked: "Réessayez dans une minute avec le même texte. Votre profil n’a pas changé",
  profile_hint_rule: "Une règle de l’équipe d’administration de la mémoire vous empêche de montrer ce type de fiche aux agents. Votre profil n’a pas changé. Adressez-vous à l’équipe d’administration de la mémoire",
  copy_hint_rule: "Une règle de l’équipe d’administration de la mémoire vous empêche de montrer ce contenu aux collègues dans « Connaissances de l’entreprise ». Votre profil n’a pas changé. Décochez « Montrer aux collègues » ou adressez-vous à l’équipe d’administration de la mémoire",
  guide_hint_unchecked: "Réessayez dans une minute avec le même texte. Le guide n’a pas changé",
  guide_hint_rule: "Une règle de l’équipe d’administration de la mémoire vous empêche de montrer ce type de fiche aux agents. Le guide n’a pas changé. Adressez-vous à l’équipe d’administration de la mémoire",
});
