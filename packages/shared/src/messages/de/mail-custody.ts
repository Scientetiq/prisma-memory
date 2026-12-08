// German texts of the mails to the custodian of a former employee's records (table ../mail-custody.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-custody.ts";

export default overlay<typeof M>()({
  handedSubject: "Einträge einer ausgeschiedenen Person wurden an Sie übergeben: {name}",
  handedIntro:
    "{name} arbeitet nicht mehr im Unternehmen. Die persönlichen Einträge wurden Ihnen zur Verwahrung übergeben: {basis}.",
  basisManager: "Sie sind im Organigramm die Führungskraft",
  basisDepartmentHead: "Sie leiten die Abteilung",
  basisAdmin: "die Administration von {product} hat es so entschieden",
  handedView: "Zum Ansehen: {where}",
  handedPlace: "am Arbeitsplatz, Abschnitt „An mich übergeben“",
  handedMeetings:
    "Besprechungen mit weiteren Teilnehmenden gehören jetzt Ihnen, und Sie leiten sie: {meetings}. Die Teilnehmenden und Ihre Agenten sehen sie wie jede andere Ihrer Besprechungen.",
  handedOnlyYou:
    "Die persönlichen Einträge der beschäftigten Person sehen nur Sie, und nur am Arbeitsplatz; Ihre Agenten können sie nicht sehen.",
  handedWrongPerson:
    "Falls eine andere Person diese Einträge verwahren soll, wenden Sie sich an die Administration von {product}.",
  offSubject: "Einträge von {name} wurden an eine andere verwahrende Person übergeben",
  offText:
    "Die Administration von {product} hat die Verwahrung der persönlichen Einträge von {name} an eine andere Person übergeben. Besprechungen, die bereits an Sie übergegangen sind, bleiben bei Ihnen.",
});
