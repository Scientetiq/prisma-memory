// German label of a transcript turn without a known speaker (table ../transcript.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../transcript.ts";

export default overlay<typeof M>()({ noSpeaker: "Sprechende Person" });
