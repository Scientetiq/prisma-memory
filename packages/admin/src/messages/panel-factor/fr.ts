// The second factor page texts in French. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import { formatCount } from "../../i18n/format";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const MODE_TITLE: Messages<typeof en.MODE_TITLE> = { off: "désactivé", optional: "facultatif", required: "obligatoire" };

export const RESET_MODE_TEXT: Messages<typeof en.RESET_MODE_TEXT> = {
    basic: "Le mode de sécurité est basic : la réinitialisation s’exécute immédiatement et seule une personne de l’équipe d’administration connectée personnellement par la connexion de l’entreprise peut l’effectuer.",
    advanced: "Le mode de sécurité est advanced : la réinitialisation exige une seconde signature d’une autre personne de l’équipe d’administration ou d’un auditeur de sécurité, sur la page « Secondes signatures ».",
};

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  noColleagueSelected: "Aucun collègue sélectionné",
  enterAReason: "Saisissez un motif",
  value1ToValue2Characters: (value1: string | number, value2: string | number): string => `${value1} à ${value2} caractères`,
  confirmBothChecks: "Confirmez les deux vérifications",
  resettingTheFactorRequiresAnIdentityCheckNotBy: "La réinitialisation du facteur exige une vérification d’identité (pas par e-mail) et l’accord de la hiérarchie.",
  secondFactorReset: "Second facteur réinitialisé",
  theSignInServiceRespondedLateTheResetSucceeded: "Le service de connexion a répondu tardivement : la réinitialisation a réussi, mais le nombre de sessions fermées est inconnu",
  externalSignInSessionsClosedValue1: (value1: string | number): string => `Sessions de connexion externe fermées : ${value1}`,
  thereWereNoActiveExternalSignInSessions: "Aucune session de connexion externe n’était active",
  anEmailWasSentToTheColleague: "Un e-mail a été envoyé au collègue.",
  theEmailWasNotSentTellTheColleagueAbout: "L’e-mail n’a pas été envoyé : informez le collègue de la réinitialisation vous-même (pas par e-mail).",
  emailDeliveryIsUnknownTellTheColleagueAboutThe: "L’envoi de l’e-mail est incertain : informez le collègue de la réinitialisation vous-même.",
  theyCanSetUpANewFactorInThe: "Le collègue peut configurer un nouveau facteur dans le portail depuis le réseau du bureau ou avec la confirmation de l’assistance (une demande est envoyée automatiquement et approuvée sous « Accès externe » → « Confirmations du second facteur »).",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  secondFactorStatus: "état du second facteur",
  resetAColleagueSFactor: "Réinitialiser le facteur d’un collègue",
  colleagueLoginOrName: "Identifiant ou nom du collègue",
  findAColleague: "Trouver un collègue",
  find: "Trouver",
  mode: "Mode",
  changeInSettings: "Modifier dans « Paramètres »",
  theSecondFactorIsNotInstalledInTheDatabase: "Le second facteur n’est pas encore installé dans la base de données : le mode « {value1} » s’applique, sans données de couverture.",
  requiredSinceValue1: "obligatoire depuis {value1}",
  settingChangedValue1: "paramètre modifié : {value1}",
  settingHasNotChanged: "paramètre inchangé",
  itIsStricterThanTheSettingValue1SoIt: ", plus strict que le paramètre (« {value1} »), donc prioritaire",
  minimumModeFromEdgeAnchorsValue1Value2: "Mode minimal issu des ancres du périmètre externe : « {value1} »{value2}.",
  noMinimumModeFromEdgeAnchors: "Aucun mode minimal issu des ancres du périmètre externe.",
  currentlyValue1: " (actuellement {value1})",
  existingApplicationConnectionsIssuedWithoutAFactorHaveA: "Les connexions d’agents existantes émises sans second facteur bénéficient d’un délai de grâce jusqu’au {value1}{value2}. La connexion externe exige déjà un code.",
  colleagues: "collègues",
  noColleaguesFound: "Aucun collègue trouvé.",
  colleague: "Collègue",
  login: "Identifiant",
  actions: "Actions",
  colleague2: "Collègue",
  login2: "Identifiant",
  actions2: "Actions",
  selected: "sélectionné",
  select: "Sélectionner",
  showingTheFirstValue1ResultsRefineYourSearch: "Affichage des {value1} premiers résultats : affinez votre recherche.",
};

