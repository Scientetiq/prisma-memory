import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../transcript.ts";

export default overlay<typeof M>()({
  noSpeaker: "Hablante",
});
