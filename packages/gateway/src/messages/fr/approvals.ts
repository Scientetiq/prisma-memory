// French (fr) texts of ../approvals.ts. Placeholders, setting keys and codes stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { APPROVALS } from "../approvals.ts";

export default overlay<typeof APPROVALS>()({
  needsSession: "L’action exige une seconde signature d’une autre personne de l’équipe d’administration ou d’un auditeur de sécurité. Connectez-vous à la console d’administration avec votre propre session",
  notAPerson: "Signez la demande avec votre propre session. Le compte partagé admin@local ne peut pas signer de demandes",
  requiresPerson: "Déposez la demande de seconde signature avec votre propre session. Connectez-vous à la console d’administration avec votre compte professionnel. Le compte partagé admin@local ne peut pas déposer de demandes",
  noRequester: "Une personne doit déposer la demande avant qu’elle puisse être signée. Demandez-lui de la déposer de nouveau avec sa propre session",
  subjectSelf: "Une autre personne doit signer une demande d’action qui vous concerne",
  approverGone: "La personne qui devait signer n’a plus le rôle requis ou est inactive. Obtenez une nouvelle signature",
  toolSession: "Les sessions d’outil ne peuvent ni signer ni exécuter de demandes",
  notRequester: "Seule la personne qui a déposé la demande peut l’exécuter ou l’annuler",
  notExecuted: "La demande n’a pas pu être exécutée",
  stateInvalid: "state doit valoir pending, approved, executed, rejected, expired ou cancelled",
  subjectParam: "Le paramètre de chemin {param} doit être un identifiant (uuid) pour rattacher la demande",
});
