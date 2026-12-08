// Retry messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const retry: Messages<typeof en.retry> = {
  requested: (product: string, seconds: number): string => `Antes de reintentar en ${product}, espera ${seconds} s. Esta página se actualizará automáticamente.`,
  again: (seconds: number): string => `Nuevo intento en ${seconds} s. Esta página se actualizará automáticamente.`,
  repeat: (seconds: number): string => `Se volverá a intentar en ${seconds} s. Esta página se actualizará automáticamente.`,
  refreshing: "Actualizando…",
  busy: (product: string, attempted: boolean): string => `${product} ${attempted ? "sigue teniendo mucha actividad" : "tiene mucha actividad"}. Inténtalo de nuevo más tarde.`,
  manual: "Inténtalo de nuevo.",
};

export const unavailable: Messages<typeof en.unavailable> = {
  limited: (product: string): string => `${product} tiene mucha actividad.`,
  unreachable: (product: string): string => `${product} no responde.`,
  setup: (product: string): string => `${product} no admite peticiones en este momento. La administración debe terminar la configuración.`,
  other: (product: string): string => `${product} no respondió.`,
};
