// The administrator identity page in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  noAdministratorLogin: "Aucun identifiant d’administrateur",
  noChangesThisLinkIsAlreadyInPlace: "Aucun changement : ce lien existe déjà",
  linkRemovedNobodyIsIdentifiedBehindValue1ExtendedAccess: (value1: string | number): string => `Lien supprimé : aucune personne n’est identifiée derrière ${value1}, l’accès étendu à toute la mémoire ne peut donc pas être accordé`,
  value2OperatesValue1: (value1: string | number, value2: string | number): string => `${value2} utilise le compte ${value1}`,
  profileLinkedToTheCompanyDirectory: "Profil lié à l’annuaire de l’entreprise",
  profileNotLinkedToTheDirectoryYetThisPerson: "Profil pas encore lié à l’annuaire : cette personne ne s’est pas encore connectée par AD ou par le fournisseur d’identité",
  changeRecordedInTheAuditLog: "Modification consignée dans le journal d’audit",
  notSavedValue1: (value1: string | number): string => `Non enregistré : ${value1}`,
  selectAPerson: "Sélectionnez une personne",
  startTypingASurnameOrEmailAndSelectA: "commencez à saisir un nom de famille ou une adresse e-mail, puis sélectionnez une personne dans les suggestions",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  extendedHelp: "Le niveau 5 donne accès à toute la mémoire de l’entreprise pour des investigations. Un membre de la direction doit le confirmer, et la personne qui confirme ne peut pas être celle qui utilise le compte administrateur.",
  administratorIdentity: "Accès administrateur",
  administratorIdentity2: "Accès administrateur",
  operatorLead: "Un compte administrateur local est un compte de la console, pas une personne. Identifiez ici le collègue qui l’utilise. C’est indispensable pour accorder l’accès étendu à toute la mémoire (niveau 5) : il ne peut pas être accordé tant qu’aucune personne n’est identifiée.",
  whatIsLevel5: "Qu’est-ce que le niveau 5 ?",
  administrators: "administrateurs",
  noActiveLocalAdministrators: "Aucun compte administrateur local actif.",
  lastPanelSignInValue1: "Dernière connexion à la console : {value1}",
  noPanelSignInsYet: "Aucune connexion à la console pour l’instant",
  unlinkedNotice: "Aucune personne n’est identifiée comme utilisant <tag1>{value2}</tag1> : l’accès étendu à toute la mémoire (niveau 5) ne peut pas être accordé. Sélectionnez-vous ci-dessous. Si vous ne figurez pas dans les suggestions, votre profil n’a pas encore été créé. Il apparaît après votre première connexion au portail (<tag4>configurer la connexion par annuaire</tag4> ou <tag5>l’authentification unique</tag5>) ou après un <tag6>import de l’organigramme</tag6>.",
  person: "Personne",
  department: "Département",
  status: "État",
  active: "actif",
  inactive: "inactif",
  fromTheCompanyDirectory: "depuis l’annuaire de l’entreprise",
  notLinkedToTheDirectory: "non lié à l’annuaire",
  level5CanBeGranted: "niveau 5 possible",
  level5Unavailable: "niveau 5 indisponible",
  thePersonOperatingThisAdministratorAccountIsInactiveDismissed: "La personne qui utilise ce compte administrateur est inactive (a quitté l’entreprise ou a été désactivée par un import de l’organigramme) : sélectionnez un collègue actif.",
  changePerson: "Changer de personne",
  link: "Lier",
  saving: "Enregistrement…",
  person2: "Personne",
  surnameFirstNameOrEmail: "nom, prénom ou adresse e-mail",
  tag1PersonTag1Value2Tag3StartTypingASurname: "<tag1>Personne</tag1>{value2}<tag3>Commencez à saisir un nom de famille ou une adresse e-mail, par exemple personne@example.com, puis sélectionnez une personne dans les suggestions. Les profils de démonstration et les personnes inactives ne peuvent pas être sélectionnés ; chaque personne ne peut utiliser qu’un seul compte administrateur.</tag3>",
  unlink: "Dissocier",
  unlinkConfirm: (administrator: string, person: string): string => `Dissocier le compte ${administrator} de la personne : ${person} ? L’accès étendu à toute la mémoire (niveau 5) deviendra indisponible.`,
};
