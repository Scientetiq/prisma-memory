// German texts of ../mail-journal.ts (subjects shown in the mail journal of the admin panel). {product} is the name of the system and stands only at the start, before the colon.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-journal.ts";

export default overlay<typeof M>()({
  meetingDelete: "{product}: Antrag auf Löschung einer Besprechung",
  meetingNew: "{product}: neue Besprechung – Sie sind Teilnehmende",
  custody: "{product}: Verwahrung der Einträge einer ausgeschiedenen Person",
});
