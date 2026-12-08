// French (fr) texts of ../transcript.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../transcript.ts";

export default overlay<typeof M>()({
  noSpeaker: "Voix",
});
