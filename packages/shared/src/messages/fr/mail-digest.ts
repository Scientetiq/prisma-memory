// French (fr) texts of ../mail-digest.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-digest.ts";

export default overlay<typeof M>()({
  subject: "{product} : {waiting} en attente d’examen dans « Connaissances de l’entreprise »",
  waiting: "En attente d’examen dans « Connaissances de l’entreprise » : {waiting} (nouvelles cette semaine : {newWeek}).",
  held: "Fiches marquées « Inexact / Pas pour tout le monde » et masquées aux agents IA jusqu’à votre décision : {held}.",
  due: "Fiches qui retourneront automatiquement d’ici 7 jours si elles ne sont pas confirmées : {dueWeek}.",
  oldest: "La plus ancienne attend depuis le {day}.",
  list: "La liste ({limit} par page ; boutons « Confirmer », « Renvoyer », « Supprimer ») : {url}",
  listPlace: "La liste se trouve dans le portail {product}, rubrique « Examen des connaissances de l’entreprise » ({limit} par page).",
  note: "L’action d’un seul responsable des connaissances vaut pour tous. Ce message ne contient ni titre ni texte de fiche : ils sont dans le portail. Inutile de répondre.",
});
