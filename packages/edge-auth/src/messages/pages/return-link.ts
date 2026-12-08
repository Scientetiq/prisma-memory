// Texts of the page with a link back to the agent (return to [::1]).
import type { Catalog } from "../../pages/catalog.ts";

export type ReturnLinkKey = "back_to_program";

export const RETURN_LINK_TEXT: Catalog<ReturnLinkKey> = {
  en: {
    back_to_program: "Return to the agent",
  },
  es: {
    back_to_program: "Volver al agente",
  },
  de: {
    back_to_program: "Zurück zum Agenten",
  },
  fr: {
    back_to_program: "Retourner à l’agent",
  },
  ru: {
    back_to_program: "Вернуться к агенту",
  },
};
