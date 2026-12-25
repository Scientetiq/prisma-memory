// The stage error texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { StageErrorInfo } from "../../lib/stage-errors";
import { CONVERSION_ERROR_TITLES } from "../labels/fr";
const RETRY = "Cliquez sur « Réessayer » sur la fiche, ou relancez toutes les étapes en échec.";
const DEV = "Si une nouvelle tentative ne change rien, transmettez le code à l’équipe de développement.";
export const STAGE_ERROR_INFO: Messages<typeof en.STAGE_ERROR_INFO> = {
    converter_rejected: { title: "le document n’a pas été traité", advice: "Le motif varie d’une fiche à l’autre. Cliquez sur «\u00a0afficher ces fiches\u00a0» et survolez un motif pour le lire en entier." },
    converter_too_large: { title: CONVERSION_ERROR_TITLES.converter_too_large!, advice: "Causes possibles : la taille du fichier, le nombre de ses pages, la quantité de son texte, le volume de données après décompression, la taille du résultat ou une mémoire insuffisante. Découper le fichier peut aider. Si ce document a été envoyé à un convertisseur externe, l’équipe d’administration de ce convertisseur peut en vérifier la limite de taille." },
    converter_unsupported: { title: CONVERSION_ERROR_TITLES.converter_unsupported!, advice: "Une nouvelle tentative échouera de nouveau. Demandez à la personne qui a créé la fiche d’enregistrer le fichier au format PDF ou DOCX." },
    converter_no_text: { title: "aucun texte trouvé dans le fichier", advice: "Importez un fichier qui contient du texte ou, pour un scan, une version avec texte reconnu." },
    office_index_bound: { title: "la préparation de la recherche s’est arrêtée : les passages du document dépassent la limite de nombre ou de longueur totale", advice: `Le document reste lisible, mais la recherche peut ne pas trouver son texte. ${DEV}` },
    converter_auth: { title: CONVERSION_ERROR_TITLES.converter_auth!, advice: "Vérifiez la clé du convertisseur dans « Paramètres », puis réessayez." },
    converter_timeout: { title: CONVERSION_ERROR_TITLES.converter_timeout!, advice: `Le convertisseur était occupé ou le fichier est volumineux. ${RETRY}` },
    converter_network: { title: "le convertisseur est injoignable sur le réseau", advice: `Vérifiez que le convertisseur fonctionne, puis réessayez. ${RETRY}` },
    converter_http: { title: "la conversion s’est terminée par une erreur", advice: `${RETRY} ${DEV}` },
    converter_run_gone: { title: CONVERSION_ERROR_TITLES.converter_run_gone!, advice: "Demandez à la personne qui a créé la fiche d’importer de nouveau le fichier sous un autre nom." },
    converter_assurance_conflict: { title: "le convertisseur n’a pas fourni d’export pour cette exécution", advice: `${RETRY} Si l’erreur persiste, transmettez le code à l’équipe de développement : la voie rapide n’a pas rendu de texte non plus.` },
    converter_wait: { title: "attente du convertisseur de documents", advice: "Aucune action nécessaire : les tentatives ne sont pas consommées, et le traitement reprendra automatiquement quand le convertisseur acceptera le document." },
    open_check: { title: "le document n’a pas passé le contrôle pour les données ouvertes aux agents", advice: "Une nouvelle tentative échouera de nouveau. Consultez la page de la fiche pour en connaître la cause." },
    open_check_fallback_failed: { title: "le passage en accès fermé après le contrôle a échoué", advice: "Relancez le déplacement dans « Changements de classe de données » ci-dessous : le traitement continuera automatiquement en accès fermé." },
    model_busy: { title: "le modèle était occupé", advice: "Aucune action nécessaire : l’étape sera relancée automatiquement quand le modèle sera disponible." },
    model_slow: { title: "le modèle n’a pas répondu à temps", advice: "Aucune action nécessaire : l’étape sera relancée automatiquement." },
    model_config: { title: "le modèle est indisponible à cause de ses paramètres", advice: "Vérifiez la configuration du modèle dans « Paramètres » ; l’étape attend et sera relancée automatiquement." },
    llm_too_slow: { title: "le modèle ne peut pas répondre à temps pour cette fiche", advice: "Réessayez la nuit, quand le modèle est disponible ; si cela échoue, contactez l’équipe de développement." },
    llm_timeout: { title: "le modèle n’a pas répondu à temps", advice: RETRY },
    schema_error: { title: "la réponse du modèle ne respectait pas le format exigé", advice: `${RETRY} ${DEV}` },
    platform_http: { title: "la passerelle de modèles a renvoyé une erreur", advice: `Consultez la rubrique « Modèle » en haut de la page. ${RETRY}` },
    platform_gate: { title: "la passerelle de modèles a refusé la requête", advice: "Consultez la rubrique « Modèle » en haut de la page et la clé de la passerelle dans « Paramètres »." },
    platform_busy: { title: "le modèle était occupé", advice: RETRY },
    platform_bad_response: { title: "le modèle a renvoyé une réponse non reconnue", advice: `${RETRY} ${DEV}` },
    platform_aborted: { title: "la requête au modèle a été interrompue", advice: RETRY },
    aborted: { title: "interrompue par un redémarrage", advice: "Aucune action nécessaire : l’étape reprendra automatiquement." },
    stuck_running: { title: "l’étape ne s’est pas terminée à temps", advice: RETRY },
    worker_restart: { title: "l’étape a été interrompue par un redémarrage du worker", advice: RETRY },
    handoff: { title: "la fiche est passée de l’accès ouvert à l’accès fermé (ou l’inverse) pendant le traitement", advice: "Aucune action nécessaire : l’étape continuera à son nouvel emplacement." },
    index_held_long: { title: "la préparation de la recherche attend longtemps un passage entre accès ouvert et accès fermé", advice: "Vérifiez le déplacement de la fiche dans l’onglet « Changements de classe de données » : il ne se termine pas. L’étape se relance seule au plus toutes les 30 min." },
    index_source_check_failed: { title: "la vérification de la fiche avant l’appel au modèle a échoué (panne de base de données)", advice: `Vérifiez les bases de données de la mémoire. ${RETRY} ${DEV}` },
    index_store_locked: { title: "la préparation de la recherche n’a pas enregistré son résultat : lors de la dernière tentative, une autre opération retenait la fiche", advice: `L’étape ne se relancera pas seule. Vérifiez si une longue opération est en cours sur la base de données de la mémoire (reconstruction de l’index de recherche, déplacement de fiche) et attendez sa fin. ${RETRY} ${DEV}` },
    index_wait: { title: "la préparation de la recherche attend : la fiche ou l’index de recherche est occupé par une autre opération", advice: `Aucune action nécessaire : l’étape se relancera seule dans une minute. Une tentative n’est consommée que si le modèle a tourné et que son résultat n’a pas pu être enregistré ; quand les tentatives sont épuisées, l’attente devient une erreur, et il faut alors suivre son conseil. Si une étape avec ce motif est déjà marquée en échec, elle ne se relancera pas seule. ${RETRY}` },
    error: { title: "erreur de traitement", advice: `${RETRY} ${DEV}` },
    superseded: { title: "une nouvelle version de la fiche est en cours de traitement", advice: "Aucune action nécessaire : la nouvelle version est en cours de traitement." },
    open_check_fallback: { title: "le document passe en accès fermé", advice: "Aucune action nécessaire : le passage se fait automatiquement ; voir l’onglet « Changements de classe de données »." },
    version_wait: { title: "attente de la version actuelle du document", advice: "Rien à faire : les tentatives ne sont pas consommées ; la nouvelle version sera terminée dès que le document sera libre." },
    version_refused: { title: "la nouvelle version n’a pas été ajoutée au document", advice: "Une nouvelle tentative donne le même résultat. Ouvrez la fiche : elle indique pourquoi et que faire du fichier." },
};

export const text: Messages<typeof en.text> = {
  retry: RETRY,
  fallback: `${RETRY} ${DEV}`,
  missing: "motif non enregistré",
  failed: "en échec",
};
