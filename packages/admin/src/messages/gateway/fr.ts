// Messages in the language of the current request, in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const GATEWAY_TEXT: Messages<typeof en.GATEWAY_TEXT> = {
  unreachable: "La passerelle ne répond pas. Vérifiez que le service de la passerelle est démarré et joignable depuis la console d’administration",
  responseLost: "La réponse de la mémoire a été interrompue. On ne sait pas si l’action a abouti",
  httpError: (status: number): string => `La passerelle a renvoyé l’erreur HTTP ${status}`,
  healthUnexpected: "La passerelle a renvoyé une réponse inattendue à /api/v1/health",
  healthUnreachable: "La passerelle ne répond pas",
};
