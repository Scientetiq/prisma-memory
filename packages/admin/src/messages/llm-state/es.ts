// Model state in Spanish. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const llmState: Messages<typeof en.llmState> = {
  config: "El modelo no está disponible debido a su configuración. Comprueba la dirección de la puerta de enlace, la clave y el nombre del modelo en «Modelos y puerta de enlace»",
  slow: (when: string) => `El modelo tarda demasiado en responder. Próximo intento ${when}`,
  busy: (when: string, streak: number) => `El modelo está ocupado. Próximo intento ${when}${streak ? ` (ha devuelto «busy» ${streak} ${pluralOf("es", streak, { one: "vez seguida", other: "veces seguidas" })})` : ""}`,
  paused: (at: string, why: string) => `Las peticiones al modelo están en pausa hasta ${at} (${why})`,
  reserved: (at: string) => `El modelo está reservado para las pruebas del equipo de desarrollo. Fin de la reserva: ${at} como máximo`,
  stub: "El modelo está desactivado. Se usan respuestas de prueba",
  lease: (at: string) => `El modelo solo está disponible a través de la cola de pruebas. Permiso hasta ${at}`,
  noLease: "El modelo solo está disponible a través de la cola de pruebas. Por ahora no hay permiso",
  working: "El modelo está en funcionamiento",
  dirty: (when: string) => `Es posible que el modelo aún esté terminando una petición interrumpida. El procesamiento de las nuevas peticiones comenzará ${when}`,
  requests: (n: number, purpose: string) => `El modelo está atendiendo ${n} ${pluralOf("es", n, { one: "petición", other: "peticiones" })}${purpose ? ` (${purpose})` : ""}`,
  processing: "procesamiento de registros",
  probe: "petición de prueba",
  noRequests: "No hay peticiones al modelo en este momento",
  waiting: (n: number, now: number, night: number, next: string) => `En espera del modelo: ${n} (ahora: ${now}, por la noche: ${night})${next ? `, próximo intento ${next}` : ""}`,
  tooSlow: (n: number) => `El modelo no puede responder a tiempo para ${n} ${pluralOf("es", n, { one: "registro", other: "registros" })}. Pulsa «Reintentar» por la noche o consulta con el equipo de desarrollo`,
  hold: (owner: string, why: string, at: string, note: string) => `${owner} · ${why}, hasta ${at}${note ? ` (${note})` : ""}`,
  reset: (failed: number, waiting: number) => `Reinicio: con error (${failed}), en espera del modelo (${waiting}).`,
  converter: (n: number) => `Se comprobarán ahora los documentos en espera del conversor (${n}). Se mantienen la pausa y la cola del conversor.`,
  oneByOne: "El procesamiento se hará de uno en uno porque la empresa comparte el modelo. Si el modelo sigue ocupado, se reintentará automáticamente.",
  queueLater: "Algunos registros no se pudieron poner en cola de inmediato. Se añadirán al revisar la cola.",
  pausedFor: (at: string, reason: string): string => llmState.paused(at, (Object.hasOwn(HOLD_WHY, reason) ? HOLD_WHY[reason] : undefined) ?? reason),
  requestsFor: (n: number, purpose: string, stage: string): string => llmState.requests(n, purpose ? purpose === "stage" ? (Object.hasOwn(WHAT, stage) ? WHAT[stage] : undefined) ?? llmState.processing : llmState.probe : ""),
  holdDetail: (owner: string, reason: string, at: string, note: string): string => llmState.hold(owner, (Object.hasOwn(HOLD_WHY, reason) ? HOLD_WHY[reason] : undefined) ?? reason, at, note),
};

export const WHAT: Messages<typeof en.WHAT> = { summary: "resumen de la reunión", events: "decisiones y tareas de la reunión", described: "descripción del documento" } as Record<string, string>;

export const HOLD_WHY: Messages<typeof en.HOLD_WHY> = { test: "hay una comprobación en curso", admin: "pausa establecida por la administración", floor: "el modelo está reservado para las pruebas del equipo de desarrollo" } as Record<string, string>;