export const RESET_FORM_TEXT: Messages<typeof en.RESET_FORM_TEXT> = {
  resetSecondFactor: "Réinitialiser le second facteur",
  resetting: "Réinitialisation…",
  value1WillLoseExternalCodeSignInTheirExternal: (value1: string | number): string => `« ${value1} » perdra la connexion externe par code ; ses sessions de connexion externe seront fermées.`,
  theColleagueWillReceiveAnEmailAdministratorsAndSecurity: "Le collègue recevra un e-mail ; l’équipe d’administration et les auditeurs de sécurité verront l’événement.",
  thisCannotBeUndoneTheColleagueWillSetUp: "Action irréversible : le collègue devra configurer un nouveau facteur.",
  reset: "Réinitialiser",
  reason: "Motif",
  whyAreYouResettingItUseValue1Value2Characters: (value1: string | number, value2: string | number): string => `Pourquoi réinitialiser ? Entre ${value1} et ${value2} caractères ; le motif est enregistré dans le journal d’audit.`,
  forExamplePhoneLostNoRecoveryCodes: "Par exemple : téléphone perdu, aucun code de secours",
};

export const VIEW_TEXT: Messages<typeof en.VIEW_TEXT> = {
  factorPanelTitle: "Second facteur",
  factorPanelLead: "Un code issu d’une application de téléphone ajoute une seconde vérification lors de la connexion externe à la mémoire. Les collègues le configurent dans le portail, depuis le réseau de l’entreprise. Vous pouvez ici consulter le mode actuel et la couverture, et réinitialiser le facteur d’une personne qui a perdu son téléphone.",
  identityLabel: "Identité vérifiée en personne ou en visioconférence, pas par e-mail",
  managerLabel: "Accord de la hiérarchie obtenu",
  resetHint: "Pour une personne qui a perdu son téléphone et ses codes de secours. Vérifiez d’abord son identité en personne ou en visioconférence (pas par e-mail) et obtenez l’accord de sa hiérarchie. Après une réinitialisation, la connexion externe par code ne fonctionne plus, les sessions de connexion externe sont fermées et un e-mail est envoyé. La personne configure ensuite un nouveau facteur depuis le réseau de l’entreprise.",
  resetConfirm: "Réinitialiser le second facteur de ce collègue ?",
  nobodyHasEnabledExternalAccessYet: "Personne n’a encore activé l’accès externe.",
  coverage: (people: number, enrolled: number, percent: number): string => `Accès externe activé pour ${formatCount(people)} ${pluralOf("fr", people, { one: "collègue", other: "collègues" })} ; second facteur configuré pour ${formatCount(enrolled)} (${formatCount(percent)} %).`,
  requiredWarning: (without: number, connections: number, days: number): string => {
    const people = without
      ? `${formatCount(without)} ${pluralOf("fr", without, { one: "collègue ayant un accès externe n’a pas de facteur", other: "collègues ayant un accès externe n’ont pas de facteur" })} : leurs sessions de connexion externe seront fermées immédiatement, et ils ne pourront se reconnecter qu’après avoir configuré un facteur en interne.`
      : "tous les collègues ayant un accès externe ont un facteur.";
    const programs = !connections ? "" : days > 0
      ? ` Les connexions d’agents émises sans facteur (${formatCount(connections)}) fonctionneront encore ${formatCount(days)} ${pluralOf("fr", days, { one: "jour", other: "jours" })} (délai de grâce), puis seront déconnectées.`
      : ` Les connexions d’agents émises sans facteur (${formatCount(connections)}) seront déconnectées immédiatement : il n’y a pas de délai de grâce.`;
    return `Si vous rendez le second facteur obligatoire, ${people}${programs}`;
  },
  notResetOnlyAnAdministratorPersonallySignedInThrough: "Réinitialisation impossible : seule une personne de l’équipe d’administration connectée personnellement par la connexion de l’entreprise peut réinitialiser un second facteur ; les clés système, les comptes locaux et l’accès d’urgence ne le permettent pas",
  notResetTheRequestIsStaleOrAlreadyUsed: "Réinitialisation impossible : la demande est périmée ou déjà utilisée ; recommencez",
  notResetTheSignInServiceDidNotRespond: "Réinitialisation impossible : le service de connexion n’a pas répondu. Réessayez plus tard",
  notResetAnotherAdministratorMustResetYourSecondFactor: "Réinitialisation impossible : une autre personne de l’équipe d’administration doit réinitialiser votre second facteur. Vous pouvez remplacer votre téléphone vous-même avec un code de secours dans le portail",
  notResetThisRequiresTheAdminPlaneWhichIs: "Réinitialisation impossible : cela exige le plan d’administration, qui n’est pas configuré",
  notResetColleagueNotFoundRefreshThePage: "Réinitialisation impossible : collègue introuvable ; actualisez la page",
  notResetValue1: (value1: string | number): string => `Réinitialisation impossible : ${value1}`,
  notResetValue12: (value1: string | number): string => `Réinitialisation impossible : ${value1}`,
  gatewayError: "erreur de la passerelle",
  notResetValue13: (value1: string | number): string => `Réinitialisation impossible : ${value1}`,
};
