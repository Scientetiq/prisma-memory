// French (fr) texts of ../search-language.ts. Placeholders, setting keys and commands stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { SEARCH_LANGUAGE } from "../search-language.ts";

export default overlay<typeof SEARCH_LANGUAGE>()({
  languageDiffers: "{cls}\u00a0: la recherche par mots utilise {applied}\u202f; la langue de l’installation donnerait "
    + "{expected}. Pour changer la langue de recherche, ouvrez Paramètres, section Recherche, dans la console "
    + "d’administration ou, en mode de sécurité basic, exécutez sur le serveur memory-admin search-language set "
    + "{names}. Pour garder {applied} et ne plus voir cette remarque, enregistrez cette liste dans search.fts_configs",
  accepted: "une reconstruction vers {target} est acceptée et attend les tâches de fond",
  recovering: "une reconstruction interrompue est reprise\u202f; regardez de nouveau dans une minute",
  changing: "l’état est en train de changer\u202f; relisez-le",
  busy: "Cela n’a pas pu être fait pour le moment. Réessayez",
  usePanel: "Ici, vous pouvez seulement vérifier\u202f; lancez-le dans la console d’administration",
  stopped: "arrêtée\u00a0: {text}. Le travail reprend de lui-même quand la cause a disparu",
  stoppedForGood: "arrêtée\u00a0: {text}",
  notRecorded: "Le lancement n’a pas pu être enregistré\u202f; rien n’a donc été modifié. Réessayez",
  defect: "les réglages enregistrés de la langue de recherche ne concordent pas\u00a0: {text}. Aucun nouveau "
    + "changement ne peut commencer tant que ce n’est pas réparé",
  defectRestore: "{text}. Restaurez l’installation à partir d’une sauvegarde\u202f; n’écrivez pas la ligne de "
    + "réglages à la main",
  preferenceChanged: "l’installation demande {wish} comme langue de recherche, mais la reconstruction ouverte va vers "
    + "{target}\u202f; regardez de nouveau quand elle sera terminée",
});
