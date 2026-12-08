// Spanish texts of ../mail-journal.ts. {product} stays at the start of each subject, right before the colon.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-journal.ts";

export default overlay<typeof M>()({
  meetingDelete: "{product}: solicitud de eliminación de una reunión",
  meetingNew: "{product}: nueva reunión — participas en ella",
  custody: "{product}: custodia de los registros de un antiguo empleado",
});
