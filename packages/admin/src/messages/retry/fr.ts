// The retry and unavailable messages in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const retry: Messages<typeof en.retry> = {
  requested: (product: string, seconds: number): string => `${product} : veuillez patienter ${seconds} s, cette page s’actualisera automatiquement.`,
  again: (seconds: number): string => `Nouvelle tentative dans ${seconds} s : cette page s’actualisera automatiquement.`,
  repeat: (seconds: number): string => `Nouvelle tentative dans ${seconds} s : cette page s’actualisera automatiquement.`,
  refreshing: "Actualisation…",
  busy: (product: string, attempted: boolean): string => `${product} : ${attempted ? "encore" : "actuellement"} trop de demandes. Réessayez un peu plus tard.`,
  manual: "Réessayez.",
};

export const unavailable: Messages<typeof en.unavailable> = {
  limited: (product: string): string => `${product} : trop de demandes pour le moment.`,
  unreachable: (product: string): string => `${product} : aucune réponse.`,
  setup: (product: string): string => `${product} : aucune requête n’est acceptée pour le moment. L’équipe d’administration doit terminer la configuration.`,
  other: (product: string): string => `${product} : aucune réponse reçue.`,
};
