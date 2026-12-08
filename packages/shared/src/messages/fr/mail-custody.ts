// French (fr) texts of ../mail-custody.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-custody.ts";

export default overlay<typeof M>()({
  handedSubject: "Fiches confiées : {name} a quitté l’entreprise",
  handedIntro: "{name} a quitté l’entreprise. Ses fiches personnelles vous ont été confiées : {basis}.",
  basisManager: "vous êtes responsable hiérarchique de cette personne dans l’organigramme",
  basisDepartmentHead: "vous êtes responsable du département de cette personne",
  basisAdmin: "l’équipe d’administration {product} en a décidé ainsi",
  handedView: "Pour les consulter : {where}",
  handedPlace: "dans le portail, rubrique « Fiches qui me sont confiées »",
  handedMeetings: "Les réunions auxquelles d’autres personnes participaient vous reviennent : c’est désormais vous qui les organisez : {meetings}. Les personnes qui y participent et vos agents les voient comme n’importe quelle autre de vos réunions.",
  handedOnlyYou: "Personne d’autre que vous ne voit les fiches personnelles de cette personne, et uniquement dans le portail ; vos agents ne peuvent pas les voir.",
  handedWrongPerson: "Si ces fiches doivent être confiées à quelqu’un d’autre, contactez l’équipe d’administration {product}.",
  offSubject: "Fiches confiées à une autre personne : {name}",
  offText: "Les fiches personnelles de la personne {name} ont été confiées à quelqu’un d’autre par l’équipe d’administration {product}. Les réunions qui vous ont déjà été transmises restent les vôtres.",
});
