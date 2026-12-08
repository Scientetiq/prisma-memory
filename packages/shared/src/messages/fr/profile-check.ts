// French texts of ../profile-check.ts. Placeholders ({title}, {word}, {topic}, {chars}, {max}) stay as in the table; the section names are the labels of the profile page.
import { overlay } from "../../i18n-overlay.ts";
import type { PROFILE_CHECK } from "../profile-check.ts";

export default overlay<typeof PROFILE_CHECK>()({
  section_over_limit: {
    one: "La section « {title} » dépasse la limite : elle contient {chars} caractère, la limite est d’environ {max}. Raccourcissez-la et enregistrez à nouveau",
    other: "La section « {title} » dépasse la limite : elle contient {chars} caractères, la limite est d’environ {max}. Raccourcissez-la et enregistrez à nouveau",
  },
  profile_over_limit: {
    one: "Le profil dépasse la limite : il contient {chars} caractère, la limite pour l’ensemble du profil est d’environ {max}. Raccourcissez les sections et enregistrez à nouveau",
    other: "Le profil dépasse la limite : il contient {chars} caractères, la limite pour l’ensemble du profil est d’environ {max}. Raccourcissez les sections et enregistrez à nouveau",
  },
  private_word: "La section « {title} » contient le mot « {word} », qui évoque {topic}. Le profil ne peut pas contenir d’informations sur la santé ou la famille, de salaires ni d’évaluations de personnes. Supprimez ces informations et enregistrez à nouveau",
  section_role: "Rôle et responsabilités",
  section_focus: "Travail en cours",
  section_expertise: "Domaines d’expertise",
  section_work_with_me: "Travailler avec moi",
  section_agent: "Pour l’agent",
  topic_health: "des informations sur la santé",
  topic_family: "des informations sur la famille",
  topic_money: "le salaire ou les revenus d’une personne",
  topic_people_rating: "une évaluation de personnes",
});
