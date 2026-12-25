// Meeting processing state texts in French. Same constants and keys as en.ts.
import { PROCESS_STATE } from "../process-state/fr";
import type { Messages } from "../../i18n/core";
import * as en from "./en";
export const text: Messages<typeof en.text> = {
  retryTime: (day: "today" | "tomorrow" | "date", date: string, time: string): string => day === "today" ? text.at(time) : day === "tomorrow" ? text.tomorrowAt(time) : text.at2(date, time),
  busyReason: (reason: keyof typeof REASON_TEXT): string => `${PROCESS_STATE.busy} : ${REASON_TEXT[reason]}`,
  busyRetry: (day: "today" | "tomorrow" | "date", date: string, time: string): string => `${PROCESS_STATE.busy} : ${text.theModelIsBusyNowWe(text.retryTime(day, date, time))}`,
  busyWaiting: (mode: "retry" | "night" | "usual"): string => `${PROCESS_STATE.busy} : ${mode === "retry" ? text.theModelWasBusyTryingAgain : mode === "night" ? text.theSummaryWillBeReadyAfter : text.usuallyAFewMinutes}`,
  failedRetry: (): string => text.theOrganiserCanSelectRetryOn(PROCESS_STATE.failed),
  failedFinal: (): string => text.retryingWillNotHelpContactYour(PROCESS_STATE.failed),

  at: (value0: string | number | null | undefined): string => `à ${value0}`,
  tomorrowAt: (value0: string | number | null | undefined): string => `demain à ${value0}`,
  at2: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `le ${value0} à ${value1}`,
  theOrganiserCanSelectRetryOn: (value0: string | number | null | undefined): string => `${value0} : la personne qui organise la réunion peut sélectionner « Réessayer » sur la page de la réunion`,
  retryingWillNotHelpContactYour: (value0: string | number | null | undefined): string => `${value0} : les nouvelles tentatives automatiques sont arrêtées, contactez l’équipe d’administration`,
  theModelIsBusyNowWe: (value0: string | number | null | undefined): string => `le modèle est occupé pour l’instant, nouvelle tentative ${value0}. Vous n’avez rien à faire`,
  theModelWasBusyTryingAgain: "le modèle était occupé, nouvelle tentative en cours, en général sous quelques minutes",
  theSummaryWillBeReadyAfter: "le compte rendu sera prêt après le traitement de nuit",
  usuallyAFewMinutes: "en général quelques minutes",
};
export const REASON_TEXT: Messages<typeof en.REASON_TEXT> = {
  "model_busy": "le modèle était occupé ; le compte rendu sera prêt après le traitement de nuit",
  "daytime_cap": "la limite de traitement de la journée est atteinte ; le compte rendu sera prêt après le traitement de nuit",
  "paused": "le traitement est brièvement suspendu et reprendra automatiquement",
  "too_slow": "la réunion est longue et le modèle n’a pas eu assez de temps ; le compte rendu sera prêt après le traitement de nuit",
  "night_cap": "en attente de la nuit prochaine : le modèle a atteint sa limite de traitement de nuit"
};
