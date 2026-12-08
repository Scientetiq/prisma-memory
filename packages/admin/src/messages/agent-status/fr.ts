// The agent status texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const AGENT_UNKNOWN: Messages<typeof en.AGENT_UNKNOWN> = {
  title: "Agents",
  tile: "connexion impossible à vérifier",
  line: "Impossible de vérifier si un agent est connecté : la mémoire n’a pas répondu.",
};
