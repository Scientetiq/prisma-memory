// The first-run page of the admin panel in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const TEXT: Messages<typeof en.TEXT> = {
  thisKeyIsShownOnceAndIs: "Cette clé n’est affichée qu’une fois et n’est enregistrée nulle part. Copiez-la dès maintenant dans votre coffre à secrets. Une fois cette page quittée, vous pourrez seulement la révoquer et en générer une nouvelle.",
  instanceSystemKey: "Clé système de l’instance",
  administratorCreated: (value1: string | number | null | undefined): string => `Administrateur ${value1} créé`,
  theAdministratorWasCreatedButTheGateway: "Le compte d’administration a été créé, mais la passerelle n’a pas renvoyé de clé système. Générez-en une nouvelle dans « Services et clés ».",
  theGatewayIsNotResponding: "La passerelle ne répond pas",
  thePasswordsDoNotMatch: "Les mots de passe ne correspondent pas",
  thePasswordMustBeAtLeastCharacters: (value1: string | number | null | undefined): string => `Le mot de passe doit contenir au moins ${value1} caractères`,
  enterTheAdministratorSLogin: "Saisissez l’identifiant du compte d’administration",
  javascriptMustBeEnabledForInitialSetup: "JavaScript doit être activé pour la configuration initiale.",
  createAdministrator: "Créer le compte d’administration",
  creating: "Création…",
  thePasswordsDoNotMatch2: "Les mots de passe ne correspondent pas",
  repeatPassword: "Confirmer le mot de passe",
  atLeastCharacters: (value1: string | number | null | undefined): string => `Au moins ${value1} caractères.`,
  password: "Mot de passe",
  forExampleYourWorkEmailNotCase: "Par exemple, votre adresse e-mail professionnelle. Sans distinction des majuscules.",
  administratorLogin: "Identifiant du compte d’administration",
  setupCode: "Code de configuration",
  keySavedGoToSignIn: "Clé enregistrée : passer à la connexion",
  theSystemKeyAutomatesTheAdminAPI: "La clé système automatise l’API d’administration, y compris l’import de l’organigramme et la génération de clés de service. Connectez-vous à la console avec un identifiant et un mot de passe.",
  saveTheSystemKeyToFinish: "<strong1>{value1}.</strong1> Enregistrez la clé système pour terminer.",
  firstRun: "Premier lancement",
  thisInstanceHasNoAdministratorYetCreate: "Cette instance n’a pas encore de compte d’administration. Créez ici le premier compte d’administration local ; les identifiants ne sont stockés ni dans les fichiers du projet ni dans les variables d’environnement. Une fois le compte créé, la passerelle affiche une seule fois la clé système de l’instance.",
  firstRun2: "Premier lancement",
  adminPanel: "console d’administration",
};
