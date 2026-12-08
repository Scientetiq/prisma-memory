// The administrators page of the admin panel in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const ROLE_TITLES: Messages<typeof en.ROLE_TITLES> = { memory_admin: "administrateur de la mémoire", security_auditor: "auditeur de sécurité" };

export const METHOD_TITLES: Messages<typeof en.METHOD_TITLES> = {
    sso_webauthn: "authentification unique et clé de sécurité", sso: "authentification unique", sso_breakglass: "authentification unique, accès d’urgence", local: "admin@local", local_breakglass: "admin@local, accès d’urgence",
    tool: "session d’outil",
};

export const TEXT: Messages<typeof en.TEXT> = {
  since: "depuis le {date}",
  administrators: "Équipe d’administration",
  neverSignedIn: "aucune connexion",
  lastSignIn: "Dernière connexion",
  login: "Identifiant",
  lastSignIn2: "Dernière connexion",
  login2: "Identifiant",
  noLocalAccounts: "Aucun compte local.",
  adminLocalSignsInWithAPassword: "admin@local se connecte avec un mot de passe. En mode advanced, la connexion n’est possible que pendant une fenêtre d’accès d’urgence.",
  localAccounts: "Comptes locaux",
  neverSignedIn2: "aucune connexion",
  lastSignIn3: "Dernière connexion",
  noKeys: "aucune clé",
  boundToADevice: "clé liée à un appareil : {value1}",
  keys: "Clés",
  role: "Rôle",
  person: "Personne",
  lastSignIn4: "Dernière connexion",
  keys2: "Clés",
  role2: "Rôle",
  person2: "Personne",
  noRoleAssignmentsThePanelIsAccessed: "Aucun rôle attribué : la console est accessible via admin@local.",
  assignOrRemoveARoleInRoles: "Attribuez ou retirez un rôle dans <link1>Rôles</link1> ; gérez les clés dans <link2>Clés WebAuthn</link2>.",
  byRoleAssignment: "Par attribution de rôle",
  listOfAdministrators: "liste de l’équipe d’administration",
  currentMemoryAdministratorsAndSecurityAuditorsTheir: "Personnes de l’équipe d’administration de la mémoire et de l’audit de sécurité en poste, avec leurs clés de sécurité et leur dernière connexion. Le mode advanced exige au moins deux personnes de l’équipe d’administration de la mémoire dont les clés sont liées à un appareil ; sinon, personne ne peut fournir les deux signatures nécessaires pour revenir au mode basic.",
  administrators2: "Équipe d’administration",
};
