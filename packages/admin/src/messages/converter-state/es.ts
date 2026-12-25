// Document converter status in Spanish. Same constants and keys as en.ts.
import { formatNumber } from "../../i18n/format";
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import { formatCount } from "../../i18n/format";
import type * as en from "./en";

export const ORPHAN_WHY: Messages<typeof en.ORPHAN_WHY> = {
  purge: "el registro se eliminó definitivamente",
  open_check_refused: "no se admitió el documento en un espacio compartido",
  open_check_fallback: "el documento pasó a los registros cerrados y el registro tiene ahora otra copia",
};

export const PHASE_TEXT: Messages<typeof en.PHASE_TEXT> = { uploading: "subiendo al conversor", submitted: "en el conversor", rerun_wait: "a la espera de reintentar el reconocimiento", fetching: "recuperando el resultado" };

export const STAGE_TEXT: Messages<typeof en.STAGE_TEXT> = { done: "completada", failed: "con error", running: "en curso", pending: "en espera", skipped: "innecesaria" };

export const CONVERTER_TEXT: Messages<typeof en.CONVERTER_TEXT> = {
  ACCEPTED: "aceptado", PROCESSING: "en procesamiento", VERIFYING: "en verificación", PASS_AUTOMATED: "listo", PASS_WITH_REVIEW: "listo",
  NEEDS_REVIEW: "listo", REJECTED_AUTOMATED: "listo (borrador)", CANCELLED: "cancelado", FAILED: "error",
};

export const WAIT_TEXT: Messages<typeof en.WAIT_TEXT> = {
  queue: "en cola", at_converter: "en el conversor", doc_error: "el conversor aún no ha devuelto un resultado", unavailable: "conversor no disponible",
  config: "el conversor rechaza la cuenta", hold: "en pausa por decisión de la administración", ocr_rerun: "a la espera de reintentar el reconocimiento", shaky: "interrupciones en el conversor",
  storage: "almacenamiento no disponible", other: "en espera",
};

export const converterState: Messages<typeof en.converterState> = {
  since: (when: string) => `desde ${when.replace(/^at /, "")}`,
  bytes: (n: string) => `${n} B`,
  units: ["KB", "MB", "GB", "TB"],
  health: (detail: string) => `Comprobación del estado de salud: ${detail}`,
  caps: (fast: boolean, version: string, when: string) => `${fast ? "El modo rápido está disponible" : "El modo rápido no está disponible"}${version ? `, versión del conversor: ${version}` : ""} (comprobación: ${when})`,
  unchecked: "Aún no se han comprobado las funciones del conversor. Selecciona «Comprobar conexión»",
  window: (k: number, effective: number, flight: number, suspect: number) => `Hasta ${k} ${pluralOf("es", k, { one: "documento", other: "documentos" })} a la vez en el conversor${effective !== k ? ` (límite actual: ${effective})` : ""}. En curso: ${flight}${suspect ? `. En espera de inicio tras la aceptación desde hace demasiado tiempo: ${suspect}` : ""}`,
  queue: (n: number, since: string, kinds: string) => `En espera de conversión a texto: ${formatCount(n)}${since ? `. El documento más antiguo espera ${since}` : ""}${kinds ? ` (${kinds})` : ""}`,
  empty: "Ahora mismo no hay documentos en cola ni en curso en la etapa de conversión externa",
  configNone: "no hay ningún conversor de documentos conectado",
  uploads: (n: number, bytes: string) => `Envíos al conversor en los últimos 30 días: ${formatCount(n)} ${pluralOf("es", n, { one: "documento", other: "documentos" })}${n ? `, ${bytes}` : ""}`,
  noUploads: "No se pudo leer el registro de actividad. No está disponible el número de documentos enviados en los últimos 30 días",
  orphans: (n: number) => `Copias que la memoria ya no necesita y que siguen en el conversor: ${formatCount(n)} (más de un año). Elimínalas manualmente del conversor. Sus ID aparecen más abajo`,
  noOrphans: "No se pudo leer el registro de actividad. No hay información sobre las copias que ya no se usan en el conversor",
  reruns: (n: number) => `reintentos de reconocimiento: ${n}`,
  newRuns: (n: number) => `nuevas ejecuciones: ${n}`,
  terminal: (state: string) => `${state}. Los reintentos automáticos se han detenido`,
  other: "otros",
  missingRoles: (roles: string) => `A la cuenta de la memoria le faltan permisos en el conversor: ${roles}`,
  woken: (n: number) => `Documentos en espera cuyo procesamiento se reanudará ahora: ${n}`,
  byteSize: (n: number): string => {
    if (n < 1024) return converterState.bytes(formatCount(n));
    let value = n / 1024, unit = 0;
    while (value >= 1024 && unit < converterState.units.length - 1) { value /= 1024; unit++; }
    return `${formatNumber(value, { maximumFractionDigits: value < 10 ? 1 : 0 })} ${converterState.units[unit]}`;
  },
  queueDetails: (n: number, when: string, kinds: Array<{ title: string; count: number }>): string => converterState.queue(n, when ? converterState.since(when) : "", kinds.map((kind) => `${kind.title}: ${kind.count}`).join(", ")),
  uploadsWithBytes: (n: number, bytes: number): string => converterState.uploads(n, converterState.byteSize(bytes)),
  repeatSummary: (reruns: number, newRuns: number): string => [reruns ? converterState.reruns(reruns) : "", newRuns ? converterState.newRuns(newRuns) : ""].filter(Boolean).join(", ") || "—",
  recentState: (phase: string | null, status: string, wait: keyof typeof WAIT_TEXT | null, terminal: boolean): string => {
    const state = phase && PHASE_TEXT[phase] ? PHASE_TEXT[phase]! : status === "pending" && wait ? WAIT_TEXT[wait] : STAGE_TEXT[status] ?? status;
    return terminal ? converterState.terminal(state) : state;
  },
};
