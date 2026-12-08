// The retry and unavailable messages in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const retry: Messages<typeof en.retry> = {
  requested: (product: string, seconds: number): string => `${product} bittet Sie, ${seconds} s zu warten – diese Seite wird automatisch aktualisiert.`,
  again: (seconds: number): string => `Neuer Versuch in ${seconds} s – diese Seite wird automatisch aktualisiert.`,
  repeat: (seconds: number): string => `Wiederholung in ${seconds} s – diese Seite wird automatisch aktualisiert.`,
  refreshing: "Wird aktualisiert …",
  busy: (product: string, attempted: boolean): string => `${product} ist ${attempted ? "immer noch" : "gerade"} ausgelastet. Versuchen Sie es etwas später erneut.`,
  manual: "Versuchen Sie es erneut.",
};

export const unavailable: Messages<typeof en.unavailable> = {
  limited: (product: string): string => `${product} ist gerade ausgelastet.`,
  unreachable: (product: string): string => `${product} antwortet nicht.`,
  setup: (product: string): string => `${product} nimmt derzeit keine Anfragen an. Die Administration muss die Einrichtung abschließen.`,
  other: (product: string): string => `${product} hat nicht geantwortet.`,
};
