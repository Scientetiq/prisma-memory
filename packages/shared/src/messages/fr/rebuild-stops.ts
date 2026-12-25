// French texts of ../rebuild-stops.ts. Why the re-computation of search by meaning (revectorisation) stopped or waits, what the disk gate found, and why the full-text language was not applied; shown after the name of a check and a dash, often inside a frame (« revectorisation arrêtée : {text} »), so every entry is a lower-case fragment. Embedder ids, data classes, setting keys, sizes and codes stay as written; ids and classes are always preceded by a noun (« le service {id} », « la classe {cls} »), so no elision depends on their value.
import { overlay } from "../../i18n-overlay.ts";
import type { REBUILD_STOP } from "../rebuild-stops.ts";

export default overlay<typeof REBUILD_STOP>()({
  provider_failed: "le modèle de vectorisation a échoué ({what}) ; le prochain passage réessaie",
  aborted: "la requête a été interrompue ({what})",
  connection_not_usable: "la connexion de vectorisation est inutilisable ({what}) : vérifiez son adresse, sa clé et son modèle",
  unknown_failure: "échec inconnu",
  source_check_failed: "la vérification de la source du service {id} dans la classe {cls} a échoué ({code}) : vérifiez les bases des fiches et de contrôle",
  no_code: "sans code",
  id_not_index_rule: "l’identifiant du service {id} ne respecte pas la règle des index vectoriels",
  index_missing: "index vectoriel du service {id} manquant dans la classe {cls} : appliquez le schéma",
  index_not_made: "l’index vectoriel du service {id} ne peut pas être créé dans la classe {cls}{code} : appliquez le schéma ou vérifiez le service de vectorisation",
  stalled: "plus de {max} fragments à l’entrée rejetée (comptés pour tous les modèles ensemble), le dernier par le modèle du service {id}",
  other_embedder: "la façade a répondu pour un autre service de vectorisation que le service {id}",
  legacy_model_moved: "le service {id} conserve des vecteurs du modèle {was}, mais sa connexion désigne maintenant le modèle {now} : remettez {was} dans retrieval.embeddings_model",
  lock_waits: "un lot a attendu un verrou plus de 5 s pendant {runs} exécutions de suite",
  disk_skip: "espace libre non vérifié (processing.rebuild_disk = skip)",
  disk_no_report: "pas encore de rapport d’espace libre du volume de la base (la passerelle est-elle en marche ?) ; processing.rebuild_disk = skip fonctionne sans rapport",
  disk_report_old: "le rapport d’espace libre du volume de la base date de plus de {minutes} minutes (la passerelle est-elle en marche ?)",
  disk_unguarded: "espace libre non vérifié : la passerelle ne surveille aucun chemin de disque (MEMORY_DISK_GUARD_PATHS est vide)",
  disk_require_unguarded: "processing.rebuild_disk = require, mais la passerelle ne surveille aucun chemin de disque : définissez MEMORY_DISK_GUARD_PATHS pour la passerelle, ou définissez processing.rebuild_disk sur auto",
  disk_not_enough: "espace libre insuffisant : {free} libres, le recalcul demande environ {need} et {ratio} % de {total} doivent rester libres",
  disk_enough: "{free} libres, environ {need} nécessaires",
  fts_unknown_config: "configuration de recherche textuelle inconnue : {configs}",
  fts_needs_rebuild: "la base contient des passages : le changement de langue demande de reconstruire l’index de recherche par mots",
  fts_held: "non appliqué : la base des fiches de la classe {cls} ne peut pas encore le prendre en compte ; les deux bases des fiches changent de langue ensemble",
  fts_passage_limit: "un passage de la base des fiches de la classe {cls} n’a pas pu être réécrit en {sec} s en "
    + "cinq tentatives. Vérifiez la charge et le disque de la base\u00a0; les tâches de fond réessaient environ "
    + "une fois par minute",
  fts_lock_waits: "d’autres travaux occupent la base des fiches de la classe {cls}\u00a0; les tâches de fond "
    + "réessaient environ une fois par minute",
  fts_vector_unstable: "un passage de la base des fiches de la classe {cls} diffère encore de son nouvel index de "
    + "recherche par mots après sa réécriture\u00a0; les tâches de fond réessaient environ une fois par minute",
  fts_preference_damaged: "la copie de search.fts_configs conservée avec le changement est illisible\u00a0: le "
    + "changement ne peut donc pas se terminer\u00a0; restaurez l’installation à partir d’une sauvegarde",
  fts_cancel_count_damaged: "le nombre enregistré de créations annulées de l’index des titres {config} dans la base "
    + "des fiches de la classe {cls} est illisible\u00a0: le changement ne peut donc pas continuer\u00a0; restaurez "
    + "l’installation à partir d’une sauvegarde",
  fts_lists_conflict: "les listes de langues enregistrées pour la base des fiches de la classe {cls} ne concordent "
    + "pas avec le changement en cours",
  fts_lists_invalid: "une liste de langues enregistrée pour la base des fiches de la classe {cls} n’est pas valide ou "
    + "nomme une langue que la base ne connaît pas",
  fts_step_mismatch: "la base des fiches de la classe {cls} n’est pas à l’étape que le changement a enregistrée",
  fts_progress_mismatch: "la progression d’un changement antérieur occupe la place de celle du changement en "
    + "cours\u00a0: le changement ne peut donc pas continuer\u00a0; restaurez l’installation à partir d’une sauvegarde",
  fts_row_missing: "la ligne de réglages de la base des fiches de la classe {cls} manque\u00a0; voir «\u00a0A "
    + "missing settings row\u00a0» dans docs/configuration.md",
});
