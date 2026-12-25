// Meeting processing states in Spanish. Same constants and keys as en.ts.
import { PROCESS_STATE } from "../process-state/es";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const text: Messages<typeof en.text> = {
  retryTime: (day: "today" | "tomorrow" | "date", date: string, time: string): string => day === "today" ? text.at(time) : day === "tomorrow" ? text.tomorrowAt(time) : text.at2(date, time),
  busyReason: (reason: keyof typeof REASON_TEXT): string => `${PROCESS_STATE.busy}: ${REASON_TEXT[reason]}`,
  busyRetry: (day: "today" | "tomorrow" | "date", date: string, time: string): string => `${PROCESS_STATE.busy}: ${text.theModelIsBusyNowWe(text.retryTime(day, date, time))}`,
  busyWaiting: (mode: "retry" | "night" | "usual"): string => `${PROCESS_STATE.busy}: ${mode === "retry" ? text.theModelWasBusyTryingAgain : mode === "night" ? text.theSummaryWillBeReadyAfter : text.usuallyAFewMinutes}`,
  failedRetry: (): string => text.theOrganiserCanSelectRetryOn(PROCESS_STATE.failed),
  failedFinal: (): string => text.retryingWillNotHelpContactYour(PROCESS_STATE.failed),

  at: (value0: string | number | null | undefined): string => `hoy, ${value0}`,
  tomorrowAt: (value0: string | number | null | undefined): string => `mañana, ${value0}`,
  at2: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0}, ${value1}`,
  theOrganiserCanSelectRetryOn: (value0: string | number | null | undefined): string => `${value0}: quien organizó la reunión puede seleccionar «Reintentar» en su página`,
  retryingWillNotHelpContactYour: (value0: string | number | null | undefined): string => `${value0}. Los reintentos automáticos se han detenido. Consulta con la administración`,
  theModelIsBusyNowWe: (value0: string | number | null | undefined): string => `el modelo está ocupado. Nuevo intento: ${value0}. No tienes que hacer nada`,
  theModelWasBusyTryingAgain: "el modelo estaba ocupado. Ya hay otro intento en curso y suele tardar unos minutos",
  theSummaryWillBeReadyAfter: "el resumen estará listo después del procesamiento nocturno",
  usuallyAFewMinutes: "suele tardar unos minutos",
};

export const REASON_TEXT: Messages<typeof en.REASON_TEXT> = {
  "model_busy": "el modelo estaba ocupado. El resumen estará listo después del procesamiento nocturno",
  "daytime_cap": "se alcanzó el límite de procesamiento diurno. El resumen estará listo después del procesamiento nocturno",
  "paused": "el procesamiento está en pausa y se reanudará automáticamente en breve",
  "too_slow": "la reunión es larga y el modelo agotó el tiempo disponible. El resumen estará listo después del procesamiento nocturno",
  "night_cap": "el modelo alcanzó el límite de procesamiento nocturno. El procesamiento queda en espera hasta la próxima noche"
} as const;
