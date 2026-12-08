// French (fr) texts of ../mail-journal.ts, the general subjects of the mail journal. The placeholder {product} stays as in the table; it stands at the start, before the colon.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-journal.ts";

export default overlay<typeof M>()({
  meetingDelete: "{product} : demande de suppression d’une réunion",
  meetingNew: "{product} : nouvelle réunion — vous y participez",
  custody: "{product} : conservation des fiches d’un ancien employé",
});
