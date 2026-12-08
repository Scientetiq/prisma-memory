// The agent status in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const AGENT_UNKNOWN: Messages<typeof en.AGENT_UNKNOWN> = {
  title: "Agenten",
  tile: "Verbindung konnte nicht geprüft werden",
  line: "Es konnte nicht geprüft werden, ob ein Agent verbunden ist: Das Gedächtnis hat nicht geantwortet.",
};
