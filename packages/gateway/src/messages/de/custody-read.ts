// German texts of the refusals of reading a former colleague's records (table ../custody-read.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { CUSTODY_READ } from "../custody-read.ts";

export default overlay<typeof CUSTODY_READ>()({
  off: "Die persönlichen Einträge ausgeschiedener Personen kann derzeit niemand lesen – so hat es die Administration des Gedächtnisses eingestellt. Die Einträge bleiben erhalten.",
  notCopyable:
    "Kopieren können Sie eine Notiz oder eine Entscheidung. Bei einem Dokument laden Sie die Datei herunter; eine Besprechung lesen Sie hier.",
  tooBig: "Dieser Eintrag ist zu groß zum Kopieren. Laden Sie die Datei herunter oder speichern Sie die Teile, die Sie brauchen.",
  confirm: "Bestätigen Sie, bevor Sie diesen geschlossenen Eintrag kopieren.",
  empty: "Dieser Eintrag enthält keinen Text zum Kopieren.",
  activeAgain: "{name} ist wieder im Unternehmen. Diese Einträge gehören wieder zu dieser Person.",
});
