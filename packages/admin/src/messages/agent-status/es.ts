// Agent connection status in Spanish.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const AGENT_UNKNOWN: Messages<typeof en.AGENT_UNKNOWN> = {
  title: "Agentes",
  tile: "no se pudo comprobar la conexión",
  line: "No se pudo comprobar si hay algún agente conectado: la memoria no respondió.",
};
