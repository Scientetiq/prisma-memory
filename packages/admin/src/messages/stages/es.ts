// Processing stage messages in Spanish.
import { formatCount } from "../../i18n/format";
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const STAGES_TEXT: Messages<typeof en.STAGES_TEXT> = {
    tooSlowText: "El modelo no puede responder a tiempo para este registro. Pulsa «Reintentar» por la noche o consulta con el equipo de desarrollo",
    converterWaitAdvice: "La conversión a texto continuará automáticamente. No hace falta hacer nada.",
    tooSlowAdvice: "El modelo no puede responder a tiempo para este registro. Pulsa «Reintentar». Si vuelve a fallar, consulta con la administración.",
    waitingAdvice: "El procesamiento se reanudará automáticamente cuando el modelo esté disponible. No hace falta hacer nada.",
    conversionRetryAdvice: "Puedes pulsar «Procesar ahora» para volver a convertir el documento (hasta 10 veces por hora). Si vuelve a fallar, la administración investigará el problema.",
    conversionFinalAdvice: "Este archivo no se puede volver a procesar: el resultado será el mismo si lo intentas de nuevo.",
    busyAdvice: "Suele tardar unos minutos. No hace falta hacer nada.",
    waitingLine: (busy: number, slow: number, first: string | null, retry: string | null): string => {
      const n = busy + slow;
      const what = busy && slow ? "el modelo estuvo ocupado o no respondió a tiempo" : slow ? "el modelo no respondió a tiempo" : "el modelo estuvo ocupado";
      const since = first ? ` desde ${first}` : "";
      const next = retry ? `próximo intento ${retry}` : "se reintentará cuando el modelo esté disponible";
      return n ? `en espera del modelo: ${what} ${formatCount(n)} ${pluralOf("es", n, { one: "vez", other: "veces" })}${since} (${next})` : `en espera del modelo: ${next}`;
    },
    queueAhead: (n: number): string => `En espera de conversión a texto: ${formatCount(n)} ${pluralOf("es", n, { one: "documento", other: "documentos" })} por delante`,
    converterSince: (time: string): string => `En el conversor desde ${time}`,
    ocrRetry: (time: string | null): string => `Aún quedan páginas por reconocer. Nuevo intento${time ? ` ${time}` : ""}`,
    converterRetry: (time: string | null): string => `El conversor no pudo procesar el archivo en el primer intento. Nuevo intento${time ? ` ${time}` : ""}`,
    errorsLine: (attempts: number, max: number): string => attempts >= max ? `intentos: ${formatCount(attempts)}. Se agotaron los reintentos automáticos (límite: ${formatCount(max)})` : `errores: ${formatCount(attempts)} de ${formatCount(max)}`,
    busyLabel: (state: string, what: string, step: number, total: number): string => `${state} · ${what.toLowerCase()}, paso ${formatCount(step)} de ${formatCount(total)}`,
    busyDetail: (what: string, step: number, total: number): string => `${what} · paso ${formatCount(step)} de ${formatCount(total)}`,
    failed: (state: string, stages: readonly string[]): string => `${state}: ${stages.join(", ")}`,
    empty: "sin información de procesamiento",
    running: "Procesamiento en curso",
    waiting: "En espera del modelo",
    queued: "En cola para su procesamiento",
    missing: "sin datos: cambio de clase de datos o limpieza",
    noStages: "sin etapas",
    failedCount: (failed: number, total: number): string => `etapas con error: ${formatCount(failed)} de ${formatCount(total)}`,
    done: "completado",
    incomplete: (done: number, total: number): string => `incompleto (${formatCount(done)} de ${formatCount(total)})`,
    retry: "Reintentar",
    processNow: "Procesar ahora",
    conversionFinalWithReason: "Este archivo no se puede volver a procesar: el resultado será el mismo si lo intentas de nuevo. Consulta el motivo en la página del registro.",
    adviceWithReason: (why: string, advice: string): string => `${why} ${advice}`,
    finalAdvice: "El error de procesamiento es definitivo: el resultado será el mismo si lo intentas de nuevo. Consulta con la administración para que revise el archivo o el procesamiento de documentos.",
    failedAdvice: "Pulsa «Reintentar» para volver a ejecutar las etapas con error. Si el error persiste, consulta con la administración.",
    nightAdvice: "El procesamiento completo se hará por la noche. ¿Lo necesitas antes? Pulsa «Procesar ahora» (hasta 10 veces por hora).",
    slowAdvice: "El procesamiento tarda más de lo habitual. Pulsa «Procesar ahora» para pasar el registro al principio de la cola (hasta 10 veces por hora).",
};

export const CONVERTER_WAIT_TEXT: Messages<typeof en.CONVERTER_WAIT_TEXT> = {
    queue: "En espera de conversión a texto",
    at: "En el conversor",
    unavailable: "El conversor no está disponible. La conversión se reanudará automáticamente. No hace falta hacer nada",
    config: "El conversor no está disponible temporalmente. La administración ya puede consultar el motivo",
    hold: "Conversión pausada por la administración",
    shaky: "El conversor funciona de forma irregular. La administración ya puede ver el problema",
    storage: "El almacenamiento no está disponible temporalmente. El procesamiento se reanudará automáticamente",
} as const;

export const STAGE_TITLES: Messages<typeof en.STAGE_TITLES> = { converted: "procesamiento de archivos", indexed: "preparación para la búsqueda", summary: "resumen", events: "decisiones y tareas", entities: "búsqueda de relaciones", described: "descripción", moved: "traslado al abrir o cerrar" };

export const STAGE_STATUS_TITLES: Messages<typeof en.STAGE_STATUS_TITLES> = { pending: "en espera", running: "en curso", failed: "con error", done: "completada", skipped: "omitida" };
