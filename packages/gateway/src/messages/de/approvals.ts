// German texts of the refusals of the second-signature routes of the admin API (table ../approvals.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { APPROVALS } from "../approvals.ts";

export default overlay<typeof APPROVALS>()({
  needsSession:
    "Die Aktion braucht eine Gegenzeichnung durch ein anderes Admin-Konto oder das Sicherheitsaudit. Melden Sie sich mit Ihrer eigenen Sitzung an der Admin-Konsole an",
  notAPerson:
    "Zeichnen Sie die Anfrage mit Ihrer eigenen Sitzung. Das gemeinsame Konto admin@local kann Anfragen nicht gegenzeichnen",
  requiresPerson:
    "Stellen Sie die Anfrage zur Gegenzeichnung mit Ihrer eigenen Sitzung. Melden Sie sich mit Ihrem Unternehmenskonto an der Admin-Konsole an. Das gemeinsame Konto admin@local kann keine Anfragen stellen",
  noRequester:
    "Eine Person muss die Anfrage stellen, bevor sie gegengezeichnet werden kann. Bitten Sie sie, die Anfrage mit ihrer eigenen Sitzung erneut zu stellen",
  subjectSelf: "Eine Anfrage für eine Aktion, die Sie betrifft, muss eine andere Person gegenzeichnen",
  approverGone:
    "Die Person, die gegengezeichnet hat, hat die erforderliche Rolle nicht mehr oder ist nicht mehr aktiv. Holen Sie eine neue Gegenzeichnung ein",
  toolSession: "Sitzungen von Werkzeugen können Anfragen weder gegenzeichnen noch ausführen",
  notRequester: "Nur die Person, die die Anfrage gestellt hat, kann sie ausführen oder abbrechen",
  notExecuted: "Die Anfrage konnte nicht ausgeführt werden",
  stateInvalid: "state muss pending, approved, executed, rejected, expired oder cancelled sein",
  subjectParam: "Der Pfadparameter {param} muss eine Kennung (uuid) sein, um die Anfrage zu verknüpfen",
});
