import { formatCount } from "../../i18n/format";
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
// The processing stage texts in French. Same constants and keys as en.ts.
export const STAGES_TEXT: Messages<typeof en.STAGES_TEXT> = {
    tooSlowText: "Le modèle ne peut pas répondre à temps pour cette fiche\u00a0: cliquez sur «\u00a0Réessayer\u00a0» pendant la nuit ou contactez l’équipe de développement",
    converterWaitAdvice: "Aucune action n’est nécessaire\u00a0: la conversion en texte reprendra automatiquement.",
    tooSlowAdvice: "Le modèle ne peut pas répondre à temps pour cette fiche. Cliquez sur «\u00a0Réessayer\u00a0»\u202f; si cela échoue de nouveau, contactez l’équipe d’administration.",
    waitingAdvice: "Aucune action n’est nécessaire\u00a0: le traitement sera relancé automatiquement dès que le modèle sera disponible.",
    conversionRetryAdvice: "Vous pouvez cliquer sur «\u00a0Traiter maintenant\u00a0» pour convertir à nouveau le document (10 fois par heure au maximum). Si cela échoue de nouveau, l’équipe d’administration enquêtera.",
    conversionFinalAdvice: "Les nouvelles tentatives automatiques sont arrêtées.",
    busyAdvice: "En général quelques minutes\u202f; aucune action n’est nécessaire.",
    waitingLine: (busy: number, slow: number, first: string | null, retry: string | null): string => {
      const n = busy + slow;
      const what = busy && slow ? "il était occupé ou n’a pas répondu à temps" : slow ? "il n’a pas répondu à temps" : "il était occupé";
      const since = first ? ` depuis ${first}` : "";
      const next = retry ? `prochaine tentative ${retry}` : "nouvelle tentative dès que le modèle sera disponible";
      return n ? `en attente du modèle\u00a0: ${what} ${formatCount(n)} fois${since}, ${next}` : `en attente du modèle\u00a0: ${next}`;
    },
    queueAhead: (n: number): string => `En attente de la conversion en texte\u00a0: ${formatCount(n)} ${pluralOf("fr", n, { one: "document avant celui-ci", other: "documents avant celui-ci" })}`,
    converterSince: (time: string): string => `Chez le convertisseur depuis ${time}`,
    ocrRetry: (time: string | null): string => `Certaines pages n’ont pas encore été reconnues\u00a0: nouvelle tentative${time ? ` ${time}` : ""}`,
    converterRetry: (time: string | null): string => `Le convertisseur n’a pas pu traiter le fichier à la première tentative\u00a0: nouvelle tentative${time ? ` ${time}` : ""}`,
    errorsLine: (attempts: number, max: number): string => attempts >= max ? `tentatives\u00a0: ${formatCount(attempts)}, relances automatiques épuisées (limite ${formatCount(max)})` : `erreurs\u00a0: ${formatCount(attempts)} sur ${formatCount(max)}`,
    busyLabel: (state: string, what: string, step: number, total: number): string => `${state} · ${what.toLowerCase()}, étape ${formatCount(step)} sur ${formatCount(total)}`,
    busyDetail: (what: string, step: number, total: number): string => `${what} · étape ${formatCount(step)} sur ${formatCount(total)}`,
    failed: (state: string, stages: readonly string[]): string => `${state}\u00a0: ${stages.join(", ")}`,
    empty: "aucune information de traitement",
    running: "Traitement en cours",
    waiting: "En attente du modèle",
    queued: "En file d’attente de traitement",
    missing: "aucune donnée\u00a0: changement de classe de données ou nettoyage",
    noStages: "aucune étape",
    failedCount: (failed: number, total: number): string => `erreur\u00a0: ${formatCount(failed)} sur ${formatCount(total)} étapes`,
    done: "terminé",
    incomplete: (done: number, total: number): string => `incomplet (${formatCount(done)} sur ${formatCount(total)})`,
    retry: "Réessayer",
    processNow: "Traiter maintenant",
    conversionFinalWithReason: "Les nouvelles tentatives automatiques sont arrêtées. Consultez la page de la fiche pour en connaître la cause.",
    adviceWithReason: (why: string, advice: string): string => `${why} ${advice}`,
    finalAdvice: "Le traitement a échoué et les nouvelles tentatives automatiques sont arrêtées. Contactez l’équipe d’administration pour faire vérifier le fichier ou le traitement des documents.",
    failedAdvice: "Cliquez sur «\u00a0Réessayer\u00a0» pour relancer les étapes en échec. Si l’erreur persiste, contactez l’équipe d’administration.",
    nightAdvice: "Le traitement complet aura lieu cette nuit. Besoin de le faire plus tôt\u202f? Cliquez sur «\u00a0Traiter maintenant\u00a0» (10 fois par heure au maximum).",
    slowAdvice: "Le traitement prend plus de temps que d’habitude. Cliquez sur «\u00a0Traiter maintenant\u00a0» pour placer la fiche en tête de la file d’attente (10 fois par heure au maximum).",

};

export const CONVERTER_WAIT_TEXT: Messages<typeof en.CONVERTER_WAIT_TEXT> = {
    queue: "En attente de la conversion en texte",
    at: "Chez le convertisseur",
    unavailable: "Le convertisseur est indisponible\u00a0: le traitement reprendra automatiquement\u202f; aucune action n’est nécessaire",
    config: "Le convertisseur est momentanément indisponible\u00a0: l’équipe d’administration voit déjà pourquoi",
    hold: "Conversion suspendue par l’équipe d’administration",
    shaky: "Le convertisseur est instable\u00a0: l’équipe d’administration le voit déjà",
    storage: "Le stockage est momentanément indisponible\u00a0: le traitement reprendra automatiquement",
} as const;

export const STAGE_TITLES: Messages<typeof en.STAGE_TITLES> = { converted: "traitement du fichier", indexed: "préparation à la recherche", summary: "résumé", events: "décisions et tâches", entities: "recherche de liens", described: "description", moved: "changement de classe à l’ouverture ou à la fermeture" };

export const STAGE_STATUS_TITLES: Messages<typeof en.STAGE_STATUS_TITLES> = { pending: "en attente", running: "en cours", failed: "erreur", done: "terminé", skipped: "ignoré" };
