// Texts of the <sign-in>/account page ("My connections from outside").
import type { Catalog } from "../../pages/catalog.ts";

export type AccountKey =
  | "heading" | "col_program" | "col_connected" | "col_last_used" | "never_used" | "disconnect" | "disconnect_all"
  | "disconnect_all_note" | "none" | "time_zone";

export const ACCOUNT_TEXT: Catalog<AccountKey> = {
  en: {
    heading: "My connections from outside",
    col_program: "Agent",
    col_connected: "Connected",
    col_last_used: "Last used",
    never_used: "not used yet",
    disconnect: "Disconnect",
    disconnect_all: "Disconnect all",
    disconnect_all_note: "\"Disconnect all\" disconnects every agent and ends the sign-in on this sign-in page in all browsers. The agents will have to connect again",
    none: "There are no connections from outside now",
    time_zone: "UTC",
  },
  es: {
    heading: "Mis conexiones desde fuera",
    col_program: "Agente",
    col_connected: "Conectado",
    col_last_used: "Último uso",
    never_used: "sin usar todavía",
    disconnect: "Desconectar",
    disconnect_all: "Desconectar todo",
    disconnect_all_note: "«Desconectar todo» desconecta todos los agentes y cierra la sesión de esta página de inicio de sesión en todos los navegadores. Los agentes tendrán que volver a conectarse",
    none: "Ahora no hay conexiones desde fuera",
    time_zone: "UTC",
  },
  de: {
    heading: "Meine Verbindungen von außen",
    col_program: "Agent",
    col_connected: "Verbunden",
    col_last_used: "Zuletzt verwendet",
    never_used: "noch nicht verwendet",
    disconnect: "Trennen",
    disconnect_all: "Alle trennen",
    disconnect_all_note: "„Alle trennen“ trennt jeden Agenten und beendet die Anmeldung auf dieser Anmeldeseite in allen Browsern. Die Agenten müssen sich erneut verbinden",
    none: "Derzeit gibt es keine Verbindungen von außen",
    time_zone: "UTC",
  },
  fr: {
    heading: "Mes connexions externes",
    col_program: "Agent",
    col_connected: "Connecté",
    col_last_used: "Dernière utilisation",
    never_used: "pas encore utilisée",
    disconnect: "Déconnecter",
    disconnect_all: "Tout déconnecter",
    disconnect_all_note: "« Tout déconnecter » déconnecte tous les agents et met fin à la connexion sur cette page de connexion, dans tous les navigateurs. Les agents devront se reconnecter",
    none: "Il n’y a actuellement aucune connexion externe",
    time_zone: "UTC",
  },
  ru: {
    heading: "Мои подключения извне",
    col_program: "Агент",
    col_connected: "Подключён",
    col_last_used: "Последний раз",
    never_used: "ещё не использовалось",
    disconnect: "Отключить",
    disconnect_all: "Отключить всё",
    disconnect_all_note: "\"Отключить всё\" отключает всех агентов и завершает вход на этой странице входа во всех браузерах. Агентам придётся подключиться заново",
    none: "Подключений извне сейчас нет",
    time_zone: "UTC",
  },
};
