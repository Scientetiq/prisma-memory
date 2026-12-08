// The workspace sign-in page in French. Same constants and keys as en.ts.
import { productName } from "../../i18n/brand";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const LOGIN_PAGE_PLAIN: Messages<typeof en.LOGIN_PAGE_PLAIN> = {
    get lead() { return `Connectez-vous comme sur votre ordinateur ou votre messagerie professionnelle. ${productName()} : votre mot de passe n’est pas conservé.`; },
    get down() { return `${productName()} : service momentanément indisponible. Réessayez dans quelques minutes.`; },
    off: "La connexion au portail n’est pas encore activée.",
    offAdmin: "L’équipe d’administration de la mémoire l’active dans la console, sous « Connexion et LDAP » ou « Authentification unique (OpenID Connect) ». D’ici là, personne ne peut se connecter au portail. L’équipe d’administration peut utiliser « Voir en tant que » dans la console pour consulter les vues des membres du personnel et des responsables hiérarchiques.",
    help: "Un problème pour vous connecter ?",
    get helpPassword() { return `Utilisez le même identifiant et le même mot de passe que sur votre ordinateur. ${productName()} : votre mot de passe n’est ni conservé ni modifié. Si vous l’avez oublié ou s’il ne fonctionne pas, contactez l’assistance informatique de votre entreprise pour le changer.`; },
    helpAccess: "Si votre mot de passe est accepté mais que la mémoire indique que vous n’avez pas accès, votre compte ne fait pas partie du groupe d’accès à la mémoire.",
    get helpSso() { return `Utilisez le bouton « Se connecter avec l’authentification unique de l’entreprise » : il ouvre la page de connexion de votre entreprise. ${productName()} : votre mot de passe n’est ni conservé ni modifié. Si la connexion de votre entreprise ne fonctionne pas, contactez l’assistance informatique de votre entreprise.`; },
    helpAccessSso: "Si la connexion de votre entreprise fonctionne mais que la mémoire indique que vous n’avez pas accès, votre compte ne fait pas partie du groupe d’accès à la mémoire.",
    details: "Détails pour l’équipe d’administration",
    admin: "Équipe d’administration : connexion à la console",
    fresh: "Pour activer l’accès externe, connectez-vous à nouveau. Votre mot de passe vous sera redemandé, même si vous êtes déjà connecté.",
} as const;

export const TEXT: Messages<typeof en.TEXT> = {
  enterYourLoginAndPassword: "Saisissez votre identifiant et votre mot de passe",
  refreshPage: "Actualiser la page",
  code: " code {value1}",
  theSignInPageIsOutOf: "<strong1>La page de connexion est périmée ou n’a pas pu s’ouvrir.</strong1> Le service a peut-être été mis à jour pendant que la page était ouverte. Rechargez-la entièrement (Ctrl+F5, ou Cmd+Maj+R sur Mac), puis connectez-vous à nouveau. Si le problème se reproduit, signalez-le à l’équipe d’administration de la mémoire{value1}.",
  workspaceSignIn: "Connexion au portail",
  signIn: "Se connecter",
  signingIn: "Connexion…",
  detailsForAdministrators: "Détails pour l’équipe d’administration",
  password: "Mot de passe",
  login: "Identifiant",
  signIn2: "Connexion",
  or: "ou",
  youHaveSignedOutYourAgentsKeys: "Votre session est fermée. Les clés de vos agents restent actives.{value1}",
  allYourWorkspaceSessionsHaveEndedHere: "Toutes vos sessions du portail sont fermées, ici et sur vos autres appareils. Les clés de vos agents restent actives.{value1}",
  workspaceSignIn2: "Connexion au portail",
  workspace: "portail",
  exampleCom: "example.com",
  orUser: (value1: string | number | null | undefined): string => ` ou ${value1}\\user`,
  userUserAsYouSignInTo: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `user, user@${value1}${value2} : comme pour vous connecter à votre ordinateur`,
};
