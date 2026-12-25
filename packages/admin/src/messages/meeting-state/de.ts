// Meeting processing state texts in German. Same constants and keys as en.ts.
import { PROCESS_STATE } from "../process-state/de";
import type { Messages } from "../../i18n/core";
import * as en from "./en";
export const text: Messages<typeof en.text> = {
  retryTime: (day: "today" | "tomorrow" | "date", date: string, time: string): string => day === "today" ? text.at(time) : day === "tomorrow" ? text.tomorrowAt(time) : text.at2(date, time),
  busyReason: (reason: keyof typeof REASON_TEXT): string => `${PROCESS_STATE.busy} – ${REASON_TEXT[reason]}`,
  busyRetry: (day: "today" | "tomorrow" | "date", date: string, time: string): string => `${PROCESS_STATE.busy} – ${text.theModelIsBusyNowWe(text.retryTime(day, date, time))}`,
  busyWaiting: (mode: "retry" | "night" | "usual"): string => `${PROCESS_STATE.busy} – ${mode === "retry" ? text.theModelWasBusyTryingAgain : mode === "night" ? text.theSummaryWillBeReadyAfter : text.usuallyAFewMinutes}`,
  failedRetry: (): string => text.theOrganiserCanSelectRetryOn(PROCESS_STATE.failed),
  failedFinal: (): string => text.retryingWillNotHelpContactYour(PROCESS_STATE.failed),

  at: (value0: string | number | null | undefined): string => `um ${value0}`,
  tomorrowAt: (value0: string | number | null | undefined): string => `morgen um ${value0}`,
  at2: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0} um ${value1}`,
  theOrganiserCanSelectRetryOn: (value0: string | number | null | undefined): string => `${value0} – die Besprechungsleitung kann auf der Seite der Besprechung „Erneut versuchen“ wählen`,
  retryingWillNotHelpContactYour: (value0: string | number | null | undefined): string => `${value0} – automatische Wiederholungen wurden eingestellt; wenden Sie sich an die Administration`,
  theModelIsBusyNowWe: (value0: string | number | null | undefined): string => `das Modell ist gerade ausgelastet; neuer Versuch ${value0}. Sie müssen nichts tun`,
  theModelWasBusyTryingAgain: "das Modell war ausgelastet; neuer Versuch, meist innerhalb weniger Minuten",
  theSummaryWillBeReadyAfter: "die Zusammenfassung liegt nach der Nachtverarbeitung vor",
  usuallyAFewMinutes: "meist wenige Minuten",
};
export const REASON_TEXT: Messages<typeof en.REASON_TEXT> = {
  "model_busy": "das Modell war ausgelastet; die Zusammenfassung liegt nach der Nachtverarbeitung vor",
  "daytime_cap": "das Verarbeitungslimit für den Tag ist erreicht; die Zusammenfassung liegt nach der Nachtverarbeitung vor",
  "paused": "die Verarbeitung ist kurz angehalten und wird automatisch fortgesetzt",
  "too_slow": "die Besprechung ist lang und dem Modell ging die Zeit aus; die Zusammenfassung liegt nach der Nachtverarbeitung vor",
  "night_cap": "wartet auf die nächste Nacht: Das Modell hat sein Verarbeitungslimit für die Nacht erreicht"
};
